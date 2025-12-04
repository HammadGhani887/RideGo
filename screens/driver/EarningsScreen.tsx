import React from "react";
import { View, StyleSheet, FlatList } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useScreenInsets } from "@/hooks/useScreenInsets";
import { useApp } from "@/context/AppContext";
import { Spacing, BorderRadius, Colors, Shadows } from "@/constants/theme";
import { Ride, vehicleTypes } from "@/data/mockData";

export default function EarningsScreen() {
  const { theme } = useTheme();
  const { paddingTop, paddingBottom } = useScreenInsets();
  const { getDriverRides, getDriverEarnings } = useApp();

  const earnings = getDriverEarnings();
  const completedRides = getDriverRides().filter(
    (r) => r.status === "completed"
  );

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

  const calculateDriverEarning = (fare: number) => {
    return Math.round(fare * 0.8);
  };

  const renderEarningItem = ({ item }: { item: Ride }) => (
    <View
      style={[
        styles.earningCard,
        { backgroundColor: theme.cardBackground, ...Shadows.small },
      ]}
    >
      <View style={styles.earningHeader}>
        <View style={styles.earningInfo}>
          <ThemedText type="body" style={{ fontWeight: "600" }}>
            {getVehicleTypeName(item.vehicleTypeId)} Ride
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {formatDate(item.completedAt || item.createdAt)}
          </ThemedText>
        </View>
        <ThemedText type="h4" style={{ color: theme.success }}>
          +${calculateDriverEarning(item.fare)}
        </ThemedText>
      </View>

      <View
        style={[styles.divider, { backgroundColor: theme.border }]}
      />

      <View style={styles.tripDetails}>
        <View style={styles.tripRow}>
          <View
            style={[styles.tripDot, { backgroundColor: theme.primary }]}
          />
          <ThemedText
            type="small"
            style={{ color: theme.textSecondary, flex: 1 }}
            numberOfLines={1}
          >
            {item.pickup.address}
          </ThemedText>
        </View>
        <View
          style={[styles.tripLine, { backgroundColor: theme.border }]}
        />
        <View style={styles.tripRow}>
          <View
            style={[styles.tripDot, { backgroundColor: theme.accent }]}
          />
          <ThemedText
            type="small"
            style={{ color: theme.textSecondary, flex: 1 }}
            numberOfLines={1}
          >
            {item.dropoff.address}
          </ThemedText>
        </View>
      </View>

      <View style={styles.tripStats}>
        <View style={styles.statItem}>
          <Feather name="map-pin" size={12} color={theme.textDisabled} />
          <ThemedText type="small" style={{ color: theme.textDisabled }}>
            {item.distance} km
          </ThemedText>
        </View>
        <View style={styles.statItem}>
          <Feather name="clock" size={12} color={theme.textDisabled} />
          <ThemedText type="small" style={{ color: theme.textDisabled }}>
            {item.duration} min
          </ThemedText>
        </View>
      </View>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.headerContent}>
      <View
        style={[
          styles.summaryCard,
          { backgroundColor: theme.accent, ...Shadows.medium },
        ]}
      >
        <ThemedText
          type="body"
          style={{ color: Colors.dark.backgroundRoot, opacity: 0.9 }}
        >
          Total This Month
        </ThemedText>
        <ThemedText
          type="h1"
          style={{ color: Colors.dark.backgroundRoot, marginVertical: Spacing.sm }}
        >
          ${earnings.month}
        </ThemedText>
        <View style={styles.summaryStats}>
          <View style={styles.summaryStatItem}>
            <ThemedText
              type="small"
              style={{ color: Colors.dark.backgroundRoot, opacity: 0.8 }}
            >
              Today
            </ThemedText>
            <ThemedText
              type="body"
              style={{ color: Colors.dark.backgroundRoot, fontWeight: "600" }}
            >
              ${earnings.today}
            </ThemedText>
          </View>
          <View
            style={[
              styles.summaryDivider,
              { backgroundColor: "rgba(0,0,0,0.2)" },
            ]}
          />
          <View style={styles.summaryStatItem}>
            <ThemedText
              type="small"
              style={{ color: Colors.dark.backgroundRoot, opacity: 0.8 }}
            >
              This Week
            </ThemedText>
            <ThemedText
              type="body"
              style={{ color: Colors.dark.backgroundRoot, fontWeight: "600" }}
            >
              ${earnings.week}
            </ThemedText>
          </View>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View
          style={[
            styles.statCard,
            { backgroundColor: theme.cardBackground, ...Shadows.small },
          ]}
        >
          <View
            style={[
              styles.statIcon,
              { backgroundColor: `${theme.success}20` },
            ]}
          >
            <Feather name="check-circle" size={20} color={theme.success} />
          </View>
          <ThemedText type="h3">{completedRides.length}</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            Completed
          </ThemedText>
        </View>

        <View
          style={[
            styles.statCard,
            { backgroundColor: theme.cardBackground, ...Shadows.small },
          ]}
        >
          <View
            style={[
              styles.statIcon,
              { backgroundColor: `${theme.primary}20` },
            ]}
          >
            <Feather name="dollar-sign" size={20} color={theme.primary} />
          </View>
          <ThemedText type="h3">
            ${completedRides.length > 0
              ? Math.round(earnings.month / completedRides.length)
              : 0}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            Avg. Earning
          </ThemedText>
        </View>
      </View>

      <ThemedText type="h4" style={styles.sectionTitle}>
        Ride History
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
        <Feather name="dollar-sign" size={48} color={theme.textSecondary} />
      </View>
      <ThemedText type="h3" style={styles.emptyTitle}>
        No earnings yet
      </ThemedText>
      <ThemedText
        type="body"
        style={[styles.emptyText, { color: theme.textSecondary }]}
      >
        Complete rides to start earning. Your earnings will appear here.
      </ThemedText>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={completedRides}
        renderItem={renderEarningItem}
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
  summaryCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.xl,
    alignItems: "center",
  },
  summaryStats: {
    flexDirection: "row",
    marginTop: Spacing.lg,
    gap: Spacing.xl,
  },
  summaryStatItem: {
    alignItems: "center",
  },
  summaryDivider: {
    width: 1,
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    alignItems: "center",
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    marginTop: Spacing.sm,
  },
  earningCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  earningHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  earningInfo: {
    gap: 2,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.md,
  },
  tripDetails: {
    gap: Spacing.xs,
  },
  tripRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  tripDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  tripLine: {
    width: 1,
    height: 12,
    marginLeft: 2.5,
  },
  tripStats: {
    flexDirection: "row",
    gap: Spacing.lg,
    marginTop: Spacing.md,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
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
