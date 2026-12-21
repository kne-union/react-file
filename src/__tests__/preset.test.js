import { preset as fileTypePreset } from '@kne/react-file-type';
import preset, { globalParams } from '../preset';

jest.mock('@kne/react-file-type', () => ({
  __esModule: true,
  default: () => null,
  preset: jest.fn()
}));

describe('preset', () => {
  beforeEach(() => {
    fileTypePreset.mockClear();
  });

  test('fileType 透传给 @kne/react-file-type 的 preset，不写入 globalParams', () => {
    const GlbIcon = () => null;
    preset({ fileType: { icons: { glb: GlbIcon }, alias: { gltf: 'glb' } } });
    expect(fileTypePreset).toHaveBeenCalledWith({ icons: { glb: GlbIcon }, alias: { gltf: 'glb' } });
    expect(globalParams.fileType).toBeUndefined();
  });

  test('未传 fileType 时只合并预览扩展', () => {
    const GlbPreview = () => null;
    preset({ previewExtensions: { glb: 'glb' }, previewMapping: { glb: GlbPreview } });
    expect(fileTypePreset).not.toHaveBeenCalled();
    expect(globalParams.previewExtensions.glb).toBe('glb');
    expect(globalParams.previewMapping.glb).toBe(GlbPreview);
  });
});
