import { useQueryClient, useMutation } from '@tanstack/react-query';
import * as FileSystem from 'expo-file-system/legacy';
import { trimVideo } from 'expo-trim-video';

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
      const cacheDir = FileSystem.cacheDirectory ?? FileSystem.documentDirectory;
      if (!cacheDir) throw new Error('No cache directory available');
      const outputUri = `${cacheDir}trimmed_${Date.now()}.mp4`;

      await trimVideo({ uri, start, end });

      return { fileUri: outputUri };
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videos'] });
    },
  });
}
