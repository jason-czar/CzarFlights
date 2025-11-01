import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, Pressable, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { getAllUsageStats, resetUsageStats, EndpointCategory } from "../utils/apiUsageTracker";

interface UsageStat {
  usage: number;
  limit: number;
  percentage: number;
  warningLevel: "none" | "yellow" | "orange" | "red";
}

const CATEGORY_LABELS: Record<EndpointCategory, { title: string; description: string }> = {
  emptyLeg: {
    title: "Empty Leg Flights",
    description: "Search available empty leg flights and airport data",
  },
  quoteRequest: {
    title: "Quote Requests",
    description: "Request quotes from operators",
  },
  aircraft: {
    title: "Aircraft Data",
    description: "Aircraft, company, MRO, and FBO information",
  },
  flightCalculator: {
    title: "Flight Calculator",
    description: "Flight planning, pricing, and charter search",
  },
  aircraftProfile: {
    title: "Aircraft Profiles",
    description: "Detailed aircraft specifications and profiles",
  },
};

export default function ApiUsageScreen() {
  const navigation = useNavigation();
  const [stats, setStats] = useState<Record<EndpointCategory, UsageStat> | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadStats = async () => {
    try {
      const data = await getAllUsageStats();
      setStats(data);
    } catch (error) {
      console.warn("Error loading API usage stats:", error);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadStats();
    setIsRefreshing(false);
  };

  const handleReset = async () => {
    await resetUsageStats();
    await loadStats();
  };

  const getBarColor = (warningLevel: string) => {
    switch (warningLevel) {
      case "red":
        return "bg-red-600";
      case "orange":
        return "bg-orange-500";
      case "yellow":
        return "bg-yellow-500";
      default:
        return "bg-blue-600";
    }
  };

  const getWarningIcon = (warningLevel: string) => {
    switch (warningLevel) {
      case "red":
        return "alert-circle";
      case "orange":
        return "warning";
      case "yellow":
        return "information-circle";
      default:
        return "checkmark-circle";
    }
  };

  const getWarningColor = (warningLevel: string) => {
    switch (warningLevel) {
      case "red":
        return "#DC2626";
      case "orange":
        return "#F97316";
      case "yellow":
        return "#EAB308";
      default:
        return "#10B981";
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
      <ScrollView
        className="flex-1"
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />}
      >
        {/* Header */}
        <View className="bg-white p-6 mb-2">
          <Text className="text-2xl font-bold text-gray-900 mb-2">API Usage</Text>
          <Text className="text-sm text-gray-600">
            Track your Aviapages API usage for Tier1 plan
          </Text>
        </View>

        {/* Plan Info */}
        <View className="bg-blue-50 mx-4 p-4 rounded-xl mb-4">
          <View className="flex-row items-start">
            <Ionicons name="information-circle" size={24} color="#00C802" />
            <View className="flex-1 ml-3">
              <Text className="text-sm font-semibold text-gray-900 mb-1">Tier1 Plan</Text>
              <Text className="text-sm text-gray-600 leading-5">
                Your usage resets monthly. Cache time is set to 4 hours to optimize API calls.
              </Text>
            </View>
          </View>
        </View>

        {/* Usage Stats */}
        {stats && (
          <View className="bg-white p-6 mb-2">
            <Text className="text-lg font-bold text-gray-900 mb-4">Usage by Category</Text>

            {Object.entries(stats).map(([category, stat]) => {
              const info = CATEGORY_LABELS[category as EndpointCategory];
              const percentage = Math.round(stat.percentage * 100);
              const remaining = stat.limit - stat.usage;

              return (
                <View key={category} className="mb-6">
                  <View className="flex-row items-center justify-between mb-2">
                    <View className="flex-1">
                      <Text className="text-base font-semibold text-gray-900">{info.title}</Text>
                      <Text className="text-xs text-gray-500 mt-1">{info.description}</Text>
                    </View>
                    <Ionicons
                      name={getWarningIcon(stat.warningLevel) as any}
                      size={24}
                      color={getWarningColor(stat.warningLevel)}
                    />
                  </View>

                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-sm text-gray-600">
                      {stat.usage.toLocaleString()} / {stat.limit.toLocaleString()}
                    </Text>
                    <Text className="text-sm font-semibold text-gray-900">{percentage}%</Text>
                  </View>

                  {/* Progress Bar */}
                  <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <View
                      className={`h-full ${getBarColor(stat.warningLevel)}`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </View>

                  <Text className="text-xs text-gray-500 mt-1">
                    {remaining.toLocaleString()} calls remaining
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        {/* Cache Info */}
        <View className="bg-white p-6 mb-2">
          <Text className="text-lg font-bold text-gray-900 mb-4">Smart Caching</Text>

          <View className="bg-gray-50 rounded-xl p-4 mb-3">
            <View className="flex-row items-center mb-2">
              <Ionicons name="time-outline" size={20} color="#00C802" />
              <Text className="text-sm font-semibold text-gray-900 ml-2">Cache Duration</Text>
            </View>
            <Text className="text-sm text-gray-600">
              Flight data is cached for 4 hours to minimize API calls. Pull to refresh manually if
              needed.
            </Text>
          </View>

          <View className="bg-gray-50 rounded-xl p-4">
            <View className="flex-row items-center mb-2">
              <Ionicons name="shield-checkmark-outline" size={20} color="#10B981" />
              <Text className="text-sm font-semibold text-gray-900 ml-2">Rate Limit Protection</Text>
            </View>
            <Text className="text-sm text-gray-600">
              Automatic 30-minute cooldown after hitting rate limits protects your monthly quota.
            </Text>
          </View>
        </View>

        {/* Debug Actions - Only for development */}
        {__DEV__ && (
          <View className="bg-white p-6 mb-2">
            <Text className="text-lg font-bold text-gray-900 mb-4">Developer Tools</Text>
            <Pressable
              className="bg-red-50 border border-red-200 rounded-xl py-3 items-center"
              onPress={handleReset}
            >
              <Text className="text-red-700 font-semibold">Reset Usage Stats</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
