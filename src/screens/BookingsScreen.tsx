import React from "react";
import { View, Text, ScrollView, Pressable, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useBookingStore } from "../state/bookingStore";
import { useAuthStore } from "../state/authStore";
import { useThemeStore, liquidGlass, getThemeColors } from "../state/themeStore";
import { Booking, BookingStatus } from "../types/booking";
import { format } from "date-fns";
import GlassCard from "../components/GlassCard";
import { haptics } from "../utils/haptics";

function getStatusColor(status: BookingStatus): { bg: string; text: string; icon: string } {
  switch (status) {
    case "confirmed":
      return { bg: "rgba(0, 200, 2, 0.15)", text: "#00C802", icon: "#00C802" };
    case "pending":
      return { bg: "rgba(251, 146, 60, 0.15)", text: "#FB923C", icon: "#FB923C" };
    case "cancelled":
      return { bg: "rgba(239, 68, 68, 0.15)", text: "#EF4444", icon: "#EF4444" };
    case "completed":
      return { bg: "rgba(107, 114, 128, 0.15)", text: "#6B7280", icon: "#6B7280" };
    default:
      return { bg: "rgba(107, 114, 128, 0.15)", text: "#6B7280", icon: "#6B7280" };
  }
}

function getStatusIcon(status: BookingStatus): string {
  switch (status) {
    case "confirmed":
      return "checkmark-circle";
    case "pending":
      return "time";
    case "cancelled":
      return "close-circle";
    case "completed":
      return "checkmark-done";
    default:
      return "help-circle";
  }
}

function BookingCard({ booking }: { booking: Booking }) {
  const navigation = useNavigation();
  const { cancelBooking } = useBookingStore();
  const theme = useThemeStore((s) => s.theme);
  const colors = getThemeColors(theme);
  const statusColors = getStatusColor(booking.status);
  const statusIcon = getStatusIcon(booking.status);

  const handleCancelBooking = async () => {
    await haptics.medium();
    Alert.alert(
      "Cancel Booking",
      "Are you sure you want to cancel this booking? This action cannot be undone.",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: () => {
            cancelBooking(booking.id);
            Alert.alert("Booking Cancelled", "Your booking has been cancelled successfully.");
          },
        },
      ]
    );
  };

  const handleViewDetails = async () => {
    await haptics.light();
    (navigation as any).navigate("BookingDetail", { bookingId: booking.id });
  };

  return (
    <Pressable onPress={handleViewDetails} style={{ marginBottom: liquidGlass.spacingMd }}>
      <GlassCard style={{ padding: liquidGlass.spacingMd }}>
        {/* Header */}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: liquidGlass.spacingMd }}>
          <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
            <View style={{
              width: 40,
              height: 40,
              backgroundColor: colors.highlight,
              borderRadius: 20,
              alignItems: "center",
              justifyContent: "center",
              marginRight: liquidGlass.spacingSm,
              borderWidth: 0.5,
              borderColor: colors.border
            }}>
              <Ionicons name="airplane" size={20} color={colors.text} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: liquidGlass.textBody, fontWeight: "bold", color: colors.text }}>
                {booking.departureAirport.code} → {booking.arrivalAirport.code}
              </Text>
              <Text style={{ fontSize: liquidGlass.textSmall, color: colors.textTertiary }}>
                Confirmation: {booking.confirmationNumber}
              </Text>
            </View>
          </View>

          <View style={{
            backgroundColor: statusColors.bg,
            paddingHorizontal: liquidGlass.spacingSm,
            paddingVertical: 4,
            borderRadius: 999,
            flexDirection: "row",
            alignItems: "center",
            borderWidth: 0.5,
            borderColor: statusColors.icon + "40"
          }}>
            <Ionicons name={statusIcon as any} size={14} color={statusColors.icon} />
            <Text style={{ fontSize: liquidGlass.textSmall, fontWeight: "600", marginLeft: 4, color: statusColors.text, textTransform: "capitalize" }}>
              {booking.status}
            </Text>
          </View>
        </View>

        {/* Flight Info */}
        <View style={{ marginBottom: liquidGlass.spacingMd }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: liquidGlass.spacingXs }}>
            <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
            <Text style={{ fontSize: liquidGlass.textCaption, color: colors.textSecondary, marginLeft: 8 }}>
              {format(new Date(booking.departureDate), "MMM dd, yyyy")} at {booking.departureTime}
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: liquidGlass.spacingXs }}>
            <Ionicons name="people-outline" size={16} color={colors.textSecondary} />
            <Text style={{ fontSize: liquidGlass.textCaption, color: colors.textSecondary, marginLeft: 8 }}>
              {booking.numberOfPassengers} passenger{booking.numberOfPassengers > 1 ? "s" : ""}
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Ionicons name="cash-outline" size={16} color={colors.textSecondary} />
            <Text style={{ fontSize: liquidGlass.textCaption, color: colors.textSecondary, marginLeft: 8 }}>
              ${booking.price.toLocaleString()}
            </Text>
          </View>
        </View>

        {/* Actions */}
        <View style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: liquidGlass.spacingMd,
          borderTopWidth: 0.5,
          borderTopColor: colors.borderSubtle
        }}>
          <Pressable style={{ flexDirection: "row", alignItems: "center" }} onPress={handleViewDetails}>
            <Ionicons name="eye-outline" size={18} color="#00C802" />
            <Text style={{ fontSize: liquidGlass.textSmall, color: "#00C802", fontWeight: "600", marginLeft: 4 }}>
              View Details
            </Text>
          </Pressable>

          {booking.status === "pending" && (
            <Pressable style={{ flexDirection: "row", alignItems: "center" }} onPress={handleCancelBooking}>
              <Ionicons name="close-circle-outline" size={18} color="#EF4444" />
              <Text style={{ fontSize: liquidGlass.textSmall, color: "#EF4444", fontWeight: "600", marginLeft: 4 }}>
                Cancel
              </Text>
            </Pressable>
          )}
        </View>
      </GlassCard>
    </Pressable>
  );
}

export default function BookingsScreen() {
  const user = useAuthStore((s) => s.user);
  const bookings = useBookingStore((s) => s.bookings);
  const theme = useThemeStore((s) => s.theme);
  const colors = getThemeColors(theme);

  // Filter bookings by current user
  const userBookings = user ? bookings.filter((b) => b.userId === "current-user") : [];

  // Group bookings by status
  const upcomingBookings = userBookings.filter(
    (b) => b.status === "pending" || b.status === "confirmed"
  );
  const pastBookings = userBookings.filter((b) => b.status === "completed" || b.status === "cancelled");

  if (userBookings.length === 0) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
        <View style={{
          backgroundColor: "#000000",
          padding: liquidGlass.spacingXl,
          borderBottomWidth: 0.5,
          borderBottomColor: "#262626"
        }}>
          <Text style={{ fontSize: liquidGlass.textTitle, fontWeight: "bold", color: colors.text }}>
            My Bookings
          </Text>
        </View>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: liquidGlass.spacingXl }}>
          <GlassCard style={{ borderRadius: 999, padding: liquidGlass.spacingXl, marginBottom: liquidGlass.spacingMd }}>
            <Ionicons name="calendar-outline" size={48} color={colors.textSecondary} />
          </GlassCard>
          <Text style={{ fontSize: liquidGlass.textSubtitle, fontWeight: "bold", color: colors.text, marginBottom: liquidGlass.spacingXs }}>
            No Bookings Yet
          </Text>
          <Text style={{ fontSize: liquidGlass.textCaption, color: colors.textTertiary, textAlign: "center" }}>
            When you book a flight, you will see it here
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <View style={{
        backgroundColor: "#000000",
        padding: liquidGlass.spacingXl,
        borderBottomWidth: 0.5,
        borderBottomColor: "#262626"
      }}>
        <Text style={{ fontSize: liquidGlass.textTitle, fontWeight: "bold", color: colors.text }}>
          My Bookings
        </Text>
        <Text style={{ fontSize: liquidGlass.textCaption, color: colors.textSecondary, marginTop: 4 }}>
          {userBookings.length} total booking{userBookings.length !== 1 ? "s" : ""}
        </Text>
      </View>

      <ScrollView style={{ flex: 1, padding: liquidGlass.spacingXl }}>
        {/* Upcoming Bookings */}
        {upcomingBookings.length > 0 && (
          <View style={{ marginBottom: liquidGlass.spacingLg }}>
            <Text style={{
              fontSize: liquidGlass.textSmall,
              fontWeight: "bold",
              color: colors.textSecondary,
              textTransform: "uppercase",
              letterSpacing: 1,
              marginBottom: liquidGlass.spacingMd
            }}>
              Upcoming ({upcomingBookings.length})
            </Text>
            {upcomingBookings.map((booking) => (
              <BookingCard key={booking.id} booking={booking} />
            ))}
          </View>
        )}

        {/* Past Bookings */}
        {pastBookings.length > 0 && (
          <View style={{ marginBottom: liquidGlass.spacingLg }}>
            <Text style={{
              fontSize: liquidGlass.textSmall,
              fontWeight: "bold",
              color: colors.textSecondary,
              textTransform: "uppercase",
              letterSpacing: 1,
              marginBottom: liquidGlass.spacingMd
            }}>
              Past ({pastBookings.length})
            </Text>
            {pastBookings.map((booking) => (
              <BookingCard key={booking.id} booking={booking} />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
