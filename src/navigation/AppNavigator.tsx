import React from "react";
import { View } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "../state/authStore";
import { useOnboardingStore } from "../state/onboardingStore";
import MapScreen from "../screens/MapScreen";
import CalendarScreen from "../screens/CalendarScreen";
import ListScreen from "../screens/ListScreen";
import FlightDetailScreen from "../screens/FlightDetailScreen";
import FiltersScreen from "../screens/FiltersScreen";
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import ProfileScreen from "../screens/ProfileScreen";
import BookingFormScreen from "../screens/BookingFormScreen";
import BookingConfirmationScreen from "../screens/BookingConfirmationScreen";
import BookingsScreen from "../screens/BookingsScreen";
import BookingDetailScreen from "../screens/BookingDetailScreen";
import FavoritesScreen from "../screens/FavoritesScreen";
import ApiUsageScreen from "../screens/ApiUsageScreen";
import OnboardingScreen from "../screens/OnboardingScreen";
import SubscriptionScreen from "../screens/SubscriptionScreen";
import HomeScreen from "../screens/HomeScreen";

export type RootStackParamList = {
  Onboarding: undefined;
  MainTabs: undefined;
  Map: undefined;
  FlightDetail: undefined;
  Filters: undefined;
  List: undefined;
  Login: undefined;
  Register: undefined;
  BookingForm: undefined;
  BookingConfirmation: { bookingId: string };
  BookingDetail: { bookingId: string };
  ApiUsage: undefined;
  Subscription: undefined;
};

export type TabParamList = {
  Calendar: undefined;
  Home: undefined;
  Favorites: undefined;
  Bookings: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: "#FFFFFF",
        tabBarInactiveTintColor: "#6B7280",
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#000000",
          borderTopWidth: 1,
          borderTopColor: "#262626",
          height: 88,
          paddingBottom: 8,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name="home" size={24} color="#00C802" />
          ),
        }}
      />
      <Tab.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{
          tabBarIcon: ({ color, size}) => <Ionicons name="heart" size={size} color={color} />,
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Bookings"
        component={BookingsScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Ionicons name="bookmarks" size={size} color={color} />,
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} />,
          headerShown: true,
          headerTitle: "My Profile",
          headerStyle: {
            backgroundColor: "#000000",
          },
          headerTintColor: "#FFFFFF",
          headerTitleStyle: {
            color: "#FFFFFF",
            fontWeight: "bold",
          },
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasCompletedOnboarding = useOnboardingStore((s) => s.hasCompletedOnboarding);

  // Show onboarding first if not completed
  if (!hasCompletedOnboarding) {
    return (
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      </Stack.Navigator>
    );
  }

  if (!isAuthenticated) {
    return (
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen
        name="Map"
        component={MapScreen}
        options={{
          presentation: "modal",
          headerShown: true,
          headerTitle: "Map View",
          headerBackTitle: "Back",
        }}
      />
      <Stack.Screen
        name="FlightDetail"
        component={FlightDetailScreen}
        options={{
          presentation: "modal",
          headerShown: true,
          headerTitle: "Flight Details",
          headerBackTitle: "Back",
        }}
      />
      <Stack.Screen
        name="Filters"
        component={FiltersScreen}
        options={{
          presentation: "modal",
          headerShown: true,
          headerTitle: "Filters",
          headerBackTitle: "Back",
        }}
      />
      <Stack.Screen
        name="List"
        component={ListScreen}
        options={{
          presentation: "modal",
          headerShown: true,
          headerTitle: "All Flights",
          headerBackTitle: "Back",
        }}
      />
      <Stack.Screen
        name="ApiUsage"
        component={ApiUsageScreen}
        options={{
          presentation: "modal",
          headerShown: true,
          headerTitle: "API Usage",
          headerBackTitle: "Back",
        }}
      />
      <Stack.Screen
        name="Subscription"
        component={SubscriptionScreen}
        options={{
          presentation: "modal",
          headerShown: true,
          headerTitle: "Choose Your Plan",
          headerBackTitle: "Back",
        }}
      />
      <Stack.Screen
        name="BookingForm"
        component={BookingFormScreen}
        options={{
          presentation: "modal",
          headerShown: true,
          headerTitle: "Book Flight",
          headerBackTitle: "Back",
        }}
      />
      <Stack.Screen
        name="BookingConfirmation"
        component={BookingConfirmationScreen}
        options={{
          presentation: "modal",
          headerShown: true,
          headerTitle: "Booking Confirmed",
          headerLeft: () => null,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="BookingDetail"
        component={BookingDetailScreen}
        options={{
          presentation: "modal",
          headerShown: true,
          headerTitle: "Booking Details",
          headerBackTitle: "Back",
        }}
      />
    </Stack.Navigator>
  );
}
