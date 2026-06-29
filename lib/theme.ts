/** Centralised colour tokens used across the app. */
export const colors = {
  background: "#0f0f0f",
  card: "#1e1e1e",
  border: "#3f3f46",
  primary: "#ef4444",
  accent: "#0b84ff",
  success: "#10b981",
  white: "#ffffff",
  textPrimary: "#ffffff",
  textSecondary: "#9ca3af",
  textMuted: "#6b7280",
  textGray: "gray",
  overlay: "rgba(0,0,0,0.5)",
  black: "#000000",
  disabled: "#9ca3af",
  sliderUnselected: "#555555",
} as const;

/** Reusable spacing / sizing values. */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 20,
} as const;
