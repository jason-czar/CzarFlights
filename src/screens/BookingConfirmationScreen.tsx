import React, { useEffect } from "react";
import { View, Text, ScrollView, Pressable, Share } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { useBookingStore } from "../state/bookingStore";
import { format } from "date-fns";
import { haptics } from "../utils/haptics";

type BookingConfirmationRouteProp = RouteProp<
  { params: { bookingId: string } },
  "params"
>;

export default function BookingConfirmationScreen() {
  const navigation = useNavigation();
  const route = useRoute<BookingConfirmationRouteProp>();
  const { bookingId } = route.params;
  const booking = useBookingStore((s) => s.getBookingById(bookingId));

  // Success haptic when screen loads
  useEffect(() => {
    haptics.success();
  }, []);

  const handleShare = async () => {
    if (!booking) return;

    try {
      await haptics.medium();
      await Share.share({
        message: `Flight Booking Confirmation\n\nConfirmation: ${booking.confirmationNumber}\nRoute: ${booking.departureAirport.code} → ${booking.arrivalAirport.code}\nDate: ${format(new Date(booking.departureDate), "MMM dd, yyyy")} at ${booking.departureTime}\nPassenger: ${booking.passengerName}\n\nThank you for choosing private aviation!`,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const handleDone = async () => {
    await haptics.light();
    // Navigate back to home (Main Tabs)
    (navigation as any).reset({
      index: 0,
      routes: [{ name: "MainTabs" }],
    });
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

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["bottom"]}>
      <ScrollView className="flex-1">
        {/* Success Header */}
        <View className="bg-white p-6 items-center">
          <View className="w-20 h-20 bg-green-100 rounded-full items-center justify-center mb-4">
            <Ionicons name="checkmark-circle" size={64} color="#10B981" />
          </View>
          <Text className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</Text>
          <Text className="text-base text-gray-600 text-center">
            Your booking request has been submitted successfully
          </Text>
        </View>

        {/* Confirmation Number */}
        <View className="bg-blue-50 p-6 m-4 rounded-xl">
          <Text className="text-sm text-gray-600 text-center mb-2">Confirmation Number</Text>
          <Text className="text-3xl font-bold text-blue-600 text-center tracking-wider">
            {booking.confirmationNumber}
          </Text>
        </View>

        {/* Flight Details */}
        <View className="bg-white p-6 mb-2">
          <Text className="text-lg font-bold text-gray-900 mb-4">Flight Details</Text>

          <View className="space-y-3">
            <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
              <Text className="text-sm text-gray-600">Route</Text>
              <Text className="text-sm font-semibold text-gray-900">
                {booking.departureAirport.code} → {booking.arrivalAirport.code}
              </Text>
            </View>

            <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
              <Text className="text-sm text-gray-600">From</Text>
              <Text className="text-sm font-semibold text-gray-900">
                {booking.departureAirport.city}
              </Text>
            </View>

            <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
              <Text className="text-sm text-gray-600">To</Text>
              <Text className="text-sm font-semibold text-gray-900">
                {booking.arrivalAirport.city}
              </Text>
            </View>

            <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
              <Text className="text-sm text-gray-600">Date</Text>
              <Text className="text-sm font-semibold text-gray-900">
                {format(new Date(booking.departureDate), "MMMM dd, yyyy")}
              </Text>
            </View>

            <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
              <Text className="text-sm text-gray-600">Departure Time</Text>
              <Text className="text-sm font-semibold text-gray-900">{booking.departureTime}</Text>
            </View>

            <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
              <Text className="text-sm text-gray-600">Aircraft</Text>
              <Text className="text-sm font-semibold text-gray-900">{booking.aircraftType}</Text>
            </View>

            <View className="flex-row items-center justify-between py-2 border-b border-gray-100">
              <Text className="text-sm text-gray-600">Operator</Text>
              <Text className="text-sm font-semibold text-gray-900">{booking.operator}</Text>
            </View>

            <View className="flex-row items-center justify-between py-2">
              <Text className="text-sm text-gray-600">Passengers</Text>
              <Text className="text-sm font-semibold text-gray-900">
                {booking.numberOfPassengers}
              </Text>
            </View>
          </View>
        </View>

        {/* Passenger Details */}
        <View className="bg-white p-6 mb-2">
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

            <View className="flex-row items-center justify-between py-2">
              <Text className="text-sm text-gray-600">Phone</Text>
              <Text className="text-sm font-semibold text-gray-900">{booking.passengerPhone}</Text>
            </View>

            {booking.specialRequests && (
              <View className="py-2 border-t border-gray-100">
                <Text className="text-sm text-gray-600 mb-2">Special Requests</Text>
                <Text className="text-sm text-gray-900">{booking.specialRequests}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Price */}
        <View className="bg-white p-6 mb-2">
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-bold text-gray-900">Total Amount</Text>
            <Text className="text-2xl font-bold text-blue-600">
              ${booking.price.toLocaleString()}
            </Text>
          </View>
        </View>

        {/* Next Steps */}
        <View className="bg-blue-50 p-6 mb-2">
          <View className="flex-row items-start">
            <Ionicons name="information-circle" size={24} color="#00C802" />
            <View className="flex-1 ml-3">
              <Text className="text-sm font-semibold text-gray-900 mb-2">Next Steps</Text>
              <Text className="text-sm text-gray-600 leading-5 mb-2">
                1. You will receive a confirmation email at {booking.passengerEmail} within 24
                hours.
              </Text>
              <Text className="text-sm text-gray-600 leading-5 mb-2">
                2. The operator will contact you with payment instructions and final details.
              </Text>
              <Text className="text-sm text-gray-600 leading-5">
                3. Please arrive at the FBO 30 minutes before departure.
              </Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View className="p-6 space-y-3">
          <Pressable
            className="bg-gray-100 rounded-xl py-4 flex-row items-center justify-center"
            onPress={handleShare}
          >
            <Ionicons name="share-outline" size={20} color="#374151" />
            <Text className="text-gray-700 font-semibold text-base ml-2">Share Booking</Text>
          </Pressable>

          <Pressable
            className="bg-blue-600 rounded-xl py-4 items-center"
            onPress={handleDone}
          >
            <Text className="text-white font-semibold text-base">Done</Text>
          </Pressable>

          <Pressable
            className="py-4 items-center"
            onPress={() => (navigation as any).navigate("MainTabs", { screen: "Profile" })}
          >
            <Text className="text-blue-600 font-semibold text-base">View My Bookings</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
