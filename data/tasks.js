import AsyncStorage from '@react-native-async-storage/async-storage';

// SHARED TASK FORMAT (teammates must follow this):
// { id, title, course, dueDate: 'YYYY-MM-DD', priority: 'High' | 'Medium' | 'Low', completed: true/false }
export const TASKS_KEY = 'ecc_tasks';
export const NAME_KEY = 'ecc_student_name';

// Saves 3 sample tasks the first time the app runs. Set to false before the final build.
const USE_SAMPLE_TASKS = false;

const pad = (n) => String(n).padStart(2, '0');
const daysFromToday = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export async function loadTasks() {
  try {
    const saved = await AsyncStorage.getItem(TASKS_KEY);
    if (saved === null) {
      if (!USE_SAMPLE_TASKS) return [];
      const samples = [
        { id: 'sample-1', title: 'Submit database assignment', course: 'CSC201 Databases', dueDate: daysFromToday(2), priority: 'High', completed: false },
        { id: 'sample-2', title: 'Read chapter 5', course: 'ENG101 Communication', dueDate: daysFromToday(4), priority: 'Medium', completed: false },
        { id: 'sample-3', title: 'Prepare quiz notes', course: 'MAT110 Statistics', dueDate: daysFromToday(7), priority: 'Low', completed: false },
      ];
      await saveTasks(samples);
      return samples;
    }
    const list = JSON.parse(saved);
    return Array.isArray(list) ? list : [];
  } catch (error) {
    return [];
  }
}

export async function saveTasks(tasks) {
  await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

export async function loadName() {
  try {
    return (await AsyncStorage.getItem(NAME_KEY)) || '';
  } catch (error) {
    return '';
  }
}

export async function saveName(name) {
  try {
    await AsyncStorage.setItem(NAME_KEY, name);
  } catch (error) {
    // a failed save should never stop the student from continuing
  }
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// 'YYYY-MM-DD' -> 'Dec 5, 2026'
export function formatDate(text) {
  const [y, m, d] = String(text).split('-').map(Number);
  if (!y || !m || !d) return 'No date';
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}