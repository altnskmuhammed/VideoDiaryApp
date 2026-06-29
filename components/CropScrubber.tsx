import React from "react";
import { View, Text } from "react-native";
import MultiSlider from "@ptomasroos/react-native-multi-slider";
import { colors, spacing } from "../lib/theme";

interface Props {
  duration: number;
  onChange: (start: number, end: number) => void;
}

export default function CropScrubber({ duration, onChange }: Props) {
  const [values, setValues] = React.useState<[number, number]>([0, duration]);

  const handleChange = (vals: number[]) => {
    if (vals.length === 2) {
      setValues([vals[0], vals[1]]);
      onChange(vals[0], vals[1]);
    }
  };

  return (
    <View style={{ marginTop: spacing.xxl }}>
      <Text
        style={{
          color: colors.textPrimary,
          textAlign: "center",
          marginBottom: spacing.sm,
        }}
      >
        Start: {values[0].toFixed(1)}s — End: {values[1].toFixed(1)}s
      </Text>
      <MultiSlider
        values={values}
        min={0}
        max={duration}
        step={0.1}
        sliderLength={300}
        onValuesChange={handleChange}
        selectedStyle={{ backgroundColor: colors.primary }}
        unselectedStyle={{ backgroundColor: colors.sliderUnselected }}
        markerStyle={{ backgroundColor: colors.primary }}
        containerStyle={{ alignSelf: "center" }}
      />
    </View>
  );
}
