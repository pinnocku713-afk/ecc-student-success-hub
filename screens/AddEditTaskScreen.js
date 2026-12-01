/**
 * File: screens/AddEditTaskScreen.js
 * Authors & Contributions:
 *   -  Orville baker: Add/Edit Task form with TextInputs, Priority & Status selection controls,
 *     required-field and calendar date validation, theme support, and AsyncStorage persistence.
 * Description:
 *   Allows students to create a new task or edit an existing task. Validates required fields
 *   and strict YYYY-MM-DD calendar due dates, displays clear validation/status feedback, and
 *   saves changes via AppContext.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  Switch,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import { useAppContext } from '../context/AppContext';
import AnimatedPressable from '../components/AnimatedPressable';

const PRIORITIES = ['High', 'Medium', 'Low'];

function isValidCalendarDate(dateText) {
  const trimmed = String(dateText || '').trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 2000 || year > 2100) return false;
  if (month < 1 || month > 12) return false;

  const constructed = new Date(Date.UTC(year, month - 1, day));
  return (
    constructed.getUTCFullYear() === year &&
    constructed.getUTCMonth() === month - 1 &&
    constructed.getUTCDate() === day
  );
}

export default function AddEditTaskScreen({ route, navigation }) {
  const { theme, addTask, updateTask, showFeedback } = useAppContext();
  const existingTask = route.params && route.params.task ? route.params.task : null;
  const isEditing = Boolean(existingTask);

  const [title, setTitle] = useState(existingTask ? existingTask.title : '');
  const [course, setCourse] = useState(existingTask ? existingTask.course : '');
  const [dueDate, setDueDate] = useState(existingTask ? existingTask.dueDate : '');
  const [priority, setPriority] = useState(existingTask ? existingTask.priority : 'Medium');
  const [completed, setCompleted] = useState(existingTask ? Boolean(existingTask.completed) : false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSave = async () => {
    setFormError('');
    setFormSuccess('');

    if (!title.trim()) {
      const msg = 'Please enter a task title.';
      setFormError(msg);
      showFeedback('error', msg);
      return;
    }

    if (!course.trim()) {
      const msg = 'Please enter a course or module name.';
      setFormError(msg);
      showFeedback('error', msg);
      return;
    }

    if (!dueDate.trim()) {
      const msg = 'Please enter a due date in YYYY-MM-DD format.';
      setFormError(msg);
      showFeedback('error', msg);
      return;
    }

    if (!isValidCalendarDate(dueDate)) {
      const msg = 'Invalid due date. Use a real calendar date formatted as YYYY-MM-DD (e.g., 2026-12-10).';
      setFormError(msg);
      showFeedback('error', msg);
      return;
    }

    setSubmitting(true);
    let ok = false;

    if (isEditing) {
      ok = await updateTask({
        id: existingTask.id,
        title: title.trim(),
        course: course.trim(),
        dueDate: dueDate.trim(),
        priority,
        completed,
      });
    } else {
      ok = await addTask({
        title: title.trim(),
        course: course.trim(),
        dueDate: dueDate.trim(),
        priority,
        completed,
      });
    }

    setSubmitting(false);

    if (ok) {
      setFormSuccess(isEditing ? 'Task updated successfully!' : 'Task created successfully!');
      setTimeout(() => {
        navigation.goBack();
      }, 450);
    } else {
      setFormError('Could not save task. Please try again.');
    }
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {formError ? (
        <View
          style={[
            styles.messageBox,
            { backgroundColor: theme.surface, borderColor: theme.danger },
          ]}
        >
          <Text style={[styles.messageText, { color: theme.danger }]}>{formError}</Text>
        </View>
      ) : null}

      {formSuccess ? (
        <View
          style={[
            styles.messageBox,
            { backgroundColor: theme.surface, borderColor: theme.primary },
          ]}
        >
          <Text style={[styles.messageText, { color: theme.primary }]}>{formSuccess}</Text>
        </View>
      ) : null}

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.label, { color: theme.textPrimary }]}>Task Title *</Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.background,
              borderColor: theme.border,
              color: theme.textPrimary,
            },
          ]}
          value={title}
          onChangeText={setTitle}
          placeholder="e.g., Submit mobile app prototype"
          placeholderTextColor={theme.textSecondary}
          accessibilityLabel="Task title"
        />

        <Text style={[styles.label, { color: theme.textPrimary }]}>Course / Module *</Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.background,
              borderColor: theme.border,
              color: theme.textPrimary,
            },
          ]}
          value={course}
          onChangeText={setCourse}
          placeholder="e.g., CSYS2101 Mobile App Development"
          placeholderTextColor={theme.textSecondary}
          accessibilityLabel="Course or module"
        />

        <Text style={[styles.label, { color: theme.textPrimary }]}>Due Date (YYYY-MM-DD) *</Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.background,
              borderColor: theme.border,
              color: theme.textPrimary,
            },
          ]}
          value={dueDate}
          onChangeText={setDueDate}
          placeholder="2026-12-15"
          placeholderTextColor={theme.textSecondary}
          keyboardType="numbers-and-punctuation"
          maxLength={10}
          accessibilityLabel="Due date in YYYY-MM-DD format"
        />

        <Text style={[styles.label, { color: theme.textPrimary }]}>Priority *</Text>
        <View style={styles.priorityRow}>
          {PRIORITIES.map((level) => {
            const selected = priority === level;
            return (
              <Pressable
                key={level}
                onPress={() => setPriority(level)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`Priority ${level}`}
                style={[
                  styles.priorityOption,
                  {
                    backgroundColor: selected ? theme.primary : theme.background,
                    borderColor: selected ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.priorityOptionText,
                    { color: selected ? theme.primaryText : theme.textPrimary },
                  ]}
                >
                  {level}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.switchRow, { borderTopColor: theme.border }]}>
          <View style={styles.switchTextCol}>
            <Text style={[styles.switchLabel, { color: theme.textPrimary }]}>
              Mark as Completed
            </Text>
            <Text style={[styles.switchSub, { color: theme.textSecondary }]}>
              {completed ? 'Completed' : 'Active / Incomplete'}
            </Text>
          </View>
          <Switch
            value={completed}
            onValueChange={setCompleted}
            trackColor={{ false: theme.border, true: theme.primary }}
            thumbColor={Platform.OS === 'android' ? '#FFFFFF' : undefined}
            accessibilityRole="switch"
            accessibilityLabel="Task completion status"
            accessibilityState={{ checked: completed }}
          />
        </View>
      </View>

      <AnimatedPressable onPress={handleSave} style={styles.saveWrap}>
        <View
          style={[
            styles.saveButton,
            { backgroundColor: theme.primary, opacity: submitting ? 0.7 : 1 },
          ]}
        >
          <Text style={[styles.saveButtonText, { color: theme.primaryText }]}>
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Task'}
          </Text>
        </View>
      </AnimatedPressable>

      <Pressable
        onPress={() => navigation.goBack()}
        accessibilityRole="button"
        accessibilityLabel="Cancel and go back"
        style={[styles.cancelButton, { borderColor: theme.border }]}
      >
        <Text style={[styles.cancelButtonText, { color: theme.textSecondary }]}>Cancel</Text>
      </Pressable>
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
  messageBox: {
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 12,
    marginBottom: 12,
  },
  messageText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    minHeight: 48,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  priorityOption: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityOptionText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    minHeight: 48,
  },
  switchTextCol: {
    flex: 1,
    paddingRight: 12,
  },
  switchLabel: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  switchSub: {
    fontSize: 13,
    marginTop: 2,
  },
  saveWrap: {
    marginTop: 18,
  },
  saveButton: {
    minHeight: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButton: {
    marginTop: 12,
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
