import * as ImagePicker from "expo-image-picker";
import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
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
  matchedTopic?: string | null;
  situation: string;
  risk: "Low" | "Moderate" | "High";
  steps: string[];
  emergency?: boolean;
  confidence?: "high" | "medium" | "low";
};

export default function ImageRecognitionScreen() {
  const router = useRouter();

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  const isUnclear =
    result?.matchedTopic === "unclear" ||
    result?.situation?.toLowerCase().includes("unclear") ||
    result?.situation?.toLowerCase().includes("no clear");

  const analyzeImageWithBackend = async (uri: string) => {
    try {
      setImageUri(uri);
      setResult(null);
      setLoading(true);

      const formData = new FormData();
      formData.append("image", {
        uri,
        name: "photo.jpg",
        type: "image/jpeg",
      } as any);

      const response = await fetch("http://192.168.1.125:3001/analyze-image", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      console.log("Image backend response:", data);

      if (!response.ok) {
        throw new Error(data.error || "Image analysis failed.");
      }

      setResult({
        matchedTopic: data.matchedTopic,
        situation: data.situation,
        risk: data.risk,
        steps: Array.isArray(data.steps) ? data.steps : [],
        emergency: data.emergency,
        confidence: data.confidence,
      });
    } catch (error) {
      console.error("Image backend error:", error);
      Alert.alert("Error", "Image analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  const takePhoto = async () => {
    if (loading) return;

    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permission needed", "Camera permission is required.");
      return;
    }

    const picked = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.8,
    });

    if (!picked.canceled) {
      await analyzeImageWithBackend(picked.assets[0].uri);
    }
  };

  const pickFromGallery = async () => {
    if (loading) return;

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permission needed", "Gallery permission is required.");
      return;
    }

    const picked = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      quality: 0.8,
    });

    if (!picked.canceled) {
      await analyzeImageWithBackend(picked.assets[0].uri);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <Stack.Screen options={{ headerShown: false }} />

      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backIcon}>‹</Text>
      </Pressable>

      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.h1}>Image Recognition</Text>

        <Text style={styles.p}>
          Take a photo or upload an image for first aid image analysis.
        </Text>

       <Card>
  <View style={styles.previewBox}>
    {imageUri ? (
      <Image source={{ uri: imageUri }} style={styles.previewImage} />
    ) : (
      <Text style={styles.previewEmoji}>📷</Text>
    )}
  </View>
      
          {!loading ? (
            <>
              <PrimaryButton title="📷 Take Photo" onPress={takePhoto} />
              <View style={{ height: 12 }} />
              <PrimaryButton
                title="⬆️ Upload from Gallery"
                onPress={pickFromGallery}
              />
            </>
          ) : (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" />
              <Text style={styles.loadingText}>Analyzing image...</Text>
              <Text style={styles.loadingSubText}>
                Please wait. This may take a few seconds.
              </Text>
            </View>
          )}

          <Text style={styles.note}>
            AI-assisted, guideline-grounded first aid support.
          </Text>
        </Card>

        {result && (
          <Card style={styles.resultCard}>
            <Text style={styles.resultTitle}>
              {isUnclear ? "No Injury Detected" : "First Aid Guidance"}
            </Text>
{!isUnclear && (
  <Text style={styles.resultSituation}>{result.situation}</Text>
)}

            {isUnclear ? (
              <View style={styles.unclearBox}>
                <Text style={styles.unclearText}>
                  No clear injury was detected in this image. Try uploading a
                  clearer photo with better lighting, or use Text Assistance to
                  describe what happened.
                </Text>
              </View>
            ) : (
              <>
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
              </>
            )}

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
    textAlign: "center",
    marginTop: 85,
  },

  p: {
    fontSize: 16,
    color: theme.colors.muted,
    textAlign: "center",
    lineHeight: 26,
    marginBottom: 8,
  },

  previewBox: {
    height: 220,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
    overflow: "hidden",
    backgroundColor: "#F8FAFC",
  },

  previewEmoji: {
    fontSize: 56,
  },

  previewImage: {
    width: "100%",
    height: "100%",
  },

  loadingBox: {
    marginTop: 8,
    paddingVertical: 22,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
    backgroundColor: "#F8FAFC",
  },

  loadingText: {
    marginTop: 12,
    fontSize: 18,
    fontWeight: "800",
    color: theme.colors.text,
  },

  loadingSubText: {
    marginTop: 6,
    fontSize: 14,
    color: theme.colors.muted,
    textAlign: "center",
    fontWeight: "600",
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

  confidenceText: {
    fontSize: 14,
    color: "#6B7280",
    fontStyle: "italic",
    marginBottom: 8,
  },

  resultSituation: {
    fontSize: 18,
    fontWeight: "800",
    color: theme.colors.text,
    marginBottom: 12,
  },

  unclearBox: {
    marginTop: 8,
    padding: 16,
    borderRadius: 18,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  unclearText: {
    fontSize: 15,
    lineHeight: 23,
    color: "#6B7280",
    fontWeight: "600",
    textAlign: "center",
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