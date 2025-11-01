import React, { useRef, useState } from "react";
import { View, Text, Pressable, FlatList, Dimensions, Animated } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useOnboardingStore } from "../state/onboardingStore";
import { haptics } from "../utils/haptics";

const { width } = Dimensions.get("window");

interface OnboardingSlide {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  color: string;
}

const slides: OnboardingSlide[] = [
  {
    id: "1",
    icon: "airplane",
    title: "Welcome to JetFinder",
    description: "Discover exclusive empty leg flights on private jets at up to 75% off regular charter prices.",
    color: "#00C802",
  },
  {
    id: "2",
    icon: "search",
    title: "Find Your Perfect Flight",
    description: "Search by route, date, aircraft type, and price. Filter through hundreds of available empty legs in seconds.",
    color: "#8B5CF6",
  },
  {
    id: "3",
    icon: "calendar",
    title: "Book with Confidence",
    description: "View complete flight details, contact operators directly, and manage your bookings all in one place.",
    color: "#EC4899",
  },
  {
    id: "4",
    icon: "heart",
    title: "Save Your Favorites",
    description: "Heart flights you love and get notified when similar deals become available on your preferred routes.",
    color: "#F59E0B",
  },
  {
    id: "5",
    icon: "notifications",
    title: "Stay Updated",
    description: "Enable notifications to receive alerts for price drops, booking confirmations, and new flights matching your preferences.",
    color: "#10B981",
  },
];

export default function OnboardingScreen() {
  const { completeOnboarding } = useOnboardingStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<FlatList>(null);

  const handleNext = async () => {
    await haptics.light();
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
    } else {
      await haptics.success();
      handleComplete();
    }
  };

  const handleSkip = async () => {
    await haptics.light();
    handleComplete();
  };

  const handleComplete = async () => {
    await completeOnboarding();
    // No need to navigate - the AppNavigator will automatically
    // re-render and show the Login screen based on the state change
  };

  const renderSlide = ({ item }: { item: OnboardingSlide }) => {
    return (
      <View style={{ width }} className="flex-1 items-center justify-center px-8">
        {/* Icon Circle */}
        <View
          className="w-32 h-32 rounded-full items-center justify-center mb-8"
          style={{ backgroundColor: `${item.color}20` }}
        >
          <Ionicons name={item.icon} size={64} color={item.color} />
        </View>

        {/* Title */}
        <Text className="text-3xl font-bold text-gray-900 text-center mb-4">
          {item.title}
        </Text>

        {/* Description */}
        <Text className="text-base text-gray-600 text-center leading-6 px-4">
          {item.description}
        </Text>
      </View>
    );
  };

  const renderDots = () => {
    return (
      <View className="flex-row items-center justify-center mb-8">
        {slides.map((_, index) => {
          const inputRange = [(index - 1) * width, index * width, (index + 1) * width];

          const dotWidth = scrollX.interpolate({
            inputRange,
            outputRange: [8, 24, 8],
            extrapolate: "clamp",
          });

          const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.3, 1, 0.3],
            extrapolate: "clamp",
          });

          return (
            <Animated.View
              key={index}
              className="h-2 rounded-full bg-blue-600 mx-1"
              style={{
                width: dotWidth,
                opacity,
              }}
            />
          );
        })}
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top", "bottom"]}>
      {/* Skip Button */}
      {currentIndex < slides.length - 1 && (
        <View className="absolute top-12 right-6 z-10">
          <Pressable onPress={handleSkip}>
            <Text className="text-base font-semibold text-gray-600">Skip</Text>
          </Pressable>
        </View>
      )}

      {/* Slides */}
      <View className="flex-1">
        <Animated.FlatList
          ref={flatListRef}
          data={slides}
          renderItem={renderSlide}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          bounces={false}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: false }
          )}
          onMomentumScrollEnd={(event) => {
            const index = Math.round(event.nativeEvent.contentOffset.x / width);
            setCurrentIndex(index);
          }}
          scrollEventThrottle={16}
        />
      </View>

      {/* Bottom Section */}
      <View className="px-6 pb-8">
        {/* Pagination Dots */}
        {renderDots()}

        {/* Next/Get Started Button */}
        <Pressable
          className="bg-blue-600 rounded-xl py-4 items-center mb-3"
          onPress={handleNext}
        >
          <Text className="text-white font-semibold text-base">
            {currentIndex === slides.length - 1 ? "Get Started" : "Next"}
          </Text>
        </Pressable>

        {/* Back Button (except first slide) */}
        {currentIndex > 0 && (
          <Pressable
            className="bg-gray-100 rounded-xl py-4 items-center"
            onPress={() => {
              if (currentIndex > 0) {
                flatListRef.current?.scrollToIndex({
                  index: currentIndex - 1,
                  animated: true,
                });
              }
            }}
          >
            <Text className="text-gray-700 font-semibold text-base">Back</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}
