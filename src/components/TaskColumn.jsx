import { useId } from 'react';
import TaskCard from './TaskCard.jsx';

/**
 * Kart olayları (`onStatusChange`, `onEdit`, `onDelete`) olduğu gibi karta aktarılır.
 * @param {{ title: string, tasks: import('../interfaces/task.js').Task[], emptyText: string }} props
 */
export default function TaskColumn({ title, tasks, emptyText, ...cardEvents }) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="min-w-0 rounded-xl border border-line bg-panel p-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 id={headingId} className="font-semibold">
          {title}
        </h2>
        <span className="rounded-full bg-line px-2.5 py-0.5 text-sm">
          {tasks.length}
          <span className="sr-only"> görev</span>
        </span>
      </div>
      {tasks.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">{emptyText}</p>
      ) : (
        <ul className="space-y-3">
          {tasks.map(task => (
            <TaskCard key={task.id} task={task} {...cardEvents} />
          ))}
        </ul>
      )}
    </section>
  );
}
