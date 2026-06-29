import React from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { VideoView, useVideoPlayer } from "expo-video";
import CropScrubber from "../../components/CropScrubber";
import { trimVideoFile } from "../../lib/trimVideo";
import { commonStyles } from "../../lib/styles";
import { colors } from "../../lib/theme";

export default function TrimStep() {
  const { uri } = useLocalSearchParams<{ uri: string }>();
  const router = useRouter();
  const player = useVideoPlayer(uri || "", (p) => (p.loop = false));
  const [start, setStart] = React.useState(0);
  const [end, setEnd] = React.useState(5);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const handleTrim = async () => {
    if (!uri) return Alert.alert("Error", "Video URI not found");

    setLoading(true);
    try {
      const trimmedUri = await trimVideoFile(uri, start, end);
      Alert.alert("Trim complete", `Saved at: ${trimmedUri}`);

      router.push({
        pathname: "/crop/metadata",
        params: { uri: trimmedUri },
      });
    } catch (err) {
      console.error("Trim failed:", err);
      Alert.alert("Trim failed", String(err));
    } finally {
      setLoading(false);
    }
  };

  const togglePlay = () => {
    if (isPlaying) player.pause();
    else player.play();
    setIsPlaying(!isPlaying);
  };

  return (
    <View style={commonStyles.screen}>
      <Text style={commonStyles.title}>Trim Video</Text>

      <View
        style={[commonStyles.videoContainer, { marginTop: 16, height: 220 }]}
      >
        <VideoView style={{ flex: 1 }} player={player} contentFit="cover" />
        <TouchableOpacity
          onPress={togglePlay}
          style={{
            position: "absolute",
            bottom: 16,
            alignSelf: "center",
            backgroundColor: colors.overlay,
            paddingHorizontal: 20,
            paddingVertical: 8,
            borderRadius: 20,
          }}
        >
          <Text style={commonStyles.buttonText}>
            {isPlaying ? "⏸ Pause" : "▶ Play"}
          </Text>
        </TouchableOpacity>
      </View>

      <CropScrubber
        duration={30}
        onChange={(s, e) => {
          setStart(s);
          setEnd(e);
          player.currentTime = s;
        }}
      />

      <TouchableOpacity
        onPress={handleTrim}
        disabled={loading}
        style={[
          commonStyles.button,
          loading && { backgroundColor: colors.disabled },
        ]}
      >
        <Text style={commonStyles.buttonText}>
          {loading ? "Trimming..." : "Trim & Save"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
