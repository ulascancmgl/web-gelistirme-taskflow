import { TASK_PRIORITIES } from '../interfaces/task.js';

const rank = task => TASK_PRIORITIES.findIndex(({ value }) => value === task.priority);

/** Önce yüksek öncelik, aynı öncelikte en yeni görev. */
export function sortTasks(tasks) {
  return tasks.toSorted((a, b) => rank(a) - rank(b) || Date.parse(b.createdAt) - Date.parse(a.createdAt));
}
