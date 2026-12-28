import { useId } from 'react';

/** @param {{ title: string, tasks: import('../interfaces/task.js').Task[] }} props */
export default function TaskColumn({ title, tasks }) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="rounded-xl border border-line bg-panel p-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 id={headingId} className="font-semibold">
          {title}
        </h2>
        <span className="rounded-full bg-line px-2.5 py-0.5 text-sm">{tasks.length}</span>
      </div>
      {tasks.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">Bu sütunda görev yok.</p>
      ) : (
        <ul className="space-y-3">
          {tasks.map(task => (
            <li key={task.id} className="rounded-lg border border-line bg-surface p-3">
              {task.title}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
