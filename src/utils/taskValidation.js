import { TASK_LIMITS, TASK_PRIORITIES, TASK_STATUSES } from '../interfaces/task.js';

const isOneOf = (options, value) => options.some(option => option.value === value);
const isDate = value => typeof value === 'string' && !Number.isNaN(Date.parse(value));

/**
 * Baştaki ve sondaki boşlukları siler, boş kişiyi `null` yapar.
 * @returns {import('../interfaces/task.js').TaskInput}
 */
export function normalizeTaskInput({ title, description, priority, status, assignee }) {
  return {
    title: title.trim(),
    description: description.trim(),
    priority,
    status,
    assignee: assignee?.trim() || null,
  };
}

/**
 * @param {import('../interfaces/task.js').TaskInput} input
 * @returns {Record<string, string>} Alan adına göre hata mesajları; geçerliyse boş nesne
 */
export function validateTaskInput({ title, description, priority, status, assignee }) {
  const errors = {};
  const { title: t, description: d, assignee: a } = TASK_LIMITS;

  if (title.length < t.min || title.length > t.max) {
    errors.title = `Başlık ${t.min}-${t.max} karakter olmalıdır.`;
  }
  if (description.length < d.min || description.length > d.max) {
    errors.description = `Açıklama ${d.min}-${d.max} karakter olmalıdır.`;
  }
  if (assignee !== null && assignee.length > a.max) {
    errors.assignee = `Kişi adı en fazla ${a.max} karakter olabilir.`;
  }
  if (!isOneOf(TASK_PRIORITIES, priority)) errors.priority = 'Geçerli bir öncelik seçin.';
  if (!isOneOf(TASK_STATUSES, status)) errors.status = 'Geçerli bir durum seçin.';
  return errors;
}

/** LocalStorage'dan okunan, güvenilmeyen bir değerin geçerli bir görev olup olmadığı. */
export function isTask(value) {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof value.id === 'string' &&
    value.id !== '' &&
    typeof value.title === 'string' &&
    typeof value.description === 'string' &&
    (value.assignee === null || typeof value.assignee === 'string') &&
    isDate(value.createdAt) &&
    isDate(value.updatedAt) &&
    Object.keys(validateTaskInput(value)).length === 0
  );
}
