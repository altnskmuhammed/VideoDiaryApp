jest.mock("expo-file-system", () => ({
  cacheDirectory: "file:///cache/",
  documentDirectory: "file:///documents/",
}));

jest.mock("expo-trim-video", () => ({
  trimVideo: jest.fn().mockResolvedValue({ uri: "file:///cache/trimmed.mp4" }),
  trim: jest.fn().mockResolvedValue(undefined),
}));

import React from "react";
import { renderHook, act } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as TrimVideo from "expo-trim-video";
import { useTrimVideo } from "../../store/useVideoStore";

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children);
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("useTrimVideo", () => {
  it("returns a mutation object with mutate and mutateAsync", () => {
    const { result } = renderHook(() => useTrimVideo(), {
      wrapper: createWrapper(),
    });

    expect(result.current.mutate).toBeDefined();
    expect(result.current.mutateAsync).toBeDefined();
    expect(result.current.isIdle).toBe(true);
  });

  it("calls TrimVideo.trim with correct params and returns fileUri", async () => {
    (TrimVideo as any).trim = jest.fn().mockResolvedValue(undefined);

    const { result } = renderHook(() => useTrimVideo(), {
      wrapper: createWrapper(),
    });

    let trimResult: any;
    await act(async () => {
      trimResult = await result.current.mutateAsync({
        uri: "file:///input.mp4",
        start: 1,
        end: 5,
      });
    });

    expect((TrimVideo as any).trim).toHaveBeenCalledWith(
      "file:///input.mp4",
      expect.objectContaining({
        start: 1,
        end: 5,
        outputUri: expect.stringContaining("trimmed_"),
      })
    );
    expect(trimResult).toEqual({
      fileUri: expect.stringContaining("trimmed_"),
    });
  });

  it("constructs output URI using cacheDirectory", async () => {
    (TrimVideo as any).trim = jest.fn().mockResolvedValue(undefined);

    const { result } = renderHook(() => useTrimVideo(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.mutateAsync({
        uri: "file:///input.mp4",
        start: 0,
        end: 10,
      });
    });

    const callArgs = (TrimVideo as any).trim.mock.calls[0];
    const outputUri = callArgs[1].outputUri;
    expect(outputUri).toMatch(/^file:\/\/\/cache\/trimmed_\d+\.mp4$/);
  });

  it("calls onError path when trim fails", async () => {
    (TrimVideo as any).trim = jest
      .fn()
      .mockRejectedValue(new Error("Trim failed"));

    const { result } = renderHook(() => useTrimVideo(), {
      wrapper: createWrapper(),
    });

    let caughtError: Error | null = null;
    await act(async () => {
      try {
        await result.current.mutateAsync({
          uri: "file:///bad.mp4",
          start: 0,
          end: 5,
        });
      } catch (e) {
        caughtError = e as Error;
      }
    });

    expect(caughtError).toBeDefined();
    expect(caughtError!.message).toBe("Trim failed");
  });

  it("invalidates videos query on success", async () => {
    (TrimVideo as any).trim = jest.fn().mockResolvedValue(undefined);

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const invalidateSpy = jest.spyOn(queryClient, "invalidateQueries");

    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(QueryClientProvider, { client: queryClient }, children);

    const { result } = renderHook(() => useTrimVideo(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({
        uri: "file:///input.mp4",
        start: 0,
        end: 5,
      });
    });

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["videos"] });
  });
});
