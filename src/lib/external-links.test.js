import { afterEach, describe, expect, it, vi } from 'vitest';
import { externalLinkTarget, handleExternalLinkClick, isStandaloneWebApp } from './external-links.js';

const originalWindow = globalThis.window;

afterEach(() => {
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: originalWindow
  });
});

function setWebAppEnvironment(matches) {
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      navigator: { standalone: false },
      matchMedia: vi.fn(() => ({ matches }))
    }
  });
}

describe('standalone web app links', () => {
  it('standalone display mode에서는 새 탭 대상을 지정하지 않는다', () => {
    setWebAppEnvironment(true);

    expect(isStandaloneWebApp()).toBe(true);
    expect(externalLinkTarget()).toBeUndefined();
  });

  it('일반 브라우저에서는 새 탭으로 연다', () => {
    setWebAppEnvironment(false);

    expect(isStandaloneWebApp()).toBe(false);
    expect(externalLinkTarget()).toBe('_blank');
  });
});

describe('installed app links', () => {
  function linkClick(href, tag = 'span') {
    const anchor = document.createElement('a');
    anchor.href = href;
    const child = document.createElement(tag);
    anchor.append(child);
    return { target: child, preventDefault: vi.fn(), defaultPrevented: false };
  }

  it('툴팁 안쪽 아이콘을 클릭해도 OS 브라우저로 URL을 전달한다', async () => {
    const event = linkClick('https://example.com/note?q=hello#section', 'i');
    const nativeOpen = vi.fn().mockResolvedValue(undefined);
    const showError = vi.fn();
    await handleExternalLinkClick(event, { isTauri: true, nativeOpen, showError });
    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(nativeOpen).toHaveBeenCalledWith('https://example.com/note?q=hello#section');
    expect(showError).not.toHaveBeenCalled();
  });

  it('권한이나 시스템 브라우저 오류는 사용자에게 알린다', async () => {
    const event = linkClick('https://example.com');
    const nativeOpen = vi.fn().mockRejectedValue(new Error('open_url not allowed'));
    const showError = vi.fn().mockResolvedValue(undefined);
    await handleExternalLinkClick(event, { isTauri: true, nativeOpen, showError });
    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(showError).toHaveBeenCalledWith(expect.any(String), { title: 'Ginote', kind: 'error' });
  });

  it('웹에서는 브라우저의 기본 링크 동작을 유지한다', async () => {
    const event = linkClick('https://example.com');
    const nativeOpen = vi.fn();
    await handleExternalLinkClick(event, { isTauri: false, nativeOpen });
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(nativeOpen).not.toHaveBeenCalled();
  });

  it.each(['mailto:hello@example.com', 'ginote://note/1', 'blob:preview'])('%s는 HTTP 링크 처리에서 제외한다', async (href) => {
    const event = linkClick(href);
    const nativeOpen = vi.fn();
    await handleExternalLinkClick(event, { isTauri: true, nativeOpen });
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(nativeOpen).not.toHaveBeenCalled();
  });

  it('이미 다른 처리기가 소비한 클릭을 다시 열지 않는다', async () => {
    const event = { ...linkClick('https://example.com'), defaultPrevented: true };
    const nativeOpen = vi.fn();
    await handleExternalLinkClick(event, { isTauri: true, nativeOpen });
    expect(nativeOpen).not.toHaveBeenCalled();
  });
});
