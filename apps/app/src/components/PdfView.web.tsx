import { createElement } from 'react';
/** Web: the browser's built-in PDF viewer (pdf.js in Firefox, PDFium in Chrome) — fast, supports search and zoom. */
export function PdfView({ url, title }: { url: string; title: string }) {
  return createElement('iframe', { src: url, title, style: { width: '100%', height: '100%', border: 0, borderRadius: 2, background: '#fff' } });
}
export const pdfInline = true;
