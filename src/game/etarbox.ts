// The game can be played inside Etarbox's full-screen game page, which loads it
// in an iframe with "?etarbox=1". There the menus show a "Về Etarbox" button that
// asks the Etarbox page to go back; Etarbox itself does the navigation.

function readInsideEtarbox(): boolean {
  if (typeof window === 'undefined') return false;
  let framed = true;
  try {
    framed = window.self !== window.top;
  } catch {
    framed = true;
  }
  return framed && new URLSearchParams(window.location.search).get('etarbox') === '1';
}

export const insideEtarbox = readInsideEtarbox();

export function goToEtarbox(): void {
  window.parent.postMessage({ type: 'etarbox:home' }, '*');
}
