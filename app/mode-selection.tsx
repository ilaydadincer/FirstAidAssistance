import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { onAuthStateChanged, User } from "firebase/auth";
import React, { useEffect, useState } from "react";
import {
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { auth } from "./services/firebase";
import { theme } from "./ui/theme";

function OptionCard({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={26} color={theme.colors.primary} />
      </View>

      <View style={styles.cardTextWrap}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardSub}>{subtitle}</Text>
      </View>

      <Ionicons name="chevron-forward" size={22} color="#9CA3AF" />
    </TouchableOpacity>
  );
}

export default function ModeSelectionScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return unsub;
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <Stack.Screen options={{ headerShown: false }} />

      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backIcon}>‹</Text>
      </Pressable>

      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>How can we help you?</Text>
          <Text style={styles.subtitle}>
            Choose a method to get instant first aid guidance.
          </Text>
        </View>

        <View style={styles.optionsWrap}>
          <OptionCard
            icon="mic-outline"
            title="Voice Assistance"
            subtitle="Speak and receive guidance."
            onPress={() => router.push("/voice")}
          />

          <OptionCard
            icon="text-outline"
            title="Text Assistance"
            subtitle="Describe the situation in text."
            onPress={() => router.push("/text")}
          />

          <OptionCard
            icon="image-outline"
            title="Image Recognition"
            subtitle="Upload or take a photo for analysis."
            onPress={() => router.push("/image")}
          />
        </View>

        {!user ? (
          <View style={styles.guestBox}>
            <Text style={styles.guestTitle}>Using Guest Mode</Text>
            <Text style={styles.guestText}>
              Sign in to save your cases and access your history later.
            </Text>

            <TouchableOpacity
              style={styles.signInBtn}
              onPress={() => router.push("/sign-in")}
              activeOpacity={0.9}
            >
              <Text style={styles.signInText}>Sign in</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.guestBox}>
            <Text style={styles.guestTitle}>Signed in</Text>
            <Text style={styles.guestText}>
              Your first aid activity can be saved to your account.
            </Text>
          </View>
        )}

        <Text style={styles.footer}>
          AI guidance does not replace professional medical care.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.bg,
  },

  container: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 96,
    paddingBottom: 28,
  },

  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },

  backIcon: {
    fontSize: 34,
    fontWeight: "800",
    color: theme.colors.text,
    lineHeight: 34,
  },

  header: {
    alignItems: "center",
    marginBottom: 26,
  },

  title: {
    fontSize: 30,
    fontWeight: "900",
    textAlign: "center",
    color: theme.colors.text,
  },

  subtitle: {
    fontSize: 16,
    color: theme.colors.muted,
    textAlign: "center",
    marginTop: 10,
    lineHeight: 24,
    fontWeight: "600",
  },

  optionsWrap: {
    gap: 14,
  },

  card: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 24,
    paddingVertical: 18,
    paddingHorizontal: 16,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },

  iconBox: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },

  cardTextWrap: {
    flex: 1,
  },

  cardTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: theme.colors.text,
  },

  cardSub: {
    marginTop: 5,
    fontSize: 14,
    color: theme.colors.muted,
    fontWeight: "600",
    lineHeight: 20,
  },

  guestBox: {
    marginTop: 28,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 24,
    padding: 18,
  },

  guestTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: theme.colors.text,
  },

  guestText: {
    marginTop: 6,
    fontSize: 14,
    color: theme.colors.muted,
    lineHeight: 20,
    fontWeight: "600",
  },

  signInBtn: {
    marginTop: 14,
    backgroundColor: theme.colors.primary,
    borderRadius: 16,
    paddingVertical: 13,
    alignItems: "center",
  },

  signInText: {
    color: "white",
    fontWeight: "900",
    fontSize: 15,
  },

  footer: {
    marginTop: "auto",
    textAlign: "center",
    color: "#9CA3AF",
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 20,
    paddingHorizontal: 18,
  },
});