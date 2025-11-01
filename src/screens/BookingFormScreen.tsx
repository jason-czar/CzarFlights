import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { useFlightStore } from "../state/flightStore";
import { useAuthStore } from "../state/authStore";
import { useBookingStore } from "../state/bookingStore";
import { format } from "date-fns";

type BookingFormRouteProp = RouteProp<{ params: { flightId?: string } }, "params">;

export default function BookingFormScreen() {
  const navigation = useNavigation();
  const route = useRoute<BookingFormRouteProp>();
  const selectedFlight = useFlightStore((s) => s.selectedFlight);
  const user = useAuthStore((s) => s.user);
  const { createBooking, isLoading } = useBookingStore();

  const [passengerName, setPassengerName] = useState(user?.name || "");
  const [passengerEmail, setPassengerEmail] = useState(user?.email || "");
  const [passengerPhone, setPassengerPhone] = useState(user?.phone || "");
  const [numberOfPassengers, setNumberOfPassengers] = useState("1");
  const [specialRequests, setSpecialRequests] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);

  const handleSubmit = async () => {
    // Validation
    if (!passengerName || !passengerEmail || !passengerPhone || !numberOfPassengers) {
      Alert.alert("Missing Information", "Please fill in all required fields.");
      return;
    }

    if (!passengerEmail.includes("@")) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    const numPassengers = parseInt(numberOfPassengers, 10);
    if (isNaN(numPassengers) || numPassengers < 1 || numPassengers > 20) {
      Alert.alert("Invalid Number", "Please enter a valid number of passengers (1-20).");
      return;
    }

    if (!termsAccepted) {
      Alert.alert("Terms Required", "Please accept the terms and conditions to continue.");
      return;
    }

    if (!selectedFlight) {
      Alert.alert("Error", "No flight selected. Please go back and select a flight.");
      return;
    }

    try {
      const booking = await createBooking(selectedFlight, {
        passengerName,
        passengerEmail,
        passengerPhone,
        numberOfPassengers: numPassengers,
        specialRequests: specialRequests || undefined,
      });

      // Navigate to confirmation screen
      (navigation as any).navigate("BookingConfirmation", { bookingId: booking.id });
    } catch (error) {
      Alert.alert("Booking Failed", error instanceof Error ? error.message : "Please try again.");
    }
  };

  if (!selectedFlight) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 items-center justify-center">
          <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
          <Text className="text-gray-500 mt-4">No flight selected</Text>
          <Pressable className="mt-4" onPress={() => navigation.goBack()}>
            <Text className="text-blue-600 font-semibold">Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView className="flex-1" keyboardShouldPersistTaps="handled">
          {/* Flight Summary */}
          <View className="bg-white p-6 mb-2">
            <Text className="text-lg font-bold text-gray-900 mb-4">Flight Summary</Text>
            <View className="space-y-3">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-gray-600">Route</Text>
                <Text className="text-sm font-semibold text-gray-900">
                  {selectedFlight.departureAirport.code} → {selectedFlight.arrivalAirport.code}
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-gray-600">Date</Text>
                <Text className="text-sm font-semibold text-gray-900">
                  {format(new Date(selectedFlight.departureDate), "MMM dd, yyyy")}
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-gray-600">Time</Text>
                <Text className="text-sm font-semibold text-gray-900">
                  {selectedFlight.departureTime}
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-gray-600">Aircraft</Text>
                <Text className="text-sm font-semibold text-gray-900">
                  {selectedFlight.aircraftType}
                </Text>
              </View>
              <View className="flex-row items-center justify-between pt-3 border-t border-gray-200">
                <Text className="text-base font-bold text-gray-900">Total Price</Text>
                <Text className="text-xl font-bold text-blue-600">
                  ${selectedFlight.price.toLocaleString()}
                </Text>
              </View>
            </View>
          </View>

          {/* Passenger Details */}
          <View className="bg-white p-6 mb-2">
            <Text className="text-lg font-bold text-gray-900 mb-4">Passenger Details</Text>

            <View className="space-y-4">
              {/* Name */}
              <View>
                <Text className="text-sm font-semibold text-gray-700 mb-2">Full Name *</Text>
                <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
                  <Ionicons name="person-outline" size={20} color="#9CA3AF" />
                  <TextInput
                    className="flex-1 ml-3 text-base text-gray-900"
                    placeholder="John Doe"
                    placeholderTextColor="#9CA3AF"
                    value={passengerName}
                    onChangeText={setPassengerName}
                    editable={!isLoading}
                  />
                </View>
              </View>

              {/* Email */}
              <View>
                <Text className="text-sm font-semibold text-gray-700 mb-2">Email *</Text>
                <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
                  <Ionicons name="mail-outline" size={20} color="#9CA3AF" />
                  <TextInput
                    className="flex-1 ml-3 text-base text-gray-900"
                    placeholder="your@email.com"
                    placeholderTextColor="#9CA3AF"
                    value={passengerEmail}
                    onChangeText={setPassengerEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    editable={!isLoading}
                  />
                </View>
              </View>

              {/* Phone */}
              <View>
                <Text className="text-sm font-semibold text-gray-700 mb-2">Phone *</Text>
                <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
                  <Ionicons name="call-outline" size={20} color="#9CA3AF" />
                  <TextInput
                    className="flex-1 ml-3 text-base text-gray-900"
                    placeholder="+1 (555) 123-4567"
                    placeholderTextColor="#9CA3AF"
                    value={passengerPhone}
                    onChangeText={setPassengerPhone}
                    keyboardType="phone-pad"
                    editable={!isLoading}
                  />
                </View>
              </View>

              {/* Number of Passengers */}
              <View>
                <Text className="text-sm font-semibold text-gray-700 mb-2">
                  Number of Passengers *
                </Text>
                <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
                  <Ionicons name="people-outline" size={20} color="#9CA3AF" />
                  <TextInput
                    className="flex-1 ml-3 text-base text-gray-900"
                    placeholder="1"
                    placeholderTextColor="#9CA3AF"
                    value={numberOfPassengers}
                    onChangeText={setNumberOfPassengers}
                    keyboardType="number-pad"
                    editable={!isLoading}
                  />
                </View>
                <Text className="text-xs text-gray-500 mt-1">
                  Max capacity: {selectedFlight.seatingCapacity} passengers
                </Text>
              </View>

              {/* Special Requests */}
              <View>
                <Text className="text-sm font-semibold text-gray-700 mb-2">
                  Special Requests (Optional)
                </Text>
                <View className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
                  <TextInput
                    className="text-base text-gray-900 min-h-20"
                    placeholder="Any special requirements or requests..."
                    placeholderTextColor="#9CA3AF"
                    value={specialRequests}
                    onChangeText={setSpecialRequests}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    editable={!isLoading}
                  />
                </View>
              </View>
            </View>
          </View>

          {/* Terms and Conditions */}
          <View className="bg-white p-6 mb-2">
            <Text className="text-lg font-bold text-gray-900 mb-4">Terms & Conditions</Text>

            <Pressable
              className="flex-row items-start"
              onPress={() => setTermsAccepted(!termsAccepted)}
              disabled={isLoading}
            >
              <View
                className={`w-6 h-6 rounded border-2 items-center justify-center mr-3 ${
                  termsAccepted ? "bg-blue-600 border-blue-600" : "border-gray-300"
                }`}
              >
                {termsAccepted && <Ionicons name="checkmark" size={16} color="white" />}
              </View>
              <Text className="flex-1 text-sm text-gray-600 leading-5">
                I agree to the terms and conditions, including the cancellation policy. I understand
                that empty leg flights are subject to availability and may be cancelled by the
                operator.
              </Text>
            </Pressable>
          </View>

          {/* Important Information */}
          <View className="bg-blue-50 p-6 mb-2">
            <View className="flex-row items-start">
              <Ionicons name="information-circle" size={24} color="#00C802" />
              <View className="flex-1 ml-3">
                <Text className="text-sm font-semibold text-gray-900 mb-1">
                  Important Information
                </Text>
                <Text className="text-sm text-gray-600 leading-5">
                  Your booking request will be sent to the operator for confirmation. You will
                  receive an email with booking details and payment instructions within 24 hours.
                </Text>
              </View>
            </View>
          </View>

          {/* Submit Button */}
          <View className="p-6">
            <Pressable
              className={`rounded-xl py-4 items-center ${
                isLoading ? "bg-blue-400" : "bg-blue-600"
              }`}
              onPress={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-semibold text-base">Submit Booking Request</Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
