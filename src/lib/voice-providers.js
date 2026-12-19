// Match Givoice's key prefixes. Keep the existing OpenAI key slot compatible.
export const VOICE_PROVIDERS = {
  openai: {
    name: 'OpenAI', root: 'https://api.openai.com/v1', model: 'gpt-transcribe',
    models: ['gpt-transcribe', 'gpt-4o-mini-transcribe', 'gpt-4o-transcribe']
  },
  groq: {
    name: 'Groq', root: 'https://api.groq.com/openai/v1', model: 'whisper-large-v3-turbo',
    models: ['whisper-large-v3-turbo', 'whisper-large-v3']
  },
  elevenlabs: {
    name: 'ElevenLabs', root: 'https://api.elevenlabs.io/v1', model: 'scribe_v2',
    models: ['scribe_v3', 'scribe_v2', 'scribe_v2_medical', 'scribe_v1']
  }
};

export function voiceProvider(apiKey) {
  const key = String(apiKey || '').trim();
  if (key.startsWith('gsk_')) return 'groq';
  return key.startsWith('sk_') ? 'elevenlabs' : 'openai';
}

export function supportsVoiceRefinement(apiKey) {
  return voiceProvider(apiKey) === 'openai';
}

export function isProviderTranscriptionModel(model, provider) {
  if (provider === 'groq') return /^whisper-large-v3(?:-|$)/.test(model);
  if (provider === 'elevenlabs') return /^scribe(?:_|$)/.test(model) && !/realtime|live/.test(model);
  return /(?:^|-)transcribe(?:-|$)|^whisper-/.test(model);
}

export function providerTranscriptionModel(model, apiKey) {
  const provider = voiceProvider(apiKey);
  if (provider === 'openai' && model && !/^scribe(?:_|$)|^whisper-large-v3(?:-|$)/.test(model)) return model;
  return isProviderTranscriptionModel(model, provider) ? model : VOICE_PROVIDERS[provider].model;
}
