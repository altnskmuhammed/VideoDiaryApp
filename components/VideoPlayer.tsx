import React from "react";
import { View } from "react-native";
import { VideoView, useVideoPlayer } from "expo-video";
import { commonStyles } from "../lib/styles";

export default function VideoPlayer({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
  });

  return (
    <View style={[commonStyles.videoContainer, { height: 220 }]}>
      <VideoView
        style={{ width: "100%", height: "100%" }}
        player={player}
        nativeControls
        contentFit="cover"
      />
    </View>
  );
}
