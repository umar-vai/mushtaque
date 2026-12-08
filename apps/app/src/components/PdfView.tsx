/**
 * Native: Android WebView cannot render PDFs inline. The reader screen downloads the book once
 * (lib/offlineBooks) and opens it in the phone's PDF viewer, which also works offline.
 */
export function PdfView(_: { url: string; title: string }) { return null; }
export const pdfInline = false;
