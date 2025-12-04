import React from "react";
import { View, StyleSheet, FlatList, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useScreenInsets } from "@/hooks/useScreenInsets";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

interface Notification {
  id: string;
  type: "ride" | "promo" | "system";
  title: string;
  message: string;
  time: string;
  read: boolean;
}

const mockNotifications: Notification[] = [
  {
    id: "1",
    type: "ride",
    title: "Ride Completed",
    message: "Your ride from Main Street to Business Ave has been completed. Rate your experience!",
    time: "2 hours ago",
    read: false,
  },
  {
    id: "2",
    type: "promo",
    title: "Weekend Special",
    message: "Get 20% off on all rides this weekend. Use code WEEKEND20 at checkout.",
    time: "1 day ago",
    read: false,
  },
  {
    id: "3",
    type: "system",
    title: "App Update Available",
    message: "A new version of RideGo is available. Update now for the best experience.",
    time: "3 days ago",
    read: true,
  },
  {
    id: "4",
    type: "ride",
    title: "Driver Assigned",
    message: "Mike Johnson will be arriving in 5 minutes. Toyota Corolla - ABC-1234",
    time: "5 days ago",
    read: true,
  },
  {
    id: "5",
    type: "promo",
    title: "Refer a Friend",
    message: "Invite your friends and get $10 credit for each successful referral!",
    time: "1 week ago",
    read: true,
  },
];

const notificationIcons: Record<string, string> = {
  ride: "navigation",
  promo: "gift",
  system: "info",
};

const notificationColors: Record<string, string> = {
  ride: "#2563EB",
  promo: "#FBBF24",
  system: "#6B7280",
};

export default function NotificationsScreen() {
  const { theme } = useTheme();
  const { paddingTop, paddingBottom } = useScreenInsets();

  const renderNotification = ({ item }: { item: Notification }) => (
    <Pressable
      style={({ pressed }) => [
        styles.notificationCard,
        {
          backgroundColor: item.read
            ? theme.cardBackground
            : theme.backgroundSecondary,
          ...Shadows.small,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: `${notificationColors[item.type]}20` },
        ]}
      >
        <Feather
          name={notificationIcons[item.type] as any}
          size={20}
          color={notificationColors[item.type]}
        />
      </View>
      <View style={styles.notificationContent}>
        <View style={styles.notificationHeader}>
          <ThemedText type="body" style={styles.notificationTitle}>
            {item.title}
          </ThemedText>
          {!item.read && (
            <View style={[styles.unreadDot, { backgroundColor: theme.primary }]} />
          )}
        </View>
        <ThemedText
          type="small"
          style={[styles.notificationMessage, { color: theme.textSecondary }]}
          numberOfLines={2}
        >
          {item.message}
        </ThemedText>
        <ThemedText
          type="small"
          style={[styles.notificationTime, { color: theme.textDisabled }]}
        >
          {item.time}
        </ThemedText>
      </View>
    </Pressable>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View
        style={[
          styles.emptyIconContainer,
          { backgroundColor: theme.backgroundSecondary },
        ]}
      >
        <Feather name="bell-off" size={48} color={theme.textSecondary} />
      </View>
      <ThemedText type="h3" style={styles.emptyTitle}>
        No notifications
      </ThemedText>
      <ThemedText
        type="body"
        style={[styles.emptyText, { color: theme.textSecondary }]}
      >
        You're all caught up! Check back later for updates on your rides and promotions.
      </ThemedText>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={mockNotifications}
        renderItem={renderNotification}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingTop, paddingBottom },
          mockNotifications.length === 0 && styles.emptyContent,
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
  notificationCard: {
    flexDirection: "row",
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  notificationContent: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  notificationTitle: {
    fontWeight: "600",
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  notificationMessage: {
    marginTop: Spacing.xs,
  },
  notificationTime: {
    marginTop: Spacing.sm,
  },
  emptyState: {
    alignItems: "center",
    paddingHorizontal: Spacing["2xl"],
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
