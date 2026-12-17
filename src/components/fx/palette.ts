/** Open the Ctrl+K palette from anywhere (e.g. a button). */
export function openPalette() {
  window.dispatchEvent(new Event('cadence:palette'));
}
