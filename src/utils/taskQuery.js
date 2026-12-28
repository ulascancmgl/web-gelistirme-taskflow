import { TASK_PRIORITIES } from '../interfaces/task.js';

const rank = task => TASK_PRIORITIES.findIndex(({ value }) => value === task.priority);

/** Önce yüksek öncelik, aynı öncelikte en yeni görev. */
export function sortTasks(tasks) {
  return tasks.toSorted((a, b) => rank(a) - rank(b) || Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

/** Aramada büyük/küçük harf ve Türkçe karakter farkını yok sayar: "Işık" ile "isik" eşleşir. */
function fold(text) {
  return text
    .toLocaleLowerCase('tr')
    .replaceAll('ı', 'i')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');
}

/**
 * @param {import('../interfaces/task.js').Task[]} tasks
 * @param {{ keyword: string, priority: string }} filters Boş değer o filtreyi kapatır
 */
export function filterTasks(tasks, { keyword, priority }) {
  const needle = fold(keyword.trim());
  return tasks.filter(
    task =>
      (!priority || task.priority === priority) &&
      [task.title, task.description, task.assignee ?? ''].some(text => fold(text).includes(needle)),
  );
}
