import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Flex, Spin } from 'antd';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/TextLayer.css';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import style from './style.module.scss';
import useResize from '@kne/use-resize';
import { usePreset } from '@kne/global-context';
import withLocale from '../../withLocale';
import { useIntl } from '@kne/react-intl';
import PreviewShell from './PreviewShell';
import PreviewZoomControls from './PreviewZoomControls';

// 未加载到页面尺寸前，占位按 A4 竖版比例估算高度
const DEFAULT_PAGE_RATIO = Math.SQRT2;
// 提前一屏渲染即将滚入可视区的页面，避免滚动时出现空白
const PAGE_PRELOAD_MARGIN = '100% 0px';

const PdfPreviewInner = p => {
  const { formatMessage } = useIntl();
  const {
    url,
    filename,
    apis: propsApis,
    maxWidth,
    scale: scaleProp,
    rotate,
    renderTextLayer,
    className,
    showHeader = true,
    height = 600,
    pdfjsUrl: pdfjsUrlProps
  } = Object.assign(
    {},
    {
      autoSize: true,
      renderTextLayer: false,
      scale: 100,
      rotate: 0,
      maxWidth: 1200
    },
    p
  );

  const [numPages, setNumPages] = useState(0);
  const [loadedUrl, setLoadedUrl] = useState(null);
  const [zoom, setZoom] = useState(scaleProp);
  const [pageRatios, setPageRatios] = useState({});
  const [activePages, setActivePages] = useState(() => new Set());
  const activeUrlRef = useRef(url);
  const { apis: baseApis } = usePreset();
  const apis = Object.assign({}, baseApis, propsApis);
  const pdfjsUrl = pdfjsUrlProps || apis.file?.pdfjsUrl || 'https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.296';

  useEffect(() => {
    pdfjs.GlobalWorkerOptions.workerSrc = `${pdfjsUrl}/build/pdf.worker.min.mjs`;
  }, [pdfjsUrl]);

  const displayFileName = useMemo(() => filename || url?.split('?')[0]?.split('/').pop() || 'document.pdf', [filename, url]);

  useEffect(() => {
    setZoom(scaleProp);
  }, [scaleProp]);

  useLayoutEffect(() => {
    activeUrlRef.current = url;
    setNumPages(0);
    setLoadedUrl(null);
    setPageRatios({});
    setActivePages(new Set());
  }, [url]);

  const pdfDocumentOptions = useMemo(
    () => ({
      standardFontDataUrl: `${pdfjsUrl}/standard_fonts/`,
      cMapUrl: `${pdfjsUrl}/cmaps/`,
      cMapPacked: true
    }),
    [pdfjsUrl]
  );

  const isDocumentReady = Boolean(url) && loadedUrl === url && numPages > 0;

  const [containerWidth, setContainerWidth] = useState(0);
  const updateContainerWidth = useCallback(
    el => {
      if (!el?.clientWidth) {
        return;
      }

      setContainerWidth(Math.min(el.clientWidth, maxWidth));
    },
    [maxWidth]
  );

  const ref = useResize(updateContainerWidth, { time: 16 });

  const pageWidth = containerWidth ? Math.floor((containerWidth * zoom) / 100) : null;

  const handlePageLoadSuccess = useCallback(
    (index, page) => {
      if (activeUrlRef.current !== url) {
        return;
      }

      const viewport = page.getViewport({ scale: 1, rotation: 0 });
      const ratio = viewport.height / viewport.width;
      setPageRatios(prev => (prev[index] === ratio ? prev : { ...prev, [index]: ratio }));
    },
    [url]
  );

  useEffect(() => {
    const root = ref.current;
    if (!isDocumentReady || !pageWidth || !root) {
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        const indexes = entries.filter(entry => entry.isIntersecting).map(entry => Number(entry.target.dataset.pageIndex));
        if (!indexes.length) {
          return;
        }

        setActivePages(prev => {
          if (indexes.every(index => prev.has(index))) {
            return prev;
          }
          const next = new Set(prev);
          indexes.forEach(index => next.add(index));
          return next;
        });
      },
      { root, rootMargin: PAGE_PRELOAD_MARGIN }
    );

    root.querySelectorAll('[data-page-index]').forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, [ref, isDocumentReady, pageWidth, numPages, url]);

  const getSlotHeight = index => {
    const ratio = pageRatios[index] || pageRatios[0] || DEFAULT_PAGE_RATIO;
    // rotate 与 react-pdf 一致按绝对角度处理，90/270 度时宽高互换
    return Math.floor(pageWidth * (Number(rotate) % 180 === 0 ? ratio : 1 / ratio));
  };

  const toolbarExtra = isDocumentReady ? <span className={style['office-toolbar-meta']}>1 / {numPages}</span> : null;

  return (
    <PreviewShell
      showHeader={showHeader}
      className={className}
      filename={displayFileName}
      extra={toolbarExtra}
      actions={[
        <PreviewZoomControls
          key="zoom"
          zoom={zoom}
          onZoomChange={setZoom}
          disabled={!isDocumentReady}
          onResetZoom={() => setZoom(scaleProp)}
          resetDisabled={Number(zoom) === Number(scaleProp)}
          resetZoomLabel={formatMessage({ id: 'FilePreview.resetZoom' })}
        />
      ]}
      bodyRef={ref}
      bodyClassName={style['pdf-viewer-body']}
      bodyStyle={{ width: '100%', ...(height ? { minHeight: height } : {}) }}
    >
      <Document
        key={url}
        file={url}
        options={pdfDocumentOptions}
        error={formatMessage({ id: 'FilePreview.fileLoadedError' })}
        loading={
          <div className={style['loading']}>
            <Spin />
          </div>
        }
        noData={formatMessage({ id: 'FilePreview.fileNotFoundError' })}
        onLoadSuccess={({ numPages: nextNumPages }) => {
          if (activeUrlRef.current !== url) {
            return;
          }

          setNumPages(nextNumPages);
          setLoadedUrl(url);
        }}
      >
        <Flex vertical gap={8}>
          {isDocumentReady && pageWidth
            ? Array.from(new Array(numPages), (el, index) => (
                <div key={`page_${index}`} data-page-index={index} className={style['pdf-page-slot']} style={{ width: pageWidth, minHeight: getSlotHeight(index) }}>
                  {activePages.has(index) ? (
                    <Page
                      className="preview-item"
                      pageNumber={index + 1}
                      width={pageWidth}
                      rotate={rotate}
                      loading={null}
                      renderAnnotationLayer={false}
                      renderTextLayer={renderTextLayer}
                      onLoadSuccess={page => handlePageLoadSuccess(index, page)}
                      noData={formatMessage({ id: 'FilePreview.pageNotFoundError' })}
                    />
                  ) : null}
                </div>
              ))
            : null}
        </Flex>
      </Document>
    </PreviewShell>
  );
};

const PdfPreview = memo(withLocale(PdfPreviewInner));

export { PdfPreviewInner };
export default PdfPreview;
