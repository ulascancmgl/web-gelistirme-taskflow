/**
 * TaskFlow API ile aynı görev modeli.
 *
 * @typedef {'pending' | 'in_progress' | 'completed'} TaskStatus
 * @typedef {'low' | 'medium' | 'high'} TaskPriority
 *
 * Formdan gelen, kullanıcının düzenleyebildiği alanlar.
 * @typedef {object} TaskInput
 * @property {string} title
 * @property {string} description
 * @property {TaskPriority} priority
 * @property {TaskStatus} status
 * @property {string | null} assignee
 *
 * @typedef {TaskInput & { id: string, createdAt: string, updatedAt: string }} Task
 * Tarihler ISO 8601 biçiminde ve UTC'dir.
 */

/** Panodaki sütun sırası. @type {ReadonlyArray<{ value: TaskStatus, label: string }>} */
export const TASK_STATUSES = Object.freeze([
  { value: 'pending', label: 'Bekliyor' },
  { value: 'in_progress', label: 'Devam ediyor' },
  { value: 'completed', label: 'Tamamlandı' },
]);

/** Önemliden önemsize. @type {ReadonlyArray<{ value: TaskPriority, label: string }>} */
export const TASK_PRIORITIES = Object.freeze([
  { value: 'high', label: 'Yüksek' },
  { value: 'medium', label: 'Orta' },
  { value: 'low', label: 'Düşük' },
]);

export const TASK_LIMITS = Object.freeze({
  title: { min: 3, max: 120 },
  description: { min: 1, max: 2000 },
  assignee: { max: 80 },
});
