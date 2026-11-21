import {
  SpaceGrotesk_300Light,
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from "@expo-google-fonts/space-grotesk";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

SplashScreen.preventAutoHideAsync();

export default function Layout() {
  const [fontsLoaded, fontError] = useFonts([
    {
      fontFamily: "SpaceGrotesk",
      fontDefinitions: [
        { path: SpaceGrotesk_300Light, weight: 300 },
        { path: SpaceGrotesk_400Regular, weight: 400 },
        { path: SpaceGrotesk_500Medium, weight: 500 },
        { path: SpaceGrotesk_600SemiBold, weight: 600 },
        { path: SpaceGrotesk_700Bold, weight: 700 },
      ],
    },
  ]);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <Stack
        screenOptions={{
          animation: "fade",
          animationDuration: 500,
          gestureEnabled: true,
          headerShown: false,
        }}
      />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loader: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
});
