import TaskColumn from '../components/TaskColumn.jsx';
import { TASK_STATUSES } from '../interfaces/task.js';

/** @param {{ tasks?: import('../interfaces/task.js').Task[] }} props */
export default function BoardPage({ tasks = [] }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {TASK_STATUSES.map(({ value, label }) => (
        <TaskColumn key={value} title={label} tasks={tasks.filter(task => task.status === value)} />
      ))}
    </div>
  );
}
