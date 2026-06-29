import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { useRouter } from "expo-router";
import { commonStyles } from "../../lib/styles";
import { colors } from "../../lib/theme";

export default function CropStart() {
  const router = useRouter();
  const [videoUri, setVideoUri] = React.useState<string | null>(null);

  const pickVideo = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "video/*",
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        setVideoUri(file.uri);
        console.log(file.uri);
      } else {
        console.log("User cancelled");
      }
    } catch (err) {
      console.error("Error picking video:", err);
    }
  };

  return (
    <View style={commonStyles.screen}>
      <Text style={commonStyles.title}>Select Video</Text>

      <TouchableOpacity
        onPress={pickVideo}
        style={[commonStyles.button, { backgroundColor: colors.accent }]}
      >
        <Text style={commonStyles.buttonText}>Pick a video</Text>
      </TouchableOpacity>

      {videoUri && (
        <>
          <Text style={{ marginTop: 12, color: colors.textPrimary }}>
            Selected: {videoUri}
          </Text>

          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: "/crop/trim",
                params: { uri: videoUri },
              })
            }
            style={[commonStyles.button, { backgroundColor: colors.success }]}
          >
            <Text style={commonStyles.buttonText}>Go to Trim</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}
