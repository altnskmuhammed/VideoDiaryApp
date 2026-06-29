export const useRouter = jest.fn(() => ({
  push: jest.fn(),
  replace: jest.fn(),
  back: jest.fn(),
}));

export const useLocalSearchParams = jest.fn(() => ({}));

export const Link = ({ children, ...props }: any) => {
  const React = require("react");
  return React.createElement("View", props, children);
};

export const Stack = ({ children }: any) => {
  const React = require("react");
  return React.createElement("View", null, children);
};

export const Slot = () => {
  const React = require("react");
  return React.createElement("View");
};
