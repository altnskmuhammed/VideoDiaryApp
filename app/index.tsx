import React from "react";
import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { getVideos } from "../lib/videoStorage";
import { commonStyles } from "../lib/styles";
import { colors } from "../lib/theme";

export default function VideoList() {
  const router = useRouter();
  const { data: videos = [] } = useQuery({
    queryKey: ["videos"],
    queryFn: getVideos,
  });

  return (
    <View style={commonStyles.screen}>
      <Text style={[commonStyles.title, { marginBottom: 16 }]}>
        🎬 My Video Diary
      </Text>

      <TouchableOpacity
        onPress={() => router.push("/crop")}
        style={[commonStyles.button, { marginTop: 0, marginBottom: 16 }]}
      >
        <Text style={commonStyles.buttonText}>+ Add Video</Text>
      </TouchableOpacity>

      <FlatList
        data={videos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => router.push(`/details/${item.id}`)}
            style={commonStyles.card}
          >
            <Text style={{ color: colors.textPrimary, fontSize: 16 }}>
              {item.name}
            </Text>
            <Text style={{ color: colors.textGray, fontSize: 12 }}>
              {item.description}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text
            style={{
              color: colors.textGray,
              textAlign: "center",
              marginTop: 40,
            }}
          >
            No videos yet. Add one!
          </Text>
        }
      />
    </View>
  );
}
