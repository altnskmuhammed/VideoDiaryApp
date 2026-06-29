import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "videos";

export interface VideoRecord {
  id: string;
  name: string;
  description: string;
  fileUri: string;
  durationSeconds?: number;
  createdAt: string;
}

/** Retrieve all saved videos. */
export async function getVideos(): Promise<VideoRecord[]> {
  const data = await AsyncStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

/** Find a single video by id, or `undefined` if missing. */
export async function getVideoById(
  id: string,
): Promise<VideoRecord | undefined> {
  const videos = await getVideos();
  return videos.find((v) => v.id === id);
}

/** Append a new video and persist the updated list. Returns the full list. */
export async function addVideo(
  video: VideoRecord,
): Promise<VideoRecord[]> {
  const videos = await getVideos();
  const updated = [...videos, video];
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}
