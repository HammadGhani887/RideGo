import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Image,
  TextInput,
  ScrollView,
  Alert,
  Platform,
} from "react-native";
import * as ExpoLocation from "expo-location";
// Dynamically load a map implementation. Prefer expo-maps; fall back to react-native-maps for Expo Go.
let MapViewComp: any = null;
let isExpoMaps = false;
if (Platform.OS !== "web") {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const ExpoMaps: any = require("expo-maps");
    if (ExpoMaps?.MapView) {
      MapViewComp = ExpoMaps.MapView;
      isExpoMaps = true;
    }
  } catch (_e) {
    // ignore
  }
  if (!MapViewComp) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const RNMaps: any = require("react-native-maps");
      MapViewComp = RNMaps?.MapView ?? null;
      isExpoMaps = false;
    } catch (_e) {
      MapViewComp = null;
    }
  }
}
import DateTimePicker from "@react-native-community/datetimepicker";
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
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const SHOW_MODEL_YEAR = false;
  const [scheduledDate, setScheduledDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const [pickupCoord, setPickupCoord] = useState<{ lat: number; lon: number } | null>(null);
  const [dropoffCoord, setDropoffCoord] = useState<{ lat: number; lon: number } | null>(null);
  const [pickupSuggestions, setPickupSuggestions] = useState<Array<{ display: string; lat: number; lon: number }>>([]);
  const [dropoffSuggestions, setDropoffSuggestions] = useState<Array<{ display: string; lat: number; lon: number }>>([]);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [durationMin, setDurationMin] = useState<number | null>(null);
  const [fareCalculated, setFareCalculated] = useState<number | null>(null);
  const [isRouting, setIsRouting] = useState(false);

  const vehicleTypes = getVehicleTypes();

  const estimatedDistance = distanceKm ?? 8.5;
  const estimatedDuration = durationMin ?? 22;

  const calculateEstimatedFare = (vehicle: VehicleType) => {
    return (
      vehicle.baseFare +
      vehicle.perKm * estimatedDistance +
      vehicle.perMinute * estimatedDuration
    );
  };

  const locationIqKey = (global as any).expo?.extra?.EXPO_PUBLIC_LOCATIONIQ_KEY || (process as any).env?.EXPO_PUBLIC_LOCATIONIQ_KEY;
  const orsKey = (global as any).expo?.extra?.EXPO_PUBLIC_ORS_KEY || (process as any).env?.EXPO_PUBLIC_ORS_KEY;

  const searchLocationIQ = async (query: string) => {
    if (!locationIqKey || !query.trim()) return [] as Array<{ display: string; lat: number; lon: number }>;
    const url = `https://us1.locationiq.com/v1/autocomplete?key=${encodeURIComponent(locationIqKey)}&q=${encodeURIComponent(query)}&limit=5&format=json`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    return (data || []).map((i: any) => ({ display: i.display_name as string, lat: parseFloat(i.lat), lon: parseFloat(i.lon) }));
  };

  const reverseGeocode = async (lat: number, lon: number) => {
    if (!locationIqKey) return null as null | string;
    const url = `https://us1.locationiq.com/v1/reverse?key=${encodeURIComponent(locationIqKey)}&lat=${lat}&lon=${lon}&format=json`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    return (data && data.display_name) || null;
  };

  const routeORS = async (start: { lat: number; lon: number }, end: { lat: number; lon: number }) => {
    if (!orsKey) return null as null | { km: number; minutes: number };
    const url = `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${encodeURIComponent(orsKey)}&start=${start.lon},${start.lat}&end=${end.lon},${end.lat}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const summary = data?.features?.[0]?.properties?.summary;
    if (!summary) return null;
    const km = Math.round((summary.distance / 1000) * 10) / 10;
    const minutes = Math.round(summary.duration / 60);
    return { km, minutes };
  };

  const onPickupChange = async (text: string) => {
    setPickup(text);
    setPickupCoord(null);
    if (text.length < 2) { setPickupSuggestions([]); return; }
    try { const s = await searchLocationIQ(text); setPickupSuggestions(s); } catch {}
  };

  const openLocationPicker = () => {
    navigation.navigate("LocationPicker", {
      mode: "both",
      initialPickup: pickupCoord ? { lat: pickupCoord.lat, lon: pickupCoord.lon, address: pickup } : undefined,
      initialDropoff: dropoffCoord ? { lat: dropoffCoord.lat, lon: dropoffCoord.lon, address: dropoff } : undefined,
      // @ts-ignore - pass runtime callback for result
      onComplete: ({ pickup: p, dropoff: d }: { pickup: { lat: number; lon: number; address?: string } | null; dropoff: { lat: number; lon: number; address?: string } | null }) => {
        if (p) {
          setPickup(p.address || `${p.lat.toFixed(5)}, ${p.lon.toFixed(5)}`);
          setPickupCoord({ lat: p.lat, lon: p.lon });
        }
        if (d) {
          setDropoff(d.address || `${d.lat.toFixed(5)}, ${d.lon.toFixed(5)}`);
          setDropoffCoord({ lat: d.lat, lon: d.lon });
        }
        setPickupSuggestions([]);
        setDropoffSuggestions([]);
        computeRouteAndFare();
      },
    } as any);
  };

  const openPickupPicker = () => {
    navigation.navigate("LocationPicker", {
      mode: "pickup",
      initialPickup: pickupCoord ? { lat: pickupCoord.lat, lon: pickupCoord.lon, address: pickup } : undefined,
      initialDropoff: undefined,
      // @ts-ignore
      onComplete: ({ pickup: p }: { pickup: { lat: number; lon: number; address?: string } | null }) => {
        if (p) {
          setPickup(p.address || `${p.lat.toFixed(5)}, ${p.lon.toFixed(5)}`);
          setPickupCoord({ lat: p.lat, lon: p.lon });
        }
        setPickupSuggestions([]);
        setDropoffSuggestions([]);
        computeRouteAndFare();
      },
    } as any);
  };

  const openDropoffPicker = () => {
    navigation.navigate("LocationPicker", {
      mode: "dropoff",
      initialPickup: undefined,
      initialDropoff: dropoffCoord ? { lat: dropoffCoord.lat, lon: dropoffCoord.lon, address: dropoff } : undefined,
      // @ts-ignore
      onComplete: ({ dropoff: d }: { dropoff: { lat: number; lon: number; address?: string } | null }) => {
        if (d) {
          setDropoff(d.address || `${d.lat.toFixed(5)}, ${d.lon.toFixed(5)}`);
          setDropoffCoord({ lat: d.lat, lon: d.lon });
        }
        setPickupSuggestions([]);
        setDropoffSuggestions([]);
        computeRouteAndFare();
      },
    } as any);
  };

  const onDropoffChange = async (text: string) => {
    setDropoff(text);
    setDropoffCoord(null);
    if (text.length < 2) { setDropoffSuggestions([]); return; }
    try { const s = await searchLocationIQ(text); setDropoffSuggestions(s); } catch {}
  };

  const useCurrentLocation = async () => {
    const { status } = await ExpoLocation.requestForegroundPermissionsAsync();
    if (status !== "granted") { Alert.alert("Permission required", "Location permission is required"); return; }
    const pos = await ExpoLocation.getCurrentPositionAsync({});
    const lat = pos.coords.latitude; const lon = pos.coords.longitude;
    setPickupCoord({ lat, lon });
    const name = await reverseGeocode(lat, lon);
    setPickup(name || `${lat.toFixed(5)}, ${lon.toFixed(5)}`);
  };

  const computeRouteAndFare = async () => {
    if (!pickupCoord || !dropoffCoord || !selectedVehicle) return;
    setIsRouting(true);
    try {
      const r = await routeORS(pickupCoord, dropoffCoord);
      if (r) {
        setDistanceKm(r.km);
        setDurationMin(r.minutes);
        const fare = selectedVehicle.baseFare + selectedVehicle.perKm * r.km + selectedVehicle.perMinute * r.minutes;
        setFareCalculated(Math.round(fare * 100) / 100);
      }
    } catch {}
    setIsRouting(false);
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
    if (!scheduledDate) {
      Alert.alert("Error", "Please pick a schedule date and time");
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
      const ride = await bookRide(
        pickupLocation,
        dropoffLocation,
        selectedVehicle,
        scheduledDate.toISOString()
      );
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
          {Platform.OS === "web" ? (
            <>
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
            </>
          ) : (
            MapViewComp ? (
              <MapViewComp
                style={StyleSheet.absoluteFill}
                initialRegion={{
                  latitude: 40.73,
                  longitude: -73.99,
                  latitudeDelta: 0.08,
                  longitudeDelta: 0.08,
                }}
              />
            ) : null
          )}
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
                onChangeText={onPickupChange}
                onFocus={() => {
                  // Open map picker when user focuses pickup field
                  // Small delay to avoid keyboard flicker
                  setTimeout(openPickupPicker, 10);
                }}
              />
            </View>
            {pickupSuggestions.length > 0 && (
              <View style={{ marginTop: 8, gap: 6 }}>
                {pickupSuggestions.map((s, idx) => (
                  <Pressable
                    key={`${s.lat}-${s.lon}-${idx}`}
                    style={{ paddingVertical: 8 }}
                    onPress={() => { setPickup(s.display); setPickupCoord({ lat: s.lat, lon: s.lon }); setPickupSuggestions([]); computeRouteAndFare(); }}
                  >
                    <ThemedText type="small" style={{ color: theme.text }}>{s.display}</ThemedText>
                  </Pressable>
                ))}
                <Pressable
                  style={[styles.selectorChip, { borderColor: theme.border, backgroundColor: theme.cardBackground }]}
                  onPress={useCurrentLocation}
                >
                  <ThemedText type="body" style={{ color: theme.text }}>Use current location</ThemedText>
                </Pressable>
              </View>
            )}

          {SHOW_MODEL_YEAR && (
          <View style={styles.selectorSection}>
            <ThemedText type="h4" style={styles.sectionTitle}>
              Select Sedan Model
            </ThemedText>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.selectorList}
            >
              {(["Elantra", "Yaris", "Civic", "Corolla"] as const).map((m) => (
                <Pressable
                  key={m}
                  style={[
                    styles.selectorChip,
                    {
                      borderColor: selectedModel === m ? theme.primary : theme.border,
                      backgroundColor:
                        selectedModel === m
                          ? isDark
                            ? "rgba(37, 99, 235, 0.2)"
                            : "rgba(37, 99, 235, 0.08)"
                          : theme.cardBackground,
                    },
                  ]}
                  onPress={() => setSelectedModel(m)}
                >
                  <ThemedText type="body" style={{ color: theme.text }}>
                    {m}
                  </ThemedText>
                </Pressable>
              ))}
            </ScrollView>
          </View>
          )}

          {SHOW_MODEL_YEAR && (
          <View style={styles.selectorSection}>
            <ThemedText type="h4" style={styles.sectionTitle}>
              Select Model Year
            </ThemedText>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.selectorList}
            >
              {[2020, 2021, 2022, 2023, 2024, 2025].map((y) => (
                <Pressable
                  key={y}
                  style={[
                    styles.selectorChip,
                    {
                      borderColor: selectedYear === y ? theme.primary : theme.border,
                      backgroundColor:
                        selectedYear === y
                          ? isDark
                            ? "rgba(37, 99, 235, 0.2)"
                            : "rgba(37, 99, 235, 0.08)"
                          : theme.cardBackground,
                    },
                  ]}
                  onPress={() => setSelectedYear(y)}
                >
                  <ThemedText type="body" style={{ color: theme.text }}>
                    {y}
                  </ThemedText>
                </Pressable>
              ))}
            </ScrollView>
          </View>
          )}

          <View style={styles.selectorSection}>
            <ThemedText type="h4" style={styles.sectionTitle}>
              Schedule Ride
            </ThemedText>
            <View style={{ flexDirection: "row", gap: Spacing.md }}>
              <Pressable
                style={[
                  styles.selectorChip,
                  { borderColor: theme.border, backgroundColor: theme.cardBackground },
                ]}
                onPress={() => setShowDatePicker(true)}
              >
                <ThemedText type="body" style={{ color: theme.text }}>
                  {scheduledDate ? scheduledDate.toDateString() : "Pick date"}
                </ThemedText>
              </Pressable>
              <Pressable
                style={[
                  styles.selectorChip,
                  { borderColor: theme.border, backgroundColor: theme.cardBackground },
                ]}
                onPress={() => setShowTimePicker(true)}
              >
                <ThemedText type="body" style={{ color: theme.text }}>
                  {scheduledDate
                    ? scheduledDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                    : "Pick time"}
                </ThemedText>
              </Pressable>
            </View>
            {showDatePicker && (
              <DateTimePicker
                value={scheduledDate || new Date()}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={(_, d) => {
                  setShowDatePicker(false);
                  if (d)
                    setScheduledDate((prev) => {
                      const base = prev || new Date();
                      const merged = new Date(base);
                      merged.setFullYear(d.getFullYear(), d.getMonth(), d.getDate());
                      return merged;
                    });
                }}
              />
            )}
            {showTimePicker && (
              <DateTimePicker
                value={scheduledDate || new Date()}
                mode="time"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={(_, d) => {
                  setShowTimePicker(false);
                  if (d)
                    setScheduledDate((prev) => {
                      const base = prev || new Date();
                      const merged = new Date(base);
                      merged.setHours(d.getHours(), d.getMinutes(), 0, 0);
                      return merged;
                    });
                }}
              />
            )}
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
                onChangeText={onDropoffChange}
                onFocus={() => {
                  setTimeout(openDropoffPicker, 10);
                }}
              />
            </View>
            {dropoffSuggestions.length > 0 && (
              <View style={{ marginTop: 8, gap: 6 }}>
                {dropoffSuggestions.map((s, idx) => (
                  <Pressable
                    key={`${s.lat}-${s.lon}-${idx}`}
                    style={{ paddingVertical: 8 }}
                    onPress={() => { setDropoff(s.display); setDropoffCoord({ lat: s.lat, lon: s.lon }); setDropoffSuggestions([]); computeRouteAndFare(); }}
                  >
                    <ThemedText type="small" style={{ color: theme.text }}>{s.display}</ThemedText>
                  </Pressable>
                ))}
              </View>
            )}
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
                  ${fareCalculated ?? Math.round(calculateEstimatedFare(selectedVehicle))}
                </ThemedText>
              </View>
              <View style={styles.fareDetails}>
                <View style={styles.fareDetailItem}>
                  <Feather name="map-pin" size={14} color={Colors.dark.backgroundRoot} />
                  <ThemedText
                    type="small"
                    style={{ color: Colors.dark.backgroundRoot }}
                  >
                    {isRouting ? "..." : estimatedDistance} km
                  </ThemedText>
                </View>
                <View style={styles.fareDetailItem}>
                  <Feather name="clock" size={14} color={Colors.dark.backgroundRoot} />
                  <ThemedText
                    type="small"
                    style={{ color: Colors.dark.backgroundRoot }}
                  >
                    {isRouting ? "..." : estimatedDuration} min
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
  selectorSection: {
    gap: Spacing.md,
  },
  selectorList: {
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
  selectorChip: {
    paddingHorizontal: Spacing.md,
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.xs,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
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
