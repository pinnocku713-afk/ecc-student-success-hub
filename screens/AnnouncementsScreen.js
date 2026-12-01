/**
 * File: screens/Announ
 * Authors & Contributions:
 *   -  Urel Pinnock: Anouncement, Announcement details, search announcements
 * Description:
 *   allows you to search and view announcements in detail. 
 */



import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import AnnouncementCard from '../components/AnnouncementCard';
import { fetchAnnouncements } from '../data/announcements';
import { useAppContext } from '../context/AppContext';

export default function AnnouncementsScreen({ navigation }) {
  const { theme } = useAppContext();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  const getAnnouncements = async (isRefresh) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const data = await fetchAnnouncements();
      setAnnouncements(data);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    getAnnouncements(false);
  }, []);

  const query = search.trim().toLowerCase();
  const filtered = announcements.filter(
    (a) =>
      a.title.toLowerCase().includes(query) ||
      a.category.toLowerCase().includes(query) ||
      a.summary.toLowerCase().includes(query)
  );

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={[styles.message, { color: theme.textSecondary }]}>
          Loading announcements...
        </Text>
      </View>
    );
  }

  if (error && announcements.length === 0) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <Text style={styles.icon}>⚠️</Text>
        <Text style={[styles.stateTitle, { color: theme.textPrimary }]}>
          Could not load announcements
        </Text>
        <Text style={[styles.message, { color: theme.textSecondary }]}>{error}</Text>
        <Pressable
          style={[styles.retryButton, { backgroundColor: theme.primary }]}
          onPress={() => getAnnouncements(false)}
        >
          <Text style={[styles.retryText, { color: theme.primaryText }]}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <TextInput
        style={[
          styles.search,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            color: theme.textPrimary,
          },
        ]}
        value={search}
        onChangeText={setSearch}
        placeholder="Search announcements"
        placeholderTextColor={theme.textSecondary}
        autoCorrect={false}
        accessibilityLabel="Search announcements"
      />

      {error ? <Text style={[styles.banner, { color: theme.danger }]}>{error}</Text> : null}

      <Text style={[styles.count, { color: theme.textSecondary }]}>
        Showing {filtered.length} of {announcements.length} announcements
      </Text>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => getAnnouncements(true)}
            colors={[theme.primary]}
          />
        }
        renderItem={({ item }) => (
          <AnnouncementCard
            announcement={item}
            onPress={(a) => navigation.navigate('AnnouncementDetails', { announcement: a })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.icon}>📭</Text>
            <Text style={[styles.stateTitle, { color: theme.textPrimary }]}>
              {query ? 'No matching announcements' : 'No announcements yet'}
            </Text>
            <Text style={[styles.message, { color: theme.textSecondary }]}>
              {query ? 'Try a different word.' : 'Pull down to refresh and check again.'}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  search: {
    height: 48,
    margin: 16,
    marginBottom: 0,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  banner: { fontSize: 13, paddingHorizontal: 16, paddingTop: 8 },
  count: { fontSize: 13, paddingHorizontal: 16, paddingVertical: 10 },
  list: { padding: 16, paddingTop: 0, flexGrow: 1 },
  emptyBox: { alignItems: 'center', padding: 30 },
  icon: { fontSize: 44, marginBottom: 8 },
  stateTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  message: { fontSize: 15, textAlign: 'center', marginTop: 6 },
  retryButton: {
    marginTop: 18,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
  retryText: { fontSize: 16, fontWeight: 'bold' },
});
