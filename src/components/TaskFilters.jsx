import { TASK_PRIORITIES } from '../interfaces/task.js';
import Options from './Options.jsx';

const CONTROL = 'rounded-lg border border-line bg-panel px-3 py-2 text-sm';

/**
 * @param {{
 *   filters: { keyword: string, priority: string },
 *   onChange: (filters: { keyword: string, priority: string }) => void,
 * }} props
 */
export default function TaskFilters({ filters, onChange }) {
  return (
    <search className="flex flex-1 flex-wrap gap-3">
      <input
        type="search"
        aria-label="Görevlerde ara"
        placeholder="Başlık, açıklama veya kişi ara"
        value={filters.keyword}
        onChange={event => onChange({ ...filters, keyword: event.target.value })}
        className={`${CONTROL} min-w-48 flex-1 sm:max-w-xs`}
      />
      <select
        aria-label="Önceliğe göre filtrele"
        value={filters.priority}
        onChange={event => onChange({ ...filters, priority: event.target.value })}
        className={CONTROL}
      >
        <option value="">Tüm öncelikler</option>
        <Options items={TASK_PRIORITIES} />
      </select>
    </search>
  );
}
