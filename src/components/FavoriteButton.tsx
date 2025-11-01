import React from "react";
import { Pressable, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFavoritesStore } from "../state/favoritesStore";
import { haptics } from "../utils/haptics";

interface FavoriteButtonProps {
  flightId: string;
  size?: number;
  color?: string;
  style?: any;
}

export default function FavoriteButton({
  flightId,
  size = 24,
  color = "#EF4444",
  style,
}: FavoriteButtonProps) {
  const isFavorite = useFavoritesStore((s) => s.isFavorite(flightId));
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePress = async () => {
    // Haptic feedback
    await haptics.medium();

    // Animate button press
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.3,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    toggleFavorite(flightId);
  };

  return (
    <Pressable onPress={handlePress} style={style}>
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <Ionicons
          name={isFavorite ? "heart" : "heart-outline"}
          size={size}
          color={isFavorite ? color : "#9CA3AF"}
        />
      </Animated.View>
    </Pressable>
  );
}
