import merge from 'lodash/merge';
import { preset as fileTypePreset } from '@kne/react-file-type';
import './components/FilePreview/previewMapping';
import { globalParams } from './globalParams';

const preset = ({ fileType, ...props } = {}) => {
  if (fileType) {
    fileTypePreset(fileType);
  }
  const next = merge({}, globalParams, props);
  merge(globalParams, props);
  return next;
};

export { globalParams };
export default preset;
