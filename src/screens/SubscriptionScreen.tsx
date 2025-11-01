import React, { useState } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { haptics } from "../utils/haptics";
import { useThemeStore, getThemeColors, liquidGlass } from "../state/themeStore";
import GlassCard from "../components/GlassCard";

type PlanType = "monthly" | "yearly";

export default function SubscriptionScreen() {
  const navigation = useNavigation();
  const [selectedPlan, setSelectedPlan] = useState<PlanType>("yearly");
  const theme = useThemeStore((s) => s.theme);
  const colors = getThemeColors(theme);

  const handleSelectPlan = async (plan: PlanType) => {
    await haptics.selection();
    setSelectedPlan(plan);
  };

  const handleSubscribe = async (plan: PlanType) => {
    await haptics.success();
    // TODO: Implement actual subscription logic
    console.log(`Subscribing to ${plan} plan`);
    // For now, just go back
    navigation.goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          paddingTop: liquidGlass.spacingXl + 44,
          paddingHorizontal: liquidGlass.spacingXl,
          paddingBottom: liquidGlass.spacingXl,
        }}>
          <Text style={{ fontSize: liquidGlass.textTitle, fontWeight: "bold", color: colors.text, textAlign: "center", marginBottom: liquidGlass.spacingXs }}>
            Choose Your Plan
          </Text>
          <Text style={{ fontSize: liquidGlass.textBody, color: colors.textSecondary, textAlign: "center" }}>
            Unlimited access to empty-leg flights. Cancel anytime.
          </Text>
        </View>

        {/* Pricing Cards Container */}
        <View style={{ padding: liquidGlass.spacingXl, gap: liquidGlass.spacingMd }}>
          {/* Yearly Plan */}
          <Pressable onPress={() => handleSelectPlan("yearly")}>
            <GlassCard style={{
              padding: liquidGlass.spacingLg,
              borderWidth: 2,
              borderColor: selectedPlan === "yearly" ? "#00C802" : colors.borderSubtle,
              position: "relative"
            }}>
              {/* Plan Name */}
              <Text style={{ fontSize: liquidGlass.textTitle, fontWeight: "bold", color: colors.text, textAlign: "center", marginBottom: liquidGlass.spacingXs }}>
                Yearly
              </Text>
              <Text style={{ fontSize: liquidGlass.textCaption, color: colors.textSecondary, textAlign: "center", marginBottom: liquidGlass.spacingLg }}>
                Best value for frequent flyers
              </Text>

              {/* Price */}
              <View style={{ alignItems: "center", marginBottom: liquidGlass.spacingLg }}>
                <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
                  <Text style={{ color: colors.text, fontSize: 32, fontWeight: "bold" }}>$</Text>
                  <Text style={{ color: colors.text, fontSize: 56, fontWeight: "bold" }}>100,000</Text>
                </View>
                <Text style={{ color: colors.textSecondary, fontSize: liquidGlass.textBody }}>/year</Text>
              </View>

              {/* Features */}
              <View style={{ gap: liquidGlass.spacingSm, marginBottom: liquidGlass.spacingLg }}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Ionicons name="checkmark-circle" size={24} color="#00C802" />
                  <Text style={{ color: colors.text, fontSize: liquidGlass.textBody, marginLeft: liquidGlass.spacingSm, flex: 1 }}>
                    Unlimited empty-leg flights
                  </Text>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Ionicons name="checkmark-circle" size={24} color="#00C802" />
                  <Text style={{ color: colors.text, fontSize: liquidGlass.textBody, marginLeft: liquidGlass.spacingSm, flex: 1 }}>
                    Priority booking access
                  </Text>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Ionicons name="checkmark-circle" size={24} color="#00C802" />
                  <Text style={{ color: colors.text, fontSize: liquidGlass.textBody, marginLeft: liquidGlass.spacingSm, flex: 1 }}>
                    24/7 concierge support
                  </Text>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Ionicons name="checkmark-circle" size={24} color="#00C802" />
                  <Text style={{ color: colors.text, fontSize: liquidGlass.textBody, marginLeft: liquidGlass.spacingSm, flex: 1 }}>
                    Exclusive member events
                  </Text>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Ionicons name="checkmark-circle" size={24} color="#00C802" />
                  <Text style={{ color: colors.text, fontSize: liquidGlass.textBody, marginLeft: liquidGlass.spacingSm, flex: 1, fontWeight: "600" }}>
                    Save $140,000 annually
                  </Text>
                </View>
              </View>

              {/* Button */}
              <Pressable
                style={{
                  backgroundColor: "#00C802",
                  borderRadius: liquidGlass.radiusButton,
                  paddingVertical: liquidGlass.spacingMd,
                  alignItems: "center"
                }}
                onPress={() => handleSubscribe("yearly")}
              >
                <Text style={{ color: "#000000", fontWeight: "600", fontSize: liquidGlass.textBody }}>
                  Subscribe Yearly
                </Text>
              </Pressable>
            </GlassCard>
          </Pressable>

          {/* Monthly Plan */}
          <Pressable onPress={() => handleSelectPlan("monthly")}>
            <GlassCard style={{
              padding: liquidGlass.spacingLg,
              borderWidth: 2,
              borderColor: selectedPlan === "monthly" ? "#00C802" : colors.borderSubtle,
            }}>
              {/* Plan Name */}
              <Text style={{ fontSize: liquidGlass.textTitle, fontWeight: "bold", color: colors.text, textAlign: "center", marginBottom: liquidGlass.spacingXs }}>
                Monthly
              </Text>
              <Text style={{ fontSize: liquidGlass.textCaption, color: colors.textSecondary, textAlign: "center", marginBottom: liquidGlass.spacingLg }}>
                Perfect for trying out the service
              </Text>

              {/* Price */}
              <View style={{ alignItems: "center", marginBottom: liquidGlass.spacingLg }}>
                <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
                  <Text style={{ color: colors.text, fontSize: 32, fontWeight: "bold" }}>$</Text>
                  <Text style={{ color: colors.text, fontSize: 56, fontWeight: "bold" }}>20,000</Text>
                </View>
                <Text style={{ color: colors.textSecondary, fontSize: liquidGlass.textBody }}>/month</Text>
              </View>

              {/* Features */}
              <View style={{ gap: liquidGlass.spacingSm, marginBottom: liquidGlass.spacingLg }}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Ionicons name="checkmark-circle" size={24} color="#00C802" />
                  <Text style={{ color: colors.text, fontSize: liquidGlass.textBody, marginLeft: liquidGlass.spacingSm, flex: 1 }}>
                    Unlimited empty-leg flights
                  </Text>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Ionicons name="checkmark-circle" size={24} color="#00C802" />
                  <Text style={{ color: colors.text, fontSize: liquidGlass.textBody, marginLeft: liquidGlass.spacingSm, flex: 1 }}>
                    Priority booking access
                  </Text>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Ionicons name="checkmark-circle" size={24} color="#00C802" />
                  <Text style={{ color: colors.text, fontSize: liquidGlass.textBody, marginLeft: liquidGlass.spacingSm, flex: 1 }}>
                    24/7 concierge support
                  </Text>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Ionicons name="checkmark-circle" size={24} color="#00C802" />
                  <Text style={{ color: colors.text, fontSize: liquidGlass.textBody, marginLeft: liquidGlass.spacingSm, flex: 1 }}>
                    Cancel anytime
                  </Text>
                </View>
              </View>

              {/* Button */}
              <Pressable
                style={{
                  backgroundColor: colors.glassMedium,
                  borderRadius: liquidGlass.radiusButton,
                  paddingVertical: liquidGlass.spacingMd,
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: colors.borderSubtle
                }}
                onPress={() => handleSubscribe("monthly")}
              >
                <Text style={{ color: colors.text, fontWeight: "600", fontSize: liquidGlass.textBody }}>
                  Subscribe Monthly
                </Text>
              </Pressable>
            </GlassCard>
          </Pressable>
        </View>

        {/* Footer */}
        <View style={{ paddingHorizontal: liquidGlass.spacingXl, paddingBottom: liquidGlass.spacingXl }}>
          <Text style={{ color: colors.textTertiary, fontSize: liquidGlass.textCaption, textAlign: "center", lineHeight: 20 }}>
            All subscriptions include unlimited access to empty-leg flights, priority booking, and 24/7 concierge support. Cancel anytime with no penalties.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
