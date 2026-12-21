// 运行时从 CDN 加载的静态资源。pdfjs-dist 版本直接取 react-pdf 导出的 pdfjs.version
export const DEFAULT_CDN_URL = 'https://cdn.jsdelivr.net/npm/{name}@{version}';

export const CDN_PACKAGES = {
  iframeResizer: { name: '@kne/iframe-resizer', version: '0.1.3' }
};

// cdnUrl 为包根目录模板，{name} / {version} 替换为包名与版本，再拼接包内路径
export const getCdnPackageUrl = (cdnUrl, { name, version }, path = '') => {
  const base = (cdnUrl || DEFAULT_CDN_URL)
    .replace(/\{name\}/g, name)
    .replace(/\{version\}/g, version)
    .replace(/\/+$/, '');
  return path ? `${base}/${path}` : base;
};
