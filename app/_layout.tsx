import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { VotingProvider } from "@/contexts/VotingContext";

// moved SplashScreen calls into useEffect to avoid top-level async call / uncaught promise
const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerBackTitle: "Back" }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="register-candidate" options={{ title: "Register Candidate" }} />
      <Stack.Screen name="vote" options={{ title: "Cast Your Vote" }} />
      <Stack.Screen name="results" options={{ title: "Election Results" }} />
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    async function prepare() {
      try {
        await SplashScreen.preventAutoHideAsync();
      } catch (e) {
        console.warn("SplashScreen.preventAutoHideAsync failed:", e);
      }

      // Hide splash after small delay or when app is ready.
      // Adjust timing or move hideAsync to when your app has finished loading resources.
      setTimeout(() => {
        SplashScreen.hideAsync().catch(() => {});
      }, 250);
    }

    prepare();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <VotingProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <RootLayoutNav />
        </GestureHandlerRootView>
      </VotingProvider>
    </QueryClientProvider>
  );
}
