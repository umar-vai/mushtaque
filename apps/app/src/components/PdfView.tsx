/**
 * Native: Android WebView cannot render PDFs inline; the reader screen opens the file in the system viewer
 * instead. An in-app native reader with offline download (react-native-pdf, needs a dev build) is planned.
 */
export function PdfView(_: { url: string; title: string }) { return null; }
export const pdfInline = false;
