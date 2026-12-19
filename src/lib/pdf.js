// Thin wrapper around Mozilla's pdf.js.
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

// pdf.js takes ownership of the buffer, so always pass a copy.
export const openPdf = (buffer) => pdfjsLib.getDocument({ data: new Uint8Array(buffer.slice(0)) }).promise;

export async function pageText(pdf, num) {
  const page = await pdf.getPage(num);
  const tc = await page.getTextContent();
  return tc.items.map((i) => i.str + (i.hasEOL ? '\n' : ' ')).join('');
}

export async function allText(pdf, max = 80, onProgress) {
  const n = Math.min(pdf.numPages, max);
  const out = [];
  for (let i = 1; i <= n; i++) {
    out.push(await pageText(pdf, i));
    onProgress?.(i / n);
  }
  return out;
}

export async function pageCanvas(pdf, num, width = 600) {
  const page = await pdf.getPage(num);
  const base = page.getViewport({ scale: 1 });
  const vp = page.getViewport({ scale: width / base.width });
  const c = document.createElement('canvas');
  c.width = Math.floor(vp.width);
  c.height = Math.floor(vp.height);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, c.width, c.height);
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  return c;
}

export async function thumbnail(pdf, width = 260) {
  const c = await pageCanvas(pdf, 1, width);
  return c.toDataURL('image/jpeg', 0.8);
}
