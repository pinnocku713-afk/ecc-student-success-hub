/**
 * File: App.js
 * Authors & Contributions:
 *   - Urel Pinnock/Orville baker : Root React Navigation stack, shared Theme Context provider, and FeedbackBanner integration
 * Description:
 *   Configures navigation across Welcome, Dashboard, Announcements, Announcement Details,
 *   Task Planner, Add/Edit Task, and Settings screens with consistent headers and dark/light theming.
 */

import React from 'react';
import { View, StyleSheet, StatusBar, Image } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AppProvider, useAppContext } from './context/AppContext';
import FeedbackBanner from './components/FeedbackBanner';

import WelcomeScreen from './screens/WelcomeScreen';
import DashboardScreen from './screens/DashboardScreen';
import AnnouncementsScreen from './screens/AnnouncementsScreen';
import AnnouncementDetailsScreen from './screens/AnnouncementDetailsScreen';
import TasksScreen from './screens/TasksScreen';
import AddEditTaskScreen from './screens/AddEditTaskScreen';
import SettingsScreen from './screens/SettingsScreen';

const Stack = createNativeStackNavigator();

function MainNavigator() {
  const { theme, isDarkMode } = useAppContext();

  const navigationTheme = {
    ...(isDarkMode ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDarkMode ? DarkTheme.colors : DefaultTheme.colors),
      background: theme.background,
      card: isDarkMode ? theme.surface : '#0B7A3B',
      text: isDarkMode ? theme.textPrimary : '#FFFFFF',
      border: theme.border,
      primary: theme.primary,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={isDarkMode ? theme.surface : '#0B7A3B'}
      />
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <FeedbackBanner />
        <View style={styles.navigatorWrap}>
          <Stack.Navigator
            initialRouteName="Welcome"
            screenOptions={{
              headerStyle: {
                backgroundColor: isDarkMode ? theme.surface : '#0B7A3B',
              },
              headerTintColor: '#FFFFFF',
              headerTitleStyle: { fontWeight: 'bold' },
              headerBackTitleVisible: false,
              contentStyle: { backgroundColor: theme.background },
            }}
          >
            <Stack.Screen
              name="Welcome"
              component={WelcomeScreen}
              options={{ title: 'ECC Student Success Hub', headerShown: false }}
            />
            <Stack.Screen
              name="Dashboard"
              component={DashboardScreen}
              options={{
              title: 'Dashboard',
              headerBackVisible: false,
              headerLeft: () => (
            <Image
              source={require('./assets/ecc-logo.png')}
              style={{ width: 28, height: 38, marginRight: 10 }}
              resizeMode="contain"
            />
          ),
        }}
        />
            <Stack.Screen
              name="Announcements"
              component={AnnouncementsScreen}
              options={{ title: 'Announcements' }}
            />
            <Stack.Screen
              name="AnnouncementDetails"
              component={AnnouncementDetailsScreen}
              options={{ title: 'Announcement Details' }}
            />
            <Stack.Screen
              name="Tasks"
              component={TasksScreen}
              options={{ title: 'Task Planner' }}
            />
            <Stack.Screen
              name="AddEditTask"
              component={AddEditTaskScreen}
              options={({ route }) => ({
                title: route.params && route.params.task ? 'Edit Task' : 'Add Task',
              })}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{ title: 'Settings' }}
            />
          </Stack.Navigator>
        </View>
      </View>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainNavigator />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  navigatorWrap: {
    flex: 1,
  },
});

