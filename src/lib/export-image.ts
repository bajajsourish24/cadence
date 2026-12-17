/** Render a DOM node to PNG and trigger a download. Loaded lazily to keep the main bundle small. */
export async function downloadNodeAsPng(node: HTMLElement, filename: string): Promise<void> {
  const { toPng } = await import('html-to-image');
  const bg = getComputedStyle(document.body).backgroundColor;
  const dataUrl = await toPng(node, {
    pixelRatio: 2,
    backgroundColor: bg,
    cacheBust: true,
    filter: (el) => !(el instanceof HTMLElement && el.classList.contains('no-print')),
  });
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
}
