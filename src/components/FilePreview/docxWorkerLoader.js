// react-docx 内部固定 new Worker(new URL('./docx-import-worker.js', import.meta.url))，
// 宿主把打包产物放到 CDN 时 worker 地址跨域，浏览器会直接拒绝构造。
// 与 pdf.js 处理跨域 workerSrc 一致：改用同源 blob module worker，再 import 独立的 worker 文件，
// wasm 按 worker 文件的 import.meta.url 从同一目录加载
const DOCX_IMPORT_WORKER_NAME = 'react-docx-import';

export const DEFAULT_DOCX_WORKER_URL = 'https://cdn.jsdelivr.net/npm/@extend-ai/react-docx@0.14.10/dist/docx-import-worker.js';

let docxWorkerUrl = DEFAULT_DOCX_WORKER_URL;

export const setDocxWorkerUrl = url => {
  docxWorkerUrl = url || DEFAULT_DOCX_WORKER_URL;
};

const isCrossOrigin = scriptUrl => {
  try {
    return new URL(String(scriptUrl), window.location.href).origin !== window.location.origin;
  } catch (e) {
    return false;
  }
};

// worker 模块加载完成前收到的消息会被丢弃，react-docx 构造后立刻 postMessage，必须先暂存再补发
const createBlobWorkerUrl = url => {
  const code = `const queue = [];
const hold = event => queue.push(event.data);
self.addEventListener('message', hold);
import(${JSON.stringify(url)}).then(() => {
  self.removeEventListener('message', hold);
  queue.forEach(data => self.dispatchEvent(new MessageEvent('message', { data })));
}, error => {
  setTimeout(() => {
    throw error;
  });
});`;
  return URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
};

export const installDocxWorkerLoader = () => {
  if (typeof window === 'undefined' || typeof window.Worker !== 'function' || window.Worker.isDocxWorkerLoader) {
    return;
  }
  const NativeWorker = window.Worker;

  class DocxWorker extends NativeWorker {
    static isDocxWorkerLoader = true;

    constructor(scriptUrl, options) {
      if (options?.name === DOCX_IMPORT_WORKER_NAME && isCrossOrigin(scriptUrl)) {
        super(createBlobWorkerUrl(docxWorkerUrl), { ...options, type: 'module' });
      } else {
        super(scriptUrl, options);
      }
    }
  }

  window.Worker = DocxWorker;
};
