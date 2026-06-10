import { Stack } from "expo-router";
import { LogBox } from "react-native";


LogBox.ignoreAllLogs(true);

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerTitleAlign: "center",
        headerShadowVisible: false,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen name="index" options={{ title: "" }} />

      <Stack.Screen name="sign-in" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ headerShown: false }} />

      <Stack.Screen name="mode-selection" options={{ title: "" }} />
      <Stack.Screen name="voice" options={{ title: "Voice Assistance" }} />
      <Stack.Screen name="text" options={{ title: "Text Assistance" }} />
      <Stack.Screen name="image" options={{ title: "Image Recognition" }} />

      <Stack.Screen
        name="modal"
        options={{ presentation: "modal", title: "" }}
      />
    </Stack>
  );
}