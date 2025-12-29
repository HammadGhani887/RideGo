import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useApp } from "@/context/AppContext";
import { useTheme } from "@/hooks/useTheme";
import { getCommonScreenOptions } from "@/navigation/screenOptions";
import { ActivityIndicator, View, StyleSheet } from "react-native";
import LoginScreen from "@/screens/auth/LoginScreen";
import SignUpScreen from "@/screens/auth/SignUpScreen";
import PassengerTabNavigator from "@/navigation/PassengerTabNavigator";
import DriverTabNavigator from "@/navigation/DriverTabNavigator";
import RideTrackingScreen from "@/screens/passenger/RideTrackingScreen";
import LocationPickerScreen from "@/screens/passenger/LocationPickerScreen";
import ActiveRideScreen from "@/screens/driver/ActiveRideScreen";

export type RootStackParamList = {
  Login: undefined;
  SignUp: undefined;
  PassengerTabs: undefined;
  DriverTabs: undefined;
  RideTracking: { rideId: string };
  ActiveRide: { rideId: string };
  LocationPicker: {
    mode: "pickup" | "dropoff" | "both";
    initialPickup?: { lat: number; lon: number; address?: string } | null;
    initialDropoff?: { lat: number; lon: number; address?: string } | null;
  };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { isLoading, isAuthenticated, userRole } = useApp();
  const { theme, isDark } = useTheme();

  if (isLoading) {
    return (
      <View style={[styles.loading, { backgroundColor: theme.backgroundRoot }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        ...getCommonScreenOptions({ theme, isDark, transparent: false }),
        headerShown: false,
      }}
    >
      {!isAuthenticated ? (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="SignUp" component={SignUpScreen} />
        </>
      ) : userRole === "passenger" ? (
        <>
          <Stack.Screen name="PassengerTabs" component={PassengerTabNavigator} />
          <Stack.Screen
            name="RideTracking"
            component={RideTrackingScreen}
            options={{
              headerShown: true,
              headerTitle: "Ride Status",
              presentation: "modal",
            }}
          />
          <Stack.Screen
            name="LocationPicker"
            component={LocationPickerScreen}
            options={{
              headerShown: true,
              headerTitle: "Select Locations",
              presentation: "modal",
            }}
          />
        </>
      ) : (
        <>
          <Stack.Screen name="DriverTabs" component={DriverTabNavigator} />
          <Stack.Screen
            name="ActiveRide"
            component={ActiveRideScreen}
            options={{
              headerShown: true,
              headerTitle: "Active Ride",
              presentation: "modal",
            }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
