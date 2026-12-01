/**
 * File: screens/TasksScreen.js
 * Authors & Contributions:
 *   -  Orville baker: Task Planner screen with All/Active/Completed filters, completion toggle,
 *     edit/delete actions, theme support via Context API, and AsyncStorage persistence.
 * Description:
 *   Allows students to view, filter, create, edit, complete, and delete academic tasks.
 *   Each task displays title, course/module, due date, priority badge, and completion status.
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  Alert,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAppContext } from '../context/AppContext';
import { formatDate } from '../data/tasks';
import AnimatedPressable from '../components/AnimatedPressable';

const FILTERS = ['All', 'Active', 'Completed'];

function priorityBadgeColor(priority) {
  if (priority === 'High') return '#B3261E';
  if (priority === 'Medium') return '#C98A00';
  return '#0B7A3B';
}

export default function TasksScreen({ navigation }) {
  const {
    theme,
    tasks,
    refreshTasksFromStorage,
    toggleTaskCompleted,
    deleteTask,
  } = useAppContext();

  const [activeFilter, setActiveFilter] = useState('All');

  useFocusEffect(
    useCallback(() => {
      refreshTasksFromStorage();
    }, [refreshTasksFromStorage])
  );

  const filteredTasks = tasks
    .filter((task) => {
      if (activeFilter === 'Active') return !task.completed;
      if (activeFilter === 'Completed') return Boolean(task.completed);
      return true;
    })
    .sort((a, b) => {
      if (Boolean(a.completed) !== Boolean(b.completed)) {
        return a.completed ? 1 : -1;
      }
      return String(a.dueDate || '').localeCompare(String(b.dueDate || ''));
    });

  const confirmDelete = (task) => {
    Alert.alert(
      'Delete Task',
      `Are you sure you want to delete "${task.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteTask(task.id),
        },
      ]
    );
  };

  const renderTask = ({ item }) => {
    const isCompleted = Boolean(item.completed);

    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            opacity: isCompleted ? 0.8 : 1,
          },
        ]}
      >
        <View style={styles.topRow}>
          <Pressable
            onPress={() => toggleTaskCompleted(item.id)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isCompleted }}
            accessibilityLabel={`Mark ${item.title} as ${isCompleted ? 'incomplete' : 'completed'}`}
            style={[
              styles.checkbox,
              {
                borderColor: isCompleted ? theme.primary : theme.border,
                backgroundColor: isCompleted ? theme.primary : 'transparent',
              },
            ]}
          >
            {isCompleted ? (
              <Text style={[styles.checkmark, { color: theme.primaryText }]}>✓</Text>
            ) : null}
          </Pressable>

          <View style={styles.infoCol}>
            <Text
              style={[
                styles.taskTitle,
                {
                  color: theme.textPrimary,
                  textDecorationLine: isCompleted ? 'line-through' : 'none',
                },
              ]}
            >
              {item.title}
            </Text>
            <Text style={[styles.courseText, { color: theme.textSecondary }]}>
              {item.course}
            </Text>
          </View>

          <View
            style={[
              styles.priorityBadge,
              { backgroundColor: priorityBadgeColor(item.priority) },
            ]}
          >
            <Text style={styles.priorityText}>{item.priority}</Text>
          </View>
        </View>

        <View style={[styles.metaRow, { borderTopColor: theme.border }]}>
          <Text style={[styles.dueText, { color: theme.textSecondary }]}>
            Due: {formatDate(item.dueDate)} • {isCompleted ? 'Completed' : 'Active'}
          </Text>

          <View style={styles.actionGroup}>
            <Pressable
              onPress={() => navigation.navigate('AddEditTask', { task: item })}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${item.title}`}
              style={[
                styles.smallBtn,
                { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.smallBtnText, { color: theme.primary }]}>Edit</Text>
            </Pressable>

            <Pressable
              onPress={() => confirmDelete(item)}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${item.title}`}
              style={[
                styles.smallBtn,
                { backgroundColor: theme.surfaceAlt, borderColor: theme.danger },
              ]}
            >
              <Text style={[styles.smallBtnText, { color: theme.danger }]}>Delete</Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      {/* Filter tabs + Add Task button */}
      <View style={styles.headerControls}>
        <View style={styles.filterRow}>
          {FILTERS.map((filter) => {
            const selected = activeFilter === filter;
            return (
              <Pressable
                key={filter}
                onPress={() => setActiveFilter(filter)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`Filter tasks by ${filter}`}
                style={[
                  styles.filterTab,
                  {
                    backgroundColor: selected ? theme.primary : theme.surface,
                    borderColor: selected ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: selected ? theme.primaryText : theme.textPrimary },
                  ]}
                >
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <AnimatedPressable
          onPress={() => navigation.navigate('AddEditTask')}
          style={styles.addBtnWrap}
        >
          <View style={[styles.addButton, { backgroundColor: theme.gold }]}>
            <Text style={styles.addButtonText}>+ Add New Task</Text>
          </View>
        </AnimatedPressable>
      </View>

      <Text style={[styles.summaryCount, { color: theme.textSecondary }]}>
        Showing {filteredTasks.length} {activeFilter.toLowerCase()}{' '}
        {filteredTasks.length === 1 ? 'task' : 'tasks'}
      </Text>

      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        renderItem={renderTask}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
              No {activeFilter === 'All' ? '' : activeFilter.toLowerCase() + ' '}tasks found
            </Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
              Tap "+ Add New Task" above to create an academic task.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  headerControls: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterTab: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  filterText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  addBtnWrap: {
    marginTop: 12,
  },
  addButton: {
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  addButtonText: {
    color: '#1A1A1A',
    fontSize: 16,
    fontWeight: 'bold',
  },
  summaryCount: {
    fontSize: 13,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    flexGrow: 1,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  checkmark: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  infoCol: {
    flex: 1,
    paddingRight: 8,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 3,
  },
  courseText: {
    fontSize: 13,
  },
  priorityBadge: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  priorityText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  dueText: {
    fontSize: 12,
    flex: 1,
    paddingRight: 8,
  },
  actionGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  smallBtn: {
    minHeight: 38,
    minWidth: 64,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallBtnText: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  emptyCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    marginTop: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
