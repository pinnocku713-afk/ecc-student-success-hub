import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AnimatedPressable from './AnimatedPressable';
import { formatDate } from '../data/tasks';
import { useAppContext } from '../context/AppContext';

export default function AnnouncementCard({ announcement, onPress }) {
  const { theme } = useAppContext();

  return (
    <AnimatedPressable onPress={() => onPress(announcement)} style={styles.wrapper}>
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={styles.topRow}>
          <View style={[styles.chip, { backgroundColor: theme.chipBg }]}>
            <Text style={[styles.chipText, { color: theme.chipText }]}>
              {announcement.category}
            </Text>
          </View>
          <Text style={[styles.date, { color: theme.textSecondary }]}>
            {formatDate(announcement.date)}
          </Text>
        </View>
        <Text style={[styles.title, { color: theme.textPrimary }]}>{announcement.title}</Text>
        <Text style={[styles.summary, { color: theme.textSecondary }]} numberOfLines={2}>
          {announcement.summary}
        </Text>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 12 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  chip: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 },
  chipText: { fontSize: 12, fontWeight: 'bold' },
  date: { fontSize: 12 },
  title: { fontSize: 17, fontWeight: 'bold', marginBottom: 4 },
  summary: { fontSize: 14 },
});
