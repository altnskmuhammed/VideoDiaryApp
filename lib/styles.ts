import { StyleSheet, Platform } from "react-native";
import { colors, spacing, radii } from "./theme";

/**
 * Shared styles extracted from duplicated inline style objects
 * found across multiple screens and components.
 */
export const commonStyles = StyleSheet.create({
  /** Full-screen dark container used by every route. */
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
  },

  /** Centred loading / empty-state wrapper. */
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
  },

  /** Large screen title (e.g. "Trim Video", "Select Video"). */
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.textPrimary,
  },

  /** Standard action button (red by default). */
  button: {
    marginTop: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radii.sm,
    alignItems: "center",
  },

  /** White semibold label inside a button. */
  buttonText: {
    color: colors.white,
    fontWeight: "600",
  },

  /** Dark card used for list items, etc. */
  card: {
    backgroundColor: colors.card,
    marginBottom: spacing.sm,
    borderRadius: radii.sm,
    padding: spacing.md,
  },

  /** Video preview container (rounded, clipped, dark bg). */
  videoContainer: {
    width: "100%",
    borderRadius: radii.sm,
    overflow: "hidden",
    backgroundColor: colors.black,
  },

  /** Standard text input with border. */
  input: {
    padding: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    color: colors.textPrimary,
  },
});
