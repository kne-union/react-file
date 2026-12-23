import createLazyPreview from './createLazyPreview';

export const PdfPreview = createLazyPreview(() => import('./PdfPreview'));
export const OfficePreview = createLazyPreview(() => import('./OfficePreview'));
export const DocxPreview = createLazyPreview(() => import('./DocxPreview'));
export const XlsxPreview = createLazyPreview(() => import('./XlsxPreview'));
export const PptxPreview = createLazyPreview(() => import('./PptxPreview'));
