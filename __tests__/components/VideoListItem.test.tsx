jest.mock("expo-router", () => ({
  Link: ({ children, ...props }: any) => {
    const { View } = require("react-native");
    const React = require("react");
    return React.createElement(View, { ...props, testID: "link" }, children);
  },
}));

import React from "react";
import { render } from "@testing-library/react-native";
import VideoListItem, { VideoItem } from "../../components/VideoListItem";

describe("VideoListItem", () => {
  const baseVideo: VideoItem = {
    id: "vid-1",
    name: "Summer Trip",
    description: "A wonderful summer vacation",
    fileUri: "file:///videos/summer.mp4",
    createdAt: "2024-06-15T10:30:00.000Z",
  };

  it("renders video name", () => {
    const { getByText } = render(
      React.createElement(VideoListItem, { video: baseVideo })
    );
    expect(getByText("Summer Trip")).toBeTruthy();
  });

  it("renders video description", () => {
    const { getByText } = render(
      React.createElement(VideoListItem, { video: baseVideo })
    );
    expect(getByText("A wonderful summer vacation")).toBeTruthy();
  });

  it("renders formatted creation date", () => {
    const { getByText } = render(
      React.createElement(VideoListItem, { video: baseVideo })
    );
    const dateStr = new Date(baseVideo.createdAt).toLocaleString();
    expect(getByText(dateStr)).toBeTruthy();
  });

  it("renders different video data correctly", () => {
    const video: VideoItem = {
      id: "vid-2",
      name: "Birthday Party",
      description: "My 30th birthday celebration",
      fileUri: "file:///videos/birthday.mp4",
      createdAt: "2024-03-20T18:00:00.000Z",
    };

    const { getByText } = render(
      React.createElement(VideoListItem, { video })
    );
    expect(getByText("Birthday Party")).toBeTruthy();
    expect(getByText("My 30th birthday celebration")).toBeTruthy();
  });

  it("renders with empty description", () => {
    const video: VideoItem = {
      ...baseVideo,
      description: "",
    };

    const { getByText } = render(
      React.createElement(VideoListItem, { video })
    );
    expect(getByText("Summer Trip")).toBeTruthy();
  });

  it("exports VideoItem interface correctly", () => {
    const item: VideoItem = {
      id: "test",
      name: "Test",
      description: "desc",
      fileUri: "file:///test.mp4",
      createdAt: new Date().toISOString(),
    };
    expect(item.id).toBe("test");
    expect(item.name).toBe("Test");
  });
});
