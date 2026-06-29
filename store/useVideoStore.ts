// app/api/videoApi.ts
import { useQueryClient, useMutation } from '@tanstack/react-query';
import * as FileSystem from 'expo-file-system';
import * as TrimVideo from 'expo-trim-video';



export function useTrimVideo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      uri,
      start,
      end,
    }: {
      uri: string;
      start: number;
      end: number;
    }) => {
      const fs = FileSystem as any;
      const cacheDir = fs.cacheDirectory || fs.documentDirectory;
      if (!cacheDir) {
        throw new Error("No cache or document directory available for trimming.");
      }
      const outputUri = `${cacheDir}trimmed_${Date.now()}.mp4`;

      await (TrimVideo as any).trim(uri, { start, end, outputUri });

      return { fileUri: outputUri };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videos'] });
    },
    onError: (err) => {
      console.error("Trim mutation failed:", err);
    },
  });
}
