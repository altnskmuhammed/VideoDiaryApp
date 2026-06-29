jest.mock("expo-router", () => ({
  useRouter: jest.fn(() => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  })),
  Link: ({ children, ...props }: any) => {
    const { View } = require("react-native");
    const React = require("react");
    return React.createElement(View, props, children);
  },
}));

jest.mock("@react-native-async-storage/async-storage", () => {
  const store: Record<string, string> = {};
  return {
    __esModule: true,
    default: {
      getItem: jest.fn((key: string) => Promise.resolve(store[key] ?? null)),
      setItem: jest.fn((key: string, value: string) => {
        store[key] = value;
        return Promise.resolve();
      }),
      removeItem: jest.fn((key: string) => {
        delete store[key];
        return Promise.resolve();
      }),
      clear: jest.fn(() => {
        Object.keys(store).forEach((k) => delete store[k]);
        return Promise.resolve();
      }),
    },
  };
});

import React from "react";
import { render, waitFor } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AsyncStorage from "@react-native-async-storage/async-storage";
import VideoList from "../../app/index";

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children);
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("VideoList (app/index.tsx)", () => {
  it("renders the title 'My Video Diary'", async () => {
    const { getByText } = render(React.createElement(VideoList), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(getByText(/My Video Diary/)).toBeTruthy();
    });
  });

  it("renders the 'Add Video' button", async () => {
    const { getByText } = render(React.createElement(VideoList), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(getByText("+ Add Video")).toBeTruthy();
    });
  });

  it("shows empty state when no videos stored", async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);

    const { getByText } = render(React.createElement(VideoList), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(getByText("No videos yet. Add one!")).toBeTruthy();
    });
  });

  it("renders video list items from AsyncStorage", async () => {
    const videos = [
      {
        id: "1",
        name: "Beach Day",
        description: "Fun at the beach",
        fileUri: "file:///videos/beach.mp4",
        createdAt: "2024-01-15T10:00:00.000Z",
      },
      {
        id: "2",
        name: "Mountain Hike",
        description: "Hiking adventure",
        fileUri: "file:///videos/hike.mp4",
        createdAt: "2024-01-16T10:00:00.000Z",
      },
    ];
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
      JSON.stringify(videos)
    );

    const { getByText } = render(React.createElement(VideoList), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(getByText("Beach Day")).toBeTruthy();
      expect(getByText("Mountain Hike")).toBeTruthy();
    });
  });

  it("shows descriptions for videos", async () => {
    const videos = [
      {
        id: "1",
        name: "Test Video",
        description: "A test description",
        fileUri: "file:///test.mp4",
        createdAt: "2024-01-01T00:00:00.000Z",
      },
    ];
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
      JSON.stringify(videos)
    );

    const { getByText } = render(React.createElement(VideoList), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(getByText("A test description")).toBeTruthy();
    });
  });

  it("returns empty array when getVideos receives null", async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);

    const { queryByText } = render(React.createElement(VideoList), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(queryByText("No videos yet. Add one!")).toBeTruthy();
    });
  });
});

describe("getVideos (extracted logic)", () => {
  it("parses stored JSON correctly", async () => {
    const videos = [{ id: "1", name: "Test" }];
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
      JSON.stringify(videos)
    );

    const data = await AsyncStorage.getItem("videos");
    const result = data ? JSON.parse(data) : [];
    expect(result).toEqual(videos);
  });

  it("returns empty array for null storage", async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);

    const data = await AsyncStorage.getItem("videos");
    const result = data ? JSON.parse(data) : [];
    expect(result).toEqual([]);
  });
});
