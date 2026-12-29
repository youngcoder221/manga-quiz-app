import "../../global.css";
import { queryClient } from "@/lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="quiz/classic" />
        <Stack.Screen name="quiz/character" />
        <Stack.Screen name="quiz/daily" />
        <Stack.Screen name="quiz/duel" />
      </Stack>
    </QueryClientProvider>
  );
}