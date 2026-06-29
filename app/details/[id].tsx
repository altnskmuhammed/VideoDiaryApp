import React from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { VideoView, createVideoPlayer } from "expo-video";

export default function VideoDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [video, setVideo] = React.useState<any>(null);
  const [player, setPlayer] = React.useState<any>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const loadVideo = async () => {
      try {
        const data = await AsyncStorage.getItem("videos");
        let list: any[] = [];
        if (data) {
          try {
            list = JSON.parse(data);
          } catch {
            setError("Video data is corrupted.");
            return;
          }
        }
        const found = list.find((v: any) => v.id === id);

        if (!found) {
          setError("Video not found.");
          return;
        }

        const newPlayer = createVideoPlayer({ uri: found.fileUri });
        setPlayer(newPlayer);
        setVideo(found);
      } catch (err) {
        console.error("Failed to load video:", err);
        setError("Failed to load video.");
      }
    };

    loadVideo();

    return () => {
      player?.pause();
      player?.unload();
    };
  }, [id]);

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0f0f0f", padding: 16 }}>
        <Text style={{ color: "#ef4444", fontSize: 16, marginBottom: 16 }}>{error}</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: "#0b84ff" }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!video || !player) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0f0f0f" }}>
        <Text style={{ color: "gray" }}>Loading video...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#0f0f0f", padding: 16 }}>
      <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 16 }}>
        <Text style={{ color: "#ef4444" }}>← Back</Text>
      </TouchableOpacity>

      <Text style={{ color: "white", fontSize: 20, fontWeight: "bold", marginBottom: 8 }}>
        {video.name}
      </Text>
      <Text style={{ color: "gray", marginBottom: 16 }}>{video.description}</Text>

      <View
        style={{
          width: "100%",
          height: 240,
          borderRadius: 12,
          overflow: "hidden",
          backgroundColor: "black",
        }}
      >
        <VideoView
          player={player}
          nativeControls
          style={{ width: "100%", height: "100%" }}
        />
      </View>
    </View>
  );
}
