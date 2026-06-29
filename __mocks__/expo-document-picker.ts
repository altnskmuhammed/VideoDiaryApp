export const getDocumentAsync = jest.fn().mockResolvedValue({
  canceled: false,
  assets: [{ uri: "file:///picked/video.mp4", name: "video.mp4", size: 1024 }],
});
