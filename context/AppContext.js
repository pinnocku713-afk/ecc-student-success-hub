/**
 * File: context/AppContext.js
 * Authors & Contributions:
 *   - Urel Pinnock: Context API setup, AsyncStorage persistence (tasks & theme), and action feedback state
 *   - Orville baker: Light/Dark theme palette definitions and notification preference state
 * Description:
 *   Centralized React Context providing shared theme state (Light/Dark), persistent tasks and
 *   preferences via AsyncStorage (using ecc_tasks and ecc_student_name keys for full compatibility),
 *   and standardized feedback messages for loading, saving, deleting, and failed actions.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TASKS_KEY, loadTasks } from '../data/tasks';

export const THEME_KEY = 'ecc_theme_dark';
export const NOTIF_KEY = 'ecc_notifications_enabled';

export const LIGHT_THEME = {
  mode: 'light',
  background: '#F4F7F4',
  surface: '#FFFFFF',
  surfaceAlt: '#E9F2EC',
  textPrimary: '#16201A',
  textSecondary: '#55625A',
  border: '#D5DFD8',
  primary: '#0B7A3B',
  primaryDark: '#075B2B',
  primaryText: '#FFFFFF',
  gold: '#F8B818',
  danger: '#B3261E',
  warning: '#C98A00',
  chipBg: '#E1F2E6',
  chipText: '#075B2B',
};

export const DARK_THEME = {
  mode: 'dark',
  background: '#0F1713',
  surface: '#18241E',
  surfaceAlt: '#213129',
  textPrimary: '#F1F6F3',
  textSecondary: '#B3C4BA',
  border: '#2D4036',
  primary: '#2BB667',
  primaryDark: '#123924',
  primaryText: '#0B140F',
  gold: '#F8B818',
  danger: '#F28B82',
  warning: '#FBBF24',
  chipBg: '#203B2C',
  chipText: '#8CE2AE',
};

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [feedback, setFeedback] = useState(null); // { type: 'loading' | 'success' | 'error', message: string }

  const showFeedback = useCallback((type, message, durationMs = 2600) => {
    setFeedback({ type, message });
    if (type !== 'loading' && durationMs > 0) {
      setTimeout(() => {
        setFeedback((prev) => (prev && prev.message === message ? null : prev));
      }, durationMs);
    }
  }, []);

  const clearFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  // Hydrate theme, notification setting, and tasks from AsyncStorage on startup
  useEffect(() => {
    let active = true;

    async function initStorage() {
      setLoadingData(true);
      showFeedback('loading', 'Loading saved tasks and settings...', 0);
      try {
        const [savedTheme, savedNotif, loadedTasks] = await Promise.all([
          AsyncStorage.getItem(THEME_KEY),
          AsyncStorage.getItem(NOTIF_KEY),
          loadTasks(),
        ]);

        if (!active) return;

        if (savedTheme !== null) {
          setIsDarkMode(JSON.parse(savedTheme));
        }
        if (savedNotif !== null) {
          setNotificationsEnabled(JSON.parse(savedNotif));
        }
        setTasks(Array.isArray(loadedTasks) ? loadedTasks : []);
        showFeedback('success', 'Tasks and preferences loaded.', 1500);
      } catch (err) {
        if (!active) return;
        showFeedback('error', 'Failed to load saved preferences.');
      } finally {
        if (active) setLoadingData(false);
      }
    }

    initStorage();
    return () => {
      active = false;
    };
  }, [showFeedback]);

  // Toggle and save Dark Mode preference
  const toggleDarkMode = useCallback(async () => {
    const next = !isDarkMode;
    setIsDarkMode(next);
    showFeedback('loading', 'Saving theme preference...', 0);
    try {
      await AsyncStorage.setItem(THEME_KEY, JSON.stringify(next));
      showFeedback('success', `${next ? 'Dark' : 'Light'} mode enabled.`);
    } catch (err) {
      setIsDarkMode(!next);
      showFeedback('error', 'Failed to save theme preference.');
    }
  }, [isDarkMode, showFeedback]);

  // Toggle and save Notification preference
  const updateNotificationsEnabled = useCallback(
    async (enabled) => {
      const next = Boolean(enabled);
      setNotificationsEnabled(next);
      showFeedback('loading', 'Saving notification setting...', 0);
      try {
        await AsyncStorage.setItem(NOTIF_KEY, JSON.stringify(next));
        showFeedback('success', next ? 'Notifications enabled.' : 'Notifications muted.');
      } catch (err) {
        setNotificationsEnabled(!next);
        showFeedback('error', 'Failed to save notification setting.');
      }
    },
    [showFeedback]
  );

  // Persist task list changes with clear feedback
  const commitTasks = useCallback(
    async (nextTasks, actionText) => {
      showFeedback('loading', `${actionText}...`, 0);
      try {
        await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(nextTasks));
        setTasks(nextTasks);
        showFeedback('success', `${actionText} successful.`);
        return true;
      } catch (err) {
        showFeedback('error', `Failed during ${actionText.toLowerCase()}. Please try again.`);
        return false;
      }
    },
    [showFeedback]
  );

  const refreshTasksFromStorage = useCallback(async () => {
    try {
      const latest = await loadTasks();
      setTasks(latest);
    } catch (err) {
      showFeedback('error', 'Failed to refresh tasks.');
    }
  }, [showFeedback]);

  const addTask = useCallback(
    async (taskInput) => {
      const record = {
        id: taskInput.id || `task-${Date.now()}`,
        title: taskInput.title.trim(),
        course: taskInput.course.trim(),
        dueDate: taskInput.dueDate.trim(),
        priority: taskInput.priority || 'Medium',
        completed: Boolean(taskInput.completed),
      };
      return commitTasks([record, ...tasks], 'Saving task');
    },
    [tasks, commitTasks]
  );

  const updateTask = useCallback(
    async (updated) => {
      const nextTasks = tasks.map((t) => (t.id === updated.id ? { ...t, ...updated } : t));
      return commitTasks(nextTasks, 'Updating task');
    },
    [tasks, commitTasks]
  );

  const toggleTaskCompleted = useCallback(
    async (taskId) => {
      const nextTasks = tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      );
      return commitTasks(nextTasks, 'Updating task status');
    },
    [tasks, commitTasks]
  );

  const deleteTask = useCallback(
    async (taskId) => {
      const nextTasks = tasks.filter((t) => t.id !== taskId);
      return commitTasks(nextTasks, 'Deleting task');
    },
    [tasks, commitTasks]
  );

  const theme = isDarkMode ? DARK_THEME : LIGHT_THEME;

  return (
    <AppContext.Provider
      value={{
        theme,
        isDarkMode,
        toggleDarkMode,
        notificationsEnabled,
        updateNotificationsEnabled,
        tasks,
        loadingData,
        feedback,
        showFeedback,
        clearFeedback,
        refreshTasksFromStorage,
        addTask,
        updateTask,
        toggleTaskCompleted,
        deleteTask,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used inside an AppProvider');
  }
  return context;
}
