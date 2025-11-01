import React, { useState } from "react";
import { View, Text, ScrollView, Pressable, Linking, Alert, Modal, Share, Image } from "react-native";
import { useFlightStore } from "../state/flightStore";
import { Ionicons } from "@expo/vector-icons";
import { format } from "date-fns";
import { useNavigation } from "@react-navigation/native";
import FavoriteButton from "../components/FavoriteButton";

export default function FlightDetailScreen() {
  const navigation = useNavigation();
  const selectedFlight = useFlightStore((s) => s.selectedFlight);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showPrice, setShowPrice] = useState(false);

  const handleBookFlight = () => {
    // Navigate to booking form
    (navigation as any).navigate("BookingForm");
  };

  const handleContactOperator = () => {
    setShowContactModal(true);
  };

  const handleShareFlight = async () => {
    if (!selectedFlight) return;

    try {
      await Share.share({
        message: `Check out this empty leg flight!\n\n${selectedFlight.departureAirport.code} → ${selectedFlight.arrivalAirport.code}\nDate: ${format(new Date(selectedFlight.departureDate), "MMM dd, yyyy")} at ${selectedFlight.departureTime}\nAircraft: ${selectedFlight.aircraftType}\nPrice: $${selectedFlight.price.toLocaleString()}\n\nBook your private jet flight today!`,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const handlePhoneCall = async () => {
    if (!selectedFlight?.operatorPhone) {
      Alert.alert("No Phone Number", "Operator phone number is not available.");
      return;
    }

    const phoneUrl = `tel:${selectedFlight.operatorPhone}`;
    const canOpen = await Linking.canOpenURL(phoneUrl);

    if (canOpen) {
      await Linking.openURL(phoneUrl);
      setShowContactModal(false);
    } else {
      Alert.alert("Error", "Unable to make phone calls on this device.");
    }
  };

  const handleEmail = async () => {
    if (!selectedFlight?.operatorEmail) {
      Alert.alert("No Email", "Operator email is not available.");
      return;
    }

    const subject = encodeURIComponent(
      `Inquiry: Empty Leg Flight ${selectedFlight.departureAirport.code} → ${selectedFlight.arrivalAirport.code}`
    );
    const body = encodeURIComponent(
      `Hello ${selectedFlight.operator},\n\nI am interested in booking the following empty leg flight:\n\nRoute: ${selectedFlight.departureAirport.name} (${selectedFlight.departureAirport.code}) → ${selectedFlight.arrivalAirport.name} (${selectedFlight.arrivalAirport.code})\nDate: ${format(new Date(selectedFlight.departureDate), "MMMM dd, yyyy")}\nTime: ${selectedFlight.departureTime}\nAircraft: ${selectedFlight.aircraftModel}\nPrice: $${selectedFlight.price.toLocaleString()}\n\nPlease let me know the availability and next steps.\n\nThank you!`
    );

    const emailUrl = `mailto:${selectedFlight.operatorEmail}?subject=${subject}&body=${body}`;
    const canOpen = await Linking.canOpenURL(emailUrl);

    if (canOpen) {
      await Linking.openURL(emailUrl);
      setShowContactModal(false);
    } else {
      Alert.alert("Error", "Unable to open email client on this device.");
    }
  };

  if (!selectedFlight) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <Text className="text-gray-500">No flight selected</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Aircraft Image Header */}
      <View className="w-full h-64 bg-gray-200">
        <Image
          source={selectedFlight.aircraftImageUrl ? { uri: selectedFlight.aircraftImageUrl } : require("../../assets/background-1761981896667.png")}
          className="w-full h-full"
          resizeMode="cover"
        />
        <View className="absolute top-0 left-0 right-0 bottom-0 bg-black/20" />
      </View>

      {/* Route Header */}
      <View className="bg-white p-6 mb-2">
        {/* Favorite and Share buttons */}
        <View className="flex-row items-center justify-end mb-4">
          <Pressable
            className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center mr-2"
            onPress={handleShareFlight}
          >
            <Ionicons name="share-outline" size={20} color="#374151" />
          </Pressable>
          <View className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center">
            <FavoriteButton flightId={selectedFlight.id} size={20} />
          </View>
        </View>

        <View className="flex-row items-center justify-center mb-4">
          <View className="items-center">
            <Text className="text-3xl font-bold text-gray-900">
              {selectedFlight.departureAirport.code}
            </Text>
            <Text className="text-sm text-gray-600 mt-1">
              {selectedFlight.departureAirport.city}
            </Text>
          </View>

          <View className="mx-6 items-center">
            <Ionicons name="airplane" size={32} color="#00C802" />
            <Text className="text-xs text-gray-500 mt-1">
              {selectedFlight.estimatedDuration}
            </Text>
          </View>

          <View className="items-center">
            <Text className="text-3xl font-bold text-gray-900">
              {selectedFlight.arrivalAirport.code}
            </Text>
            <Text className="text-sm text-gray-600 mt-1">
              {selectedFlight.arrivalAirport.city}
            </Text>
          </View>
        </View>

        {/* Subscription Info & Price Toggle */}
        <View className="bg-blue-50 rounded-xl p-4">
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-1">
              <Text className="text-sm font-semibold text-gray-900 mb-1">
                Included with Subscription
              </Text>
              <Text className="text-xs text-gray-600">
                Book this empty leg at no additional charge with your active membership
              </Text>
            </View>
          </View>

          {/* Optional Price Display */}
          <Pressable
            onPress={() => setShowPrice(!showPrice)}
            className="flex-row items-center justify-center mt-2 pt-3 border-t border-blue-100"
          >
            <Ionicons
              name={showPrice ? "eye-off-outline" : "eye-outline"}
              size={16}
              color="#00C802"
            />
            <Text className="text-xs text-blue-600 font-medium ml-2">
              {showPrice ? "Hide Charter Price" : "View Full Charter Price"}
            </Text>
          </Pressable>

          {showPrice && (
            <View className="mt-3 pt-3 border-t border-blue-100 items-center">
              <Text className="text-xs text-gray-600 mb-1">Full Charter Price</Text>
              <Text className="text-3xl font-bold text-blue-600">
                ${selectedFlight.price.toLocaleString()}
              </Text>
              <Text className="text-xs text-gray-500 mt-1">
                (Included with your subscription - $0 for you)
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Flight Details */}
      <View className="bg-white p-6 mb-2">
        <Text className="text-lg font-bold text-gray-900 mb-4">Flight Details</Text>

        <View className="space-y-4">
          <View className="flex-row justify-between py-3 border-b border-gray-100">
            <View className="flex-row items-center">
              <Ionicons name="calendar-outline" size={20} color="#6B7280" />
              <Text className="text-sm text-gray-600 ml-3">Date</Text>
            </View>
            <Text className="text-sm font-semibold text-gray-900">
              {format(new Date(selectedFlight.departureDate), "MMMM dd, yyyy")}
            </Text>
          </View>

          <View className="flex-row justify-between py-3 border-b border-gray-100">
            <View className="flex-row items-center">
              <Ionicons name="time-outline" size={20} color="#6B7280" />
              <Text className="text-sm text-gray-600 ml-3">Departure Time</Text>
            </View>
            <Text className="text-sm font-semibold text-gray-900">
              {selectedFlight.departureTime}
            </Text>
          </View>

          <View className="flex-row justify-between py-3 border-b border-gray-100">
            <View className="flex-row items-center">
              <Ionicons name="location-outline" size={20} color="#6B7280" />
              <Text className="text-sm text-gray-600 ml-3">Departure Airport</Text>
            </View>
            <View className="items-end">
              <Text className="text-sm font-semibold text-gray-900">
                {selectedFlight.departureAirport.name}
              </Text>
              <Text className="text-xs text-gray-500">
                {selectedFlight.departureAirport.city}, {selectedFlight.departureAirport.state}
              </Text>
            </View>
          </View>

          <View className="flex-row justify-between py-3 border-b border-gray-100">
            <View className="flex-row items-center">
              <Ionicons name="navigate-outline" size={20} color="#6B7280" />
              <Text className="text-sm text-gray-600 ml-3">Arrival Airport</Text>
            </View>
            <View className="items-end">
              <Text className="text-sm font-semibold text-gray-900">
                {selectedFlight.arrivalAirport.name}
              </Text>
              <Text className="text-xs text-gray-500">
                {selectedFlight.arrivalAirport.city}, {selectedFlight.arrivalAirport.state}
              </Text>
            </View>
          </View>

          <View className="flex-row justify-between py-3">
            <View className="flex-row items-center">
              <Ionicons name="timer-outline" size={20} color="#6B7280" />
              <Text className="text-sm text-gray-600 ml-3">Flight Duration</Text>
            </View>
            <Text className="text-sm font-semibold text-gray-900">
              {selectedFlight.estimatedDuration}
            </Text>
          </View>
        </View>
      </View>

      {/* Aircraft Details */}
      <View className="bg-white p-6 mb-2">
        <Text className="text-lg font-bold text-gray-900 mb-4">Aircraft Details</Text>

        <View className="space-y-4">
          <View className="flex-row justify-between py-3 border-b border-gray-100">
            <View className="flex-row items-center">
              <Ionicons name="airplane-outline" size={20} color="#6B7280" />
              <Text className="text-sm text-gray-600 ml-3">Aircraft Type</Text>
            </View>
            <Text className="text-sm font-semibold text-gray-900">
              {selectedFlight.aircraftType}
            </Text>
          </View>

          <View className="flex-row justify-between py-3 border-b border-gray-100">
            <View className="flex-row items-center">
              <Ionicons name="construct-outline" size={20} color="#6B7280" />
              <Text className="text-sm text-gray-600 ml-3">Model</Text>
            </View>
            <Text className="text-sm font-semibold text-gray-900">
              {selectedFlight.aircraftModel}
            </Text>
          </View>

          <View className="flex-row justify-between py-3 border-b border-gray-100">
            <View className="flex-row items-center">
              <Ionicons name="people-outline" size={20} color="#6B7280" />
              <Text className="text-sm text-gray-600 ml-3">Seating Capacity</Text>
            </View>
            <Text className="text-sm font-semibold text-gray-900">
              {selectedFlight.seatingCapacity} passengers
            </Text>
          </View>

          <View className="flex-row justify-between py-3">
            <View className="flex-row items-center">
              <Ionicons name="business-outline" size={20} color="#6B7280" />
              <Text className="text-sm text-gray-600 ml-3">Operator</Text>
            </View>
            <Text className="text-sm font-semibold text-gray-900">
              {selectedFlight.operator}
            </Text>
          </View>
        </View>
      </View>

      {/* Amenities */}
      <View className="bg-white p-6 mb-2">
        <Text className="text-lg font-bold text-gray-900 mb-4">Amenities</Text>
        <View className="flex-row flex-wrap">
          {selectedFlight.amenities.map((amenity, index) => (
            <View
              key={index}
              className="bg-blue-50 rounded-full px-4 py-2 mr-2 mb-2 flex-row items-center"
            >
              <Ionicons name="checkmark-circle" size={16} color="#00C802" />
              <Text className="text-sm text-blue-700 ml-2">{amenity}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Information */}
      <View className="bg-blue-50 p-6 mb-2">
        <View className="flex-row items-start">
          <Ionicons name="information-circle" size={24} color="#00C802" />
          <View className="flex-1 ml-3">
            <Text className="text-sm font-semibold text-gray-900 mb-1">
              About Empty Legs
            </Text>
            <Text className="text-sm text-gray-600 leading-5">
              Empty leg flights occur when a private jet needs to reposition without
              passengers. These flights offer significant savings of up to 75% compared to
              regular charter prices. Availability is subject to change.
            </Text>
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View className="p-6 pb-8">
        <Pressable
          className="bg-blue-600 rounded-xl py-4 items-center mb-3"
          onPress={handleBookFlight}
        >
          <Text className="text-white font-semibold text-base">Book This Flight</Text>
        </Pressable>
        <Pressable
          className="bg-gray-100 rounded-xl py-4 items-center"
          onPress={handleContactOperator}
        >
          <Text className="text-gray-700 font-semibold text-base">Contact Operator</Text>
        </Pressable>
      </View>

      {/* Contact Modal */}
      <Modal
        visible={showContactModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowContactModal(false)}
      >
        <Pressable
          className="flex-1 bg-black/50 justify-end"
          onPress={() => setShowContactModal(false)}
        >
          <Pressable
            className="bg-white rounded-t-3xl p-6"
            onPress={(e) => e.stopPropagation()}
          >
            <View className="items-center mb-4">
              <View className="w-12 h-1 bg-gray-300 rounded-full mb-4" />
              <Text className="text-xl font-bold text-gray-900">Contact {selectedFlight.operator}</Text>
            </View>

            <View className="space-y-3">
              {selectedFlight.operatorPhone && (
                <Pressable
                  className="bg-blue-600 rounded-xl py-4 flex-row items-center justify-center"
                  onPress={handlePhoneCall}
                >
                  <Ionicons name="call" size={20} color="white" />
                  <Text className="text-white font-semibold text-base ml-3">
                    Call {selectedFlight.operatorPhone}
                  </Text>
                </Pressable>
              )}

              {selectedFlight.operatorEmail && (
                <Pressable
                  className="bg-gray-100 rounded-xl py-4 flex-row items-center justify-center"
                  onPress={handleEmail}
                >
                  <Ionicons name="mail" size={20} color="#374151" />
                  <Text className="text-gray-700 font-semibold text-base ml-3">
                    Email {selectedFlight.operator}
                  </Text>
                </Pressable>
              )}

              <Pressable
                className="bg-white border border-gray-200 rounded-xl py-4 items-center"
                onPress={() => setShowContactModal(false)}
              >
                <Text className="text-gray-600 font-semibold text-base">Cancel</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}
