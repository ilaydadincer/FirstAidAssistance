import { Stack, useRouter } from "expo-router";
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from "expo-speech-recognition";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Card, PrimaryButton, RiskPill } from "./ui/components";
import { theme } from "./ui/theme";

type AnalysisResult = {
  situation: string;
  risk: "Low" | "Moderate" | "High";
  steps: string[];
  emergency?: boolean;
};

export default function VoiceAssistanceScreen() {
  const router = useRouter();

  const [isListening, setIsListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  useSpeechRecognitionEvent("start", () => {
    setIsListening(true);
  });

  useSpeechRecognitionEvent("end", () => {
    setIsListening(false);
  });

  useSpeechRecognitionEvent("result", (event: any) => {
    let nextText = "";

    if (event?.results?.length) {
      const firstResult = event.results[0];
      if (typeof firstResult === "string") {
        nextText = firstResult;
      } else if (firstResult?.transcript) {
        nextText = firstResult.transcript;
      }
    }

    if (!nextText && event?.result) nextText = event.result;
    if (!nextText && event?.transcript) nextText = event.transcript;

    if (nextText) setTranscript(nextText);
  });

  useSpeechRecognitionEvent("error", (event: any) => {
    setIsListening(false);
    const errorCode = event?.error || event?.code || "unknown";
    Alert.alert(
      "Error",
      `Speech recognition failed (${errorCode}). Please try again.`
    );
  });

  const startListening = async () => {
    try {
      setResult(null);
      setTranscript("");

      const available = ExpoSpeechRecognitionModule.isRecognitionAvailable();

      if (!available) {
        Alert.alert(
          "Error",
          "Speech recognition is not available on this device."
        );
        return;
      }

      const micPermission =
        await ExpoSpeechRecognitionModule.requestMicrophonePermissionsAsync();

      if (!micPermission.granted) {
        Alert.alert("Permission needed", "Microphone permission is required.");
        return;
      }

      const supportsOnDevice =
        ExpoSpeechRecognitionModule.supportsOnDeviceRecognition();

      ExpoSpeechRecognitionModule.start({
        lang: "en-US",
        interimResults: true,
        continuous: false,
        requiresOnDeviceRecognition: supportsOnDevice,
      });
    } catch {
      Alert.alert("Error", "Could not start listening.");
    }
  };

  const stopListening = () => {
    ExpoSpeechRecognitionModule.stop();
    setIsListening(false);
  };

  const analyzeRecognizedText = async () => {
    try {
      if (!transcript.trim()) {
        Alert.alert("Warning", "No speech was recognized yet.");
        return;
      }

      setLoading(true);
      setResult(null);

      const response = await fetch("http://192.168.1.125:3001/analyze-text", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: transcript }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Voice analysis failed.");
      }

      setResult({
        situation: data.situation,
        risk: data.risk,
        steps: Array.isArray(data.steps) ? data.steps : [],
        emergency: data.emergency,
      });
    } catch {
      Alert.alert("Error", "Voice analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      ExpoSpeechRecognitionModule.stop();
    };
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <Stack.Screen options={{ headerShown: false }} />

      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backIcon}>‹</Text>
      </Pressable>

      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.h1}>Voice Assistance</Text>

        <Text style={styles.p}>
          Describe the emergency situation by speaking. Your speech will be
          converted into text and analyzed for first aid guidance.
        </Text>

        <Card>
          <View style={styles.statusBox}>
            <Text style={styles.statusTitle}>
              {isListening ? "Listening..." : loading ? "Analyzing..." : "Ready"}
            </Text>

            <Text style={styles.statusText}>
              {isListening
                ? "Speak now."
                : loading
                ? "Processing..."
                : "Tap start and describe the situation."}
            </Text>

            <Text style={styles.micEmoji}>🎙️</Text>
          </View>

          {!isListening ? (
            <PrimaryButton title="Start Listening" onPress={startListening} />
          ) : (
            <PrimaryButton title="Stop Listening" onPress={stopListening} />
          )}

          <View style={{ height: 12 }} />

          <PrimaryButton
            title={loading ? "Please wait..." : "Get First Aid Guidance"}
            onPress={analyzeRecognizedText}
          />

          <Text style={styles.note}>
            AI-assisted, guideline-grounded first aid support.
          </Text>
        </Card>

        {transcript ? (
          <Text style={styles.heardText}>You said: "{transcript}"</Text>
        ) : null}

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

  statusBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
    marginBottom: 18,
  },

  statusTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: theme.colors.text,
    marginBottom: 8,
  },

  statusText: {
    fontSize: 16,
    color: theme.colors.muted,
    textAlign: "center",
    marginBottom: 20,
  },

  micEmoji: {
    fontSize: 72,
    marginBottom: 10,
  },

  note: {
    marginTop: 16,
    textAlign: "center",
    fontSize: 14,
    color: theme.colors.muted,
    fontWeight: "600",
  },

  heardText: {
    marginTop: 8,
    fontSize: 14,
    color: "#6B7280",
    fontStyle: "italic",
    textAlign: "center",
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

  disclaimer: {
    marginTop: 18,
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 20,
    fontWeight: "600",
  },
});