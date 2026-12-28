/**
 * TaskFlow API ile aynı görev modeli.
 *
 * @typedef {'pending' | 'in_progress' | 'completed'} TaskStatus
 * @typedef {'low' | 'medium' | 'high'} TaskPriority
 *
 * @typedef {object} Task
 * @property {string} id
 * @property {string} title 3-120 karakter
 * @property {string} description 1-2000 karakter
 * @property {TaskPriority} priority
 * @property {TaskStatus} status
 * @property {string | null} assignee
 * @property {string} createdAt ISO 8601, UTC
 * @property {string} updatedAt ISO 8601, UTC
 */

/** Panodaki sütun sırası. @type {ReadonlyArray<{ value: TaskStatus, label: string }>} */
export const TASK_STATUSES = Object.freeze([
  { value: 'pending', label: 'Bekliyor' },
  { value: 'in_progress', label: 'Devam ediyor' },
  { value: 'completed', label: 'Tamamlandı' },
]);
