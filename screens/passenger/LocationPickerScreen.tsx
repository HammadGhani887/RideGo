import React, { useEffect, useMemo, useState } from "react";
import { View, StyleSheet, Pressable, Platform, ActivityIndicator, TextInput, ScrollView, Alert } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "@/navigation/RootNavigator";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import * as ExpoLocation from "expo-location";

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

type Props = NativeStackScreenProps<RootStackParamList, "LocationPicker">;

export default function LocationPickerScreen({ route, navigation }: Props) {
  const { theme } = useTheme();
  const { mode, initialPickup, initialDropoff } = route.params;

  const [region, setRegion] = useState({ latitude: 40.73, longitude: -73.99, latitudeDelta: 0.08, longitudeDelta: 0.08 });
  const [loadingLoc, setLoadingLoc] = useState(true);
  const [selecting, setSelecting] = useState<"pickup" | "dropoff">(mode === "dropoff" ? "dropoff" : "pickup");
  const [pickup, setPickup] = useState<{ lat: number; lon: number; address?: string } | null>(initialPickup || null);
  const [dropoff, setDropoff] = useState<{ lat: number; lon: number; address?: string } | null>(initialDropoff || null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Array<{ display: string; lat: number; lon: number }>>([]);
  const [routePolyline, setRoutePolyline] = useState<string | null>(null);

  const locationIqKey = (global as any).expo?.extra?.EXPO_PUBLIC_LOCATIONIQ_KEY || (process as any).env?.EXPO_PUBLIC_LOCATIONIQ_KEY;
  const orsKey = (global as any).expo?.extra?.EXPO_PUBLIC_ORS_KEY || (process as any).env?.EXPO_PUBLIC_ORS_KEY;

  const reverseGeocode = async (lat: number, lon: number) => {
    if (!locationIqKey) return undefined;
    try {
      const url = `https://us1.locationiq.com/v1/reverse?key=${encodeURIComponent(locationIqKey)}&lat=${lat}&lon=${lon}&format=json`;
      const res = await fetch(url);
      if (!res.ok) return undefined;
      const data = await res.json();
      return data?.display_name as string | undefined;
    } catch {
      return undefined;
    }
  };

  const searchLocationIQ = async (query: string) => {
    if (!locationIqKey || !query.trim()) return [];
    const url = `https://us1.locationiq.com/v1/autocomplete?key=${encodeURIComponent(locationIqKey)}&q=${encodeURIComponent(query)}&limit=5&format=json`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    return (data || []).map((i: any) => ({ display: i.display_name as string, lat: parseFloat(i.lat), lon: parseFloat(i.lon) }));
  };

  const routeORS = async (start: { lat: number; lon: number }, end: { lat: number; lon: number }) => {
    if (!orsKey) return null as null | { km: number; minutes: number; polyline: string };
    const url = `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${encodeURIComponent(orsKey)}&start=${start.lon},${start.lat}&end=${end.lon},${end.lat}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const summary = data?.features?.[0]?.properties?.summary;
    const geometry = data?.features?.[0]?.geometry;
    if (!summary || !geometry) return null;
    const km = Math.round((summary.distance / 1000) * 10) / 10;
    const minutes = Math.round(summary.duration / 60);
    const polyline = JSON.stringify(geometry);
    return { km, minutes, polyline };
  };

  useEffect(() => {
    const init = async () => {
      try {
        const { status } = await ExpoLocation.requestForegroundPermissionsAsync();
        if (status === "granted") {
          const pos = await ExpoLocation.getCurrentPositionAsync({});
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          setRegion((r) => ({ ...r, latitude: lat, longitude: lon }));
          const addr = await reverseGeocode(lat, lon);
          const payload = { lat, lon, address: addr };
          if (!pickup && (mode === "pickup" || mode === "both")) {
            setPickup(payload);
          }
          if (!dropoff && mode === "dropoff") {
            setDropoff(payload);
          }
        }
      } finally {
        setLoadingLoc(false);
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (pickup && dropoff) {
      (async () => {
        const r = await routeORS(pickup, dropoff);
        if (r) {
          setRoutePolyline(r.polyline);
        }
      })();
    } else {
      setRoutePolyline(null);
    }
  }, [pickup, dropoff]);

  const center = useMemo(() => ({ lat: region.latitude, lon: region.longitude }), [region]);

  const setCurrentAs = async (type: "pickup" | "dropoff") => {
    const addr = await reverseGeocode(center.lat, center.lon);
    const payload = { lat: center.lat, lon: center.lon, address: addr };
    if (type === "pickup") setPickup(payload);
    else setDropoff(payload);
  };

  const onSearchChange = async (text: string) => {
    setSearchQuery(text);
    if (text.length < 2) { setSearchResults([]); return; }
    try {
      const results = await searchLocationIQ(text);
      setSearchResults(results);
    } catch {}
  };

  const selectSearchResult = (item: { display: string; lat: number; lon: number }) => {
    setRegion((r) => ({ ...r, latitude: item.lat, longitude: item.lon }));
    if (selecting === "pickup") {
      setPickup({ lat: item.lat, lon: item.lon, address: item.display });
    } else {
      setDropoff({ lat: item.lat, lon: item.lon, address: item.display });
    }
    setSearchQuery("");
    setSearchResults([]);
  };

  const confirm = () => {
    const onComplete = (route.params as any)?.onComplete;
    if (typeof onComplete === "function") {
      onComplete({ pickup, dropoff });
    }
    navigation.goBack();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <View style={styles.searchBar}>
        <TextInput
          style={[styles.searchInput, { backgroundColor: theme.cardBackground, color: theme.text }]}
          placeholder="Search for a place"
          placeholderTextColor={theme.textDisabled}
          value={searchQuery}
          onChangeText={onSearchChange}
        />
      </View>
      {searchResults.length > 0 && (
        <ScrollView style={styles.searchResults} keyboardShouldPersistTaps="handled">
          {searchResults.map((item, idx) => (
            <Pressable key={`${item.lat}-${item.lon}-${idx}`} style={[styles.searchResultItem, { backgroundColor: theme.cardBackground }]} onPress={() => selectSearchResult(item)}>
              <ThemedText type="body" style={{ color: theme.text }}>{item.display}</ThemedText>
            </Pressable>
          ))}
        </ScrollView>
      )}

      {Platform.OS !== "web" && MapViewComp ? (
        <MapViewComp
          style={styles.map}
          initialRegion={region}
          onRegionChangeComplete={(r: any) => setRegion(r)}
        >
          {pickup && (
            <MapViewComp.Marker coordinate={{ latitude: pickup.lat, longitude: pickup.lon }} title="Pickup" pinColor="green" />
          )}
          {dropoff && (
            <MapViewComp.Marker coordinate={{ latitude: dropoff.lat, longitude: dropoff.lon }} title="Drop-off" pinColor="red" />
          )}
          {routePolyline && (
            <MapViewComp.Polyline
              coordinates={JSON.parse(routePolyline).coordinates.map((c: number[]) => ({ latitude: c[1], longitude: c[0] }))}
              strokeColor={theme.primary}
              strokeWidth={4}
            />
          )}
        </MapViewComp>
      ) : (
        <View style={[styles.map, { alignItems: "center", justifyContent: "center" }]}>
          {loadingLoc ? <ActivityIndicator color={theme.primary} /> : null}
          <ThemedText type="body" style={{ opacity: 0.7 }}>Map preview (build a dev client to enable live map)</ThemedText>
        </View>
      )}

      <View style={[styles.crosshair, { borderColor: theme.primary }]} />

      <View style={styles.controls}>
        <View style={{ flexDirection: "row", gap: Spacing.md }}>
          <Pressable
            style={[styles.button, { backgroundColor: selecting === "pickup" ? theme.primary : theme.cardBackground, borderColor: theme.primary }]}
            onPress={() => setSelecting("pickup")}
          >
            <ThemedText type="body" style={{ color: selecting === "pickup" ? "#fff" : theme.text }}>Pickup</ThemedText>
          </Pressable>
          {mode !== "pickup" && (
            <Pressable
              style={[styles.button, { backgroundColor: selecting === "dropoff" ? theme.primary : theme.cardBackground, borderColor: theme.primary }]}
              onPress={() => setSelecting("dropoff")}
            >
              <ThemedText type="body" style={{ color: selecting === "dropoff" ? "#fff" : theme.text }}>Drop-off</ThemedText>
            </Pressable>
          )}
        </View>

        <View style={{ flexDirection: "row", gap: Spacing.md }}>
          <Pressable style={[styles.button, { backgroundColor: theme.cardBackground, borderColor: theme.primary }]} onPress={() => setCurrentAs(selecting)}>
            <ThemedText type="body" style={{ color: theme.text }}>Set current</ThemedText>
          </Pressable>
          <Pressable
            style={[styles.button, { backgroundColor: (pickup && (mode === "pickup" || dropoff)) ? theme.primary : theme.cardBackground, borderColor: theme.primary }]}
            disabled={!(pickup && (mode === "pickup" || dropoff))}
            onPress={confirm}
          >
            <ThemedText type="body" style={{ color: (pickup && (mode === "pickup" || dropoff)) ? "#fff" : theme.text }}>Confirm</ThemedText>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchBar: { padding: Spacing.md, paddingBottom: 0 },
  searchInput: { borderRadius: BorderRadius.sm, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, height: Spacing.buttonHeight },
  searchResults: { maxHeight: 200, paddingHorizontal: Spacing.md },
  searchResultItem: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.sm, marginBottom: Spacing.xs },
  map: { flex: 1 },
  crosshair: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginLeft: -12,
    marginTop: -12,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 3,
  },
  controls: {
    position: "absolute",
    bottom: Spacing.xl,
    left: Spacing.xl,
    right: Spacing.xl,
    gap: Spacing.md,
  },
  button: {
    flex: 1,
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.xs,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
