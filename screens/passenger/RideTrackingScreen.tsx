import React, { useEffect, useState } from "react";
import { View, StyleSheet, Pressable, Image, Alert } from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/context/AppContext";
import { Spacing, BorderRadius, Colors, Shadows } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootNavigator";

type RideTrackingRouteProp = RouteProp<RootStackParamList, "RideTracking">;

const statusSteps = ["pending", "assigned", "arriving", "started", "completed"];

const statusLabels: Record<string, string> = {
  pending: "Finding Driver",
  assigned: "Driver Assigned",
  arriving: "Driver Arriving",
  started: "On the Way",
  completed: "Ride Completed",
  cancelled: "Cancelled",
};

export default function RideTrackingScreen() {
  const navigation = useNavigation();
  const route = useRoute<RideTrackingRouteProp>();
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const {
    rides,
    activeRide,
    cancelRide,
    updateRideStatus,
    getDriverForRide,
    getVehicleForDriver,
  } = useApp();

  const [currentRide, setCurrentRide] = useState(
    rides.find((r) => r.id === route.params.rideId) || activeRide
  );

  useEffect(() => {
    const ride = rides.find((r) => r.id === route.params.rideId);
    if (ride) {
      setCurrentRide(ride);
    }
  }, [rides, route.params.rideId]);

  useEffect(() => {
    if (!currentRide || currentRide.status === "cancelled") return;

    if (currentRide.status === "assigned") {
      const timer = setTimeout(() => {
        updateRideStatus(currentRide.id, "arriving");
      }, 5000);
      return () => clearTimeout(timer);
    }

    if (currentRide.status === "arriving") {
      const timer = setTimeout(() => {
        updateRideStatus(currentRide.id, "started");
      }, 5000);
      return () => clearTimeout(timer);
    }

    if (currentRide.status === "started") {
      const timer = setTimeout(() => {
        updateRideStatus(currentRide.id, "completed");
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [currentRide?.status]);

  if (!currentRide) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Ride not found</ThemedText>
      </ThemedView>
    );
  }

  const driver = currentRide.driverId
    ? getDriverForRide(currentRide.driverId)
    : null;
  const vehicle = driver
    ? getVehicleForDriver(currentRide.driverId!)
    : null;

  const currentStepIndex = statusSteps.indexOf(currentRide.status);

  const handleCancelRide = () => {
    Alert.alert(
      "Cancel Ride",
      "Are you sure you want to cancel this ride?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: () => {
            cancelRide(currentRide.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.mapContainer}>
        <Image
          source={require("@/assets/images/illustrations/mock-map.png")}
          style={styles.mapImage}
          resizeMode="cover"
        />
        <View
          style={[
            styles.mapOverlay,
            { backgroundColor: isDark ? "rgba(0,0,0,0.3)" : "rgba(255,255,255,0.1)" },
          ]}
        />

        <View style={[styles.pickupMarker, { top: "30%", left: "30%" }]}>
          <Image
            source={require("@/assets/images/markers/pickup.png")}
            style={styles.markerImage}
            resizeMode="contain"
          />
        </View>
        <View style={[styles.dropoffMarker, { top: "60%", right: "25%" }]}>
          <Image
            source={require("@/assets/images/markers/dropoff.png")}
            style={styles.markerImage}
            resizeMode="contain"
          />
        </View>
      </View>

      <View
        style={[
          styles.bottomSheet,
          {
            backgroundColor: theme.backgroundRoot,
            paddingBottom: insets.bottom + Spacing.lg,
          },
        ]}
      >
        <View style={styles.progressContainer}>
          {statusSteps.map((step, index) => (
            <React.Fragment key={step}>
              <View
                style={[
                  styles.progressDot,
                  {
                    backgroundColor:
                      index <= currentStepIndex ? theme.primary : theme.border,
                  },
                ]}
              />
              {index < statusSteps.length - 1 && (
                <View
                  style={[
                    styles.progressLine,
                    {
                      backgroundColor:
                        index < currentStepIndex ? theme.primary : theme.border,
                    },
                  ]}
                />
              )}
            </React.Fragment>
          ))}
        </View>

        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor:
                currentRide.status === "completed"
                  ? theme.success
                  : currentRide.status === "cancelled"
                  ? theme.error
                  : theme.primary,
            },
          ]}
        >
          <ThemedText
            type="body"
            style={{ color: Colors.light.buttonText, fontWeight: "600" }}
          >
            {statusLabels[currentRide.status]}
          </ThemedText>
        </View>

        {driver && vehicle && currentRide.status !== "pending" && (
          <View
            style={[
              styles.driverCard,
              { backgroundColor: theme.cardBackground, ...Shadows.small },
            ]}
          >
            <View
              style={[styles.driverAvatar, { backgroundColor: theme.accent }]}
            >
              <ThemedText
                type="body"
                style={{ color: Colors.dark.backgroundRoot, fontWeight: "600" }}
              >
                {getInitials(driver.name)}
              </ThemedText>
            </View>
            <View style={styles.driverInfo}>
              <ThemedText type="body" style={{ fontWeight: "600" }}>
                {driver.name}
              </ThemedText>
              <ThemedText
                type="small"
                style={{ color: theme.textSecondary }}
              >
                {vehicle.make} {vehicle.model} - {vehicle.plateNumber}
              </ThemedText>
              <View style={styles.ratingRow}>
                <Feather name="star" size={14} color={theme.accent} />
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  {driver.rating} ({driver.totalRides} rides)
                </ThemedText>
              </View>
            </View>
            <Pressable
              style={[styles.callButton, { backgroundColor: theme.success }]}
              onPress={() => Alert.alert("Call", `Calling ${driver.phone}...`)}
            >
              <Feather name="phone" size={20} color={Colors.light.buttonText} />
            </Pressable>
          </View>
        )}

        <View style={styles.tripDetails}>
          <View style={styles.tripRow}>
            <View style={styles.tripLocation}>
              <View
                style={[styles.tripDot, { backgroundColor: theme.primary }]}
              />
              <ThemedText type="small" numberOfLines={1} style={{ flex: 1 }}>
                {currentRide.pickup.address}
              </ThemedText>
            </View>
          </View>
          <View
            style={[styles.tripLine, { backgroundColor: theme.border }]}
          />
          <View style={styles.tripRow}>
            <View style={styles.tripLocation}>
              <View
                style={[styles.tripDot, { backgroundColor: theme.accent }]}
              />
              <ThemedText type="small" numberOfLines={1} style={{ flex: 1 }}>
                {currentRide.dropoff.address}
              </ThemedText>
            </View>
          </View>
        </View>

        <View style={styles.tripStats}>
          <View style={styles.statItem}>
            <Feather name="map-pin" size={16} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {currentRide.distance} km
            </ThemedText>
          </View>
          <View style={styles.statItem}>
            <Feather name="clock" size={16} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {currentRide.duration} min
            </ThemedText>
          </View>
          <View style={styles.statItem}>
            <Feather name="dollar-sign" size={16} color={theme.primary} />
            <ThemedText
              type="body"
              style={{ color: theme.primary, fontWeight: "600" }}
            >
              ${currentRide.fare}
            </ThemedText>
          </View>
        </View>

        {currentRide.status !== "completed" &&
          currentRide.status !== "cancelled" && (
            <Pressable
              style={[styles.cancelButton, { backgroundColor: theme.error }]}
              onPress={handleCancelRide}
            >
              <ThemedText
                type="body"
                style={{ color: Colors.light.buttonText, fontWeight: "600" }}
              >
                Cancel Ride
              </ThemedText>
            </Pressable>
          )}

        {(currentRide.status === "completed" ||
          currentRide.status === "cancelled") && (
          <Pressable
            style={[styles.doneButton, { backgroundColor: theme.primary }]}
            onPress={() => navigation.goBack()}
          >
            <ThemedText
              type="body"
              style={{ color: Colors.light.buttonText, fontWeight: "600" }}
            >
              Done
            </ThemedText>
          </Pressable>
        )}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mapContainer: {
    flex: 1,
    position: "relative",
  },
  mapImage: {
    width: "100%",
    height: "100%",
  },
  mapOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  pickupMarker: {
    position: "absolute",
  },
  dropoffMarker: {
    position: "absolute",
  },
  markerImage: {
    width: 32,
    height: 32,
  },
  bottomSheet: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.xl,
    gap: Spacing.lg,
    marginTop: -Spacing.xl,
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.sm,
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  progressLine: {
    flex: 1,
    height: 3,
    maxWidth: 40,
  },
  statusBadge: {
    alignSelf: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  driverCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    gap: Spacing.md,
  },
  driverAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  driverInfo: {
    flex: 1,
    gap: 2,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  tripDetails: {
    gap: Spacing.xs,
  },
  tripRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  tripLocation: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    flex: 1,
  },
  tripDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  tripLine: {
    width: 2,
    height: 20,
    marginLeft: 4,
  },
  tripStats: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  cancelButton: {
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
    justifyContent: "center",
  },
  doneButton: {
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
    justifyContent: "center",
  },
});
