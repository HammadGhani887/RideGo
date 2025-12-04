import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Alert,
  Switch,
  TextInput,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/context/AppContext";
import { Spacing, BorderRadius, Colors, Shadows } from "@/constants/theme";
import { useColorScheme } from "@/hooks/useColorScheme";

export default function PassengerProfileScreen() {
  const { theme, isDark } = useTheme();
  const { currentUser, logout } = useApp();
  const { toggleColorScheme } = useColorScheme();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(currentUser?.name || "");
  const [phone, setPhone] = useState(currentUser?.phone || "");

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

  const handleSaveProfile = () => {
    setIsEditing(false);
    Alert.alert("Success", "Profile updated successfully");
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
          style={[styles.avatar, { backgroundColor: theme.primary }]}
        >
          <ThemedText type="h2" style={{ color: Colors.light.buttonText }}>
            {getInitials(currentUser?.name || "User")}
          </ThemedText>
        </View>
        {!isEditing && (
          <Pressable
            style={[styles.editButton, { backgroundColor: theme.backgroundSecondary }]}
            onPress={() => setIsEditing(true)}
          >
            <Feather name="edit-2" size={16} color={theme.text} />
          </Pressable>
        )}
      </View>

      <View
        style={[
          styles.infoCard,
          { backgroundColor: theme.cardBackground, ...Shadows.small },
        ]}
      >
        <View style={styles.infoRow}>
          <View style={styles.infoLabel}>
            <Feather name="user" size={18} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Name
            </ThemedText>
          </View>
          {isEditing ? (
            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.border }]}
              value={name}
              onChangeText={setName}
              placeholder="Enter name"
              placeholderTextColor={theme.textDisabled}
            />
          ) : (
            <ThemedText type="body">{currentUser?.name}</ThemedText>
          )}
        </View>

        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <View style={styles.infoRow}>
          <View style={styles.infoLabel}>
            <Feather name="mail" size={18} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Email
            </ThemedText>
          </View>
          <ThemedText type="body">{currentUser?.email}</ThemedText>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <View style={styles.infoRow}>
          <View style={styles.infoLabel}>
            <Feather name="phone" size={18} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Phone
            </ThemedText>
          </View>
          {isEditing ? (
            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.border }]}
              value={phone}
              onChangeText={setPhone}
              placeholder="Enter phone"
              placeholderTextColor={theme.textDisabled}
              keyboardType="phone-pad"
            />
          ) : (
            <ThemedText type="body">{currentUser?.phone}</ThemedText>
          )}
        </View>

        {isEditing && (
          <Pressable
            style={[styles.saveButton, { backgroundColor: theme.primary }]}
            onPress={handleSaveProfile}
          >
            <ThemedText
              type="body"
              style={{ color: Colors.light.buttonText, fontWeight: "600" }}
            >
              Save Changes
            </ThemedText>
          </Pressable>
        )}
      </View>

      <View
        style={[
          styles.settingsCard,
          { backgroundColor: theme.cardBackground, ...Shadows.small },
        ]}
      >
        <ThemedText type="h4" style={styles.settingsTitle}>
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
            <Feather name="bell" size={18} color={theme.textSecondary} />
            <ThemedText type="body">Notifications</ThemedText>
          </View>
          <Feather name="chevron-right" size={20} color={theme.textSecondary} />
        </Pressable>

        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <Pressable style={styles.settingRow}>
          <View style={styles.settingLabel}>
            <Feather name="map-pin" size={18} color={theme.textSecondary} />
            <ThemedText type="body">Saved Addresses</ThemedText>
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
    marginBottom: Spacing["2xl"],
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  editButton: {
    position: "absolute",
    right: "30%",
    bottom: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  infoCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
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
  input: {
    fontSize: 16,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderRadius: BorderRadius.xs,
    marginTop: Spacing.xs,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.md,
  },
  saveButton: {
    marginTop: Spacing.lg,
    height: 44,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
    justifyContent: "center",
  },
  settingsCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  settingsTitle: {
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
