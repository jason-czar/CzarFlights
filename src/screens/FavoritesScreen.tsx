import React from "react";
import { View, Text, Pressable, ScrollView, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useFavoritesStore } from "../state/favoritesStore";
import { useFlightStore } from "../state/flightStore";
import { useThemeStore, liquidGlass, getThemeColors } from "../state/themeStore";
import { EmptyLeg } from "../types/flight";
import { format } from "date-fns";
import FavoriteButton from "../components/FavoriteButton";
import GlassCard from "../components/GlassCard";
import { haptics } from "../utils/haptics";

function FlightCard({ flight }: { flight: EmptyLeg }) {
  const navigation = useNavigation();
  const setSelectedFlight = useFlightStore((s) => s.setSelectedFlight);
  const theme = useThemeStore((s) => s.theme);
  const colors = getThemeColors(theme);

  const handlePress = async () => {
    await haptics.light();
    setSelectedFlight(flight);
    (navigation as any).navigate("FlightDetail");
  };

  return (
    <Pressable
      onPress={handlePress}
      style={{ marginBottom: liquidGlass.spacingMd }}
    >
      <GlassCard style={{ overflow: "hidden" }}>
        {/* Aircraft Image */}
        <View style={{ height: 160, position: "relative" }}>
          <Image
            source={flight.aircraftImageUrl ? { uri: flight.aircraftImageUrl } : require("../../assets/background-1761981896667.png")}
            style={{ width: "100%", height: "100%", position: "absolute" }}
            resizeMode="cover"
          />
          <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)" }} />
          <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: liquidGlass.spacingMd }}>
            <View style={{
              backgroundColor: colors.glassDark,
              alignSelf: "flex-start",
              paddingHorizontal: liquidGlass.spacingSm,
              paddingVertical: 4,
              borderRadius: liquidGlass.radiusButton,
              marginBottom: liquidGlass.spacingXs,
              borderWidth: 0.5,
              borderColor: colors.borderSubtle
            }}>
              <Text style={{ color: "#FFFFFF", fontSize: liquidGlass.textSmall, fontWeight: "600" }}>
                {flight.aircraftType}
              </Text>
            </View>
            <Text style={{ color: "#FFFFFF", fontSize: liquidGlass.textSubtitle, fontWeight: "bold" }}>
              {flight.departureAirport.city} to {flight.arrivalAirport.city}
            </Text>
            <Text style={{ color: "rgba(255,255,255,0.85)", fontSize: liquidGlass.textCaption }}>
              {flight.departureAirport.code} • {flight.arrivalAirport.code}
            </Text>
          </View>
        </View>

        {/* Flight Details */}
        <View style={{ padding: liquidGlass.spacingMd }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: liquidGlass.spacingSm }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
              <Text style={{ color: colors.textSecondary, fontSize: liquidGlass.textCaption, marginLeft: liquidGlass.spacingXs }}>
                {format(new Date(flight.departureDate), "MMM dd, yyyy")}
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
              <Text style={{ color: colors.textSecondary, fontSize: liquidGlass.textCaption, marginLeft: liquidGlass.spacingXs }}>
                {flight.departureTime}
              </Text>
            </View>
            <FavoriteButton flightId={flight.id} size={22} />
          </View>
        </View>
      </GlassCard>
    </Pressable>
  );
}

export default function FavoritesScreen() {
  const navigation = useNavigation();
  const favoriteFlightIds = useFavoritesStore((s) => s.favoriteFlightIds);
  const allFlights = useFlightStore((s) => s.emptyLegs);
  const clearFavorites = useFavoritesStore((s) => s.clearFavorites);
  const theme = useThemeStore((s) => s.theme);
  const colors = getThemeColors(theme);

  // Get favorite flights from all flights
  const favoriteFlights = allFlights.filter((flight) =>
    favoriteFlightIds.includes(flight.id)
  );

  const handleClearAll = async () => {
    await haptics.medium();
    clearFavorites();
  };

  if (favoriteFlights.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{
          backgroundColor: "#000000",
          paddingTop: liquidGlass.spacingSm + 44,
          paddingHorizontal: liquidGlass.spacingXl,
          paddingBottom: liquidGlass.spacingSm
        }}>
          <Text style={{ fontSize: liquidGlass.textTitle, fontWeight: "bold", color: colors.text }}>
            Favorites
          </Text>
        </View>

        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: liquidGlass.spacingXl }}>
          <Text style={{ fontSize: liquidGlass.textSubtitle, fontWeight: "bold", color: colors.text, marginBottom: liquidGlass.spacingXs }}>
            No Favorites Yet
          </Text>
          <Text style={{ fontSize: liquidGlass.textCaption, color: colors.textTertiary, textAlign: "center" }}>
            Tap the heart icon on any flight to save it here for quick access
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{
        backgroundColor: "#000000",
        paddingTop: liquidGlass.spacingSm + 44,
        paddingHorizontal: liquidGlass.spacingXl,
        paddingBottom: liquidGlass.spacingSm
      }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View>
            <Text style={{ fontSize: liquidGlass.textTitle, fontWeight: "bold", color: colors.text }}>
              Favorites
            </Text>
            <Text style={{ fontSize: liquidGlass.textCaption, color: colors.textSecondary, marginTop: 4 }}>
              {favoriteFlights.length} saved flight{favoriteFlights.length !== 1 ? "s" : ""}
            </Text>
          </View>

          {favoriteFlights.length > 0 && (
            <Pressable onPress={handleClearAll}>
              <Text style={{ fontSize: liquidGlass.textSmall, color: "#EF4444", fontWeight: "600" }}>
                Clear All
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView style={{ flex: 1, padding: liquidGlass.spacingXl }}>
        {favoriteFlights.map((flight) => (
          <FlightCard key={flight.id} flight={flight} />
        ))}
      </ScrollView>
    </View>
  );
}
