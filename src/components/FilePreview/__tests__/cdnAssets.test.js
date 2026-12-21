import { CDN_PACKAGES, DEFAULT_CDN_URL, getCdnPackageUrl } from '../cdnAssets';
import pkg from '../../../../package.json';
import reactPdfPkg from 'react-pdf/package.json';

describe('cdnAssets', () => {
  it('keeps package versions in sync with package.json dependencies', () => {
    Object.values(CDN_PACKAGES).forEach(({ name, version }) => {
      expect(pkg.dependencies[name].replace(/^\^|^~/, '')).toBe(version);
    });
  });

  it('pins pdfjs-dist to the exact version react-pdf depends on', () => {
    expect(pkg.dependencies['react-pdf']).toBe(reactPdfPkg.version);
    expect(pkg.dependencies['pdfjs-dist']).toBe(reactPdfPkg.dependencies['pdfjs-dist']);
  });

  it('uses the default jsdelivr template when cdnUrl is empty', () => {
    expect(DEFAULT_CDN_URL).toBe('https://cdn.jsdelivr.net/npm/{name}@{version}');
    expect(getCdnPackageUrl(undefined, CDN_PACKAGES.iframeResizer, 'dist/contentWindow.js')).toBe('https://cdn.jsdelivr.net/npm/@kne/iframe-resizer@0.1.3/dist/contentWindow.js');
    expect(getCdnPackageUrl('', { name: 'pdfjs-dist', version: '5.4.296' })).toBe('https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.296');
  });

  it('fills {name} and {version} in the configured template', () => {
    expect(getCdnPackageUrl('https://cdn.test/components/{name}/{version}/', CDN_PACKAGES.iframeResizer, 'dist/contentWindow.js')).toBe('https://cdn.test/components/@kne/iframe-resizer/0.1.3/dist/contentWindow.js');
    expect(getCdnPackageUrl('https://cdn.test/components/{name}/{version}', { name: 'pdfjs-dist', version: '5.4.296' })).toBe('https://cdn.test/components/pdfjs-dist/5.4.296');
    expect(getCdnPackageUrl('https://unpkg.test/{name}@{version}', { name: 'pdfjs-dist', version: '5.4.296' }, 'cmaps/')).toBe('https://unpkg.test/pdfjs-dist@5.4.296/cmaps/');
  });
});
