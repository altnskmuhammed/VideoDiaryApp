export const trimVideo = jest.fn().mockResolvedValue({
  uri: "file:///cache/trimmed_output.mp4",
});

export const trim = jest.fn().mockResolvedValue(undefined);
