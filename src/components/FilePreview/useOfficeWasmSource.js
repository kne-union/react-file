import { useMemo } from 'react';
import { usePreset } from '@kne/global-context';

// 与各 @extend-ai 包 dist 下的 wasm 产物文件名一致
const OFFICE_WASM_FILES = {
  docx: 'docx_wasm_bg.wasm',
  xlsx: 'duke_sheets_wasm_bg.wasm',
  pptx: 'pptx_wasm_bg.wasm'
};

// 字符串按模板拼接（{type} / {file}，不含占位符时视为目录），对象按类型强制指定
export const resolveOfficeWasmUrl = (officeWasmUrl, type) => {
  if (!officeWasmUrl) {
    return;
  }
  if (typeof officeWasmUrl === 'object') {
    return officeWasmUrl[type];
  }
  const file = OFFICE_WASM_FILES[type];
  if (/\{(type|file)\}/.test(officeWasmUrl)) {
    return officeWasmUrl.replace(/\{type\}/g, type).replace(/\{file\}/g, file);
  }
  return `${officeWasmUrl.replace(/\/+$/, '')}/${file}`;
};

// 优先级：单独指定的 url > officeWasmUrl；均未配置时使用宿主打包器产出的 wasm
export const getOfficeWasmUrl = (type, { url, officeWasmUrl } = {}) => url || resolveOfficeWasmUrl(officeWasmUrl, type);

const useOfficeWasmSource = (type, setWasmSource, { officeWasmUrl, apis: propsApis, url } = {}) => {
  const { apis: baseApis } = usePreset();
  const apis = Object.assign({}, baseApis, propsApis);
  const wasmUrl = getOfficeWasmUrl(type, { url, officeWasmUrl: officeWasmUrl || apis.file?.officeWasmUrl });

  // 渲染阶段同步设置：子组件 viewer 的 effect 先于本组件执行，放在 effect 里可能在解析开始后才生效
  useMemo(() => {
    if (wasmUrl) {
      setWasmSource(wasmUrl);
    }
  }, [wasmUrl, setWasmSource]);
};

export default useOfficeWasmSource;
