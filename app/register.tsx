import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth } from "./services/firebase";
import { theme } from "./ui/theme";
export default function RegisterScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [secure1, setSecure1] = useState(true);
  const [secure2, setSecure2] = useState(true);
  const [loading, setLoading] = useState(false);
  const isValidEmail = useMemo(() => {
    const value = email.trim();
    return value.length === 0 ? true : /\S+@\S+\.\S+/.test(value);
  }, [email]);
  const onRegister = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !password || !confirm) {
      Alert.alert("Missing info", "Please fill in all fields.");
      return;
    }
    if (!/\S+@\S+\.\S+/.test(cleanEmail)) {
      Alert.alert("Invalid email", "Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Weak password", "Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      Alert.alert("Mismatch", "Passwords do not match.");
      return;
    }
    try {
      setLoading(true);
      await createUserWithEmailAndPassword(auth, cleanEmail, password);
      router.replace("/");
    } catch (error: any) {
      Alert.alert("Register failed", error?.message ?? "Unknown error");
    } finally {
      setLoading(false);
    }
  };
  return (
    <KeyboardAvoidingView
      style={styles.safe}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backIcon}>‹</Text>
      </Pressable>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.top}>
          <View style={styles.logo}>
            <Ionicons name="medical-outline" size={32} color="white" />
          </View>
          <Text style={styles.brand}>First Aid</Text>
          <Text style={styles.aiText}>AI Assistant</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Create account</Text>
          <Text style={styles.cardSubtitle}>
            Register to start using your first aid assistant.
          </Text>
          <View
            style={[styles.inputWrap, !isValidEmail && styles.inputWrapError]}
          >
            <Ionicons
              name="mail-outline"
              size={22}
              color={theme.colors.muted}
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
          </View>
          {!isValidEmail ? (
            <Text style={styles.errorText}>Please enter a valid email.</Text>
          ) : null}
          <View style={styles.inputWrap}>
            <Ionicons
              name="lock-closed-outline"
              size={22}
              color={theme.colors.muted}
            />
            <TextInput
              style={styles.input}
              placeholder="Password (min 6 chars)"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={secure1}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity onPress={() => setSecure1((prev) => !prev)}>
              <Ionicons
                name={secure1 ? "eye-outline" : "eye-off-outline"}
                size={22}
                color={theme.colors.muted}
              />
            </TouchableOpacity>
          </View>
          <View style={styles.inputWrap}>
            <Ionicons
              name="shield-checkmark-outline"
              size={22}
              color={theme.colors.muted}
            />
            <TextInput
              style={styles.input}
              placeholder="Confirm password"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={secure2}
              value={confirm}
              onChangeText={setConfirm}
            />
            <TouchableOpacity onPress={() => setSecure2((prev) => !prev)}>
              <Ionicons
                name={secure2 ? "eye-outline" : "eye-off-outline"}
                size={22}
                color={theme.colors.muted}
              />
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={[styles.primaryBtn, loading && styles.disabledBtn]}
            onPress={onRegister}
            activeOpacity={0.9}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.primaryText}>Create account</Text>
            )}
          </TouchableOpacity>
          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.divider} />
          </View>
          <TouchableOpacity
            onPress={() => router.push("/sign-in")}
            style={styles.linkBtn}
            activeOpacity={0.8}
          >
            <Text style={styles.linkText}>
              Already have an account?{" "}
              <Text style={styles.linkTextStrong}>Sign in</Text>
            </Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.footerNote}>
          AI-based guidance does not replace professional medical advice.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F7F7FB",
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 82,
    paddingBottom: 30,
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
  top: {
    alignItems: "center",
    marginBottom: 24,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  brand: {
    fontSize: 30,
    fontWeight: "900",
    color: "#111827",
  },
  aiText: {
    marginTop: 2,
    color: "#6B7280",
    fontWeight: "800",
    fontSize: 17,
  },
  card: {
    backgroundColor: "white",
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderColor: "#EEF2F7",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  cardTitle: {
    fontSize: 30,
    fontWeight: "900",
    color: "#111827",
  },
  cardSubtitle: {
    marginTop: 6,
    marginBottom: 16,
    fontSize: 15,
    color: "#6B7280",
    fontWeight: "600",
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 15,
    marginTop: 12,
    backgroundColor: "#FAFAFB",
  },
  inputWrapError: {
    borderColor: "#EF4444",
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#111827",
  },
  errorText: {
    marginTop: 8,
    color: "#EF4444",
    fontWeight: "700",
    fontSize: 12,
  },
  primaryBtn: {
    marginTop: 18,
    backgroundColor: theme.colors.primary,
    borderRadius: 20,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  disabledBtn: {
    opacity: 0.7,
  },
  primaryText: {
    color: "white",
    fontWeight: "900",
    fontSize: 18,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,
    gap: 12,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: "#E5E7EB",
  },
  dividerText: {
    color: "#6B7280",
    fontWeight: "800",
  },
  linkBtn: {
    marginTop: 16,
    paddingVertical: 8,
  },
  linkText: {
    textAlign: "center",
    color: "#6B7280",
    fontWeight: "800",
    fontSize: 15,
  },
  linkTextStrong: {
    color: theme.colors.primary,
    fontWeight: "900",
  },
  footerNote: {
    marginTop: 18,
    textAlign: "center",
    color: "#9CA3AF",
    fontWeight: "700",
    fontSize: 13,
    paddingHorizontal: 16,
    lineHeight: 20,
  },
});