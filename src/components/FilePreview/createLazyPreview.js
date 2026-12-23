import { lazy } from 'react';
import PreviewSuspense from './PreviewSuspense';

const createLazyPreview = loader => {
  const Preview = lazy(loader);
  const LazyPreview = props => (
    <PreviewSuspense>
      <Preview {...props} />
    </PreviewSuspense>
  );
  return LazyPreview;
};

export default createLazyPreview;
