import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button, Tooltip } from 'antd';
import { CompressOutlined, OneToOneOutlined } from '@ant-design/icons';
import useRefCallback from '@kne/use-ref-callback';
import classnames from 'classnames';
import style from './style.module.scss';
import withLocale from '../../withLocale';
import { useIntl } from '@kne/react-intl';
import { useImageToolbar } from './imageToolbarContext';

const VideoPreviewInner = ({ url, maxWidth, origin, controls = true, getElement, className, onLoadedMetadata, ...props }) => {
  const { formatMessage } = useIntl();
  const ref = useRef(null);
  const getElementCallback = useRefCallback(getElement);
  const toolbarContext = useImageToolbar();
  const [fit, setFit] = useState(true);
  const [naturalSize, setNaturalSize] = useState(null);
  useEffect(() => {
    getElementCallback(ref.current);
  }, [getElementCallback]);
  useEffect(() => {
    setFit(true);
    setNaturalSize(null);
  }, [url]);
  if (origin) {
    return <video controls={controls} {...props} onLoadedMetadata={onLoadedMetadata} className={className} src={url} ref={ref} />;
  }
  if (!toolbarContext) {
    return (
      <div
        className={classnames(className, style['container'])}
        style={{
          maxWidth
        }}
      >
        <div className={style['video-inner']}>
          <video controls={controls} {...props} onLoadedMetadata={onLoadedMetadata} src={url} ref={ref} />
        </div>
      </div>
    );
  }

  const handleLoadedMetadata = e => {
    const { videoWidth, videoHeight } = e.currentTarget;
    setNaturalSize(videoWidth > 0 && videoHeight > 0 ? { width: videoWidth, height: videoHeight } : null);
    onLoadedMetadata && onLoadedMetadata(e);
  };

  const actions = [
    { key: 'originalSize', icon: <OneToOneOutlined />, disabled: !fit || !naturalSize, onClick: () => setFit(false) },
    { key: 'fitSize', icon: <CompressOutlined />, disabled: fit, onClick: () => setFit(true) }
  ];

  const toolbar = (
    <div className={style['image-toolbar']}>
      <div className={style['image-toolbar-group']}>
        {actions.map(({ key, icon, disabled, onClick }) => (
          <Tooltip key={key} title={formatMessage({ id: `FilePreview.${key}` })}>
            <Button type="text" size="small" shape="circle" icon={icon} disabled={disabled} onClick={onClick} />
          </Tooltip>
        ))}
      </div>
    </div>
  );

  const originalMode = !fit && naturalSize;

  return (
    <div className={classnames(className, style['container'], style['video-viewer'])}>
      {toolbarContext.container ? createPortal(toolbar, toolbarContext.container) : null}
      <div className={classnames(style['video-stage'], originalMode && style['video-stage-original'])}>
        <video controls={controls} {...props} onLoadedMetadata={handleLoadedMetadata} src={url} ref={ref} style={originalMode ? { width: naturalSize.width, height: naturalSize.height } : undefined} />
      </div>
    </div>
  );
};

const VideoPreview = withLocale(VideoPreviewInner);

export { VideoPreviewInner };
export default VideoPreview;
