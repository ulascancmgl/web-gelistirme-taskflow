import { TASK_PRIORITIES, TASK_STATUSES } from '../interfaces/task.js';
import { statusControlId } from '../utils/controlIds.js';
import Options from './Options.jsx';
import Select from './Select.jsx';

const PRIORITY_STYLES = {
  high: 'bg-red-950 text-red-200',
  medium: 'bg-amber-950 text-amber-200',
  low: 'bg-line text-gray-200',
};
const ACTION = 'cursor-pointer rounded px-2 py-1 text-sm hover:bg-line';
const dateFormat = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium' });

/**
 * @param {{
 *   task: import('../interfaces/task.js').Task,
 *   onStatusChange: (task: import('../interfaces/task.js').Task, status: string) => void,
 *   onEdit: (task: import('../interfaces/task.js').Task) => void,
 *   onDelete: (task: import('../interfaces/task.js').Task) => void,
 * }} props
 */
export default function TaskCard({ task, onStatusChange, onEdit, onDelete }) {
  const priority = TASK_PRIORITIES.find(({ value }) => value === task.priority);

  return (
    <li className="rounded-lg border border-line bg-surface p-4">
      <div className="mb-2 flex items-start justify-between gap-3">
        <h3 className="min-w-0 font-medium wrap-anywhere">{task.title}</h3>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${PRIORITY_STYLES[task.priority]}`}>
          <span className="sr-only">Öncelik: </span>
          {priority.label}
        </span>
      </div>
      <p className="mb-3 text-sm whitespace-pre-line text-muted wrap-anywhere">{task.description}</p>
      <p className="mb-3 text-xs text-muted wrap-anywhere">
        {task.assignee ?? 'Atanmamış'} · <time dateTime={task.createdAt}>{dateFormat.format(new Date(task.createdAt))}</time>
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Select
          id={statusControlId(task.id)}
          aria-label={`Durum: ${task.title}`}
          value={task.status}
          onChange={event => onStatusChange(task, event.target.value)}
          className="rounded-lg border border-line bg-panel px-3 py-1.5 text-sm hover:border-muted"
        >
          <Options items={TASK_STATUSES} />
        </Select>
        <div className="flex gap-1">
          <button type="button" aria-label={`Düzenle: ${task.title}`} onClick={() => onEdit(task)} className={ACTION}>
            Düzenle
          </button>
          <button
            type="button"
            aria-label={`Sil: ${task.title}`}
            onClick={() => onDelete(task)}
            className={`${ACTION} text-red-300`}
          >
            Sil
          </button>
        </div>
      </div>
    </li>
  );
}
