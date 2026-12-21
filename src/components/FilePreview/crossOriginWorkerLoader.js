// react-docx / react-pptx / react-xlsx 都用 new Worker(new URL('./xxx-worker.js', import.meta.url)) 创建解析 worker，
// 宿主把打包产物放到 CDN 时 worker 地址跨域，浏览器会直接拒绝构造（SecurityError）。
// 与 pdf.js 处理跨域 workerSrc 一致：改用同源 blob worker 再加载原地址，同源 worker 不受影响
const isCrossOrigin = scriptUrl => {
  try {
    return new URL(String(scriptUrl), window.location.href).origin !== window.location.origin;
  } catch (e) {
    return false;
  }
};

// 经典 worker（webpack 产物）：importScripts 允许跨域；webpack 按 self.location 推算 publicPath，
// 在 blob 里会指向页面域名，需先改成原地址，后续 chunk / wasm 才能从 CDN 加载
const createClassicWorkerCode = url => `Object.defineProperty(self, 'location', { value: new URL(${JSON.stringify(url)}), configurable: true });
importScripts(${JSON.stringify(url)});`;

// module worker：import() 是异步的，模块加载完成前收到的消息会被丢弃，必须先暂存再补发
const createModuleWorkerCode = url => `const queue = [];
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

export const installCrossOriginWorkerLoader = () => {
  if (typeof window === 'undefined' || typeof window.Worker !== 'function' || window.Worker.isCrossOriginWorkerLoader) {
    return;
  }
  const NativeWorker = window.Worker;

  class CrossOriginWorker extends NativeWorker {
    constructor(scriptUrl, options) {
      if (isCrossOrigin(scriptUrl)) {
        const url = new URL(String(scriptUrl), window.location.href).href;
        const code = options?.type === 'module' ? createModuleWorkerCode(url) : createClassicWorkerCode(url);
        super(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })), options);
      } else {
        super(scriptUrl, options);
      }
    }
  }
  CrossOriginWorker.isCrossOriginWorkerLoader = true;

  window.Worker = CrossOriginWorker;
};
