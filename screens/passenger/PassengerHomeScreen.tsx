import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Image,
  TextInput,
  ScrollView,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useScreenInsets } from "@/hooks/useScreenInsets";
import { useApp } from "@/context/AppContext";
import { Spacing, BorderRadius, Colors, Shadows } from "@/constants/theme";
import { VehicleType, Location } from "@/data/mockData";
import { RootStackParamList } from "@/navigation/RootNavigator";

type HomeScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "PassengerTabs"
>;

const vehicleImages: Record<string, any> = {
  bike: require("@/assets/images/vehicles/bike.png"),
  car: require("@/assets/images/vehicles/car.png"),
  sedan: require("@/assets/images/vehicles/sedan.png"),
  van: require("@/assets/images/vehicles/van.png"),
};

export default function PassengerHomeScreen() {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { theme, isDark } = useTheme();
  const { paddingTop, paddingBottom } = useScreenInsets();
  const { getVehicleTypes, bookRide, activeRide } = useApp();

  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType | null>(null);

  const vehicleTypes = getVehicleTypes();

  const estimatedDistance = 8.5;
  const estimatedDuration = 22;

  const calculateEstimatedFare = (vehicle: VehicleType) => {
    return (
      vehicle.baseFare +
      vehicle.perKm * estimatedDistance +
      vehicle.perMinute * estimatedDuration
    );
  };

  const handleBookRide = async () => {
    if (!pickup.trim() || !dropoff.trim()) {
      Alert.alert("Error", "Please enter pickup and drop-off locations");
      return;
    }
    if (!selectedVehicle) {
      Alert.alert("Error", "Please select a vehicle type");
      return;
    }

    const pickupLocation: Location = {
      address: pickup,
      latitude: 40.7128,
      longitude: -74.006,
    };

    const dropoffLocation: Location = {
      address: dropoff,
      latitude: 40.7589,
      longitude: -73.9851,
    };

    try {
      const ride = await bookRide(pickupLocation, dropoffLocation, selectedVehicle);
      navigation.navigate("RideTracking", { rideId: ride.id });
    } catch (error) {
      Alert.alert("Error", "Failed to book ride. Please try again.");
    }
  };

  const handleViewActiveRide = () => {
    if (activeRide) {
      navigation.navigate("RideTracking", { rideId: activeRide.id });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop, paddingBottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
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
        </View>

        <View style={styles.content}>
          <View
            style={[
              styles.locationCard,
              { backgroundColor: theme.cardBackground, ...Shadows.medium },
            ]}
          >
            <View style={styles.locationRow}>
              <View
                style={[styles.locationDot, { backgroundColor: theme.primary }]}
              />
              <TextInput
                style={[styles.locationInput, { color: theme.text }]}
                placeholder="Pickup location"
                placeholderTextColor={theme.textDisabled}
                value={pickup}
                onChangeText={setPickup}
              />
            </View>
            <View
              style={[styles.locationDivider, { backgroundColor: theme.border }]}
            />
            <View style={styles.locationRow}>
              <View
                style={[styles.locationDot, { backgroundColor: theme.accent }]}
              />
              <TextInput
                style={[styles.locationInput, { color: theme.text }]}
                placeholder="Drop-off location"
                placeholderTextColor={theme.textDisabled}
                value={dropoff}
                onChangeText={setDropoff}
              />
            </View>
          </View>

          <View style={styles.vehicleSection}>
            <ThemedText type="h4" style={styles.sectionTitle}>
              Choose Vehicle
            </ThemedText>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.vehicleList}
            >
              {vehicleTypes.map((vehicle) => (
                <Pressable
                  key={vehicle.id}
                  style={[
                    styles.vehicleCard,
                    {
                      backgroundColor:
                        selectedVehicle?.id === vehicle.id
                          ? isDark
                            ? "rgba(37, 99, 235, 0.2)"
                            : "rgba(37, 99, 235, 0.08)"
                          : theme.cardBackground,
                      borderColor:
                        selectedVehicle?.id === vehicle.id
                          ? theme.primary
                          : theme.border,
                    },
                  ]}
                  onPress={() => setSelectedVehicle(vehicle)}
                >
                  <Image
                    source={vehicleImages[vehicle.id]}
                    style={styles.vehicleImage}
                    resizeMode="contain"
                  />
                  <ThemedText type="body" style={styles.vehicleName}>
                    {vehicle.name}
                  </ThemedText>
                  <ThemedText
                    type="small"
                    style={[styles.vehicleCapacity, { color: theme.textSecondary }]}
                  >
                    {vehicle.capacity} {vehicle.capacity === 1 ? "seat" : "seats"}
                  </ThemedText>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {selectedVehicle && (
            <View
              style={[
                styles.fareCard,
                { backgroundColor: theme.accent, ...Shadows.small },
              ]}
            >
              <View style={styles.fareHeader}>
                <ThemedText
                  type="h4"
                  style={[styles.fareTitle, { color: Colors.dark.backgroundRoot }]}
                >
                  Estimated Fare
                </ThemedText>
                <ThemedText
                  type="h2"
                  style={{ color: Colors.dark.backgroundRoot }}
                >
                  ${Math.round(calculateEstimatedFare(selectedVehicle))}
                </ThemedText>
              </View>
              <View style={styles.fareDetails}>
                <View style={styles.fareDetailItem}>
                  <Feather name="map-pin" size={14} color={Colors.dark.backgroundRoot} />
                  <ThemedText
                    type="small"
                    style={{ color: Colors.dark.backgroundRoot }}
                  >
                    {estimatedDistance} km
                  </ThemedText>
                </View>
                <View style={styles.fareDetailItem}>
                  <Feather name="clock" size={14} color={Colors.dark.backgroundRoot} />
                  <ThemedText
                    type="small"
                    style={{ color: Colors.dark.backgroundRoot }}
                  >
                    {estimatedDuration} min
                  </ThemedText>
                </View>
              </View>
            </View>
          )}

          <Pressable
            style={({ pressed }) => [
              styles.bookButton,
              {
                backgroundColor: theme.primary,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
            onPress={handleBookRide}
          >
            <Feather name="navigation" size={20} color={Colors.light.buttonText} />
            <ThemedText
              type="body"
              style={[styles.bookButtonText, { color: Colors.light.buttonText }]}
            >
              Book Now
            </ThemedText>
          </Pressable>
        </View>
      </ScrollView>

      {activeRide && activeRide.status !== "completed" && activeRide.status !== "cancelled" && (
        <Pressable
          style={[
            styles.activeRideBanner,
            { backgroundColor: theme.success, bottom: paddingBottom },
          ]}
          onPress={handleViewActiveRide}
        >
          <View style={styles.activeRideContent}>
            <Feather name="navigation" size={20} color={Colors.light.buttonText} />
            <View style={styles.activeRideText}>
              <ThemedText
                type="body"
                style={{ color: Colors.light.buttonText, fontWeight: "600" }}
              >
                Active Ride
              </ThemedText>
              <ThemedText
                type="small"
                style={{ color: Colors.light.buttonText }}
              >
                Tap to view status
              </ThemedText>
            </View>
          </View>
          <Feather name="chevron-right" size={24} color={Colors.light.buttonText} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
  },
  mapContainer: {
    height: 200,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    marginBottom: Spacing.lg,
  },
  mapImage: {
    width: "100%",
    height: "100%",
  },
  mapOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    gap: Spacing.lg,
  },
  locationCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  locationDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  locationInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: Spacing.sm,
  },
  locationDivider: {
    height: 1,
    marginVertical: Spacing.sm,
    marginLeft: 28,
  },
  vehicleSection: {
    gap: Spacing.md,
  },
  sectionTitle: {
    marginLeft: Spacing.xs,
  },
  vehicleList: {
    gap: Spacing.md,
  },
  vehicleCard: {
    width: 100,
    height: 120,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.sm,
  },
  vehicleImage: {
    width: 48,
    height: 48,
    marginBottom: Spacing.xs,
  },
  vehicleName: {
    fontWeight: "600",
    textAlign: "center",
  },
  vehicleCapacity: {
    textAlign: "center",
  },
  fareCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
  },
  fareHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  fareTitle: {
    fontWeight: "600",
  },
  fareDetails: {
    flexDirection: "row",
    gap: Spacing.lg,
  },
  fareDetailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  bookButton: {
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.xs,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  bookButtonText: {
    fontWeight: "600",
  },
  activeRideBanner: {
    position: "absolute",
    left: Spacing.xl,
    right: Spacing.xl,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  activeRideContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  activeRideText: {
    gap: 2,
  },
});
