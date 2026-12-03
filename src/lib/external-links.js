import { openUrl } from '@tauri-apps/plugin-opener';
import { message } from '@tauri-apps/plugin-dialog';
import { translate } from './i18n.js';

export function isStandaloneWebApp() {
  if (typeof window === 'undefined') return false;

  return window.navigator.standalone === true
    || window.matchMedia?.('(display-mode: standalone)').matches === true;
}

// Safari's Dock web apps have no tab strip. Letting an external link navigate
// normally hands it to the browser instead of requesting an unavailable tab.
export function externalLinkTarget() {
  return isStandaloneWebApp() ? undefined : '_blank';
}
// All installed platforms hand external HTTP links to the system browser.
export async function handleExternalLinkClick(event, {
  isTauri = Boolean(globalThis.__TAURI_INTERNALS__),
  nativeOpen = openUrl,
  showError = message
} = {}) {
  if (!isTauri || event.defaultPrevented) return;
  const anchor = event.target?.closest?.('a[href]');
  if (!anchor) return;
  const url = new URL(anchor.href, window.location.href);
  if (!['http:', 'https:'].includes(url.protocol)) return;
  event.preventDefault();
  try {
    await nativeOpen(url.href);
  } catch {
    try {
      await showError(translate('errors.externalLinkOpen'), { title: 'Ginote', kind: 'error' });
    } catch {
      console.error('Could not display the external link error.');
    }
  }
}
