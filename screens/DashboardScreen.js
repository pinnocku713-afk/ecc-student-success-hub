/**
 * File: screens/Dashboard.js
 * Authors & Contributions:
 *   - Urel Pinnock: Summery of announcements and Task screen, open settings button, task counter
 * Description:
 *   Basically the Dashboard of the app.
 */



import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AnnouncementCard from '../components/AnnouncementCard';
import { loadName, formatDate } from '../data/tasks';
import { fetchAnnouncements } from '../data/announcements';
import { useAppContext } from '../context/AppContext';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function priorityColor(priority) {
  if (priority === 'High') return '#B3261E';
  if (priority === 'Medium') return '#C98A00';
  return '#0B7A3B';
}

export default function DashboardScreen({ navigation }) {
  const { theme, tasks, refreshTasksFromStorage } = useAppContext();
  const [name, setName] = useState('');
  const [announcements, setAnnouncements] = useState([]);
  const [loadingAnn, setLoadingAnn] = useState(true);
  const [annError, setAnnError] = useState(null);

  const getAnnouncements = async () => {
    setLoadingAnn(true);
    setAnnError(null);
    try {
      const data = await fetchAnnouncements();
      setAnnouncements(data);
    } catch (error) {
      setAnnError(error.message);
    }
    setLoadingAnn(false);
  };

  useEffect(() => {
    getAnnouncements();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const refresh = async () => {
        await refreshTasksFromStorage();
        setName(await loadName());
      };
      refresh();
    }, [refreshTasksFromStorage])
  );

  const incompleteTasks = tasks.filter((task) => !task.completed);
  const nextTasks = [...incompleteTasks]
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 3);
  const latestAnnouncements = announcements.slice(0, 3);

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Greeting and task count */}
      <View style={styles.hero}>
        <Text style={styles.greeting}>
          {getGreeting()}, {name || 'Student'}!
        </Text>
        <Text style={styles.heroSub}>Here is what is happening at ECC today.</Text>
        <Pressable
          style={styles.countBox}
          onPress={() => navigation.navigate('Tasks')}
          accessibilityRole="button"
          accessibilityLabel={`${incompleteTasks.length} incomplete tasks. Open Task Planner`}
        >
          <Text style={styles.countNumber}>{incompleteTasks.length}</Text>
          <Text style={styles.countLabel}>
            incomplete {incompleteTasks.length === 1 ? 'task' : 'tasks'}
          </Text>
        </Pressable>
      </View>

      {/* Next 3 tasks */}
      <View style={styles.sectionRow}>
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Next tasks</Text>
        <Pressable
          style={styles.link}
          onPress={() => navigation.navigate('Tasks')}
          accessibilityRole="button"
          accessibilityLabel="View all tasks"
        >
          <Text style={[styles.linkText, { color: theme.primary }]}>View all tasks</Text>
        </Pressable>
      </View>

      {nextTasks.length === 0 ? (
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            You are all caught up. No upcoming tasks!
          </Text>
        </View>
      ) : (
        nextTasks.map((task) => (
          <View
            key={task.id}
            style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <View style={styles.taskRow}>
              <Text style={[styles.taskTitle, { color: theme.textPrimary }]}>{task.title}</Text>
              <View style={[styles.priority, { backgroundColor: priorityColor(task.priority) }]}>
                <Text style={styles.priorityText}>{task.priority}</Text>
              </View>
            </View>
            <Text style={[styles.taskMeta, { color: theme.textSecondary }]}>
              {task.course} • Due {formatDate(task.dueDate)}
            </Text>
          </View>
        ))
      )}

      {/* Latest 3 announcements */}
      <View style={styles.sectionRow}>
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
          Latest announcements
        </Text>
        <Pressable
          style={styles.link}
          onPress={() => navigation.navigate('Announcements')}
          accessibilityRole="button"
          accessibilityLabel="View all announcements"
        >
          <Text style={[styles.linkText, { color: theme.primary }]}>View all</Text>
        </Pressable>
      </View>

      {loadingAnn ? (
        <ActivityIndicator size="large" color={theme.primary} style={styles.spinner} />
      ) : annError ? (
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.errorText, { color: theme.danger }]}>{annError}</Text>
          <Pressable
            style={[styles.retryButton, { borderColor: theme.primary }]}
            onPress={getAnnouncements}
          >
            <Text style={[styles.retryText, { color: theme.primary }]}>Try again</Text>
          </Pressable>
        </View>
      ) : (
        latestAnnouncements.map((item) => (
          <AnnouncementCard
            key={item.id}
            announcement={item}
            onPress={(a) => navigation.navigate('AnnouncementDetails', { announcement: a })}
          />
        ))
      )}

      <Pressable
        style={[styles.settingsButton, { borderColor: theme.primary }]}
        onPress={() => navigation.navigate('Settings')}
        accessibilityRole="button"
        accessibilityLabel="Open Settings"
      >
        <Text style={[styles.settingsText, { color: theme.primary }]}>Open Settings</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  hero: { backgroundColor: '#075B2B', borderRadius: 18, padding: 18 },
  greeting: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  heroSub: { color: '#D8EEDF', fontSize: 14, marginTop: 4, marginBottom: 16 },
  countBox: {
    backgroundColor: '#F8B818',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
  },
  countNumber: { fontSize: 34, fontWeight: 'bold', color: '#1A1A1A', marginRight: 12 },
  countLabel: { fontSize: 16, fontWeight: '600', color: '#1A1A1A' },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 8,
  },
  sectionTitle: { fontSize: 18, fontWeight: 'bold' },
  link: { minHeight: 44, justifyContent: 'center', paddingLeft: 12 },
  linkText: { fontSize: 14, fontWeight: 'bold' },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  taskRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  taskTitle: { flex: 1, fontSize: 16, fontWeight: 'bold', marginRight: 10 },
  taskMeta: { fontSize: 13, marginTop: 4 },
  priority: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 },
  priorityText: { color: 'white', fontSize: 12, fontWeight: 'bold' },
  emptyText: { fontSize: 15, textAlign: 'center' },
  errorText: { fontSize: 15, textAlign: 'center' },
  retryButton: {
    marginTop: 12,
    borderWidth: 2,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  retryText: { fontWeight: 'bold', fontSize: 16 },
  spinner: { marginVertical: 20 },
  settingsButton: {
    marginTop: 20,
    borderWidth: 2,
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  settingsText: { fontWeight: 'bold', fontSize: 16 },
});
