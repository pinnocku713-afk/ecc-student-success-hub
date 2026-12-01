
/**
 * File: screens/Announ
 * Authors & Contributions:
 *   -  Urel Pinnock/ Orville baker: Announcement details, search announcements
 * Description:
 *   allows you to search and view announcements in detail. 
 */


import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { formatDate } from '../data/tasks';
import { useAppContext } from '../context/AppContext';

export default function AnnouncementDetailsScreen({ route, navigation }) {
  const { theme } = useAppContext();
  const announcement = route.params && route.params.announcement;

  if (!announcement) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>Announcement not found</Text>
        <Pressable
          style={[styles.button, { borderColor: theme.primary }]}
          onPress={() => navigation.goBack()}
        >
          <Text style={[styles.buttonText, { color: theme.primary }]}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={[styles.chip, { backgroundColor: theme.chipBg }]}>
        <Text style={[styles.chipText, { color: theme.chipText }]}>
          {announcement.category}
        </Text>
      </View>

      <Text style={[styles.title, { color: theme.textPrimary }]}>{announcement.title}</Text>
      <Text style={[styles.meta, { color: theme.textSecondary }]}>
        {formatDate(announcement.date)} • {announcement.author}
      </Text>

      <View style={[styles.divider, { backgroundColor: theme.border }]} />

      <Text style={[styles.body, { color: theme.textPrimary }]}>{announcement.body}</Text>

      <Pressable
        style={({ pressed }) => [
          styles.button,
          { borderColor: theme.primary, opacity: pressed ? 0.7 : 1 },
        ]}
        onPress={() => navigation.goBack()}
        accessibilityRole="button"
        accessibilityLabel="Back to announcements"
      >
        <Text style={[styles.buttonText, { color: theme.primary }]}>
          Back to announcements
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  chip: {
    alignSelf: 'flex-start',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  chipText: { fontSize: 13, fontWeight: 'bold' },
  title: { fontSize: 26, fontWeight: 'bold', marginTop: 14, lineHeight: 33 },
  meta: { fontSize: 14, marginTop: 8 },
  divider: { height: 1, marginVertical: 16 },
  body: { fontSize: 17, lineHeight: 27 },
  button: {
    marginTop: 28,
    borderWidth: 2,
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  buttonText: { fontSize: 16, fontWeight: 'bold' },
});
