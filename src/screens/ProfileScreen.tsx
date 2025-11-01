import React, { useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput, Alert, Switch } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "../state/authStore";
import { useOnboardingStore } from "../state/onboardingStore";
import { useThemeStore, liquidGlass, getThemeColors } from "../state/themeStore";
import { useNavigation } from "@react-navigation/native";
import { format } from "date-fns";
import { haptics } from "../utils/haptics";
import GlassCard from "../components/GlassCard";

export default function ProfileScreen() {
  const navigation = useNavigation();
  const { user, logout, updateProfile } = useAuthStore();
  const { resetOnboarding } = useOnboardingStore();
  const { theme, toggleTheme } = useThemeStore();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");

  const colors = getThemeColors(theme);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Name cannot be empty.");
      return;
    }
    await haptics.medium();
    updateProfile({ name, phone });
    setIsEditing(false);
    Alert.alert("Success", "Profile updated successfully.");
  };

  const handleLogout = async () => {
    await haptics.medium();
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: () => logout(),
      },
    ]);
  };

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ color: colors.textSecondary }}>Not logged in</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView style={{ flex: 1 }}>
        {/* Profile Header */}
        <View style={{ padding: liquidGlass.spacingXl, alignItems: "center" }}>
          <View style={{
            width: 96,
            height: 96,
            backgroundColor: colors.highlight,
            borderRadius: 48,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: liquidGlass.spacingMd,
            borderWidth: 0.5,
            borderColor: colors.border
          }}>
            <Ionicons name="person" size={48} color={colors.text} />
          </View>
          <Text style={{ fontSize: liquidGlass.textTitle, fontWeight: "bold", color: colors.text }}>
            {user.name}
          </Text>
          <Text style={{ fontSize: liquidGlass.textCaption, color: colors.textSecondary, marginTop: 4 }}>
            {user.email}
          </Text>
          {user.createdAt && (
            <Text style={{ fontSize: liquidGlass.textSmall, color: colors.textTertiary, marginTop: liquidGlass.spacingXs }}>
              Member since {format(new Date(user.createdAt), "MMMM yyyy")}
            </Text>
          )}
        </View>

        {/* Profile Information */}
        <View style={{ padding: liquidGlass.spacingXl }}>
          <GlassCard style={{ padding: liquidGlass.spacingMd }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: liquidGlass.spacingMd }}>
              <Text style={{ fontSize: liquidGlass.textSubtitle, fontWeight: "bold", color: colors.text }}>
                Profile Information
              </Text>
              {!isEditing ? (
                <Pressable onPress={async () => { await haptics.light(); setIsEditing(true); }}>
                  <Ionicons name="create-outline" size={24} color="#00C802" />
                </Pressable>
              ) : (
                <Pressable onPress={handleSave}>
                  <Text style={{ color: "#00C802", fontSize: liquidGlass.textBody, fontWeight: "600" }}>Save</Text>
                </Pressable>
              )}
            </View>

            {/* Name Field */}
            <View style={{ marginBottom: liquidGlass.spacingMd }}>
              <Text style={{ fontSize: liquidGlass.textSmall, fontWeight: "600", color: colors.textSecondary, marginBottom: liquidGlass.spacingXs }}>
                Full Name
              </Text>
              {isEditing ? (
                <View style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: colors.glassDark,
                  borderWidth: 0.5,
                  borderColor: colors.border,
                  borderRadius: liquidGlass.radiusButton,
                  paddingHorizontal: liquidGlass.spacingMd,
                  paddingVertical: liquidGlass.spacingSm
                }}>
                  <Ionicons name="person-outline" size={20} color={colors.textSecondary} />
                  <TextInput
                    style={{ flex: 1, marginLeft: liquidGlass.spacingSm, fontSize: liquidGlass.textBody, color: colors.text }}
                    value={name}
                    onChangeText={setName}
                    placeholder="Enter your name"
                    placeholderTextColor={colors.textTertiary}
                  />
                </View>
              ) : (
                <Text style={{ fontSize: liquidGlass.textBody, color: colors.text }}>{user.name}</Text>
              )}
            </View>

            {/* Email Field (Read-only) */}
            <View style={{ marginBottom: liquidGlass.spacingMd }}>
              <Text style={{ fontSize: liquidGlass.textSmall, fontWeight: "600", color: colors.textSecondary, marginBottom: liquidGlass.spacingXs }}>
                Email
              </Text>
              <Text style={{ fontSize: liquidGlass.textBody, color: colors.text }}>{user.email}</Text>
            </View>

            {/* Phone Field */}
            <View>
              <Text style={{ fontSize: liquidGlass.textSmall, fontWeight: "600", color: colors.textSecondary, marginBottom: liquidGlass.spacingXs }}>
                Phone
              </Text>
              {isEditing ? (
                <View style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: colors.glassDark,
                  borderWidth: 0.5,
                  borderColor: colors.border,
                  borderRadius: liquidGlass.radiusButton,
                  paddingHorizontal: liquidGlass.spacingMd,
                  paddingVertical: liquidGlass.spacingSm
                }}>
                  <Ionicons name="call-outline" size={20} color={colors.textSecondary} />
                  <TextInput
                    style={{ flex: 1, marginLeft: liquidGlass.spacingSm, fontSize: liquidGlass.textBody, color: colors.text }}
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="Enter your phone number"
                    placeholderTextColor={colors.textTertiary}
                    keyboardType="phone-pad"
                  />
                </View>
              ) : (
                <Text style={{ fontSize: liquidGlass.textBody, color: colors.text }}>
                  {user.phone || "Not provided"}
                </Text>
              )}
            </View>

            {isEditing && (
              <Pressable
                style={{ marginTop: liquidGlass.spacingMd }}
                onPress={async () => {
                  await haptics.light();
                  setIsEditing(false);
                  setName(user.name);
                  setPhone(user.phone || "");
                }}
              >
                <Text style={{ color: colors.textSecondary, textAlign: "center" }}>Cancel</Text>
              </Pressable>
            )}
          </GlassCard>
        </View>

        {/* App Settings */}
        <View style={{ paddingHorizontal: liquidGlass.spacingXl, marginBottom: liquidGlass.spacingXl }}>
          <Text style={{ fontSize: liquidGlass.textSubtitle, fontWeight: "bold", color: colors.text, marginBottom: liquidGlass.spacingMd }}>
            App Settings
          </Text>

          <GlassCard style={{ padding: liquidGlass.spacingMd }}>
            <Pressable
              style={{ flexDirection: "row", alignItems: "center", paddingVertical: liquidGlass.spacingSm, borderBottomWidth: 0.5, borderBottomColor: colors.borderSubtle }}
              onPress={async () => { await haptics.light(); (navigation as any).navigate("Subscription"); }}
            >
              <Ionicons name="diamond-outline" size={24} color="#00C802" />
              <View style={{ flex: 1, marginLeft: liquidGlass.spacingSm }}>
                <Text style={{ fontSize: liquidGlass.textBody, color: colors.text }}>Subscription Plans</Text>
                <Text style={{ fontSize: liquidGlass.textSmall, color: colors.textTertiary, marginTop: 2 }}>View and manage your plan</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>

            <Pressable
              style={{ flexDirection: "row", alignItems: "center", paddingVertical: liquidGlass.spacingSm, borderBottomWidth: 0.5, borderBottomColor: colors.borderSubtle }}
              onPress={async () => { await haptics.light(); }}
            >
              <Ionicons name="notifications-outline" size={24} color={colors.textSecondary} />
              <Text style={{ flex: 1, fontSize: liquidGlass.textBody, color: colors.text, marginLeft: liquidGlass.spacingSm }}>Notifications</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>

            <Pressable
              style={{ flexDirection: "row", alignItems: "center", paddingVertical: liquidGlass.spacingSm, borderBottomWidth: 0.5, borderBottomColor: colors.borderSubtle }}
              onPress={async () => { await haptics.light(); }}
            >
              <Ionicons name="card-outline" size={24} color={colors.textSecondary} />
              <Text style={{ flex: 1, fontSize: liquidGlass.textBody, color: colors.text, marginLeft: liquidGlass.spacingSm }}>Payment Methods</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>

            <Pressable
              style={{ flexDirection: "row", alignItems: "center", paddingVertical: liquidGlass.spacingSm }}
              onPress={async () => { await haptics.light(); }}
            >
              <Ionicons name="shield-checkmark-outline" size={24} color={colors.textSecondary} />
              <Text style={{ flex: 1, fontSize: liquidGlass.textBody, color: colors.text, marginLeft: liquidGlass.spacingSm }}>Privacy & Security</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>
          </GlassCard>
        </View>

        {/* Support */}
        <View style={{ paddingHorizontal: liquidGlass.spacingXl, marginBottom: liquidGlass.spacingXl }}>
          <Text style={{ fontSize: liquidGlass.textSubtitle, fontWeight: "bold", color: colors.text, marginBottom: liquidGlass.spacingMd }}>
            Support
          </Text>

          <GlassCard style={{ padding: liquidGlass.spacingMd }}>
            <Pressable
              style={{ flexDirection: "row", alignItems: "center", paddingVertical: liquidGlass.spacingSm, borderBottomWidth: 0.5, borderBottomColor: colors.borderSubtle }}
              onPress={async () => { await haptics.light(); }}
            >
              <Ionicons name="help-circle-outline" size={24} color={colors.textSecondary} />
              <Text style={{ flex: 1, fontSize: liquidGlass.textBody, color: colors.text, marginLeft: liquidGlass.spacingSm }}>Help Center</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>

            <Pressable
              style={{ flexDirection: "row", alignItems: "center", paddingVertical: liquidGlass.spacingSm, borderBottomWidth: 0.5, borderBottomColor: colors.borderSubtle }}
              onPress={async () => { await haptics.light(); }}
            >
              <Ionicons name="document-text-outline" size={24} color={colors.textSecondary} />
              <Text style={{ flex: 1, fontSize: liquidGlass.textBody, color: colors.text, marginLeft: liquidGlass.spacingSm }}>Terms of Service</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>

            <Pressable
              style={{ flexDirection: "row", alignItems: "center", paddingVertical: liquidGlass.spacingSm, borderBottomWidth: 0.5, borderBottomColor: colors.borderSubtle }}
              onPress={async () => { await haptics.light(); }}
            >
              <Ionicons name="shield-outline" size={24} color={colors.textSecondary} />
              <Text style={{ flex: 1, fontSize: liquidGlass.textBody, color: colors.text, marginLeft: liquidGlass.spacingSm }}>Privacy Policy</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>

            {/* View Onboarding Again (Dev/Testing) */}
            {__DEV__ && (
              <Pressable
                style={{ flexDirection: "row", alignItems: "center", paddingVertical: liquidGlass.spacingSm }}
                onPress={async () => {
                  await haptics.medium();
                  Alert.alert(
                    "View Onboarding",
                    "This will log you out and show the onboarding screen again.",
                    [
                      { text: "Cancel", style: "cancel" },
                      {
                        text: "Continue",
                        onPress: () => {
                          resetOnboarding();
                          logout();
                        },
                      },
                    ]
                  );
                }}
              >
                <Ionicons name="refresh-outline" size={24} color={colors.textSecondary} />
                <Text style={{ flex: 1, fontSize: liquidGlass.textBody, color: colors.text, marginLeft: liquidGlass.spacingSm }}>
                  View Onboarding Again
                </Text>
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
              </Pressable>
            )}
          </GlassCard>
        </View>

        {/* Logout Button */}
        <View style={{ paddingHorizontal: liquidGlass.spacingXl, paddingBottom: liquidGlass.spacingXl * 2 }}>
          <Pressable
            onPress={handleLogout}
            style={{
              backgroundColor: "rgba(239, 68, 68, 0.15)",
              borderRadius: liquidGlass.radiusButton,
              paddingVertical: liquidGlass.spacingMd,
              alignItems: "center",
              borderWidth: 0.5,
              borderColor: "rgba(239, 68, 68, 0.3)"
            }}
          >
            <Text style={{ fontSize: liquidGlass.textBody, fontWeight: "600", color: "#EF4444" }}>
              Logout
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
