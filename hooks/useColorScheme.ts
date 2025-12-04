import { useState, useEffect, useCallback } from "react";
import { useColorScheme as useSystemColorScheme, Appearance } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const COLOR_SCHEME_KEY = "@app_color_scheme";

type ColorScheme = "light" | "dark";

let globalColorScheme: ColorScheme | null = null;
let globalListeners: Array<(scheme: ColorScheme) => void> = [];

export function useColorScheme() {
  const systemColorScheme = useSystemColorScheme();
  const [colorScheme, setColorScheme] = useState<ColorScheme>(
    globalColorScheme || (systemColorScheme as ColorScheme) || "light"
  );

  useEffect(() => {
    const loadSavedScheme = async () => {
      try {
        const saved = await AsyncStorage.getItem(COLOR_SCHEME_KEY);
        if (saved === "light" || saved === "dark") {
          globalColorScheme = saved;
          setColorScheme(saved);
        }
      } catch (error) {
        console.error("Error loading color scheme:", error);
      }
    };

    if (!globalColorScheme) {
      loadSavedScheme();
    }
  }, []);

  useEffect(() => {
    const listener = (scheme: ColorScheme) => {
      setColorScheme(scheme);
    };
    globalListeners.push(listener);
    return () => {
      globalListeners = globalListeners.filter((l) => l !== listener);
    };
  }, []);

  const toggleColorScheme = useCallback(async () => {
    const newScheme = colorScheme === "dark" ? "light" : "dark";
    globalColorScheme = newScheme;
    setColorScheme(newScheme);
    globalListeners.forEach((listener) => listener(newScheme));
    try {
      await AsyncStorage.setItem(COLOR_SCHEME_KEY, newScheme);
    } catch (error) {
      console.error("Error saving color scheme:", error);
    }
  }, [colorScheme]);

  return {
    colorScheme,
    toggleColorScheme,
  };
}
