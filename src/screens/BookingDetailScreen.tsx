import React from "react";
import { View, Text, ScrollView, Pressable, Alert, Share } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { useBookingStore } from "../state/bookingStore";
import { BookingStatus } from "../types/booking";
import { format } from "date-fns";

type BookingDetailRouteProp = RouteProp<{ params: { bookingId: string } }, "params">;

function getStatusColor(status: BookingStatus): { bg: string; text: string; icon: string } {
  switch (status) {
    case "confirmed":
      return { bg: "bg-green-100", text: "text-green-700", icon: "checkmark-circle" };
    case "pending":
      return { bg: "bg-yellow-100", text: "text-yellow-700", icon: "time" };
    case "cancelled":
      return { bg: "bg-red-100", text: "text-red-700", icon: "close-circle" };
    case "completed":
      return { bg: "bg-gray-100", text: "text-gray-700", icon: "checkmark-done" };
    default:
      return { bg: "bg-gray-100", text: "text-gray-700", icon: "help-circle" };
  }
}

export default function BookingDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute<BookingDetailRouteProp>();
  const { bookingId } = route.params;
  const booking = useBookingStore((s) => s.getBookingById(bookingId));
  const { cancelBooking } = useBookingStore();

  const handleCancelBooking = () => {
    Alert.alert(
      "Cancel Booking",
      "Are you sure you want to cancel this booking? This action cannot be undone.",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: () => {
            cancelBooking(bookingId);
            Alert.alert("Booking Cancelled", "Your booking has been cancelled successfully.", [
              {
                text: "OK",
                onPress: () => navigation.goBack(),
              },
            ]);
          },
        },
      ]
    );
  };

  const handleShare = async () => {
    if (!booking) return;

    try {
      await Share.share({
        message: `Flight Booking Details\n\nConfirmation: ${booking.confirmationNumber}\nRoute: ${booking.departureAirport.code} → ${booking.arrivalAirport.code}\nDate: ${format(new Date(booking.departureDate), "MMM dd, yyyy")} at ${booking.departureTime}\nPassenger: ${booking.passengerName}\nStatus: ${booking.status}`,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  if (!booking) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 items-center justify-center">
          <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
          <Text className="text-gray-500 mt-4">Booking not found</Text>
          <Pressable className="mt-4" onPress={() => navigation.goBack()}>
            <Text className="text-blue-600 font-semibold">Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const statusStyle = getStatusColor(booking.status);

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["bottom"]}>
      <ScrollView className="flex-1">
        {/* Status Header */}
        <View className="bg-white p-6">
          <View className={`${statusStyle.bg} rounded-xl p-4 items-center`}>
            <Ionicons name={statusStyle.icon as any} size={48} color={statusStyle.text.replace("text-", "#")} />
            <Text className={`text-lg font-bold ${statusStyle.text} mt-2 capitalize`}>
              {booking.status}
            </Text>
            {booking.confirmationNumber && (
              <Text className="text-sm text-gray-600 mt-1">
                Confirmation: {booking.confirmationNumber}
              </Text>
            )}
          </View>
        </View>

        {/* Flight Details */}
        <View className="bg-white p-6 mt-2">
          <Text className="text-lg font-bold text-gray-900 mb-4">Flight Details</Text>

          <View className="space-y-3">
            <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
              <Text className="text-sm text-gray-600">Route</Text>
              <Text className="text-sm font-semibold text-gray-900">
                {booking.departureAirport.code} → {booking.arrivalAirport.code}
              </Text>
            </View>

            <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
              <Text className="text-sm text-gray-600">Departure</Text>
              <View className="items-end">
                <Text className="text-sm font-semibold text-gray-900">
                  {booking.departureAirport.name}
                </Text>
                <Text className="text-xs text-gray-500">{booking.departureAirport.city}</Text>
              </View>
            </View>

            <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
              <Text className="text-sm text-gray-600">Arrival</Text>
              <View className="items-end">
                <Text className="text-sm font-semibold text-gray-900">
                  {booking.arrivalAirport.name}
                </Text>
                <Text className="text-xs text-gray-500">{booking.arrivalAirport.city}</Text>
              </View>
            </View>

            <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
              <Text className="text-sm text-gray-600">Date</Text>
              <Text className="text-sm font-semibold text-gray-900">
                {format(new Date(booking.departureDate), "MMMM dd, yyyy")}
              </Text>
            </View>

            <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
              <Text className="text-sm text-gray-600">Time</Text>
              <Text className="text-sm font-semibold text-gray-900">{booking.departureTime}</Text>
            </View>

            <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
              <Text className="text-sm text-gray-600">Aircraft</Text>
              <Text className="text-sm font-semibold text-gray-900">{booking.aircraftType}</Text>
            </View>

            <View className="flex-row items-center justify-between py-2">
              <Text className="text-sm text-gray-600">Operator</Text>
              <Text className="text-sm font-semibold text-gray-900">{booking.operator}</Text>
            </View>
          </View>
        </View>

        {/* Passenger Details */}
        <View className="bg-white p-6 mt-2">
          <Text className="text-lg font-bold text-gray-900 mb-4">Passenger Information</Text>

          <View className="space-y-3">
            <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
              <Text className="text-sm text-gray-600">Name</Text>
              <Text className="text-sm font-semibold text-gray-900">{booking.passengerName}</Text>
            </View>

            <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
              <Text className="text-sm text-gray-600">Email</Text>
              <Text className="text-sm font-semibold text-gray-900">{booking.passengerEmail}</Text>
            </View>

            <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
              <Text className="text-sm text-gray-600">Phone</Text>
              <Text className="text-sm font-semibold text-gray-900">{booking.passengerPhone}</Text>
            </View>

            <View className="flex-row items-center justify-between py-2">
              <Text className="text-sm text-gray-600">Passengers</Text>
              <Text className="text-sm font-semibold text-gray-900">
                {booking.numberOfPassengers}
              </Text>
            </View>

            {booking.specialRequests && (
              <View className="py-2 border-t border-gray-100">
                <Text className="text-sm text-gray-600 mb-2">Special Requests</Text>
                <Text className="text-sm text-gray-900">{booking.specialRequests}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Booking Information */}
        <View className="bg-white p-6 mt-2">
          <Text className="text-lg font-bold text-gray-900 mb-4">Booking Information</Text>

          <View className="space-y-3">
            <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
              <Text className="text-sm text-gray-600">Booked On</Text>
              <Text className="text-sm font-semibold text-gray-900">
                {format(new Date(booking.bookingDate), "MMM dd, yyyy")}
              </Text>
            </View>

            <View className="flex-row items-center justify-between py-2">
              <Text className="text-sm text-gray-600">Total Amount</Text>
              <Text className="text-lg font-bold text-blue-600">
                ${booking.price.toLocaleString()}
              </Text>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View className="p-6 space-y-3">
          <Pressable
            className="bg-gray-100 rounded-xl py-4 flex-row items-center justify-center"
            onPress={handleShare}
          >
            <Ionicons name="share-outline" size={20} color="#374151" />
            <Text className="text-gray-700 font-semibold text-base ml-2">Share Details</Text>
          </Pressable>

          {booking.status === "pending" && (
            <Pressable
              className="bg-red-50 border border-red-200 rounded-xl py-4 items-center"
              onPress={handleCancelBooking}
            >
              <Text className="text-red-600 font-semibold text-base">Cancel Booking</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
