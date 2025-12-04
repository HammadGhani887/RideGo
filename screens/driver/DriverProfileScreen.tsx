import React from "react";
import { View, StyleSheet, Pressable, Alert, Switch } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/context/AppContext";
import { Spacing, BorderRadius, Colors, Shadows } from "@/constants/theme";
import { useColorScheme } from "@/hooks/useColorScheme";

export default function DriverProfileScreen() {
  const { theme, isDark } = useTheme();
  const { currentDriver, logout, getDriverVehicle, getDriverRides } = useApp();
  const { toggleColorScheme } = useColorScheme();

  const vehicle = getDriverVehicle();
  const completedRides = getDriverRides().filter(
    (r) => r.status === "completed"
  ).length;

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: logout,
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "Are you sure you want to delete your account? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            Alert.alert(
              "Confirm Deletion",
              "All your data will be permanently deleted. Continue?",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Yes, Delete",
                  style: "destructive",
                  onPress: logout,
                },
              ]
            );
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
    <ScreenScrollView>
      <View style={styles.header}>
        <View
          style={[styles.avatar, { backgroundColor: theme.accent }]}
        >
          <ThemedText type="h2" style={{ color: Colors.dark.backgroundRoot }}>
            {getInitials(currentDriver?.name || "Driver")}
          </ThemedText>
        </View>
        <ThemedText type="h3" style={styles.name}>
          {currentDriver?.name}
        </ThemedText>
        <View style={styles.ratingRow}>
          <Feather name="star" size={16} color={theme.accent} />
          <ThemedText type="body" style={{ fontWeight: "600" }}>
            {currentDriver?.rating}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            ({currentDriver?.totalRides} rides)
          </ThemedText>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View
          style={[
            styles.statCard,
            { backgroundColor: theme.cardBackground, ...Shadows.small },
          ]}
        >
          <Feather name="check-circle" size={24} color={theme.success} />
          <ThemedText type="h3">{completedRides}</ThemedText>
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
          <Feather name="star" size={24} color={theme.accent} />
          <ThemedText type="h3">{currentDriver?.rating}</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            Rating
          </ThemedText>
        </View>
      </View>

      <View
        style={[
          styles.infoCard,
          { backgroundColor: theme.cardBackground, ...Shadows.small },
        ]}
      >
        <ThemedText type="h4" style={styles.cardTitle}>
          Personal Information
        </ThemedText>

        <View style={styles.infoRow}>
          <View style={styles.infoLabel}>
            <Feather name="mail" size={18} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Email
            </ThemedText>
          </View>
          <ThemedText type="body">{currentDriver?.email}</ThemedText>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <View style={styles.infoRow}>
          <View style={styles.infoLabel}>
            <Feather name="phone" size={18} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Phone
            </ThemedText>
          </View>
          <ThemedText type="body">{currentDriver?.phone}</ThemedText>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <View style={styles.infoRow}>
          <View style={styles.infoLabel}>
            <Feather name="credit-card" size={18} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              License
            </ThemedText>
          </View>
          <ThemedText type="body">{currentDriver?.licenseNumber}</ThemedText>
        </View>
      </View>

      {vehicle && (
        <View
          style={[
            styles.infoCard,
            { backgroundColor: theme.cardBackground, ...Shadows.small },
          ]}
        >
          <ThemedText type="h4" style={styles.cardTitle}>
            Vehicle Information
          </ThemedText>

          <View style={styles.infoRow}>
            <View style={styles.infoLabel}>
              <Feather name="truck" size={18} color={theme.textSecondary} />
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Vehicle
              </ThemedText>
            </View>
            <ThemedText type="body">
              {vehicle.make} {vehicle.model} ({vehicle.year})
            </ThemedText>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <View style={styles.infoRow}>
            <View style={styles.infoLabel}>
              <Feather name="hash" size={18} color={theme.textSecondary} />
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Plate Number
              </ThemedText>
            </View>
            <ThemedText type="body">{vehicle.plateNumber}</ThemedText>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <View style={styles.infoRow}>
            <View style={styles.infoLabel}>
              <Feather name="droplet" size={18} color={theme.textSecondary} />
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Color
              </ThemedText>
            </View>
            <ThemedText type="body">{vehicle.color}</ThemedText>
          </View>
        </View>
      )}

      <View
        style={[
          styles.settingsCard,
          { backgroundColor: theme.cardBackground, ...Shadows.small },
        ]}
      >
        <ThemedText type="h4" style={styles.cardTitle}>
          Settings
        </ThemedText>

        <View style={styles.settingRow}>
          <View style={styles.settingLabel}>
            <Feather name="moon" size={18} color={theme.textSecondary} />
            <ThemedText type="body">Dark Mode</ThemedText>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleColorScheme}
            trackColor={{ false: theme.border, true: theme.primary }}
            thumbColor={Colors.light.backgroundRoot}
          />
        </View>

        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <Pressable style={styles.settingRow}>
          <View style={styles.settingLabel}>
            <Feather name="file-text" size={18} color={theme.textSecondary} />
            <ThemedText type="body">Documents</ThemedText>
          </View>
          <Feather name="chevron-right" size={20} color={theme.textSecondary} />
        </Pressable>

        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <Pressable style={styles.settingRow}>
          <View style={styles.settingLabel}>
            <Feather name="help-circle" size={18} color={theme.textSecondary} />
            <ThemedText type="body">Help & Support</ThemedText>
          </View>
          <Feather name="chevron-right" size={20} color={theme.textSecondary} />
        </Pressable>
      </View>

      <View
        style={[
          styles.dangerCard,
          { backgroundColor: theme.cardBackground, ...Shadows.small },
        ]}
      >
        <ThemedText type="h4" style={styles.cardTitle}>
          Account
        </ThemedText>

        <Pressable
          style={styles.dangerRow}
          onPress={handleDeleteAccount}
        >
          <View style={styles.settingLabel}>
            <Feather name="trash-2" size={18} color={theme.error} />
            <ThemedText type="body" style={{ color: theme.error }}>
              Delete Account
            </ThemedText>
          </View>
          <Feather name="chevron-right" size={20} color={theme.error} />
        </Pressable>
      </View>

      <Pressable
        style={[styles.logoutButton, { backgroundColor: theme.error }]}
        onPress={handleLogout}
      >
        <Feather name="log-out" size={18} color={Colors.light.buttonText} />
        <ThemedText
          type="body"
          style={{ color: Colors.light.buttonText, fontWeight: "600" }}
        >
          Logout
        </ThemedText>
      </Pressable>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  name: {
    marginBottom: Spacing.xs,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  statCard: {
    flex: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    alignItems: "center",
    gap: Spacing.xs,
  },
  infoCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  cardTitle: {
    marginBottom: Spacing.lg,
  },
  infoRow: {
    gap: Spacing.xs,
  },
  infoLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.md,
  },
  settingsCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  settingLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  dangerCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  dangerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.lg,
  },
});
