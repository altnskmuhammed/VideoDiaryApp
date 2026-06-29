
import * as FileSystem from "expo-file-system/legacy";
import * as MediaLibrary from "expo-media-library";
import { trimVideo } from "expo-trim-video";
import { Platform } from "react-native";

async function ensureContentUri(fileUri: string): Promise<string> {
  if (Platform.OS !== "android") return fileUri;

  const perm = await MediaLibrary.requestPermissionsAsync();
  if (!perm.granted) {
    throw new Error(
      "Media library permission is required to process videos on Android."
    );
  }

  const destPath = `${FileSystem.cacheDirectory}temp_${Date.now()}.mp4`;
  try {
    await FileSystem.copyAsync({ from: fileUri, to: destPath });
  } catch (e) {
    throw new Error(
      `Failed to copy video to cache: ${e instanceof Error ? e.message : String(e)}`
    );
  }

  const asset = await MediaLibrary.createAssetAsync(destPath);
  const contentUri = asset.uri;
  if (!contentUri) {
    throw new Error("MediaLibrary returned no URI for the created asset.");
  }
  return contentUri;
}

export async function trimVideoFile(uri: string, start: number, end: number) {
  if (!uri) throw new Error("URI is required (empty)");

  
  const inputUri = await ensureContentUri(uri);

 
  console.log("🎬 trimVideo input =", inputUri);
  const result = await trimVideo({
    uri: inputUri,   
    start,
    end,
  });

  
  console.log("✅ Trim success, output uri =", result?.uri);
  if (!result?.uri) {
    throw new Error("Trim returned no uri");
  }

  

  return result.uri;
}
