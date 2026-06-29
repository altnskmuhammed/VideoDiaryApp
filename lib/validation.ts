import { z } from "zod";

export const VideoMetadataSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be 100 characters or less"),
  description: z
    .string()
    .max(500, "Description must be 500 characters or less")
    .default(""),
});

export const VideoItemSchema = z.object({
  id: z.string().uuid(),
  name: z.string().max(100),
  description: z.string().max(500),
  fileUri: z.string().min(1),
  durationSeconds: z.number().nonnegative(),
  createdAt: z.string().datetime(),
});

export const VideoListSchema = z.array(VideoItemSchema);

/**
 * Safely parse JSON from AsyncStorage, returning a fallback on failure
 * instead of crashing the app.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function safeJsonParse(data: string | null, fallback: any[]): any[] {
  if (data === null) return fallback;
  try {
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
}
