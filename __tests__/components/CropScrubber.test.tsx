jest.mock("@ptomasroos/react-native-multi-slider", () => {
  const { View } = require("react-native");
  const React = require("react");
  const MockSlider = (props: any) =>
    React.createElement(View, {
      testID: "multi-slider",
      ...props,
    });
  MockSlider.displayName = "MultiSlider";
  return { __esModule: true, default: MockSlider };
});

import React from "react";
import { render } from "@testing-library/react-native";
import CropScrubber from "../../components/CropScrubber";

describe("CropScrubber", () => {
  const defaultProps = {
    duration: 30,
    onChange: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders without crashing", () => {
    const { toJSON } = render(
      React.createElement(CropScrubber, defaultProps)
    );
    expect(toJSON()).toBeTruthy();
  });

  it("displays initial start and end labels", () => {
    const { getByText } = render(
      React.createElement(CropScrubber, defaultProps)
    );
    expect(getByText(/Start: 0\.0s/)).toBeTruthy();
    expect(getByText(/End: 30\.0s/)).toBeTruthy();
  });

  it("renders the MultiSlider component", () => {
    const { getByTestId } = render(
      React.createElement(CropScrubber, defaultProps)
    );
    expect(getByTestId("multi-slider")).toBeTruthy();
  });

  it("passes correct min/max/step to slider", () => {
    const { getByTestId } = render(
      React.createElement(CropScrubber, defaultProps)
    );
    const slider = getByTestId("multi-slider");
    expect(slider.props.min).toBe(0);
    expect(slider.props.max).toBe(30);
    expect(slider.props.step).toBe(0.1);
  });

  it("passes initial values to slider", () => {
    const { getByTestId } = render(
      React.createElement(CropScrubber, defaultProps)
    );
    const slider = getByTestId("multi-slider");
    expect(slider.props.values).toEqual([0, 30]);
  });

  it("renders with different duration", () => {
    const { getByText } = render(
      React.createElement(CropScrubber, { ...defaultProps, duration: 60 })
    );
    expect(getByText(/End: 60\.0s/)).toBeTruthy();
  });

  it("renders with short duration", () => {
    const { getByText } = render(
      React.createElement(CropScrubber, { ...defaultProps, duration: 5 })
    );
    expect(getByText(/Start: 0\.0s/)).toBeTruthy();
    expect(getByText(/End: 5\.0s/)).toBeTruthy();
  });

  it("calls onChange when slider values change", () => {
    const onChange = jest.fn();
    const { getByTestId } = render(
      React.createElement(CropScrubber, { duration: 30, onChange })
    );

    const slider = getByTestId("multi-slider");
    slider.props.onValuesChange([5, 20]);

    expect(onChange).toHaveBeenCalledWith(5, 20);
  });

  it("does not call onChange when less than 2 values", () => {
    const onChange = jest.fn();
    const { getByTestId } = render(
      React.createElement(CropScrubber, { duration: 30, onChange })
    );

    const slider = getByTestId("multi-slider");
    slider.props.onValuesChange([5]);

    expect(onChange).not.toHaveBeenCalled();
  });
});
