import * as Haptics from "expo-haptics";

/**
 * Haptic feedback utility for consistent feedback across the app
 */

export const haptics = {
  /**
   * Light impact - for subtle interactions like tapping tabs, list items
   */
  light: async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  },

  /**
   * Medium impact - for standard button presses, toggles, favorites
   */
  medium: async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  },

  /**
   * Heavy impact - for important actions like booking confirmations, deletions
   */
  heavy: async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  },

  /**
   * Success feedback - for successful actions like form submissions
   */
  success: async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  },

  /**
   * Warning feedback - for warnings or important notices
   */
  warning: async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  },

  /**
   * Error feedback - for errors or failed actions
   */
  error: async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  },

  /**
   * Selection feedback - for scrolling through values, picking options
   */
  selection: async () => {
    await Haptics.selectionAsync();
  },
};
