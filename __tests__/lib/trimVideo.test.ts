import { Platform } from "react-native";

jest.mock("expo-file-system/legacy", () => ({
  cacheDirectory: "file:///cache/",
  documentDirectory: "file:///documents/",
  copyAsync: jest.fn().mockResolvedValue(undefined),
  deleteAsync: jest.fn().mockResolvedValue(undefined),
  getInfoAsync: jest.fn().mockResolvedValue({ exists: true, size: 1024 }),
}));

jest.mock("expo-media-library", () => ({
  requestPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
  createAssetAsync: jest.fn().mockResolvedValue({
    uri: "content://media/video/123",
    localUri: "file:///local/video.mp4",
  }),
}));

jest.mock("expo-trim-video", () => ({
  trimVideo: jest.fn().mockResolvedValue({
    uri: "file:///cache/trimmed_output.mp4",
  }),
}));

import * as FileSystem from "expo-file-system/legacy";
import * as MediaLibrary from "expo-media-library";
import { trimVideo } from "expo-trim-video";
import { trimVideoFile } from "../../lib/trimVideo";

beforeEach(() => {
  jest.clearAllMocks();
});

describe("trimVideoFile", () => {
  it("throws when URI is empty", async () => {
    await expect(trimVideoFile("", 0, 5)).rejects.toThrow(
      "URI is required (empty)"
    );
  });

  it("calls trimVideo with correct parameters on iOS", async () => {
    Platform.OS = "ios";

    const inputUri = "file:///videos/my-video.mp4";
    (trimVideo as jest.Mock).mockResolvedValueOnce({
      uri: "file:///cache/trimmed_output.mp4",
    });

    const result = await trimVideoFile(inputUri, 2, 8);

    expect(trimVideo).toHaveBeenCalledWith({
      uri: inputUri,
      start: 2,
      end: 8,
    });
    expect(result).toBe("file:///cache/trimmed_output.mp4");
  });

  it("converts URI through ensureContentUri on Android", async () => {
    Platform.OS = "android";

    const inputUri = "file:///videos/android-video.mp4";
    (MediaLibrary.requestPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: true,
    });
    (FileSystem.copyAsync as jest.Mock).mockResolvedValueOnce(undefined);
    (MediaLibrary.createAssetAsync as jest.Mock).mockResolvedValueOnce({
      uri: "content://media/video/456",
      localUri: null,
    });
    (trimVideo as jest.Mock).mockResolvedValueOnce({
      uri: "file:///cache/trimmed_android.mp4",
    });

    const result = await trimVideoFile(inputUri, 1, 4);

    expect(MediaLibrary.requestPermissionsAsync).toHaveBeenCalled();
    expect(FileSystem.copyAsync).toHaveBeenCalledWith({
      from: inputUri,
      to: expect.stringMatching(/^file:\/\/\/cache\/temp_\d+\.mp4$/),
    });
    expect(MediaLibrary.createAssetAsync).toHaveBeenCalled();
    expect(trimVideo).toHaveBeenCalledWith({
      uri: "content://media/video/456",
      start: 1,
      end: 4,
    });
    expect(result).toBe("file:///cache/trimmed_android.mp4");
  });

  it("falls back to original URI when Android permission is denied", async () => {
    Platform.OS = "android";

    const inputUri = "file:///videos/no-perm.mp4";
    (MediaLibrary.requestPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: false,
    });
    (trimVideo as jest.Mock).mockResolvedValueOnce({
      uri: "file:///cache/trimmed_fallback.mp4",
    });

    const result = await trimVideoFile(inputUri, 0, 3);

    expect(trimVideo).toHaveBeenCalledWith({
      uri: inputUri,
      start: 0,
      end: 3,
    });
    expect(result).toBe("file:///cache/trimmed_fallback.mp4");
  });

  it("falls back to original URI when ensureContentUri throws", async () => {
    Platform.OS = "android";

    const inputUri = "file:///videos/error.mp4";
    (MediaLibrary.requestPermissionsAsync as jest.Mock).mockRejectedValueOnce(
      new Error("Permission error")
    );
    (trimVideo as jest.Mock).mockResolvedValueOnce({
      uri: "file:///cache/trimmed_error_fallback.mp4",
    });

    const result = await trimVideoFile(inputUri, 0, 5);

    expect(trimVideo).toHaveBeenCalledWith({
      uri: inputUri,
      start: 0,
      end: 5,
    });
    expect(result).toBe("file:///cache/trimmed_error_fallback.mp4");
  });

  it("throws when trimVideo returns no URI", async () => {
    Platform.OS = "ios";

    const inputUri = "file:///videos/bad.mp4";
    (trimVideo as jest.Mock).mockResolvedValueOnce({ uri: null });

    await expect(trimVideoFile(inputUri, 0, 5)).rejects.toThrow(
      "Trim returned no uri"
    );
  });

  it("throws when trimVideo returns undefined result", async () => {
    Platform.OS = "ios";

    const inputUri = "file:///videos/undefined.mp4";
    (trimVideo as jest.Mock).mockResolvedValueOnce(undefined);

    await expect(trimVideoFile(inputUri, 0, 5)).rejects.toThrow(
      "Trim returned no uri"
    );
  });

  it("uses asset.localUri when asset.uri is falsy on Android", async () => {
    Platform.OS = "android";

    const inputUri = "file:///videos/localuri-only.mp4";
    (MediaLibrary.requestPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: true,
    });
    (FileSystem.copyAsync as jest.Mock).mockResolvedValueOnce(undefined);
    (MediaLibrary.createAssetAsync as jest.Mock).mockResolvedValueOnce({
      uri: null,
      localUri: "file:///local/fallback.mp4",
    });
    (trimVideo as jest.Mock).mockResolvedValueOnce({
      uri: "file:///cache/trimmed_localuri.mp4",
    });

    const result = await trimVideoFile(inputUri, 0, 5);

    expect(trimVideo).toHaveBeenCalledWith({
      uri: "file:///local/fallback.mp4",
      start: 0,
      end: 5,
    });
    expect(result).toBe("file:///cache/trimmed_localuri.mp4");
  });

  it("passes through start=0 and end=0 correctly", async () => {
    Platform.OS = "ios";

    (trimVideo as jest.Mock).mockResolvedValueOnce({
      uri: "file:///cache/zero.mp4",
    });

    const result = await trimVideoFile("file:///video.mp4", 0, 0);

    expect(trimVideo).toHaveBeenCalledWith({
      uri: "file:///video.mp4",
      start: 0,
      end: 0,
    });
    expect(result).toBe("file:///cache/zero.mp4");
  });
});
