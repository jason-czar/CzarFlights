import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, Pressable, Image, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useFlightStore } from "../state/flightStore";
import { useFavoritesStore } from "../state/favoritesStore";
import { useThemeStore, liquidGlass, getThemeColors } from "../state/themeStore";
import { format, isToday, isTomorrow } from "date-fns";
import { haptics } from "../utils/haptics";
import GlassCard from "../components/GlassCard";
import type { EmptyLeg } from "../types/flight";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width - 48; // 24px margin on each side

export default function HomeScreen() {
  const navigation = useNavigation();
  const emptyLegs = useFlightStore((s) => s.emptyLegs);
  const loadFlights = useFlightStore((s) => s.loadFlights);
  const refreshFlights = useFlightStore((s) => s.refreshFlights);
  const isLoading = useFlightStore((s) => s.isLoading);
  const favoriteFlightIds = useFavoritesStore((s) => s.favoriteFlightIds);
  const theme = useThemeStore((s) => s.theme);
  const [greeting, setGreeting] = useState("Good Morning");

  const isDark = theme === "dark";
  const colors = getThemeColors(theme);

  useEffect(() => {
    loadFlights();

    // Set greeting based on time of day
    const hour = new Date().getHours();
    if (hour < 12) {
      setGreeting("Good Morning");
    } else if (hour < 18) {
      setGreeting("Good Afternoon");
    } else {
      setGreeting("Good Evening");
    }
  }, []);

  const todayFlights = emptyLegs
    .filter((f: EmptyLeg) => {
      const flightDate = new Date(f.departureDate);
      const today = new Date();
      // Check if flight is today (same day, ignoring time)
      return (
        flightDate.getFullYear() === today.getFullYear() &&
        flightDate.getMonth() === today.getMonth() &&
        flightDate.getDate() === today.getDate()
      );
    })
    .slice(0, 5);

  const featuredFlights = emptyLegs
    .filter((f: EmptyLeg) => {
      const flightDate = new Date(f.departureDate);
      const today = new Date();
      const threeDaysFromNow = new Date(today);
      threeDaysFromNow.setDate(today.getDate() + 3);
      return flightDate >= today && flightDate <= threeDaysFromNow;
    })
    .slice(0, 5);

  const tomorrowFlights = emptyLegs
    .filter((f: EmptyLeg) => {
      const flightDate = new Date(f.departureDate);
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      // Check if flight is tomorrow (same day, ignoring time)
      return (
        flightDate.getFullYear() === tomorrow.getFullYear() &&
        flightDate.getMonth() === tomorrow.getMonth() &&
        flightDate.getDate() === tomorrow.getDate()
      );
    })
    .slice(0, 5);

  const twoDaysFromNowFlights = emptyLegs
    .filter((f: EmptyLeg) => {
      const flightDate = new Date(f.departureDate);
      const twoDaysFromNow = new Date();
      twoDaysFromNow.setDate(twoDaysFromNow.getDate() + 2);
      // Check if flight is 2 days from now (same day, ignoring time)
      return (
        flightDate.getFullYear() === twoDaysFromNow.getFullYear() &&
        flightDate.getMonth() === twoDaysFromNow.getMonth() &&
        flightDate.getDate() === twoDaysFromNow.getDate()
      );
    })
    .slice(0, 5);

  const favoriteFlights = emptyLegs
    .filter((f: EmptyLeg) => favoriteFlightIds.includes(f.id))
    .slice(0, 3);

  const getDateLabel = (date: Date) => {
    if (isToday(date)) return "Today";
    if (isTomorrow(date)) return "Tomorrow";
    return format(date, "MMM d");
  };

  const handleFlightPress = async (flight: EmptyLeg) => {
    await haptics.light();
    useFlightStore.getState().setSelectedFlight(flight);
    (navigation as any).navigate("FlightDetail");
  };

  const handleViewAllFlights = async () => {
    await haptics.light();
    (navigation as any).navigate("List");
  };

  const handleViewFavorites = async () => {
    await haptics.light();
    (navigation as any).navigate("Favorites");
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={{ paddingHorizontal: liquidGlass.spacingXl, paddingTop: liquidGlass.spacingXl, paddingBottom: liquidGlass.spacingMd }}>
            <Text style={{ color: colors.text, fontSize: liquidGlass.textTitle, fontWeight: "bold" }}>{greeting}</Text>
            <Text style={{ color: colors.textSecondary, fontSize: liquidGlass.textBody, marginTop: liquidGlass.spacingXs }}>Discover exclusive empty leg flights</Text>
          </View>

          {/* Quick Actions */}
          <View style={{ paddingHorizontal: liquidGlass.spacingXl, marginBottom: liquidGlass.spacingXl * 1.5 }}>
            <View style={{ flexDirection: "row", marginBottom: liquidGlass.spacingSm }}>
              <Pressable
                onPress={async () => {
                  await haptics.light();
                  (navigation as any).navigate("Map");
                }}
                style={{ flex: 1, marginRight: liquidGlass.spacingXs }}
              >
                <GlassCard style={{ padding: liquidGlass.spacingMd }}>
                  <Ionicons name="map" size={24} color="#00C802" />
                  <Text style={{ color: colors.text, fontSize: liquidGlass.textBody, fontWeight: "600", marginTop: liquidGlass.spacingXs }}>Map View</Text>
                  <Text style={{ color: colors.textTertiary, fontSize: liquidGlass.textSmall, marginTop: 2 }}>Explore flights</Text>
                </GlassCard>
              </Pressable>

              <Pressable
                onPress={async () => {
                  await haptics.light();
                  (navigation as any).navigate("Calendar");
                }}
                style={{ flex: 1, marginLeft: liquidGlass.spacingXs }}
              >
                <GlassCard style={{ padding: liquidGlass.spacingMd }}>
                  <Ionicons name="calendar" size={24} color="#00C802" />
                  <Text style={{ color: colors.text, fontSize: liquidGlass.textBody, fontWeight: "600", marginTop: liquidGlass.spacingXs }}>Calendar</Text>
                  <Text style={{ color: colors.textTertiary, fontSize: liquidGlass.textSmall, marginTop: 2 }}>Browse dates</Text>
                </GlassCard>
              </Pressable>
            </View>

            <View style={{ flexDirection: "row" }}>
              <Pressable
                onPress={async () => {
                  await haptics.light();
                  (navigation as any).navigate("List");
                }}
                style={{ flex: 1, marginRight: liquidGlass.spacingXs }}
              >
                <GlassCard style={{ padding: liquidGlass.spacingMd }}>
                  <Ionicons name="list" size={24} color="#4ADE80" />
                  <Text style={{ color: colors.text, fontSize: liquidGlass.textBody, fontWeight: "600", marginTop: liquidGlass.spacingXs }}>All Flights</Text>
                  <Text style={{ color: colors.textTertiary, fontSize: liquidGlass.textSmall, marginTop: 2 }}>Browse all</Text>
                </GlassCard>
              </Pressable>

              <Pressable
                onPress={async () => {
                  await haptics.light();
                  (navigation as any).navigate("Bookings");
                }}
                style={{ flex: 1, marginLeft: liquidGlass.spacingXs }}
              >
                <GlassCard style={{ padding: liquidGlass.spacingMd }}>
                  <Ionicons name="bookmarks" size={24} color="#00C802" />
                  <Text style={{ color: colors.text, fontSize: liquidGlass.textBody, fontWeight: "600", marginTop: liquidGlass.spacingXs }}>Bookings</Text>
                  <Text style={{ color: colors.textTertiary, fontSize: liquidGlass.textSmall, marginTop: 2 }}>Your trips</Text>
                </GlassCard>
              </Pressable>
            </View>
          </View>

          {/* Departing Today */}
          {todayFlights.length > 0 && (
            <View style={{ marginBottom: liquidGlass.spacingXl * 1.5 }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: liquidGlass.spacingXl, marginBottom: liquidGlass.spacingMd }}>
                <Text style={{ color: colors.text, fontSize: liquidGlass.textSubtitle, fontWeight: "bold" }}>Departing Today</Text>
                <Pressable onPress={handleViewAllFlights}>
                  <Text style={{ color: colors.textSecondary, fontSize: liquidGlass.textCaption, fontWeight: "600" }}>View All</Text>
                </Pressable>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: liquidGlass.spacingXl }}
              >
                {todayFlights.map((flight: EmptyLeg, index: number) => (
                  <Pressable
                    key={flight.id}
                    onPress={() => handleFlightPress(flight)}
                    style={{ width: CARD_WIDTH, marginRight: index < todayFlights.length - 1 ? liquidGlass.spacingMd : 0 }}
                  >
                    <GlassCard elevated style={{ overflow: "hidden" }}>
                      {/* Flight image background */}
                      <View style={{ height: 160, position: "relative" }}>
                        <Image
                          source={flight.aircraftImageUrl ? { uri: flight.aircraftImageUrl } : require("../../assets/background-1761981896667.png")}
                          style={{ width: "100%", height: "100%", position: "absolute" }}
                          resizeMode="cover"
                        />
                        <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: isDark ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.3)" }} />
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
                            <Text style={{ color: "#FFFFFF", fontSize: liquidGlass.textSmall, fontWeight: "600" }}>{flight.aircraftType}</Text>
                          </View>
                          <Text style={{ color: "#FFFFFF", fontSize: liquidGlass.textSubtitle, fontWeight: "bold" }}>
                            {flight.departureAirport.city} to {flight.arrivalAirport.city}
                          </Text>
                          <Text style={{ color: "rgba(255,255,255,0.85)", fontSize: liquidGlass.textCaption }}>
                            {flight.departureAirport.code} • {flight.arrivalAirport.code}
                          </Text>
                        </View>
                      </View>

                      {/* Flight details */}
                      <View style={{ padding: liquidGlass.spacingMd }}>
                        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: liquidGlass.spacingSm }}>
                          <View style={{ flexDirection: "row", alignItems: "center" }}>
                            <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
                            <Text style={{ color: colors.textSecondary, fontSize: liquidGlass.textCaption, marginLeft: liquidGlass.spacingXs }}>
                              {getDateLabel(new Date(flight.departureDate))}
                            </Text>
                          </View>
                        </View>

                        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                          <View style={{ flexDirection: "row", alignItems: "center" }}>
                            <Ionicons name="people-outline" size={16} color={colors.textSecondary} />
                            <Text style={{ color: colors.textSecondary, fontSize: liquidGlass.textCaption, marginLeft: liquidGlass.spacingXs }}>
                              {flight.seatingCapacity} passengers
                            </Text>
                          </View>
                          {favoriteFlightIds.includes(flight.id) && (
                            <View style={{
                              backgroundColor: colors.highlight,
                              borderRadius: 999,
                              padding: 6,
                              borderWidth: 0.5,
                              borderColor: colors.border
                            }}>
                              <Ionicons name="heart" size={16} color={colors.text} />
                            </View>
                          )}
                        </View>
                      </View>
                    </GlassCard>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Departing Tomorrow */}
          {tomorrowFlights.length > 0 && (
            <View style={{ marginBottom: liquidGlass.spacingXl * 1.5 }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: liquidGlass.spacingXl, marginBottom: liquidGlass.spacingMd }}>
                <Text style={{ color: colors.text, fontSize: liquidGlass.textSubtitle, fontWeight: "bold" }}>Departing Tomorrow</Text>
                <Pressable onPress={handleViewAllFlights}>
                  <Text style={{ color: colors.textSecondary, fontSize: liquidGlass.textCaption, fontWeight: "600" }}>View All</Text>
                </Pressable>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: liquidGlass.spacingXl }}
              >
                {tomorrowFlights.map((flight: EmptyLeg, index: number) => (
                  <Pressable
                    key={flight.id}
                    onPress={() => handleFlightPress(flight)}
                    style={{ width: CARD_WIDTH, marginRight: index < tomorrowFlights.length - 1 ? liquidGlass.spacingMd : 0 }}
                  >
                    <GlassCard elevated style={{ overflow: "hidden" }}>
                      {/* Flight image background */}
                      <View style={{ height: 160, position: "relative" }}>
                        <Image
                          source={flight.aircraftImageUrl ? { uri: flight.aircraftImageUrl } : require("../../assets/background-1761981896667.png")}
                          style={{ width: "100%", height: "100%", position: "absolute" }}
                          resizeMode="cover"
                        />
                        <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: isDark ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.3)" }} />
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
                            <Text style={{ color: "#FFFFFF", fontSize: liquidGlass.textSmall, fontWeight: "600" }}>{flight.aircraftType}</Text>
                          </View>
                          <Text style={{ color: "#FFFFFF", fontSize: liquidGlass.textSubtitle, fontWeight: "bold" }}>
                            {flight.departureAirport.city} to {flight.arrivalAirport.city}
                          </Text>
                          <Text style={{ color: "rgba(255,255,255,0.85)", fontSize: liquidGlass.textCaption }}>
                            {flight.departureAirport.code} • {flight.arrivalAirport.code}
                          </Text>
                        </View>
                      </View>

                      {/* Flight details */}
                      <View style={{ padding: liquidGlass.spacingMd }}>
                        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: liquidGlass.spacingSm }}>
                          <View style={{ flexDirection: "row", alignItems: "center" }}>
                            <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
                            <Text style={{ color: colors.textSecondary, fontSize: liquidGlass.textCaption, marginLeft: liquidGlass.spacingXs }}>
                              {getDateLabel(new Date(flight.departureDate))}
                            </Text>
                          </View>
                        </View>

                        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                          <View style={{ flexDirection: "row", alignItems: "center" }}>
                            <Ionicons name="people-outline" size={16} color={colors.textSecondary} />
                            <Text style={{ color: colors.textSecondary, fontSize: liquidGlass.textCaption, marginLeft: liquidGlass.spacingXs }}>
                              {flight.seatingCapacity} passengers
                            </Text>
                          </View>
                          {favoriteFlightIds.includes(flight.id) && (
                            <View style={{
                              backgroundColor: colors.highlight,
                              borderRadius: 999,
                              padding: 6,
                              borderWidth: 0.5,
                              borderColor: colors.border
                            }}>
                              <Ionicons name="heart" size={16} color={colors.text} />
                            </View>
                          )}
                        </View>
                      </View>
                    </GlassCard>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Departing in 2 Days */}
          {twoDaysFromNowFlights.length > 0 && (
            <View style={{ marginBottom: liquidGlass.spacingXl * 1.5 }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: liquidGlass.spacingXl, marginBottom: liquidGlass.spacingMd }}>
                <Text style={{ color: colors.text, fontSize: liquidGlass.textSubtitle, fontWeight: "bold" }}>Departing in 2 Days</Text>
                <Pressable onPress={handleViewAllFlights}>
                  <Text style={{ color: colors.textSecondary, fontSize: liquidGlass.textCaption, fontWeight: "600" }}>View All</Text>
                </Pressable>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: liquidGlass.spacingXl }}
              >
                {twoDaysFromNowFlights.map((flight: EmptyLeg, index: number) => (
                  <Pressable
                    key={flight.id}
                    onPress={() => handleFlightPress(flight)}
                    style={{ width: CARD_WIDTH, marginRight: index < twoDaysFromNowFlights.length - 1 ? liquidGlass.spacingMd : 0 }}
                  >
                    <GlassCard elevated style={{ overflow: "hidden" }}>
                      {/* Flight image background */}
                      <View style={{ height: 160, position: "relative" }}>
                        <Image
                          source={flight.aircraftImageUrl ? { uri: flight.aircraftImageUrl } : require("../../assets/background-1761981896667.png")}
                          style={{ width: "100%", height: "100%", position: "absolute" }}
                          resizeMode="cover"
                        />
                        <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: isDark ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.3)" }} />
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
                            <Text style={{ color: "#FFFFFF", fontSize: liquidGlass.textSmall, fontWeight: "600" }}>{flight.aircraftType}</Text>
                          </View>
                          <Text style={{ color: "#FFFFFF", fontSize: liquidGlass.textSubtitle, fontWeight: "bold" }}>
                            {flight.departureAirport.city} to {flight.arrivalAirport.city}
                          </Text>
                          <Text style={{ color: "rgba(255,255,255,0.85)", fontSize: liquidGlass.textCaption }}>
                            {flight.departureAirport.code} • {flight.arrivalAirport.code}
                          </Text>
                        </View>
                      </View>

                      {/* Flight details */}
                      <View style={{ padding: liquidGlass.spacingMd }}>
                        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: liquidGlass.spacingSm }}>
                          <View style={{ flexDirection: "row", alignItems: "center" }}>
                            <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
                            <Text style={{ color: colors.textSecondary, fontSize: liquidGlass.textCaption, marginLeft: liquidGlass.spacingXs }}>
                              {getDateLabel(new Date(flight.departureDate))}
                            </Text>
                          </View>
                        </View>

                        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                          <View style={{ flexDirection: "row", alignItems: "center" }}>
                            <Ionicons name="people-outline" size={16} color={colors.textSecondary} />
                            <Text style={{ color: colors.textSecondary, fontSize: liquidGlass.textCaption, marginLeft: liquidGlass.spacingXs }}>
                              {flight.seatingCapacity} passengers
                            </Text>
                          </View>
                          {favoriteFlightIds.includes(flight.id) && (
                            <View style={{
                              backgroundColor: colors.highlight,
                              borderRadius: 999,
                              padding: 6,
                              borderWidth: 0.5,
                              borderColor: colors.border
                            }}>
                              <Ionicons name="heart" size={16} color={colors.text} />
                            </View>
                          )}
                        </View>
                      </View>
                    </GlassCard>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Your Favorites */}
          {favoriteFlights.length > 0 && (
            <View style={{ marginBottom: liquidGlass.spacingXl * 1.5 }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: liquidGlass.spacingXl, marginBottom: liquidGlass.spacingMd }}>
                <Text style={{ color: colors.text, fontSize: liquidGlass.textSubtitle, fontWeight: "bold" }}>Your Favorites</Text>
                <Pressable onPress={handleViewFavorites}>
                  <Text style={{ color: colors.textSecondary, fontSize: liquidGlass.textCaption, fontWeight: "600" }}>See All</Text>
                </Pressable>
              </View>

              <View style={{ paddingHorizontal: liquidGlass.spacingXl }}>
                {favoriteFlights.map((flight: EmptyLeg) => (
                  <Pressable
                    key={flight.id}
                    onPress={() => handleFlightPress(flight)}
                    style={{ marginBottom: liquidGlass.spacingSm }}
                  >
                    <GlassCard style={{ overflow: "hidden" }}>
                      <View style={{ flexDirection: "row" }}>
                        {/* Aircraft Thumbnail */}
                        <View style={{ width: 96, height: 96 }}>
                          <Image
                            source={flight.aircraftImageUrl ? { uri: flight.aircraftImageUrl } : require("../../assets/background-1761981896667.png")}
                            style={{ width: "100%", height: "100%" }}
                            resizeMode="cover"
                          />
                        </View>

                        {/* Flight Info */}
                        <View style={{ flex: 1, padding: liquidGlass.spacingMd }}>
                          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: liquidGlass.spacingXs }}>
                            <Text style={{ color: colors.text, fontSize: liquidGlass.textBody, fontWeight: "bold", flex: 1 }}>
                              {flight.departureAirport.code} → {flight.arrivalAirport.code}
                            </Text>
                            <View style={{
                              backgroundColor: colors.highlight,
                              borderRadius: 999,
                              padding: liquidGlass.spacingXs,
                              marginLeft: liquidGlass.spacingXs,
                              borderWidth: 0.5,
                              borderColor: colors.border
                            }}>
                              <Ionicons name="heart" size={18} color={colors.text} />
                            </View>
                          </View>

                          <Text style={{ color: colors.textSecondary, fontSize: liquidGlass.textCaption, marginBottom: liquidGlass.spacingSm }}>
                            {flight.departureAirport.city} to {flight.arrivalAirport.city}
                          </Text>

                          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                            <View style={{ flexDirection: "row", alignItems: "center" }}>
                              <Ionicons name="calendar-outline" size={14} color={colors.textTertiary} />
                              <Text style={{ color: colors.textTertiary, fontSize: liquidGlass.textSmall, marginLeft: 6 }}>
                                {format(new Date(flight.departureDate), "MMM d, yyyy")}
                              </Text>
                            </View>
                          </View>
                        </View>
                      </View>
                    </GlassCard>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {/* Quick Stats */}
          <View style={{ flexDirection: "row", paddingHorizontal: liquidGlass.spacingXl, marginBottom: liquidGlass.spacingXl * 1.5 }}>
            <GlassCard style={{ flex: 1, marginRight: liquidGlass.spacingXs, padding: liquidGlass.spacingMd }}>
              <Text style={{ color: colors.text, fontSize: liquidGlass.textTitle, fontWeight: "bold" }}>{featuredFlights.length}</Text>
              <Text style={{ color: colors.textSecondary, fontSize: liquidGlass.textSmall, marginTop: 4 }}>Available Soon</Text>
            </GlassCard>
            <GlassCard style={{ flex: 1, marginLeft: liquidGlass.spacingXs, padding: liquidGlass.spacingMd }}>
              <Text style={{ color: colors.text, fontSize: liquidGlass.textTitle, fontWeight: "bold" }}>{favoriteFlightIds.length}</Text>
              <Text style={{ color: colors.textSecondary, fontSize: liquidGlass.textSmall, marginTop: 4 }}>Saved Flights</Text>
            </GlassCard>
          </View>

          {/* Empty state for no flights */}
          {featuredFlights.length === 0 && favoriteFlights.length === 0 && !isLoading && (
            <View style={{ paddingHorizontal: liquidGlass.spacingXl, paddingVertical: liquidGlass.spacingXl * 2, alignItems: "center" }}>
              <GlassCard style={{ borderRadius: 999, padding: liquidGlass.spacingXl, marginBottom: liquidGlass.spacingMd }}>
                <Ionicons name="airplane-outline" size={48} color={colors.textSecondary} />
              </GlassCard>
              <Text style={{ color: colors.text, fontSize: liquidGlass.textSubtitle, fontWeight: "bold", marginBottom: liquidGlass.spacingXs }}>No Flights Available</Text>
              <Text style={{ color: colors.textTertiary, textAlign: "center", fontSize: liquidGlass.textCaption }}>
                Check back later for new empty leg opportunities
              </Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
