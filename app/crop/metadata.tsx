import React from "react";
import "react-native-get-random-values";
import { View, Text, TextInput, TouchableOpacity, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { v4 as uuidv4 } from "uuid";
import { addVideo } from "../../lib/videoStorage";
import { commonStyles } from "../../lib/styles";
import { colors, spacing } from "../../lib/theme";

export default function MetadataStep() {
  const { uri } = useLocalSearchParams<{ uri: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");

  const saveVideoMutation = useMutation({
    mutationFn: addVideo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["videos"] });
      Alert.alert("Saved", "Video added to list!");
      router.replace("/");
    },
  });

  const handleCrop = async () => {
    if (!uri) return Alert.alert("No video selected");

    saveVideoMutation.mutate({
      id: uuidv4(),
      name: name || "Untitled Video",
      description,
      fileUri: uri,
      durationSeconds: 5,
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <View style={commonStyles.screen}>
      <Text style={commonStyles.title}>Metadata & Crop</Text>

      <TextInput
        placeholder="Name"
        placeholderTextColor={colors.textSecondary}
        value={name}
        onChangeText={setName}
        style={[commonStyles.input, { marginTop: spacing.md }]}
      />

      <TextInput
        placeholder="Description"
        placeholderTextColor={colors.textSecondary}
        value={description}
        onChangeText={setDescription}
        style={[commonStyles.input, { marginTop: spacing.sm, height: 100 }]}
        multiline
      />

      <TouchableOpacity onPress={handleCrop} style={commonStyles.button}>
        <Text style={commonStyles.buttonText}>Save Metadata</Text>
      </TouchableOpacity>
    </View>
  );
}
