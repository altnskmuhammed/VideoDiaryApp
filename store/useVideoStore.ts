import { useQueryClient, useMutation } from "@tanstack/react-query";
import { trimVideoFile } from "../lib/trimVideo";

/**
 * React-Query mutation that trims a video and invalidates the videos cache.
 *
 * Previously this file contained its own trim implementation; it now delegates
 * to the shared `trimVideoFile` helper in lib/trimVideo.ts.
 */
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
      const fileUri = await trimVideoFile(uri, start, end);
      return { fileUri };
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["videos"] });
    },
  });
}
