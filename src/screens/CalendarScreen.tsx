import React, { useState } from "react";
import { View, Text, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import Animated, { useSharedValue, useAnimatedStyle, withTiming, runOnJS } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFlightStore } from "../state/flightStore";
import { useThemeStore, getThemeColors, liquidGlass } from "../state/themeStore";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, addMonths, subMonths } from "date-fns";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/AppNavigator";
import FavoriteButton from "../components/FavoriteButton";
import GlassCard from "../components/GlassCard";
import { haptics } from "../utils/haptics";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const filteredLegs = useFlightStore((s) => s.filteredLegs);
  const setSelectedFlight = useFlightStore((s) => s.setSelectedFlight);
  const refreshFlights = useFlightStore((s) => s.refreshFlights);
  const isLoading = useFlightStore((s) => s.isLoading);
  const theme = useThemeStore((s) => s.theme);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);

  const colors = getThemeColors(theme);

  // Animation values for swipe
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);

  const goToNextMonth = () => {
    haptics.light();
    setSelectedDate((prev) => addMonths(prev, 1));
  };

  const goToPreviousMonth = () => {
    haptics.light();
    setSelectedDate((prev) => subMonths(prev, 1));
  };

  const handleRefresh = async () => {
    await haptics.light();
    setIsRefreshing(true);
    await refreshFlights();
    setIsRefreshing(false);
  };

  // Swipe gesture handler
  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;
      opacity.value = 1 - Math.abs(event.translationX) / 300;
    })
    .onEnd((event) => {
      const threshold = 100;

      if (event.translationX > threshold) {
        // Swipe right - go to previous month
        translateX.value = withTiming(400, { duration: 200 });
        opacity.value = withTiming(0, { duration: 200 }, () => {
          runOnJS(goToPreviousMonth)();
          translateX.value = -400;
          translateX.value = withTiming(0, { duration: 200 });
          opacity.value = withTiming(1, { duration: 200 });
        });
      } else if (event.translationX < -threshold) {
        // Swipe left - go to next month
        translateX.value = withTiming(-400, { duration: 200 });
        opacity.value = withTiming(0, { duration: 200 }, () => {
          runOnJS(goToNextMonth)();
          translateX.value = 400;
          translateX.value = withTiming(0, { duration: 200 });
          opacity.value = withTiming(1, { duration: 200 });
        });
      } else {
        // Reset if not swiped enough
        translateX.value = withTiming(0, { duration: 200 });
        opacity.value = withTiming(1, { duration: 200 });
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
  }));

  const monthStart = startOfMonth(selectedDate);
  const monthEnd = endOfMonth(selectedDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Group flights by date
  const flightsByDate = filteredLegs.reduce((acc, leg) => {
    const date = leg.departureDate;
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(leg);
    return acc;
  }, {} as Record<string, typeof filteredLegs>);

  const handleDatePress = async (date: Date) => {
    await haptics.light();
    setSelectedDate(date);
  };

  const handleFlightPress = (flight: typeof filteredLegs[0]) => {
    setSelectedFlight(flight);
    navigation.navigate("FlightDetail");
  };

  // Format selected date to yyyy-MM-dd in local timezone
  const year = selectedDate.getFullYear();
  const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
  const day = String(selectedDate.getDate()).padStart(2, '0');
  const selectedDateString = `${year}-${month}-${day}`;

  const flightsForSelectedDate = flightsByDate[selectedDateString] || [];

  console.log('Selected date:', selectedDate);
  console.log('Selected date string:', selectedDateString);
  console.log('Available date keys:', Object.keys(flightsByDate).slice(0, 10));
  console.log('Flights for selected date:', flightsForSelectedDate.length);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top - 20 }}>
      {/* Unified ScrollView for Calendar and Flights */}
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* Month Navigation */}
        <View style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingHorizontal: liquidGlass.spacingMd,
          paddingTop: 10,
          paddingBottom: 0,
        }}>
          <Pressable onPress={goToPreviousMonth} style={{ padding: 4 }}>
            <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
          </Pressable>
          <Text style={{ fontSize: liquidGlass.textBody, fontWeight: "600", color: "#FFFFFF" }}>
            {format(selectedDate, "MMMM yyyy")}
          </Text>
          <Pressable onPress={goToNextMonth} style={{ padding: 4 }}>
            <Ionicons name="chevron-forward" size={24} color="#FFFFFF" />
          </Pressable>
        </View>

        {/* Calendar Grid - Swipeable */}
        <GestureDetector gesture={panGesture}>
          <Animated.View style={animatedStyle}>
            <View style={{
              backgroundColor: "#000000",
              padding: liquidGlass.spacingMd,
              marginBottom: liquidGlass.spacingSm,
              borderRadius: liquidGlass.radiusCard
            }}>
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <View key={day} style={{ width: "14.28%", alignItems: "center", paddingVertical: liquidGlass.spacingXs }}>
                    <Text style={{ fontSize: liquidGlass.textSmall, fontWeight: "600", color: "#6B7280" }}>{day}</Text>
                  </View>
                ))}
              </View>

              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {/* Empty cells for days before month starts */}
                {Array.from({ length: monthStart.getDay() }).map((_, i) => (
                  <View key={`empty-${i}`} style={{ width: "14.28%", aspectRatio: 1 }} />
                ))}

                {/* Actual days */}
                {daysInMonth.map((day) => {
                  // Format date manually to avoid timezone issues
                  const year = day.getFullYear();
                  const month = String(day.getMonth() + 1).padStart(2, '0');
                  const dayNum = String(day.getDate()).padStart(2, '0');
                  const dateString = `${year}-${month}-${dayNum}`;

                  const flightCount = flightsByDate[dateString]?.length || 0;
                  const isSelected = isSameDay(day, selectedDate);
                  const isCurrentDay = isToday(day);

                  return (
                    <Pressable
                      key={dateString}
                      style={{ width: "14.28%", aspectRatio: 1, padding: 4 }}
                      onPress={() => handleDatePress(day)}
                    >
                      <View
                        style={{
                          flex: 1,
                          alignItems: "center",
                          justifyContent: "center",
                          borderRadius: 10,
                          backgroundColor: isSelected
                            ? "#00C802"
                            : isCurrentDay
                            ? "rgba(0, 200, 2, 0.15)"
                            : "rgba(255, 255, 255, 0.05)"
                        }}
                      >
                        <Text
                          style={{
                            fontSize: liquidGlass.textSmall,
                            fontWeight: "600",
                            color: isSelected
                              ? "#000000"
                              : isCurrentDay
                              ? "#00C802"
                              : "#FFFFFF"
                          }}
                        >
                          {format(day, "d")}
                        </Text>
                        {/* Show dot for all days to indicate availability */}
                        {!isSelected && (
                          <View style={{ position: "absolute", bottom: 4 }}>
                            <View style={{
                              width: 4,
                              height: 4,
                              borderRadius: 2,
                              backgroundColor: flightCount > 0 ? "#00C802" : "#4B5563"
                            }} />
                          </View>
                        )}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </Animated.View>
        </GestureDetector>

        {/* Action Buttons */}
        <View style={{
          paddingHorizontal: liquidGlass.spacingMd,
          marginBottom: liquidGlass.spacingMd,
          flexDirection: "row",
          gap: liquidGlass.spacingSm
        }}>
          <Pressable
            onPress={() => navigation.navigate("Filters")}
            style={{
              flex: 1,
              backgroundColor: "#1F1F1F",
              borderRadius: liquidGlass.radiusButton,
              paddingVertical: liquidGlass.spacingMd,
              paddingHorizontal: liquidGlass.spacingSm,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 0.5,
              borderColor: "#00C802",
            }}
          >
            <Ionicons name="options" size={20} color="#FFFFFF" style={{ marginRight: 6 }} />
            <Text style={{ color: "#FFFFFF", fontSize: liquidGlass.textCaption, fontWeight: "600" }}>
              Filter Flights
            </Text>
          </Pressable>

          <Pressable
            onPress={handleRefresh}
            disabled={isRefreshing || isLoading}
            style={{
              flex: 1,
              backgroundColor: "#00C802",
              borderRadius: liquidGlass.radiusButton,
              paddingVertical: liquidGlass.spacingMd,
              paddingHorizontal: liquidGlass.spacingSm,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              opacity: (isRefreshing || isLoading) ? 0.6 : 1
            }}
          >
            {isRefreshing || isLoading ? (
              <ActivityIndicator size="small" color="#000000" style={{ marginRight: 6 }} />
            ) : (
              <Ionicons name="refresh" size={20} color="#000000" style={{ marginRight: 6 }} />
            )}
            <Text style={{ color: "#000000", fontSize: liquidGlass.textCaption, fontWeight: "600" }}>
              {isRefreshing || isLoading ? "Refreshing..." : "Refresh Flights"}
            </Text>
          </Pressable>
        </View>

        {/* Flights List */}
        <View style={{ paddingHorizontal: liquidGlass.spacingMd, paddingBottom: 100 }}>
          {flightsForSelectedDate.length === 0 ? (
            <GlassCard style={{ padding: liquidGlass.spacingXl, alignItems: "center" }}>
              <Text style={{
                color: "#9CA3AF",
                textAlign: "center",
                fontSize: liquidGlass.textBody
              }}>
                No flights available on this date
              </Text>
            </GlassCard>
          ) : (
            flightsForSelectedDate.map((flight) => (
              <Pressable
                key={flight.id}
                onPress={() => handleFlightPress(flight)}
                style={{ marginBottom: liquidGlass.spacingMd }}
              >
                <GlassCard style={{ padding: liquidGlass.spacingMd }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: liquidGlass.spacingMd }}>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
                        <Text style={{
                          fontSize: liquidGlass.textTitle,
                          fontWeight: "bold",
                          color: "#FFFFFF"
                        }}>
                          {flight.departureAirport.code}
                        </Text>
                        <Ionicons
                          name="arrow-forward"
                          size={18}
                          color="#00C802"
                          style={{ marginHorizontal: 8 }}
                        />
                        <Text style={{
                          fontSize: liquidGlass.textTitle,
                          fontWeight: "bold",
                          color: "#FFFFFF"
                        }}>
                          {flight.arrivalAirport.code}
                        </Text>
                      </View>
                      <Text style={{ fontSize: liquidGlass.textSmall, color: "#9CA3AF" }}>
                        {flight.departureAirport.city} → {flight.arrivalAirport.city}
                      </Text>
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                      <FavoriteButton flightId={flight.id} size={22} style={{ marginBottom: 6 }} />
                      <Text style={{
                        fontSize: liquidGlass.textTitle,
                        fontWeight: "bold",
                        color: "#00C802"
                      }}>
                        ${flight.price.toLocaleString()}
                      </Text>
                    </View>
                  </View>

                  <View style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingTop: liquidGlass.spacingMd,
                    borderTopWidth: 0.5,
                    borderTopColor: "rgba(255, 255, 255, 0.1)"
                  }}>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      <Ionicons name="time-outline" size={16} color="#9CA3AF" />
                      <Text style={{ fontSize: liquidGlass.textSmall, color: "#9CA3AF", marginLeft: 4 }}>
                        {flight.departureTime}
                      </Text>
                    </View>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      <Ionicons name="airplane-outline" size={16} color="#9CA3AF" />
                      <Text style={{ fontSize: liquidGlass.textSmall, color: "#9CA3AF", marginLeft: 4 }}>
                        {flight.aircraftType}
                      </Text>
                    </View>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      <Ionicons name="people-outline" size={16} color="#9CA3AF" />
                      <Text style={{ fontSize: liquidGlass.textSmall, color: "#9CA3AF", marginLeft: 4 }}>
                        {flight.seatingCapacity} seats
                      </Text>
                    </View>
                  </View>
                </GlassCard>
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}
