import React from "react";
import { View, StyleSheet, FlatList, Image, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useScreenInsets } from "@/hooks/useScreenInsets";
import { useApp } from "@/context/AppContext";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { Ride, vehicleTypes } from "@/data/mockData";

const statusColors: Record<string, { bg: string; text: string }> = {
  pending: { bg: "#FEF3C7", text: "#92400E" },
  assigned: { bg: "#DBEAFE", text: "#1E40AF" },
  arriving: { bg: "#FEF3C7", text: "#92400E" },
  started: { bg: "#DBEAFE", text: "#1E40AF" },
  completed: { bg: "#D1FAE5", text: "#065F46" },
  cancelled: { bg: "#FEE2E2", text: "#991B1B" },
};

const statusLabels: Record<string, string> = {
  pending: "Finding Driver",
  assigned: "Driver Assigned",
  arriving: "Driver Arriving",
  started: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function ActivityScreen() {
  const { theme } = useTheme();
  const { paddingTop, paddingBottom } = useScreenInsets();
  const { getUserRides } = useApp();

  const rides = getUserRides();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getVehicleTypeName = (vehicleTypeId: string) => {
    const vehicleType = vehicleTypes.find((v) => v.id === vehicleTypeId);
    return vehicleType?.name || "Vehicle";
  };

  const renderRideItem = ({ item }: { item: Ride }) => {
    const colors = statusColors[item.status];

    return (
      <Pressable
        style={({ pressed }) => [
          styles.rideCard,
          {
            backgroundColor: theme.cardBackground,
            ...Shadows.small,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <View style={styles.rideHeader}>
          <View style={styles.rideInfo}>
            <ThemedText type="body" style={styles.vehicleType}>
              {getVehicleTypeName(item.vehicleTypeId)}
            </ThemedText>
            <ThemedText
              type="small"
              style={{ color: theme.textSecondary }}
            >
              {formatDate(item.createdAt)}
            </ThemedText>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: colors.bg },
            ]}
          >
            <ThemedText
              type="small"
              style={[styles.statusText, { color: colors.text }]}
            >
              {statusLabels[item.status]}
            </ThemedText>
          </View>
        </View>

        <View style={styles.locations}>
          <View style={styles.locationItem}>
            <View
              style={[styles.locationDot, { backgroundColor: theme.primary }]}
            />
            <ThemedText
              type="small"
              style={[styles.locationText, { color: theme.text }]}
              numberOfLines={1}
            >
              {item.pickup.address}
            </ThemedText>
          </View>
          <View style={[styles.locationLine, { backgroundColor: theme.border }]} />
          <View style={styles.locationItem}>
            <View
              style={[styles.locationDot, { backgroundColor: theme.accent }]}
            />
            <ThemedText
              type="small"
              style={[styles.locationText, { color: theme.text }]}
              numberOfLines={1}
            >
              {item.dropoff.address}
            </ThemedText>
          </View>
        </View>

        <View
          style={[styles.rideDivider, { backgroundColor: theme.border }]}
        />

        <View style={styles.rideFooter}>
          <View style={styles.rideStats}>
            <View style={styles.statItem}>
              <Feather name="map-pin" size={14} color={theme.textSecondary} />
              <ThemedText
                type="small"
                style={{ color: theme.textSecondary }}
              >
                {item.distance} km
              </ThemedText>
            </View>
            <View style={styles.statItem}>
              <Feather name="clock" size={14} color={theme.textSecondary} />
              <ThemedText
                type="small"
                style={{ color: theme.textSecondary }}
              >
                {item.duration} min
              </ThemedText>
            </View>
          </View>
          <ThemedText type="h4" style={{ color: theme.primary }}>
            ${item.fare}
          </ThemedText>
        </View>
      </Pressable>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Image
        source={require("@/assets/images/illustrations/no-rides.png")}
        style={styles.emptyImage}
        resizeMode="contain"
      />
      <ThemedText type="h3" style={styles.emptyTitle}>
        No rides yet
      </ThemedText>
      <ThemedText
        type="body"
        style={[styles.emptyText, { color: theme.textSecondary }]}
      >
        Your ride history will appear here after you complete your first trip
      </ThemedText>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={rides}
        renderItem={renderRideItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingTop, paddingBottom },
          rides.length === 0 && styles.emptyContent,
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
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
  emptyContent: {
    flex: 1,
    justifyContent: "center",
  },
  rideCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
  },
  rideHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.md,
  },
  rideInfo: {
    gap: 2,
  },
  vehicleType: {
    fontWeight: "600",
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  statusText: {
    fontWeight: "500",
  },
  locations: {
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
  locationText: {
    flex: 1,
  },
  rideDivider: {
    height: 1,
    marginBottom: Spacing.md,
  },
  rideFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rideStats: {
    flexDirection: "row",
    gap: Spacing.lg,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  emptyState: {
    alignItems: "center",
    paddingHorizontal: Spacing["2xl"],
  },
  emptyImage: {
    width: 200,
    height: 200,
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
