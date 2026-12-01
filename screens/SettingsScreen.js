/**
 * File: screens/SettingsScreen.js
 * Authors & Contributions:
 *   -  Orville baker: Settings screen UI, Dark Mode Switch, Notification permission control, and About section
 * Description:
 *   Provides a dark-mode Switch backed by Context API & AsyncStorage, a notification-permission
 *   control with status check, and an About section for ECC Student Success Hub.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  Switch,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
  Platform,
  Linking,
} from 'react-native';
import { useAppContext } from '../context/AppContext';
import AnimatedPressable from '../components/AnimatedPressable';

export default function SettingsScreen() {
  const {
    theme,
    isDarkMode,
    toggleDarkMode,
    notificationsEnabled,
    updateNotificationsEnabled,
    showFeedback,
  } = useAppContext();

  const [permissionLabel, setPermissionLabel] = useState(
    notificationsEnabled ? 'Reminders active' : 'Reminders muted'
  );

  // Handles toggling notification preference and checking device permission when available
  const handleToggleNotifications = async (nextValue) => {
    if (!nextValue) {
      setPermissionLabel('Reminders muted');
      await updateNotificationsEnabled(false);
      return;
    }

    try {
      const Notifications = await import('expo-notifications');
      const current = await Notifications.getPermissionsAsync();
      let status = current.status;

      if (status !== 'granted') {
        const req = await Notifications.requestPermissionsAsync();
        status = req.status;
      }

      if (status === 'granted') {
        setPermissionLabel('Permission granted');
        await updateNotificationsEnabled(true);
      } else {
        setPermissionLabel('Device permission denied (in-app only)');
        await updateNotificationsEnabled(true);
        Alert.alert(
          'Notification Permission',
          'System notifications are turned off for this app. You can enable them in your phone settings.',
          [
            { text: 'OK', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ]
        );
      }
    } catch (e) {
      // Graceful fallback when running in Expo Snack / web without expo-notifications
      setPermissionLabel('In-app reminders enabled');
      await updateNotificationsEnabled(true);
    }
  };

  const handleCheckStatus = async () => {
    try {
      const Notifications = await import('expo-notifications');
      const { status } = await Notifications.getPermissionsAsync();
      setPermissionLabel(`System permission: ${status}`);
      showFeedback('success', `Notification permission status: ${status}`);
    } catch (e) {
      const label = notificationsEnabled ? 'Enabled (In-App)' : 'Disabled';
      setPermissionLabel(label);
      showFeedback('success', `Notifications: ${label}`);
    }
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
    >
      {/* APPEARANCE SECTION */}
      <Text style={[styles.sectionHeader, { color: theme.textSecondary }]}>APPEARANCE</Text>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.row}>
          <View style={styles.textBlock}>
            <Text style={[styles.title, { color: theme.textPrimary }]}>Dark Mode</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Apply a low-glare dark theme across all screens
            </Text>
          </View>
          <Switch
            value={isDarkMode}
            onValueChange={toggleDarkMode}
            trackColor={{ false: theme.border, true: theme.primary }}
            thumbColor={Platform.OS === 'android' ? '#FFFFFF' : undefined}
            accessibilityRole="switch"
            accessibilityLabel="Toggle dark mode"
            accessibilityState={{ checked: isDarkMode }}
          />
        </View>
      </View>

      {/* NOTIFICATIONS SECTION */}
      <Text style={[styles.sectionHeader, { color: theme.textSecondary }]}>NOTIFICATIONS</Text>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.row}>
          <View style={styles.textBlock}>
            <Text style={[styles.title, { color: theme.textPrimary }]}>
              Task & Announcement Alerts
            </Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Status: {permissionLabel}
            </Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={handleToggleNotifications}
            trackColor={{ false: theme.border, true: theme.primary }}
            thumbColor={Platform.OS === 'android' ? '#FFFFFF' : undefined}
            accessibilityRole="switch"
            accessibilityLabel="Toggle notification permissions"
            accessibilityState={{ checked: notificationsEnabled }}
          />
        </View>

        <AnimatedPressable onPress={handleCheckStatus} style={styles.buttonWrap}>
          <View
            style={[
              styles.secondaryButton,
              { backgroundColor: theme.surfaceAlt, borderColor: theme.primary },
            ]}
          >
            <Text style={[styles.secondaryButtonText, { color: theme.primary }]}>
              Verify Notification Permission
            </Text>
          </View>
        </AnimatedPressable>
      </View>

      {/* ABOUT SECTION */}
      <Text style={[styles.sectionHeader, { color: theme.textSecondary }]}>ABOUT</Text>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={[styles.badge, { backgroundColor: theme.chipBg }]}>
          <Text style={[styles.badgeText, { color: theme.chipText }]}>
            Excelsior Community College
          </Text>
        </View>
        <Text style={[styles.aboutHeading, { color: theme.textPrimary }]}>
          ECC Student Success Hub
        </Text>
        <Text style={[styles.versionText, { color: theme.textSecondary }]}>
          Version 1.0.0 • CSYS2101 Mobile Application Development
        </Text>
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <Text style={[styles.aboutBody, { color: theme.textPrimary }]}>
          ECC Student Success Hub helps Excelsior Community College students stay up to date
          with official campus announcements, organize academic assignments by due date and
          priority, and customize their app experience.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 36,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 0.8,
    marginTop: 12,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
  },
  textBlock: {
    flex: 1,
    paddingRight: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  buttonWrap: {
    marginTop: 14,
  },
  secondaryButton: {
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 10,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  aboutHeading: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  versionText: {
    fontSize: 13,
    marginTop: 4,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  aboutBody: {
    fontSize: 14,
    lineHeight: 21,
  },
});
