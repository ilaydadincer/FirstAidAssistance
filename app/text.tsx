import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Card, PrimaryButton, RiskPill } from "./ui/components";
import { theme } from "./ui/theme";

type AnalysisResult = {
  matchedTopic?: string | null;
  situation: string;
  risk: "Low" | "Moderate" | "High";
  steps: string[];
  emergency?: boolean;
  implemented?: boolean;
  page?: number;
};

export default function TextAssistanceScreen() {
  const router = useRouter();

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const analyzeTextWithBackend = async () => {
    try {
      if (!input.trim()) {
        Alert.alert("Warning", "Please describe the situation first.");
        return;
      }

      setLoading(true);
      setResult(null);

      const response = await fetch("http://192.168.1.125:3001/analyze-text", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: input }),
      });

      const data = await response.json();
      console.log("Text backend response:", data);

      if (!response.ok) {
        throw new Error(data.error || "Text analysis failed.");
      }

      setResult({
        matchedTopic: data.matchedTopic,
        situation: data.situation,
        risk: data.risk,
        steps: Array.isArray(data.steps) ? data.steps : [],
        emergency: data.emergency,
        implemented: data.implemented,
        page: data.page,
      });
    } catch (error: any) {
      console.error("Text backend error:", error);
      Alert.alert("Error", error?.message || "Text analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <Stack.Screen options={{ headerShown: false }} />

      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backIcon}>‹</Text>
      </Pressable>

      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.h1}>Text Assistance</Text>

        <Text style={styles.p}>
          Describe what happened. Example: "My nose is bleeding." or "He is
          choking and cannot speak."
        </Text>

        <Card>
          <TextInput
            style={styles.input}
            placeholder="Describe the situation..."
            placeholderTextColor="#9CA3AF"
            multiline
            value={input}
            onChangeText={setInput}
            textAlignVertical="top"
          />

          <PrimaryButton
            title={loading ? "Analyzing..." : "Get First Aid Guidance"}
            onPress={analyzeTextWithBackend}
          />

          <Text style={styles.note}>
            AI-assisted, guideline-grounded first aid support.
          </Text>
        </Card>

        {result && (
          <Card style={styles.resultCard}>
            <Text style={styles.resultTitle}>First Aid Guidance</Text>
            <Text style={styles.resultSituation}>{result.situation}</Text>
            <RiskPill level={result.risk} />

            <View style={styles.stepsWrap}>
              {result.steps.map((step, index) => (
                <View key={index} style={styles.stepRow}>
                  <View style={styles.stepCircle}>
                    <Text style={styles.stepCircleText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </View>

            {result.emergency ? (
              <Text style={styles.emergencyText}>
                Emergency warning: seek urgent professional help.
              </Text>
            ) : null}

            {result.implemented === false ? (
              <Text style={styles.notImplementedText}>
                Detailed guidance for this matched topic has not been fully
                implemented yet.
              </Text>
            ) : null}

            <Text style={styles.disclaimer}>
              This is an AI-based first aid assistance system and does not
              replace professional medical advice. In case of serious or
              life-threatening situations, contact emergency services
              immediately.
            </Text>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.bg,
  },

  container: {
    padding: 20,
    gap: 16,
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

  h1: {
    fontSize: 32,
    fontWeight: "800",
    color: theme.colors.text,
    marginTop: 85,
  },

  p: {
    fontSize: 16,
    color: theme.colors.muted,
    lineHeight: 26,
    marginBottom: 4,
  },

  input: {
    minHeight: 180,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 24,
    padding: 18,
    fontSize: 16,
    color: theme.colors.text,
    backgroundColor: "#F8FAFC",
    marginBottom: 18,
  },

  note: {
    marginTop: 16,
    textAlign: "center",
    fontSize: 14,
    color: theme.colors.muted,
    fontWeight: "600",
  },

  resultCard: {
    marginTop: 6,
  },

  resultTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: theme.colors.text,
    marginBottom: 8,
  },

  resultSituation: {
    fontSize: 18,
    fontWeight: "800",
    color: theme.colors.text,
    marginBottom: 12,
  },

  stepsWrap: {
    marginTop: 18,
    gap: 16,
  },

  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },

  stepCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: "#CBD5E1",
    alignItems: "center",
    justifyContent: "center",
  },

  stepCircleText: {
    fontWeight: "800",
    fontSize: 18,
    color: theme.colors.text,
  },

  stepText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
    color: theme.colors.text,
    fontWeight: "700",
  },

  emergencyText: {
    marginTop: 18,
    color: "#B91C1C",
    fontWeight: "800",
    fontSize: 15,
  },

  notImplementedText: {
    marginTop: 10,
    fontSize: 13,
    color: "#92400E",
    fontWeight: "700",
  },

  disclaimer: {
    marginTop: 18,
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 20,
    fontWeight: "600",
  },
});