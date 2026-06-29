import React from "react";

export const VideoView = (props: any) => React.createElement("View", props);

export const useVideoPlayer = jest.fn((uri: string, cb?: (p: any) => void) => {
  const player = {
    uri,
    loop: false,
    play: jest.fn(),
    pause: jest.fn(),
    currentTime: 0,
    unload: jest.fn(),
  };
  if (cb) cb(player);
  return player;
});

export const createVideoPlayer = jest.fn((source: any) => ({
  uri: typeof source === "string" ? source : source?.uri,
  loop: false,
  play: jest.fn(),
  pause: jest.fn(),
  currentTime: 0,
  unload: jest.fn(),
}));
