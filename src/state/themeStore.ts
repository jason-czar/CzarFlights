import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type Theme = "light" | "dark";

interface ThemeState {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: "dark",
      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === "dark" ? "light" : "dark",
        })),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: "theme-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// iOS 26 Liquid Glass Theme Colors
export const colors = {
  dark: {
    // Glass materials with transparency
    glassDark: "rgba(23, 23, 23, 0.72)", // neutral-900 with 72% opacity
    glassMedium: "rgba(38, 38, 38, 0.68)", // neutral-800 with 68% opacity
    glassLight: "rgba(64, 64, 64, 0.62)", // neutral-700 with 62% opacity

    // Text colors
    text: "#FFFFFF",
    textSecondary: "rgba(163, 163, 163, 0.92)",
    textTertiary: "rgba(115, 115, 115, 0.88)",

    // Borders (subtle, 0.5-1px at ~25% alpha)
    border: "rgba(255, 255, 255, 0.25)",
    borderSubtle: "rgba(255, 255, 255, 0.15)",

    // Highlights and accents
    highlight: "rgba(255, 255, 255, 0.12)",
    rimLight: "rgba(255, 255, 255, 0.10)",

    // Shadows
    shadowColor: "rgba(0, 0, 0, 0.12)",
    textShadow: "rgba(0, 0, 0, 0.20)",

    // Background
    background: "#000000",
  },
  light: {
    // Glass materials with transparency
    glassDark: "rgba(249, 250, 251, 0.75)", // gray-50 with 75% opacity
    glassMedium: "rgba(255, 255, 255, 0.72)", // white with 72% opacity
    glassLight: "rgba(255, 255, 255, 0.65)", // white with 65% opacity

    // Text colors
    text: "#111827",
    textSecondary: "rgba(107, 114, 128, 0.92)",
    textTertiary: "rgba(156, 163, 175, 0.88)",

    // Borders (subtle, 0.5-1px at ~25% alpha)
    border: "rgba(0, 0, 0, 0.12)",
    borderSubtle: "rgba(0, 0, 0, 0.08)",

    // Highlights and accents
    highlight: "rgba(0, 200, 2, 0.15)", // green accent
    rimLight: "rgba(255, 255, 255, 0.60)",

    // Shadows
    shadowColor: "rgba(0, 0, 0, 0.08)",
    textShadow: "rgba(0, 0, 0, 0.15)",

    // Background
    background: "#F9FAFB",
    accent: "#00C802",
  },
};

// Liquid Glass styling constants
export const liquidGlass = {
  // Border radii (12-16pt for cards, 20-28pt for sheets)
  radiusCard: 14,
  radiusSheet: 24,
  radiusButton: 12,
  radiusLarge: 28,

  // Blur values
  blurStrength: 20,
  saturate: 170,

  // Spacing (8-16pt, generous margins)
  spacingXs: 8,
  spacingSm: 12,
  spacingMd: 16,
  spacingLg: 20,
  spacingXl: 24,

  // Typography sizes (titles 22-24pt, body 15-17pt)
  textTitle: 24,
  textSubtitle: 20,
  textBody: 16,
  textCaption: 14,
  textSmall: 13,

  // Touch targets (minimum 44pt)
  touchTarget: 44,

  // Parallax offset (4-8pt)
  parallaxOffset: 6,

  // Animation durations
  animationQuick: 100,
  animationMedium: 150,
  animationSlow: 200,

  // Noise texture opacity
  noiseOpacity: 0.015,
};

// Helper function to generate glass card style
export const getGlassCardStyle = (theme: Theme, elevated: boolean = false) => {
  const themeColors = colors[theme];

  return {
    backgroundColor: elevated ? themeColors.glassMedium : themeColors.glassDark,
    borderRadius: liquidGlass.radiusCard,
    borderWidth: 0.5,
    borderColor: themeColors.border,
    // Shadow for depth
    shadowColor: themeColors.shadowColor,
    shadowOffset: { width: 0, height: elevated ? 4 : 2 },
    shadowOpacity: elevated ? 0.12 : 0.08,
    shadowRadius: elevated ? 12 : 8,
    elevation: elevated ? 4 : 2,
  };
};

// Helper function for glass sheet style
export const getGlassSheetStyle = (theme: Theme) => {
  const themeColors = colors[theme];

  return {
    backgroundColor: themeColors.glassMedium,
    borderTopLeftRadius: liquidGlass.radiusSheet,
    borderTopRightRadius: liquidGlass.radiusSheet,
    borderWidth: 0.5,
    borderColor: themeColors.border,
    shadowColor: themeColors.shadowColor,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  };
};

export const getThemeColors = (theme: Theme) => colors[theme];
