import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { VideoView, createVideoPlayer } from "expo-video";
import { getVideoById, VideoRecord } from "../../lib/videoStorage";
import { commonStyles } from "../../lib/styles";
import { colors } from "../../lib/theme";

export default function VideoDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [video, setVideo] = React.useState<VideoRecord | null>(null);
  const [player, setPlayer] = React.useState<ReturnType<
    typeof createVideoPlayer
  > | null>(null);

  React.useEffect(() => {
    const loadVideo = async () => {
      if (!id) return;
      const found = await getVideoById(id);

      if (found) {
        const newPlayer = createVideoPlayer({ uri: found.fileUri });
        setPlayer(newPlayer);
        setVideo(found);
      }
    };

    loadVideo();

    return () => {
      player?.pause();
    };
  }, [id]);

  if (!video || !player) {
    return (
      <View style={commonStyles.centered}>
        <Text style={{ color: colors.textGray }}>Loading video...</Text>
      </View>
    );
  }

  return (
    <View style={commonStyles.screen}>
      <TouchableOpacity
        onPress={() => router.back()}
        style={{ marginBottom: 16 }}
      >
        <Text style={{ color: colors.primary }}>← Back</Text>
      </TouchableOpacity>

      <Text style={[commonStyles.title, { marginBottom: 8 }]}>
        {video.name}
      </Text>
      <Text style={{ color: colors.textGray, marginBottom: 16 }}>
        {video.description}
      </Text>

      <View style={[commonStyles.videoContainer, { height: 240 }]}>
        <VideoView
          player={player}
          nativeControls
          style={{ width: "100%", height: "100%" }}
        />
      </View>
    </View>
  );
}
