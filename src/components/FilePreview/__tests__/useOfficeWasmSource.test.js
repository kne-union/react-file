import { getOfficeWasmUrl, resolveOfficeWasmUrl } from '../useOfficeWasmSource';

describe('resolveOfficeWasmUrl', () => {
  it('returns undefined when not configured', () => {
    expect(resolveOfficeWasmUrl(undefined, 'docx')).toBeUndefined();
    expect(resolveOfficeWasmUrl('', 'xlsx')).toBeUndefined();
  });

  it('treats a string without placeholders as a directory', () => {
    expect(resolveOfficeWasmUrl('https://cdn.test/office/', 'docx')).toBe('https://cdn.test/office/docx_wasm_bg.wasm');
    expect(resolveOfficeWasmUrl('https://cdn.test/office', 'xlsx')).toBe('https://cdn.test/office/duke_sheets_wasm_bg.wasm');
    expect(resolveOfficeWasmUrl('https://cdn.test/office', 'pptx')).toBe('https://cdn.test/office/pptx_wasm_bg.wasm');
  });

  it('fills {type} and {file} placeholders', () => {
    expect(resolveOfficeWasmUrl('https://cdn.test/{type}/{file}', 'xlsx')).toBe('https://cdn.test/xlsx/duke_sheets_wasm_bg.wasm');
    expect(resolveOfficeWasmUrl('https://cdn.test/{type}.wasm', 'pptx')).toBe('https://cdn.test/pptx.wasm');
  });

  it('uses per-type urls from an object', () => {
    const config = { docx: 'https://a.test/docx.wasm', pptx: 'https://b.test/pptx.wasm' };
    expect(resolveOfficeWasmUrl(config, 'docx')).toBe('https://a.test/docx.wasm');
    expect(resolveOfficeWasmUrl(config, 'xlsx')).toBeUndefined();
  });
});

describe('getOfficeWasmUrl', () => {
  it('prefers the explicit url, then officeWasmUrl, otherwise leaves the bundled wasm', () => {
    expect(getOfficeWasmUrl('pptx', { url: 'https://x.test/p.wasm', officeWasmUrl: 'https://o.test' })).toBe('https://x.test/p.wasm');
    expect(getOfficeWasmUrl('pptx', { officeWasmUrl: 'https://o.test' })).toBe('https://o.test/pptx_wasm_bg.wasm');
    expect(getOfficeWasmUrl('docx', { officeWasmUrl: { pptx: 'https://o.test/p.wasm' } })).toBeUndefined();
    expect(getOfficeWasmUrl('xlsx')).toBeUndefined();
  });
});
