<script>
  import { confirmAction } from './dialogs.js';
  import { onMount, onDestroy, tick } from 'svelte';
  import { supportsVoiceRefinement } from './voice-providers.js';
  import { transcribeAudio, refineTranscript } from './openai-voice.js';

  let { apiKey, refinementPrompt = '', transcriptionModel = 'gpt-transcribe', transcriptionLanguage = '', transcriptionHints = '', refinementModel = 'gpt-5.6-luna', availableTags = [], onComplete, onClose, onDirtyChange = () => {} } = $props();
  const MAX_RECORDING_MILLISECONDS = 60 * 60 * 1000;
  // 음성 전사용 mono Opus 품질. 한 시간 녹음도 기존 10 MiB 첨부 정책 안에
  // 들어갈 수 있는 수준이며, MediaRecorder가 지원하지 않으면 브라우저 기본값을 쓴다.
  const SPEECH_AUDIO_BITRATE = 16_000;
  let recorder;
  let stream;
  let audioContext;
  let analyser;
  let animationFrame;
  let chunks = [];
  let canvas;
  let dialogElement;
  let recordButton;
  let finishButton;
  let initialFocusDone = false;
  let abortController;
  let elapsedSeconds = $state(0);
  let elapsedInterval;
  let recordingLimitTimeout;
  let elapsedStartedAt = 0;
  let elapsedMilliseconds = $state(0);
  let recording = $state(false);
  let preparing = $state(true);
  let processing = $state(false);
  let error = $state('');
  let status = $state('마이크를 준비하고 있습니다…');
  let stoppingForLimit = false;
  let audioBlob = $state(null);
  let downloadUrl = $state('');
  // 마이크 권한을 기다리는 사이 창이 닫히면, 늦게 도착한 스트림을 바로 끄고 녹음을 시작하지 않는다.
  let destroyed = false;

  onMount(() => {
    dialogElement?.showModal();
    window.addEventListener('voice-close-request', requestClose);
    void prepareMicrophone();
    return () => window.removeEventListener('voice-close-request', requestClose);
  });
  onDestroy(stopEverything);

  function stopEverything() {
    destroyed = true;
    abortController?.abort();
    clearInterval(elapsedInterval);
    clearTimeout(recordingLimitTimeout);
    cancelAnimationFrame(animationFrame);
    if (recorder?.state === 'recording') recorder.stop();
    stream?.getTracks().forEach((track) => track.stop());
    audioContext?.close?.();
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  }

  // 녹음에 들어오면 바로 Enter로 끝낼 수 있도록 완료 버튼에 포커스를 둔다.
  // 버튼은 준비가 끝나기 전까지 비활성이라 포커스를 받지 못하므로, 준비가
  // 끝난 뒤 한 번만 옮기고, 완료할 수 없는 상태면 녹음 버튼을 잡아 준다.
  async function focusInitialControl() {
    if (initialFocusDone) return;
    initialFocusDone = true;
    await tick();
    if (finishButton && !finishButton.disabled) finishButton.focus();
    else recordButton?.focus();
  }

  async function ensureMicrophone() {
    if (stream) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      throw new Error('이 기기 또는 브라우저에서는 음성 녹음을 지원하지 않습니다.');
    }
    const nextStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (destroyed) {
      nextStream.getTracks().forEach((track) => track.stop());
      return;
    }
    stream = nextStream;
    audioContext = new AudioContext();
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    audioContext.createMediaStreamSource(stream).connect(analyser);
    drawWaveform();
  }

  async function prepareMicrophone() {
    try {
      await ensureMicrophone();
      if (audioContext?.state === 'suspended') await audioContext.resume();
      status = '녹음을 시작하는 중…';
    } catch (reason) {
      error = microphoneError(reason);
      status = '마이크를 사용할 수 없습니다.';
    } finally {
      preparing = false;
      if (destroyed) return;
      if (error) void focusInitialControl();
      else void startRecording();
    }
  }

  function microphoneError(reason) {
    return reason?.name === 'NotAllowedError'
      ? '마이크 권한이 필요합니다. 녹음 버튼으로 다시 시도하고 권한 요청이 나타나면 허용해 주세요. 계속 실패하면 브라우저 또는 시스템의 마이크 설정을 확인해 주세요.'
      : (reason?.message || '마이크를 시작하지 못했습니다.');
  }

  async function startRecording() {
    if (processing || recording) return;
    error = '';
    preparing = true;
    try {
      if (recorder?.state === 'paused') {
        recorder.resume();
        recording = true;
        startElapsedTimer();
        startRecordingLimitTimer();
        status = '녹음 중';
        return;
      }
      await ensureMicrophone();
      if (destroyed) return;
      if (audioContext?.state === 'suspended') await audioContext.resume();
      if (destroyed) return;
      const mimeType = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((type) => MediaRecorder.isTypeSupported(type));
      recorder = new MediaRecorder(stream, {
        ...(mimeType ? { mimeType } : {}),
        audioBitsPerSecond: SPEECH_AUDIO_BITRATE
      });
      recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      recorder.onstop = () => {
        recording = false;
        const reachedRecordingLimit = stoppingForLimit;
        stoppingForLimit = false;
        if (reachedRecordingLimit) {
          playRecordingLimitTone();
          status = '최대 녹음 시간에 도달했습니다. 자동으로 완료하는 중…';
          void submit();
          return;
        }
        status = chunks.length ? '재개하시거나 완료하세요.' : '녹음이 멈췄습니다.';
      };
      recorder.start();
      recording = true;
      startElapsedTimer();
      startRecordingLimitTimer();
      playRecordingStartTone();
      onDirtyChange(true);
      status = '녹음 중';
    } catch (reason) {
      error = microphoneError(reason);
      status = '녹음을 시작할 수 없습니다.';
    } finally { preparing = false; void focusInitialControl(); }
  }

  function stopRecording() {
    if (recorder?.state !== 'recording') return Promise.resolve();
    recorder.pause();
    recording = false;
    pauseElapsedTimer();
    clearTimeout(recordingLimitTimeout);
    status = '재개하시거나 완료하세요.';
    return Promise.resolve();
  }

  function updateElapsedSeconds() {
    const activeMilliseconds = elapsedStartedAt ? Date.now() - elapsedStartedAt : 0;
    elapsedSeconds = Math.floor((elapsedMilliseconds + activeMilliseconds) / 1000);
  }

  function startElapsedTimer() {
    elapsedStartedAt = Date.now();
    updateElapsedSeconds();
    clearInterval(elapsedInterval);
    elapsedInterval = setInterval(updateElapsedSeconds, 250);
  }

  function startRecordingLimitTimer() {
    clearTimeout(recordingLimitTimeout);
    const remaining = MAX_RECORDING_MILLISECONDS - elapsedMilliseconds;
    if (remaining <= 0) {
      stopForRecordingLimit();
      return;
    }
    recordingLimitTimeout = setTimeout(stopForRecordingLimit, remaining);
  }

  function playRecordingLimitTone() {
    try {
      const context = audioContext || new AudioContext();
      const playBeep = (offset) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const startAt = context.currentTime + offset;
        oscillator.frequency.value = 880;
        gain.gain.setValueAtTime(.12, startAt);
        gain.gain.exponentialRampToValueAtTime(.001, startAt + .12);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(startAt);
        oscillator.stop(startAt + .12);
      };
      playBeep(0);
      playBeep(.18);
    } catch {
      // 브라우저의 자동 재생 제한 등으로 소리를 낼 수 없어도 녹음 제한은 지킨다.
    }
  }

  function playRecordingStartTone() {
    try {
      const context = audioContext || new AudioContext();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const startAt = context.currentTime;
      // 녹음 시작을 가볍게 알리는 짧은 "띵" 소리다.
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(1_046.5, startAt);
      gain.gain.setValueAtTime(.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(.09, startAt + .015);
      gain.gain.exponentialRampToValueAtTime(.001, startAt + .18);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + .18);
    } catch {
      // 브라우저가 오디오 출력을 막아도 녹음 자체는 계속한다.
    }
  }

  function stopForRecordingLimit() {
    if (recorder?.state !== 'recording') return;
    stoppingForLimit = true;
    recording = false;
    pauseElapsedTimer();
    clearTimeout(recordingLimitTimeout);
    status = '최대 녹음 시간에 도달해 중지 중…';
    recorder.stop();
  }

  function pauseElapsedTimer() {
    if (elapsedStartedAt) elapsedMilliseconds += Date.now() - elapsedStartedAt;
    elapsedStartedAt = 0;
    clearInterval(elapsedInterval);
    clearTimeout(recordingLimitTimeout);
    updateElapsedSeconds();
  }

  function drawWaveform() {
    if (!canvas || !analyser) return;
    const context = canvas.getContext('2d');
    const values = new Uint8Array(analyser.frequencyBinCount);
    const draw = () => {
      animationFrame = requestAnimationFrame(draw);
      analyser.getByteTimeDomainData(values);
      const { width, height } = canvas;
      context.clearRect(0, 0, width, height);
      context.strokeStyle = recording ? '#ef4444' : '#64748b';
      context.lineWidth = 2;
      context.beginPath();
      values.forEach((value, index) => {
        const x = (index / (values.length - 1)) * width;
        const y = (value / 255) * height;
        index ? context.lineTo(x, y) : context.moveTo(x, y);
      });
      context.stroke();
    };
    draw();
  }

  async function submit() {
    if (recorder && recorder.state !== 'inactive') {
      const stopped = new Promise((resolve) => recorder.addEventListener('stop', resolve, { once: true }));
      if (recorder.state === 'paused') recorder.resume();
      recorder.stop();
      await stopped;
      pauseElapsedTimer();
    }
    if (!chunks.length || processing) { error = '먼저 음성을 녹음해 주세요.'; return; }
    processing = true; error = '';
    abortController = new AbortController();
    try {
      audioBlob ||= new Blob(chunks, { type: recorder?.mimeType || 'audio/webm' });
      status = '음성을 텍스트로 변환하는 중…';
      const transcript = await retryOnce('음성 전사', () => transcribeAudio(
        apiKey, audioBlob, transcriptionModel, abortController.signal, transcriptionLanguage, transcriptionHints
      ));
      if (!transcript) throw new Error('음성에서 텍스트를 찾지 못했습니다.');
      let body = transcript;
      let selectedTags = [];
      let suggestedTitle = '';
      // 모델을 고른 경우에만, 화면에서 편집 가능한 정제 프롬프트를 적용한다.
      if (supportsVoiceRefinement(apiKey) && refinementModel.trim()) {
        status = '텍스트를 정제하는 중…';
        const refined = await retryOnce('텍스트 정제', () => refineTranscript(
          apiKey, transcript, refinementPrompt, refinementModel, abortController.signal, availableTags
        ));
        body = refined.body;
        selectedTags = refined.tags;
        suggestedTitle = refined.title;
      }
      if (!body && !selectedTags.length) throw new Error('정제된 텍스트와 선택된 태그가 모두 비어 있습니다.');
      status = '노트에 기록하는 중…';
      // onComplete는 성공한 뒤 라우트를 닫을 수 있다. 그 전에 미기록 상태를
      // 해제해야 정상 완료를 사용자의 취소로 오인하지 않는다. 저장 실패 시
      // catch에서 다시 true로 되돌린다.
      onDirtyChange(false);
      await onComplete(body, audioBlob, selectedTags, suggestedTitle);
    } catch (reason) {
      if (reason?.name !== 'AbortError') error = reason?.message || '음성 기록에 실패했습니다.';
      if (reason?.name !== 'AbortError') {
        onDirtyChange(true);
        if (audioBlob && !downloadUrl) downloadUrl = URL.createObjectURL(audioBlob);
      }
      status = '다시 시도할 수 있습니다.';
    } finally { processing = false; abortController = null; }
  }

  async function retryOnce(label, operation) {
    try {
      return await operation();
    } catch (reason) {
      if (reason?.name === 'AbortError') throw reason;
      status = `${label}에 실패해 한 번 더 시도하는 중…`;
      return operation();
    }
  }

  function downloadAudio() {
    if (!downloadUrl || !audioBlob) return;
    const extension = audioBlob.type.includes('mp4') ? 'mp4' : 'webm';
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `ginote-voice-${new Date().toISOString().replace(/[:.]/g, '-')}.${extension}`;
    link.click();
  }

  async function requestClose() {
    if (elapsedMilliseconds || elapsedStartedAt) {
      if (!(await confirmAction('기록하지 않은 녹음을 전부 취소하시겠습니까?'))) return;
    }
    onDirtyChange(false);
    onClose();
  }
</script>

<dialog bind:this={dialogElement} class="voice-modal" aria-label="음성 녹음" oncancel={(event) => { event.preventDefault(); if (!processing) requestClose(); }}>
    <button class="btn btn-sm btn-outline-secondary voice-close" aria-label="닫기" onclick={requestClose} disabled={processing}><i class="bi bi-x-lg"></i></button>
    <div class="voice-content">
      <div class="voice-recording-control">
        <canvas class="voice-waveform" width="480" height="120" bind:this={canvas} aria-label="녹음 파형"></canvas>
        <button
          bind:this={recordButton}
          class="voice-record-button"
          class:is-recording={recording}
          class:is-processing={processing}
          aria-label={recording ? '녹음 일시정지' : '녹음 시작'}
          title={recording ? '녹음 일시정지' : '녹음 시작'}
          onclick={recording ? stopRecording : startRecording}
          disabled={preparing || processing}
        >
          <i class={`bi ${recording ? 'bi-pause-fill' : 'bi-mic-fill'}`} aria-hidden="true"></i>
        </button>
      </div>
      <p class="voice-status" role="status">{status}</p>
      {#if error}<p class="voice-error" role="alert">{error}</p>{/if}
      {#if downloadUrl}<button type="button" class="btn btn-sm btn-outline-secondary" onclick={downloadAudio}><i class="bi bi-download" aria-hidden="true"></i> 원본 음성 다운로드</button>{/if}
    </div>
    <div class="voice-footer"><button bind:this={finishButton} class="btn btn-primary" onclick={submit} disabled={preparing || processing || (!recording && !chunks.length && !elapsedMilliseconds)}>{processing ? '기록 중…' : `완료 (${elapsedSeconds}초)`}</button></div>
</dialog>
