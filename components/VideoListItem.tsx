import React from "react";
import { Text, TouchableOpacity } from "react-native";
import { Link } from "expo-router";
import { VideoRecord } from "../lib/videoStorage";
import { commonStyles } from "../lib/styles";
import { colors } from "../lib/theme";

export default function VideoListItem({ video }: { video: VideoRecord }) {
  return (
    <Link href={`/details?id=${video.id}`} asChild>
      <TouchableOpacity style={commonStyles.card}>
        <Text
          style={{
            fontWeight: "600",
            color: colors.textPrimary,
            fontSize: 16,
          }}
        >
          {video.name}
        </Text>

        <Text
          numberOfLines={1}
          style={{ color: colors.textSecondary, fontSize: 13 }}
        >
          {video.description}
        </Text>

        <Text
          style={{
            marginTop: 4,
            fontSize: 12,
            color: colors.textMuted,
          }}
        >
          {new Date(video.createdAt).toLocaleString()}
        </Text>
      </TouchableOpacity>
    </Link>
  );
}
