import React from "react";
import { View, ViewStyle } from "react-native";
import { BlurView } from "expo-blur";
import { useThemeStore, liquidGlass } from "../state/themeStore";

interface GlassCardProps {
  children: React.ReactNode;
  elevated?: boolean;
  style?: ViewStyle;
  intensity?: number;
  variant?: "card" | "sheet" | "button";
}

export default function GlassCard({
  children,
  elevated = false,
  style,
  intensity = 20,
  variant = "card",
}: GlassCardProps) {
  const { theme } = useThemeStore();
  const isDark = theme === "dark";

  // Get radius based on variant
  const getRadius = () => {
    switch (variant) {
      case "sheet":
        return liquidGlass.radiusSheet;
      case "button":
        return liquidGlass.radiusButton;
      default:
        return liquidGlass.radiusCard;
    }
  };

  // Get background color with proper transparency
  const getBackgroundColor = () => {
    if (isDark) {
      return elevated
        ? "rgba(38, 38, 38, 0.68)" // glassMedium
        : "rgba(23, 23, 23, 0.72)"; // glassDark
    } else {
      return elevated
        ? "rgba(255, 255, 255, 0.72)" // glassMedium
        : "rgba(249, 250, 251, 0.75)"; // glassDark
    }
  };

  // Get border color
  const getBorderColor = () => {
    return isDark ? "rgba(255, 255, 255, 0.25)" : "rgba(0, 0, 0, 0.12)";
  };

  // Get shadow color
  const getShadowColor = () => {
    return isDark ? "rgba(0, 0, 0, 0.12)" : "rgba(0, 0, 0, 0.08)";
  };

  return (
    <View
      style={[
        {
          borderRadius: getRadius(),
          overflow: "hidden",
          borderWidth: 0.5,
          borderColor: getBorderColor(),
          shadowColor: getShadowColor(),
          shadowOffset: { width: 0, height: elevated ? 4 : 2 },
          shadowOpacity: elevated ? 0.12 : 0.08,
          shadowRadius: elevated ? 12 : 8,
          elevation: elevated ? 4 : 2,
        },
        style,
      ]}
    >
      <BlurView
        intensity={intensity}
        tint={isDark ? "dark" : "light"}
        style={{
          flex: 1,
          backgroundColor: getBackgroundColor(),
        }}
      >
        {children}
      </BlurView>
    </View>
  );
}
