export const requestPermissionsAsync = jest.fn().mockResolvedValue({ granted: true });
export const createAssetAsync = jest.fn().mockResolvedValue({
  uri: "content://media/video/123",
  localUri: "file:///local/video.mp4",
});
export const getAssetsAsync = jest.fn().mockResolvedValue({ assets: [] });
