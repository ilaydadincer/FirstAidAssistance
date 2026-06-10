import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Location from "expo-location";
import { router } from "expo-router";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { auth } from "./services/firebase";
import { theme } from "./ui/theme";

export default function HomeScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });

    return unsub;
  }, []);

  const userEmail = useMemo(() => user?.email ?? "", [user]);

  const callEmergency = async () => {
    const number = "tel:112";
    const supported = await Linking.canOpenURL(number);

    if (!supported) {
      Alert.alert("Error", "Calling is not supported on this device.");
      return;
    }

    await Linking.openURL(number);
  };

  const shareLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert("Permission needed", "Location access is required.");
        return;
      }

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude } = pos.coords;
      const mapsLink = `https://www.google.com/maps?q=${latitude},${longitude}`;

      await Clipboard.setStringAsync(mapsLink);

      Alert.alert("Copied", "Location link copied to clipboard.");
    } catch {
      Alert.alert("Error", "Could not get location.");
    }
  };

  const onLogout = async () => {
    try {
      setLogoutLoading(true);
      await signOut(auth);
    } catch (error: any) {
      Alert.alert("Error", error?.message ?? "Logout failed.");
    } finally {
      setLogoutLoading(false);
    }
  };

  if (authLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <ActivityIndicator />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View>
          <View style={styles.header}>
            <View style={styles.iconBox}>
              <Ionicons name="medkit" size={28} color="white" />
            </View>

            <Text style={styles.title}>First Aid AI Assistant</Text>

            <Text style={styles.subtitle}>
              Get instant help when it matters most.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => router.push("/mode-selection")}
            activeOpacity={0.9}
          >
            <Ionicons name="flash" size={20} color="white" />
            <Text style={styles.primaryText}>Start Assistance</Text>
          </TouchableOpacity>

          <View style={styles.userBox}>
            {user ? (
              <>
                <Text style={styles.signedInLabel}>Welcome back</Text>

                <Text style={styles.userEmail} numberOfLines={1}>
                  {userEmail.split("@")[0]}
                </Text>

                <TouchableOpacity
                  style={styles.logoutBtn}
                  onPress={onLogout}
                  disabled={logoutLoading}
                  activeOpacity={0.85}
                >
                  {logoutLoading ? (
                    <ActivityIndicator />
                  ) : (
                    <Text style={styles.logoutText}>Logout</Text>
                  )}
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.signedInLabel}>Continue as guest</Text>

                <View style={styles.authRow}>
                  <TouchableOpacity onPress={() => router.push("/sign-in")}>
                    <Text style={styles.authLink}>Sign In</Text>
                  </TouchableOpacity>

                  <Text style={styles.authDot}>•</Text>

                  <TouchableOpacity onPress={() => router.push("/register")}>
                    <Text style={styles.authLinkStrong}>Register</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>

          <View style={styles.quickRow}>
            <TouchableOpacity
              style={styles.quickBtn}
              onPress={shareLocation}
              activeOpacity={0.85}
            >
              <Ionicons name="location" size={20} color="#111827" />
              <Text style={styles.quickText}>Share Location</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.emergencyBtn}
              onPress={callEmergency}
              activeOpacity={0.85}
            >
              <Ionicons name="call" size={20} color="white" />
              <Text style={styles.emergencyText}>Emergency</Text>
            </TouchableOpacity>
          </View>
        </View>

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
    paddingTop: 36,
    paddingBottom: 28,
    justifyContent: "space-between",
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    marginTop: 10,
    color: theme.colors.muted,
    fontWeight: "700",
  },

  header: {
    alignItems: "center",
    marginTop: 32,
  },

  iconBox: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  title: {
    fontSize: 32,
    fontWeight: "900",
    color: theme.colors.text,
    textAlign: "center",
  },

  subtitle: {
    marginTop: 10,
    fontSize: 16,
    lineHeight: 24,
    color: theme.colors.muted,
    fontWeight: "700",
    textAlign: "center",
  },

  primaryBtn: {
    marginTop: 34,
    backgroundColor: theme.colors.primary,
    borderRadius: 28,
    paddingVertical: 18,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  primaryText: {
    color: "white",
    fontWeight: "900",
    fontSize: 18,
  },

  userBox: {
    marginTop: 20,
    backgroundColor: "white",
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: "#EEF2F7",
    alignItems: "center",
  },

  signedInLabel: {
    color: theme.colors.muted,
    fontWeight: "800",
    fontSize: 12,
  },

  userEmail: {
    marginTop: 4,
    color: theme.colors.text,
    fontWeight: "900",
    fontSize: 14,
    textAlign: "center",
  },

  authRow: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  authLink: {
    color: "#6B7280",
    fontWeight: "800",
    fontSize: 15,
  },

  authLinkStrong: {
    color: theme.colors.primary,
    fontWeight: "900",
    fontSize: 15,
  },

  authDot: {
    color: "#9CA3AF",
    fontWeight: "900",
  },

  logoutBtn: {
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: 14,
    backgroundColor: "#F3F4F6",
  },

  logoutText: {
    color: "#111827",
    fontWeight: "900",
  },

  quickRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 28,
  },

  quickBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F3F4F6",
    borderRadius: 22,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  emergencyBtn: {
    flex: 1,
    backgroundColor: "#DC2626",
    borderRadius: 22,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  quickText: {
    color: "#111827",
    fontWeight: "900",
    textAlign: "center",
  },

  emergencyText: {
    color: "white",
    fontWeight: "900",
    textAlign: "center",
  },

  footer: {
    textAlign: "center",
    color: "#9CA3AF",
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 20,
    paddingHorizontal: 20,
  },
});