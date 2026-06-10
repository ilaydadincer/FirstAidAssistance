import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { theme } from "./theme";

export function PrimaryButton({
  title,
  onPress,
  icon,
  disabled,
}: {
  title: string;
  onPress: () => void;
  icon?: string;
  disabled?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      disabled={disabled}
      style={[styles.primaryBtn, disabled && { opacity: 0.6 }]}
    >
      {!!icon && <Text style={styles.primaryIcon}>{icon}</Text>}
      <Text style={styles.primaryText}>{title}</Text>
    </TouchableOpacity>
  );
}

export function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function Badge({ text }: { text: string }) {
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{text}</Text>
    </View>
  );
}

export function RiskPill({ level }: { level: "Low" | "Moderate" | "High" }) {
  const bg =
    level === "Low" ? "#DCFCE7" : level === "Moderate" ? "#FFEDD5" : "#FEE2E2";
  const fg =
    level === "Low" ? "#166534" : level === "Moderate" ? "#9A3412" : "#991B1B";

  return (
    <View style={[styles.riskPill, { backgroundColor: bg }]}>
      <Text style={[styles.riskText, { color: fg }]}>{level} risk</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  primaryBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.xl,
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  primaryIcon: { color: "white", fontSize: 18, fontWeight: "900" },
  primaryText: { color: "white", fontSize: 16, fontWeight: "900" },

  card: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    padding: 14,
  },

  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#F3F4F6",
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  badgeText: { color: "#111827", fontWeight: "900", fontSize: 12 },

  riskPill: {
    alignSelf: "flex-start",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    marginTop: 8,
  },
  riskText: { fontWeight: "900", fontSize: 12 },
});