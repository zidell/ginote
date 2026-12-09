// 공유 URL은 라우터보다 먼저 읽는다. 연결 설정·인증 재시도 동안에는 탭에 보관한다.
export const SHARED_NOTE_KEY = 'ginote.shared-note.v1';

export function sharedNoteBody(params) {
  const parts = ['title', 'text', 'url'].map((key) => (params.get(key) || '').trim());
  return [...new Set(parts.filter(Boolean))].join('\n\n');
}

export function captureSharedNote({ location = window.location, history = window.history, storage = sessionStorage } = {}) {
  const url = new URL(location.href);
  if (url.searchParams.get('share-target') !== '1') return storage.getItem(SHARED_NOTE_KEY) || '';
  const body = sharedNoteBody(url.searchParams);
  if (body) storage.setItem(SHARED_NOTE_KEY, body);
  for (const key of ['share-target', 'title', 'text', 'url']) url.searchParams.delete(key);
  history.replaceState(history.state, '', `${url.pathname}${url.search}${url.hash}`);
  return body || storage.getItem(SHARED_NOTE_KEY) || '';
}

export function clearSharedNote() {
  sessionStorage.removeItem(SHARED_NOTE_KEY);
}
