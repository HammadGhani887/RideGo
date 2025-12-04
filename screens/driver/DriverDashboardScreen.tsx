import React from "react";
import {
  View,
  StyleSheet,
  FlatList,
  Pressable,
  Switch,
  Image,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useScreenInsets } from "@/hooks/useScreenInsets";
import { useApp } from "@/context/AppContext";
import { Spacing, BorderRadius, Colors, Shadows } from "@/constants/theme";
import { Ride, vehicleTypes } from "@/data/mockData";
import { RootStackParamList } from "@/navigation/RootNavigator";

type DashboardNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "DriverTabs"
>;

export default function DriverDashboardScreen() {
  const navigation = useNavigation<DashboardNavigationProp>();
  const { theme, isDark } = useTheme();
  const { paddingTop, paddingBottom } = useScreenInsets();
  const {
    driverOnline,
    setDriverOnline,
    pendingRideRequests,
    acceptRide,
    rejectRide,
    activeRide,
    getDriverEarnings,
  } = useApp();

  const earnings = getDriverEarnings();

  const getVehicleTypeName = (vehicleTypeId: string) => {
    const vehicleType = vehicleTypes.find((v) => v.id === vehicleTypeId);
    return vehicleType?.name || "Vehicle";
  };

  const handleAcceptRide = (rideId: string) => {
    acceptRide(rideId);
    navigation.navigate("ActiveRide", { rideId });
  };

  const handleViewActiveRide = () => {
    if (activeRide) {
      navigation.navigate("ActiveRide", { rideId: activeRide.id });
    }
  };

  const renderRideRequest = ({ item }: { item: Ride }) => (
    <View
      style={[
        styles.requestCard,
        { backgroundColor: theme.cardBackground, ...Shadows.medium },
      ]}
    >
      <View style={styles.requestHeader}>
        <View
          style={[styles.vehicleBadge, { backgroundColor: theme.primary }]}
        >
          <ThemedText
            type="small"
            style={{ color: Colors.light.buttonText, fontWeight: "600" }}
          >
            {getVehicleTypeName(item.vehicleTypeId)}
          </ThemedText>
        </View>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {item.distance} km away
        </ThemedText>
      </View>

      <View style={styles.requestLocations}>
        <View style={styles.locationItem}>
          <View
            style={[styles.locationDot, { backgroundColor: theme.primary }]}
          />
          <ThemedText type="small" numberOfLines={1} style={{ flex: 1 }}>
            {item.pickup.address}
          </ThemedText>
        </View>
        <View
          style={[styles.locationLine, { backgroundColor: theme.border }]}
        />
        <View style={styles.locationItem}>
          <View
            style={[styles.locationDot, { backgroundColor: theme.accent }]}
          />
          <ThemedText type="small" numberOfLines={1} style={{ flex: 1 }}>
            {item.dropoff.address}
          </ThemedText>
        </View>
      </View>

      <View style={styles.requestStats}>
        <View style={styles.statItem}>
          <Feather name="map-pin" size={14} color={theme.textSecondary} />
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {item.distance} km
          </ThemedText>
        </View>
        <View style={styles.statItem}>
          <Feather name="clock" size={14} color={theme.textSecondary} />
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {item.duration} min
          </ThemedText>
        </View>
      </View>

      <View style={styles.requestActions}>
        <Pressable
          style={({ pressed }) => [
            styles.rejectButton,
            {
              borderColor: theme.border,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
          onPress={() => rejectRide(item.id)}
        >
          <Feather name="x" size={18} color={theme.text} />
          <ThemedText type="body">Reject</ThemedText>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.acceptButton,
            {
              backgroundColor: theme.success,
              opacity: pressed ? 0.9 : 1,
            },
          ]}
          onPress={() => handleAcceptRide(item.id)}
        >
          <Feather name="check" size={18} color={Colors.light.buttonText} />
          <ThemedText
            type="body"
            style={{ color: Colors.light.buttonText, fontWeight: "600" }}
          >
            Accept
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.headerContent}>
      <View
        style={[
          styles.statusCard,
          {
            backgroundColor: driverOnline ? theme.success : theme.error,
          },
        ]}
      >
        <View style={styles.statusContent}>
          <View>
            <ThemedText
              type="body"
              style={{ color: Colors.light.buttonText, fontWeight: "600" }}
            >
              {driverOnline ? "You are Online" : "You are Offline"}
            </ThemedText>
            <ThemedText
              type="small"
              style={{ color: Colors.light.buttonText, opacity: 0.9 }}
            >
              {driverOnline
                ? "Accepting ride requests"
                : "Go online to receive rides"}
            </ThemedText>
          </View>
          <Switch
            value={driverOnline}
            onValueChange={setDriverOnline}
            trackColor={{ false: "rgba(255,255,255,0.3)", true: "rgba(255,255,255,0.5)" }}
            thumbColor={Colors.light.backgroundRoot}
          />
        </View>
      </View>

      <View
        style={[
          styles.earningsCard,
          { backgroundColor: theme.accent, ...Shadows.small },
        ]}
      >
        <View style={styles.earningsHeader}>
          <ThemedText
            type="body"
            style={{ color: Colors.dark.backgroundRoot, fontWeight: "600" }}
          >
            Today's Earnings
          </ThemedText>
          <Feather name="trending-up" size={20} color={Colors.dark.backgroundRoot} />
        </View>
        <ThemedText
          type="h1"
          style={{ color: Colors.dark.backgroundRoot }}
        >
          ${earnings.today}
        </ThemedText>
      </View>

      {activeRide && activeRide.status !== "completed" && activeRide.status !== "cancelled" && (
        <Pressable
          style={[
            styles.activeRideBanner,
            { backgroundColor: theme.primary, ...Shadows.medium },
          ]}
          onPress={handleViewActiveRide}
        >
          <View style={styles.activeRideContent}>
            <Feather
              name="navigation"
              size={20}
              color={Colors.light.buttonText}
            />
            <View>
              <ThemedText
                type="body"
                style={{ color: Colors.light.buttonText, fontWeight: "600" }}
              >
                Active Ride
              </ThemedText>
              <ThemedText
                type="small"
                style={{ color: Colors.light.buttonText, opacity: 0.9 }}
              >
                Tap to continue
              </ThemedText>
            </View>
          </View>
          <Feather
            name="chevron-right"
            size={24}
            color={Colors.light.buttonText}
          />
        </Pressable>
      )}

      <ThemedText type="h4" style={styles.sectionTitle}>
        {driverOnline ? "Ride Requests" : "Go online to see requests"}
      </ThemedText>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View
        style={[
          styles.emptyIconContainer,
          { backgroundColor: theme.backgroundSecondary },
        ]}
      >
        <Feather
          name={driverOnline ? "search" : "wifi-off"}
          size={48}
          color={theme.textSecondary}
        />
      </View>
      <ThemedText type="h3" style={styles.emptyTitle}>
        {driverOnline ? "No ride requests" : "You are offline"}
      </ThemedText>
      <ThemedText
        type="body"
        style={[styles.emptyText, { color: theme.textSecondary }]}
      >
        {driverOnline
          ? "New ride requests will appear here. Stay online to receive more rides!"
          : "Toggle the switch above to go online and start receiving ride requests."}
      </ThemedText>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={driverOnline ? pendingRideRequests : []}
        renderItem={renderRideRequest}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={[
          styles.listContent,
          { paddingTop, paddingBottom },
        ]}
        showsVerticalScrollIndicator={false}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
  },
  headerContent: {
    gap: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  statusCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
  },
  statusContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  earningsCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
  },
  earningsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  activeRideBanner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  activeRideContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  sectionTitle: {
    marginTop: Spacing.sm,
  },
  requestCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  requestHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  vehicleBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  requestLocations: {
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  locationItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  locationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  locationLine: {
    width: 1,
    height: 16,
    marginLeft: 3.5,
  },
  requestStats: {
    flexDirection: "row",
    gap: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  requestActions: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  rejectButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    height: 44,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
  },
  acceptButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    height: 44,
    borderRadius: BorderRadius.xs,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: Spacing["3xl"],
    paddingHorizontal: Spacing.xl,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  emptyText: {
    textAlign: "center",
  },
});
