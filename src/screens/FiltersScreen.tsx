import React, { useState, useMemo } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { useFlightStore } from "../state/flightStore";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import Slider from "@react-native-community/slider";
import { format } from "date-fns";

const AIRCRAFT_TYPES = ["Light Jet", "Midsize Jet", "Super Midsize", "Heavy Jet"];

export default function FiltersScreen() {
  const navigation = useNavigation();
  const minPrice = useFlightStore((s) => s.minPrice);
  const maxPrice = useFlightStore((s) => s.maxPrice);
  const selectedAircraftTypes = useFlightStore((s) => s.selectedAircraftTypes);
  const selectedOperators = useFlightStore((s) => s.selectedOperators);
  const dateFrom = useFlightStore((s) => s.dateFrom);
  const dateTo = useFlightStore((s) => s.dateTo);
  const minPassengers = useFlightStore((s) => s.minPassengers);
  const maxPassengers = useFlightStore((s) => s.maxPassengers);
  const setPriceRange = useFlightStore((s) => s.setPriceRange);
  const setAircraftTypes = useFlightStore((s) => s.setAircraftTypes);
  const setOperators = useFlightStore((s) => s.setOperators);
  const setDateRange = useFlightStore((s) => s.setDateRange);
  const setPassengerRange = useFlightStore((s) => s.setPassengerRange);
  const resetFilters = useFlightStore((s) => s.resetFilters);
  const getUniqueOperators = useFlightStore((s) => s.getUniqueOperators);

  const [localMinPrice, setLocalMinPrice] = useState(minPrice);
  const [localMaxPrice, setLocalMaxPrice] = useState(maxPrice);
  const [localMinPassengers, setLocalMinPassengers] = useState(minPassengers);
  const [localMaxPassengers, setLocalMaxPassengers] = useState(maxPassengers);
  const [localDateFrom, setLocalDateFrom] = useState<Date | null>(
    dateFrom ? new Date(dateFrom) : null
  );
  const [localDateTo, setLocalDateTo] = useState<Date | null>(
    dateTo ? new Date(dateTo) : null
  );
  const [showDateFromPicker, setShowDateFromPicker] = useState(false);
  const [showDateToPicker, setShowDateToPicker] = useState(false);

  const availableOperators = useMemo(() => getUniqueOperators(), [getUniqueOperators]);

  const toggleAircraftType = (type: string) => {
    if (selectedAircraftTypes.includes(type)) {
      setAircraftTypes(selectedAircraftTypes.filter((t) => t !== type));
    } else {
      setAircraftTypes([...selectedAircraftTypes, type]);
    }
  };

  const toggleOperator = (operator: string) => {
    if (selectedOperators.includes(operator)) {
      setOperators(selectedOperators.filter((o) => o !== operator));
    } else {
      setOperators([...selectedOperators, operator]);
    }
  };

  const handleDateFromSelect = (date: Date) => {
    setLocalDateFrom(date);
    setShowDateFromPicker(false);
  };

  const handleDateToSelect = (date: Date) => {
    setLocalDateTo(date);
    setShowDateToPicker(false);
  };

  const clearDateRange = () => {
    setLocalDateFrom(null);
    setLocalDateTo(null);
  };

  const handleApplyFilters = () => {
    setPriceRange(localMinPrice, localMaxPrice);
    setPassengerRange(localMinPassengers, localMaxPassengers);
    setDateRange(
      localDateFrom ? format(localDateFrom, "yyyy-MM-dd") : null,
      localDateTo ? format(localDateTo, "yyyy-MM-dd") : null
    );
    navigation.goBack();
  };

  const handleResetFilters = () => {
    resetFilters();
    setLocalMinPrice(0);
    setLocalMaxPrice(100000);
    setLocalMinPassengers(1);
    setLocalMaxPassengers(20);
    setLocalDateFrom(null);
    setLocalDateTo(null);
    navigation.goBack();
  };

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView className="flex-1">
        {/* Price Range */}
        <View className="bg-white p-6 mb-2">
          <Text className="text-lg font-bold text-gray-900 mb-4">Price Range</Text>

          <View className="mb-4">
            <View className="flex-row justify-between mb-2">
              <Text className="text-sm text-gray-600">Minimum</Text>
              <Text className="text-sm font-semibold text-gray-900">
                ${localMinPrice.toLocaleString()}
              </Text>
            </View>
            <Slider
              style={{ width: "100%", height: 40 }}
              minimumValue={0}
              maximumValue={100000}
              step={1000}
              value={localMinPrice}
              onValueChange={setLocalMinPrice}
              minimumTrackTintColor="#00C802"
              maximumTrackTintColor="#E5E7EB"
              thumbTintColor="#00C802"
            />
          </View>

          <View>
            <View className="flex-row justify-between mb-2">
              <Text className="text-sm text-gray-600">Maximum</Text>
              <Text className="text-sm font-semibold text-gray-900">
                ${localMaxPrice.toLocaleString()}
              </Text>
            </View>
            <Slider
              style={{ width: "100%", height: 40 }}
              minimumValue={0}
              maximumValue={100000}
              step={1000}
              value={localMaxPrice}
              onValueChange={setLocalMaxPrice}
              minimumTrackTintColor="#00C802"
              maximumTrackTintColor="#E5E7EB"
              thumbTintColor="#00C802"
            />
          </View>

          <View className="bg-blue-50 rounded-xl p-3 mt-4">
            <Text className="text-sm text-center text-blue-700">
              ${localMinPrice.toLocaleString()} - ${localMaxPrice.toLocaleString()}
            </Text>
          </View>
        </View>

        {/* Date Range */}
        <View className="bg-white p-6 mb-2">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-lg font-bold text-gray-900">Date Range</Text>
            {(localDateFrom || localDateTo) && (
              <Pressable onPress={clearDateRange}>
                <Text className="text-sm text-blue-600 font-semibold">Clear</Text>
              </Pressable>
            )}
          </View>

          {/* From Date */}
          <View className="mb-4">
            <Text className="text-sm font-semibold text-gray-700 mb-2">From Date</Text>
            <Pressable
              className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3"
              onPress={() => setShowDateFromPicker(!showDateFromPicker)}
            >
              <Ionicons name="calendar-outline" size={20} color="#6B7280" />
              <Text className="ml-3 text-base text-gray-900">
                {localDateFrom ? format(localDateFrom, "MMM dd, yyyy") : "Select start date"}
              </Text>
            </Pressable>
            {showDateFromPicker && (
              <View className="mt-2 bg-gray-50 rounded-xl p-4">
                {/* Simple date selector using preset dates */}
                {[0, 7, 14, 30].map((days) => {
                  const date = new Date();
                  date.setDate(date.getDate() + days);
                  return (
                    <Pressable
                      key={days}
                      className="py-3 border-b border-gray-200"
                      onPress={() => handleDateFromSelect(date)}
                    >
                      <Text className="text-base text-gray-900">
                        {days === 0 ? "Today" : `${days} days from now`} ({format(date, "MMM dd, yyyy")})
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          {/* To Date */}
          <View>
            <Text className="text-sm font-semibold text-gray-700 mb-2">To Date</Text>
            <Pressable
              className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3"
              onPress={() => setShowDateToPicker(!showDateToPicker)}
            >
              <Ionicons name="calendar-outline" size={20} color="#6B7280" />
              <Text className="ml-3 text-base text-gray-900">
                {localDateTo ? format(localDateTo, "MMM dd, yyyy") : "Select end date"}
              </Text>
            </Pressable>
            {showDateToPicker && (
              <View className="mt-2 bg-gray-50 rounded-xl p-4">
                {/* Simple date selector using preset dates */}
                {[7, 14, 30, 60, 90].map((days) => {
                  const date = new Date();
                  date.setDate(date.getDate() + days);
                  return (
                    <Pressable
                      key={days}
                      className="py-3 border-b border-gray-200"
                      onPress={() => handleDateToSelect(date)}
                    >
                      <Text className="text-base text-gray-900">
                        {days} days from now ({format(date, "MMM dd, yyyy")})
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        </View>

        {/* Passenger Capacity */}
        <View className="bg-white p-6 mb-2">
          <Text className="text-lg font-bold text-gray-900 mb-4">Passenger Capacity</Text>

          <View className="mb-4">
            <View className="flex-row justify-between mb-2">
              <Text className="text-sm text-gray-600">Minimum Passengers</Text>
              <Text className="text-sm font-semibold text-gray-900">
                {localMinPassengers}
              </Text>
            </View>
            <Slider
              style={{ width: "100%", height: 40 }}
              minimumValue={1}
              maximumValue={20}
              step={1}
              value={localMinPassengers}
              onValueChange={setLocalMinPassengers}
              minimumTrackTintColor="#00C802"
              maximumTrackTintColor="#E5E7EB"
              thumbTintColor="#00C802"
            />
          </View>

          <View>
            <View className="flex-row justify-between mb-2">
              <Text className="text-sm text-gray-600">Maximum Passengers</Text>
              <Text className="text-sm font-semibold text-gray-900">
                {localMaxPassengers}
              </Text>
            </View>
            <Slider
              style={{ width: "100%", height: 40 }}
              minimumValue={1}
              maximumValue={20}
              step={1}
              value={localMaxPassengers}
              onValueChange={setLocalMaxPassengers}
              minimumTrackTintColor="#00C802"
              maximumTrackTintColor="#E5E7EB"
              thumbTintColor="#00C802"
            />
          </View>

          <View className="bg-blue-50 rounded-xl p-3 mt-4">
            <Text className="text-sm text-center text-blue-700">
              {localMinPassengers} - {localMaxPassengers} passengers
            </Text>
          </View>
        </View>

        {/* Aircraft Type */}
        <View className="bg-white p-6 mb-2">
          <Text className="text-lg font-bold text-gray-900 mb-4">Aircraft Type</Text>

          {AIRCRAFT_TYPES.map((type) => {
            const isSelected = selectedAircraftTypes.includes(type);
            return (
              <Pressable
                key={type}
                className={`flex-row items-center justify-between p-4 rounded-xl mb-3 ${
                  isSelected ? "bg-blue-50 border-2 border-blue-600" : "bg-gray-50"
                }`}
                onPress={() => toggleAircraftType(type)}
              >
                <View className="flex-row items-center flex-1">
                  <View
                    className={`w-6 h-6 rounded-full border-2 items-center justify-center mr-3 ${
                      isSelected ? "bg-blue-600 border-blue-600" : "border-gray-300"
                    }`}
                  >
                    {isSelected && <Ionicons name="checkmark" size={16} color="white" />}
                  </View>
                  <View className="flex-1">
                    <Text
                      className={`text-base font-semibold ${
                        isSelected ? "text-blue-700" : "text-gray-900"
                      }`}
                    >
                      {type}
                    </Text>
                    <Text className="text-xs text-gray-500 mt-1">
                      {type === "Light Jet" && "6-8 passengers • Best for short trips"}
                      {type === "Midsize Jet" && "8-9 passengers • Comfortable for medium distances"}
                      {type === "Super Midsize" && "9-10 passengers • Long-range capability"}
                      {type === "Heavy Jet" && "14-16 passengers • Luxury long-haul"}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Operator Filter */}
        {availableOperators.length > 0 && (
          <View className="bg-white p-6 mb-2">
            <Text className="text-lg font-bold text-gray-900 mb-4">Operators</Text>

            {availableOperators.map((operator) => {
              const isSelected = selectedOperators.includes(operator);
              return (
                <Pressable
                  key={operator}
                  className={`flex-row items-center justify-between p-4 rounded-xl mb-3 ${
                    isSelected ? "bg-blue-50 border-2 border-blue-600" : "bg-gray-50"
                  }`}
                  onPress={() => toggleOperator(operator)}
                >
                  <View className="flex-row items-center flex-1">
                    <View
                      className={`w-6 h-6 rounded-full border-2 items-center justify-center mr-3 ${
                        isSelected ? "bg-blue-600 border-blue-600" : "border-gray-300"
                      }`}
                    >
                      {isSelected && <Ionicons name="checkmark" size={16} color="white" />}
                    </View>
                    <Text
                      className={`text-base font-semibold ${
                        isSelected ? "text-blue-700" : "text-gray-900"
                      }`}
                    >
                      {operator}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}

        {/* Information */}
        <View className="bg-blue-50 p-6 mb-2">
          <View className="flex-row items-start">
            <Ionicons name="information-circle" size={24} color="#00C802" />
            <View className="flex-1 ml-3">
              <Text className="text-sm font-semibold text-gray-900 mb-1">
                Filter Tips
              </Text>
              <Text className="text-sm text-gray-600 leading-5">
                Adjust filters to find the perfect empty leg flight. Clear filters to see all
                available flights. Prices may vary based on availability.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Buttons */}
      <View className="bg-white p-4 border-t border-gray-200">
        <View className="flex-row space-x-3">
          <Pressable
            className="flex-1 bg-gray-100 rounded-xl py-4 items-center"
            onPress={handleResetFilters}
          >
            <Text className="text-gray-700 font-semibold text-base">Reset</Text>
          </Pressable>
          <Pressable
            className="flex-1 bg-blue-600 rounded-xl py-4 items-center"
            onPress={handleApplyFilters}
          >
            <Text className="text-white font-semibold text-base">Apply Filters</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
