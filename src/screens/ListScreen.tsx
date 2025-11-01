import React, { useState } from "react";
import { View, Text, Pressable, TextInput, ScrollView, RefreshControl, ActivityIndicator, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FlashList } from "@shopify/flash-list";
import { useFlightStore } from "../state/flightStore";
import { useThemeStore, liquidGlass, getThemeColors } from "../state/themeStore";
import { Ionicons } from "@expo/vector-icons";
import { format } from "date-fns";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/AppNavigator";
import FavoriteButton from "../components/FavoriteButton";
import GlassCard from "../components/GlassCard";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function ListScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const filteredLegs = useFlightStore((s) => s.filteredLegs);
  const setSelectedFlight = useFlightStore((s) => s.setSelectedFlight);
  const searchQuery = useFlightStore((s) => s.searchQuery);
  const setSearchQuery = useFlightStore((s) => s.setSearchQuery);
  const refreshFlights = useFlightStore((s) => s.refreshFlights);
  const isLoading = useFlightStore((s) => s.isLoading);
  const error = useFlightStore((s) => s.error);
  const theme = useThemeStore((s) => s.theme);
  const [sortBy, setSortBy] = useState<"date" | "price">("date");
  const [refreshing, setRefreshing] = useState(false);

  const isDark = theme === "dark";
  const colors = getThemeColors(theme);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshFlights();
    setRefreshing(false);
  };

  const sortedFlights = [...filteredLegs].sort((a, b) => {
    if (sortBy === "date") {
      return new Date(a.departureDate).getTime() - new Date(b.departureDate).getTime();
    } else {
      return a.price - b.price;
    }
  });

  const handleFlightPress = (flight: typeof filteredLegs[0]) => {
    setSelectedFlight(flight);
    navigation.navigate("FlightDetail");
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      {/* Header */}
      <View style={{
        backgroundColor: colors.glassDark,
        paddingHorizontal: liquidGlass.spacingMd,
        paddingVertical: liquidGlass.spacingMd,
        borderBottomWidth: 0.5,
        borderBottomColor: colors.borderSubtle
      }}>
        <Text style={{ fontSize: liquidGlass.textTitle, fontWeight: "bold", color: colors.text, marginBottom: liquidGlass.spacingSm }}>Empty Legs</Text>

        {/* Error Banner */}
        {error && (
          <GlassCard style={{ padding: liquidGlass.spacingSm, marginBottom: liquidGlass.spacingSm, flexDirection: "row", alignItems: "center" }}>
            <Ionicons name="warning" size={20} color={colors.textSecondary} />
            <Text style={{ fontSize: liquidGlass.textCaption, color: colors.textSecondary, marginLeft: liquidGlass.spacingXs, flex: 1 }}>{error}</Text>
          </GlassCard>
        )}

        {/* Search Bar */}
        <GlassCard style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: liquidGlass.spacingSm, paddingVertical: liquidGlass.spacingXs, marginBottom: liquidGlass.spacingSm }}>
          <Ionicons name="search" size={20} color={colors.textSecondary} />
          <TextInput
            style={{ flex: 1, marginLeft: liquidGlass.spacingXs, fontSize: liquidGlass.textBody, color: colors.text }}
            placeholder="Search airports, cities, operators..."
            placeholderTextColor={colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
            </Pressable>
          )}
        </GlassCard>

        {/* Sort and Filter */}
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <View style={{ flexDirection: "row", gap: liquidGlass.spacingXs }}>
            <Pressable onPress={() => setSortBy("date")}>
              <GlassCard
                elevated={sortBy === "date"}
                style={{
                  paddingHorizontal: liquidGlass.spacingMd,
                  paddingVertical: liquidGlass.spacingXs,
                  backgroundColor: sortBy === "date" ? colors.highlight : colors.glassMedium
                }}
              >
                <Text style={{
                  fontSize: liquidGlass.textCaption,
                  fontWeight: "600",
                  color: colors.text
                }}>
                  By Date
                </Text>
              </GlassCard>
            </Pressable>
            <Pressable onPress={() => setSortBy("price")}>
              <GlassCard
                elevated={sortBy === "price"}
                style={{
                  paddingHorizontal: liquidGlass.spacingMd,
                  paddingVertical: liquidGlass.spacingXs,
                  backgroundColor: sortBy === "price" ? colors.highlight : colors.glassMedium
                }}
              >
                <Text style={{
                  fontSize: liquidGlass.textCaption,
                  fontWeight: "600",
                  color: colors.text
                }}>
                  By Price
                </Text>
              </GlassCard>
            </Pressable>
          </View>
          <Pressable onPress={() => navigation.navigate("Filters")}>
            <GlassCard style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: liquidGlass.spacingSm, paddingVertical: liquidGlass.spacingXs }}>
              <Ionicons name="options" size={18} color={colors.textSecondary} />
              <Text style={{ fontSize: liquidGlass.textCaption, fontWeight: "600", color: colors.textSecondary, marginLeft: 4 }}>Filters</Text>
            </GlassCard>
          </Pressable>
        </View>

        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: liquidGlass.spacingSm }}>
          <Text style={{ fontSize: liquidGlass.textCaption, color: colors.textSecondary }}>
            {sortedFlights.length} available flights
          </Text>
          <Pressable onPress={handleRefresh} disabled={isLoading}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              {isLoading ? (
                <ActivityIndicator size="small" color={colors.textSecondary} />
              ) : (
                <Ionicons name="refresh" size={18} color={colors.textSecondary} />
              )}
              <Text style={{ fontSize: liquidGlass.textCaption, color: colors.textSecondary, marginLeft: 4 }}>Refresh</Text>
            </View>
          </Pressable>
        </View>
      </View>

      {/* Flight List */}
      {sortedFlights.length === 0 && !isLoading ? (
        <ScrollView
          contentContainerStyle={{ flex: 1, justifyContent: "center", alignItems: "center", padding: liquidGlass.spacingXl }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
        >
          <GlassCard style={{ borderRadius: 999, padding: liquidGlass.spacingXl, marginBottom: liquidGlass.spacingMd }}>
            <Ionicons name="airplane-outline" size={64} color={colors.textSecondary} />
          </GlassCard>
          <Text style={{ color: colors.text, marginTop: liquidGlass.spacingMd, textAlign: "center", fontSize: liquidGlass.textBody, fontWeight: "600" }}>
            No flights found
          </Text>
          <Text style={{ color: colors.textTertiary, marginTop: liquidGlass.spacingXs, textAlign: "center", fontSize: liquidGlass.textCaption }}>
            Try adjusting your filters or search terms
          </Text>
          <Pressable onPress={handleRefresh} style={{ marginTop: liquidGlass.spacingMd }}>
            <GlassCard elevated style={{ paddingHorizontal: liquidGlass.spacingXl, paddingVertical: liquidGlass.spacingSm }}>
              <Text style={{ color: colors.text, fontWeight: "600", fontSize: liquidGlass.textBody }}>Refresh Flights</Text>
            </GlassCard>
          </Pressable>
        </ScrollView>
      ) : (
        <FlashList
          data={sortedFlights}
          estimatedItemSize={140}
          contentContainerStyle={{ padding: liquidGlass.spacingMd }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          renderItem={({ item: flight }) => (
            <Pressable
              onPress={() => handleFlightPress(flight)}
              style={{ marginBottom: liquidGlass.spacingSm }}
            >
              <GlassCard style={{ overflow: "hidden" }}>
                <View style={{ flexDirection: "row" }}>
                  {/* Aircraft Thumbnail */}
                  <View style={{ width: 112, height: "100%" }}>
                    <Image
                      source={flight.aircraftImageUrl ? { uri: flight.aircraftImageUrl } : require("../../assets/background-1761981896667.png")}
                      style={{ width: "100%", height: "100%" }}
                      resizeMode="cover"
                    />
                  </View>

                  {/* Flight Details */}
                  <View style={{ flex: 1, padding: liquidGlass.spacingMd }}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: liquidGlass.spacingSm }}>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: liquidGlass.spacingXs }}>
                          <Text style={{ fontSize: liquidGlass.textTitle, fontWeight: "bold", color: colors.text }}>
                            {flight.departureAirport.code}
                          </Text>
                          <Ionicons
                            name="arrow-forward"
                            size={20}
                            color={colors.textSecondary}
                            style={{ marginHorizontal: liquidGlass.spacingXs }}
                          />
                          <Text style={{ fontSize: liquidGlass.textTitle, fontWeight: "bold", color: colors.text }}>
                            {flight.arrivalAirport.code}
                          </Text>
                        </View>
                        <Text style={{ fontSize: liquidGlass.textSmall, color: colors.textSecondary, marginBottom: 4 }}>
                          {flight.departureAirport.city}, {flight.departureAirport.state} → {flight.arrivalAirport.city}, {flight.arrivalAirport.state}
                        </Text>
                      </View>
                      <View style={{ alignItems: "flex-end" }}>
                        <FavoriteButton flightId={flight.id} size={24} style={{ marginBottom: liquidGlass.spacingXs }} />
                      </View>
                    </View>

                    <View style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                      paddingTop: liquidGlass.spacingSm,
                      borderTopWidth: 0.5,
                      borderTopColor: colors.borderSubtle
                    }}>
                      <View>
                        <Text style={{ fontSize: liquidGlass.textSmall, color: colors.textTertiary }}>Departure</Text>
                        <Text style={{ fontSize: liquidGlass.textCaption, fontWeight: "600", color: colors.text }}>
                          {format(new Date(flight.departureDate), "MMM dd")} at {flight.departureTime}
                        </Text>
                      </View>
                      <View>
                        <Text style={{ fontSize: liquidGlass.textSmall, color: colors.textTertiary }}>Aircraft</Text>
                        <Text style={{ fontSize: liquidGlass.textCaption, fontWeight: "600", color: colors.text }}>
                          {flight.aircraftType}
                        </Text>
                      </View>
                      <View>
                        <Text style={{ fontSize: liquidGlass.textSmall, color: colors.textTertiary }}>Seats</Text>
                        <Text style={{ fontSize: liquidGlass.textCaption, fontWeight: "600", color: colors.text }}>
                          {flight.seatingCapacity}
                        </Text>
                      </View>
                    </View>

                    <View style={{ flexDirection: "row", alignItems: "center", marginTop: liquidGlass.spacingXs }}>
                      <Ionicons name="business-outline" size={14} color={colors.textTertiary} />
                      <Text style={{ fontSize: liquidGlass.textSmall, color: colors.textTertiary, marginLeft: 4 }}>{flight.operator}</Text>
                      <Ionicons
                        name="time-outline"
                        size={14}
                        color={colors.textTertiary}
                        style={{ marginLeft: liquidGlass.spacingSm }}
                      />
                      <Text style={{ fontSize: liquidGlass.textSmall, color: colors.textTertiary, marginLeft: 4 }}>
                        {flight.estimatedDuration}
                      </Text>
                    </View>
                  </View>
                </View>
              </GlassCard>
            </Pressable>
          )}
          keyExtractor={(item) => item.id}
        />
      )}
    </View>
  );
}
