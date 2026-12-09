import { beforeEach, describe, expect, it } from 'vitest';
import { captureSharedNote, sharedNoteBody, SHARED_NOTE_KEY } from './share-target.js';

beforeEach(() => {
  sessionStorage.clear();
  history.replaceState(null, '', '/');
});

describe('공유 수신', () => {
  it('제목·텍스트·링크를 보존하고 동일한 항목은 한 번만 넣는다', () => {
    expect(sharedNoteBody(new URLSearchParams({ title: '기사', text: 'https://example.com', url: 'https://example.com' })))
      .toBe('기사\n\nhttps://example.com');
  });

  it('하위 경로와 나머지 쿼리는 보존하고 공유 내용을 주소에서 제거한다', () => {
    const body = 'https://example.com/?a=1&b=한글#part';
    history.replaceState(null, '', `/ginote/?other=1&share-target=1&url=${encodeURIComponent(body)}#!/`);
    expect(captureSharedNote()).toBe(body);
    expect(location.pathname + location.search + location.hash).toBe('/ginote/?other=1#!/');
    expect(sessionStorage.getItem(SHARED_NOTE_KEY)).toBe(body);
    expect(captureSharedNote()).toBe(body);
  });

  it('일반 방문의 title·text·url 쿼리는 공유로 처리하지 않는다', () => {
    history.replaceState(null, '', '/?url=https://example.com');
    expect(captureSharedNote()).toBe('');
    expect(location.search).toContain('url=');
  });
});
