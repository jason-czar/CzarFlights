import React, { useEffect } from "react";
import { View, Text, Pressable, ScrollView, Dimensions } from "react-native";
import MapView, { Marker, Polyline, PROVIDER_DEFAULT } from "react-native-maps";
import { Ionicons } from "@expo/vector-icons";
import { useFlightStore } from "../state/flightStore";
import { EmptyLeg } from "../types/flight";
import { format } from "date-fns";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/AppNavigator";
import { haptics } from "../utils/haptics";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function MapScreen() {
  const navigation = useNavigation<NavigationProp>();
  const filteredLegs = useFlightStore((s) => s.filteredLegs);
  const loadFlights = useFlightStore((s) => s.loadFlights);
  const setSelectedFlight = useFlightStore((s) => s.setSelectedFlight);
  const [selectedLeg, setSelectedLeg] = React.useState<EmptyLeg | null>(null);
  const [showFilters, setShowFilters] = React.useState(false);

  // Load flights when component mounts
  useEffect(() => {
    loadFlights();
  }, []);

  const handleMarkerPress = async (leg: EmptyLeg) => {
    await haptics.selection();
    setSelectedLeg(leg);
  };

  const handleFlightPress = async (leg: EmptyLeg) => {
    await haptics.light();
    setSelectedFlight(leg);
    navigation.navigate("FlightDetail");
  };

  const { width, height } = Dimensions.get("window");

  return (
    <View className="flex-1 bg-white">
      <MapView
        provider={PROVIDER_DEFAULT}
        style={{ width, height }}
        initialRegion={{
          latitude: 39.8283,
          longitude: -98.5795,
          latitudeDelta: 20,
          longitudeDelta: 20,
        }}
      >
        {filteredLegs.map((leg) => (
          <React.Fragment key={leg.id}>
            <Marker
              coordinate={{
                latitude: leg.departureAirport.latitude,
                longitude: leg.departureAirport.longitude,
              }}
              onPress={() => handleMarkerPress(leg)}
            >
              <View className="bg-blue-500 rounded-full p-2">
                <Ionicons name="airplane" size={16} color="white" />
              </View>
            </Marker>
            <Marker
              coordinate={{
                latitude: leg.arrivalAirport.latitude,
                longitude: leg.arrivalAirport.longitude,
              }}
              pinColor="green"
            >
              <View className="bg-green-500 rounded-full p-2">
                <Ionicons name="location" size={16} color="white" />
              </View>
            </Marker>
            {selectedLeg?.id === leg.id && (
              <Polyline
                coordinates={[
                  {
                    latitude: leg.departureAirport.latitude,
                    longitude: leg.departureAirport.longitude,
                  },
                  {
                    latitude: leg.arrivalAirport.latitude,
                    longitude: leg.arrivalAirport.longitude,
                  },
                ]}
                strokeColor="#00C802"
                strokeWidth={3}
                lineDashPattern={[5, 5]}
              />
            )}
          </React.Fragment>
        ))}
      </MapView>

      {/* Floating Filter Button */}
      <View className="absolute top-16 right-4">
        <Pressable
          className="bg-white rounded-full p-3 shadow-lg"
          onPress={() => navigation.navigate("Filters")}
        >
          <Ionicons name="options" size={24} color="#00C802" />
        </Pressable>
      </View>

      {/* Flight Count Badge */}
      <View className="absolute top-16 left-4 bg-white rounded-full px-4 py-2 shadow-lg">
        <Text className="text-sm font-semibold text-gray-800">
          {filteredLegs.length} flights
        </Text>
      </View>

      {/* Bottom Sheet for Selected Flight */}
      {selectedLeg && (
        <View className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl">
          <View className="p-4">
            {/* Drag Handle */}
            <View className="w-12 h-1 bg-gray-300 rounded-full self-center mb-4" />

            <Pressable onPress={() => handleFlightPress(selectedLeg)}>
              <View className="flex-row justify-between items-center mb-3">
                <View className="flex-1">
                  <View className="flex-row items-center mb-2">
                    <Text className="text-2xl font-bold text-gray-900">
                      {selectedLeg.departureAirport.code}
                    </Text>
                    <Ionicons
                      name="arrow-forward"
                      size={20}
                      color="#00C802"
                      style={{ marginHorizontal: 8 }}
                    />
                    <Text className="text-2xl font-bold text-gray-900">
                      {selectedLeg.arrivalAirport.code}
                    </Text>
                  </View>
                  <Text className="text-sm text-gray-600">
                    {selectedLeg.departureAirport.city}, {selectedLeg.departureAirport.state} →{" "}
                    {selectedLeg.arrivalAirport.city}, {selectedLeg.arrivalAirport.state}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color="#9CA3AF" />
              </View>

              <View className="flex-row justify-between items-center mb-3">
                <View>
                  <Text className="text-xs text-gray-500 mb-1">Date & Time</Text>
                  <Text className="text-sm font-semibold text-gray-900">
                    {format(new Date(selectedLeg.departureDate), "MMM dd, yyyy")} at{" "}
                    {selectedLeg.departureTime}
                  </Text>
                </View>
                <View>
                  <Text className="text-xs text-gray-500 mb-1">Duration</Text>
                  <Text className="text-sm font-semibold text-gray-900">
                    {selectedLeg.estimatedDuration}
                  </Text>
                </View>
              </View>

              <View className="flex-row justify-between items-center mb-3">
                <View className="flex-1">
                  <Text className="text-xs text-gray-500 mb-1">Aircraft</Text>
                  <Text className="text-sm font-semibold text-gray-900">
                    {selectedLeg.aircraftModel}
                  </Text>
                  <Text className="text-xs text-gray-500">
                    {selectedLeg.seatingCapacity} seats • {selectedLeg.operator}
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-xs text-gray-500 mb-1">Price</Text>
                  <Text className="text-2xl font-bold text-blue-600">
                    ${selectedLeg.price.toLocaleString()}
                  </Text>
                </View>
              </View>

              <Pressable
                className="bg-blue-600 rounded-xl py-3 items-center"
                onPress={() => handleFlightPress(selectedLeg)}
              >
                <Text className="text-white font-semibold text-base">View Details</Text>
              </Pressable>
            </Pressable>

            <Pressable
              className="mt-3 py-2 items-center"
              onPress={() => setSelectedLeg(null)}
            >
              <Text className="text-gray-500 font-medium">Close</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}
