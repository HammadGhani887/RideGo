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

type ActiveRideRouteProp = RouteProp<RootStackParamList, "ActiveRide">;

const statusLabels: Record<string, string> = {
  assigned: "Head to Pickup",
  arriving: "Arriving at Pickup",
  started: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function ActiveRideScreen() {
  const navigation = useNavigation();
  const route = useRoute<ActiveRideRouteProp>();
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const { rides, startRide, endRide, updateRideStatus } = useApp();

  const [currentRide, setCurrentRide] = useState(
    rides.find((r) => r.id === route.params.rideId)
  );

  useEffect(() => {
    const ride = rides.find((r) => r.id === route.params.rideId);
    if (ride) {
      setCurrentRide(ride);
    }
  }, [rides, route.params.rideId]);

  if (!currentRide) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Ride not found</ThemedText>
      </ThemedView>
    );
  }

  const handleArrive = () => {
    updateRideStatus(currentRide.id, "arriving");
  };

  const handleStartRide = () => {
    startRide(currentRide.id);
  };

  const handleEndRide = () => {
    Alert.alert(
      "Complete Ride",
      "Are you sure you want to complete this ride?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Complete",
          onPress: () => {
            endRide(currentRide.id);
          },
        },
      ]
    );
  };

  const getActionButton = () => {
    switch (currentRide.status) {
      case "assigned":
        return (
          <Pressable
            style={[styles.actionButton, { backgroundColor: theme.primary }]}
            onPress={handleArrive}
          >
            <Feather name="navigation" size={20} color={Colors.light.buttonText} />
            <ThemedText
              type="body"
              style={{ color: Colors.light.buttonText, fontWeight: "600" }}
            >
              I've Arrived
            </ThemedText>
          </Pressable>
        );
      case "arriving":
        return (
          <Pressable
            style={[styles.actionButton, { backgroundColor: theme.success }]}
            onPress={handleStartRide}
          >
            <Feather name="play" size={20} color={Colors.light.buttonText} />
            <ThemedText
              type="body"
              style={{ color: Colors.light.buttonText, fontWeight: "600" }}
            >
              Start Ride
            </ThemedText>
          </Pressable>
        );
      case "started":
        return (
          <Pressable
            style={[styles.actionButton, { backgroundColor: theme.error }]}
            onPress={handleEndRide}
          >
            <Feather name="square" size={20} color={Colors.light.buttonText} />
            <ThemedText
              type="body"
              style={{ color: Colors.light.buttonText, fontWeight: "600" }}
            >
              End Ride
            </ThemedText>
          </Pressable>
        );
      default:
        return (
          <Pressable
            style={[styles.actionButton, { backgroundColor: theme.primary }]}
            onPress={() => navigation.goBack()}
          >
            <ThemedText
              type="body"
              style={{ color: Colors.light.buttonText, fontWeight: "600" }}
            >
              Done
            </ThemedText>
          </Pressable>
        );
    }
  };

  const getInitials = (passengerId: string) => {
    return "PS";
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
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor:
                currentRide.status === "completed"
                  ? theme.success
                  : currentRide.status === "started"
                  ? theme.info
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

        <View
          style={[
            styles.passengerCard,
            { backgroundColor: theme.cardBackground, ...Shadows.small },
          ]}
        >
          <View
            style={[styles.passengerAvatar, { backgroundColor: theme.primary }]}
          >
            <ThemedText
              type="body"
              style={{ color: Colors.light.buttonText, fontWeight: "600" }}
            >
              {getInitials(currentRide.passengerId)}
            </ThemedText>
          </View>
          <View style={styles.passengerInfo}>
            <ThemedText type="body" style={{ fontWeight: "600" }}>
              Passenger
            </ThemedText>
            <View style={styles.tripStats}>
              <View style={styles.statItem}>
                <Feather name="map-pin" size={12} color={theme.textSecondary} />
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  {currentRide.distance} km
                </ThemedText>
              </View>
              <View style={styles.statItem}>
                <Feather name="clock" size={12} color={theme.textSecondary} />
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  {currentRide.duration} min
                </ThemedText>
              </View>
            </View>
          </View>
          <Pressable
            style={[styles.callButton, { backgroundColor: theme.success }]}
            onPress={() => Alert.alert("Call", "Calling passenger...")}
          >
            <Feather name="phone" size={20} color={Colors.light.buttonText} />
          </Pressable>
        </View>

        <View style={styles.tripDetails}>
          <View style={styles.tripRow}>
            <View style={styles.tripLocation}>
              <View
                style={[styles.tripDot, { backgroundColor: theme.primary }]}
              />
              <View style={styles.tripTextContainer}>
                <ThemedText
                  type="small"
                  style={{ color: theme.textSecondary }}
                >
                  Pickup
                </ThemedText>
                <ThemedText type="small" numberOfLines={1}>
                  {currentRide.pickup.address}
                </ThemedText>
              </View>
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
              <View style={styles.tripTextContainer}>
                <ThemedText
                  type="small"
                  style={{ color: theme.textSecondary }}
                >
                  Drop-off
                </ThemedText>
                <ThemedText type="small" numberOfLines={1}>
                  {currentRide.dropoff.address}
                </ThemedText>
              </View>
            </View>
          </View>
        </View>

        {getActionButton()}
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
  statusBadge: {
    alignSelf: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  passengerCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    gap: Spacing.md,
  },
  passengerAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  passengerInfo: {
    flex: 1,
    gap: Spacing.xs,
  },
  tripStats: {
    flexDirection: "row",
    gap: Spacing.lg,
  },
  statItem: {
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
    alignItems: "flex-start",
    gap: Spacing.sm,
    flex: 1,
  },
  tripDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },
  tripTextContainer: {
    flex: 1,
  },
  tripLine: {
    width: 2,
    height: 24,
    marginLeft: 4,
  },
  actionButton: {
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.xs,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
  },
});
