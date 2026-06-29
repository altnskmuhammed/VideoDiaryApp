import React from "react";

export const SafeAreaProvider = ({ children }: any) =>
  React.createElement("View", null, children);

export const SafeAreaView = ({ children, ...props }: any) =>
  React.createElement("View", props, children);

export const useSafeAreaInsets = jest.fn(() => ({
  top: 0,
  bottom: 0,
  left: 0,
  right: 0,
}));
