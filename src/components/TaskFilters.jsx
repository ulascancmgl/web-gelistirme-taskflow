import { TASK_PRIORITIES } from '../interfaces/task.js';
import Options from './Options.jsx';
import Select from './Select.jsx';

const CONTROL = 'rounded-lg border border-line bg-panel px-3 py-2 text-sm';

/**
 * @param {{
 *   filters: { keyword: string, priority: string },
 *   onChange: (filters: { keyword: string, priority: string }) => void,
 * }} props
 */
export default function TaskFilters({ filters, onChange }) {
  return (
    <search className="contents sm:flex sm:flex-1 sm:gap-3">
      <input
        type="search"
        aria-label="Görevlerde ara"
        placeholder="Başlık, açıklama veya kişi ara"
        value={filters.keyword}
        onChange={event => onChange({ ...filters, keyword: event.target.value })}
        className={`${CONTROL} basis-full hover:border-muted sm:max-w-xs sm:flex-1`}
      />
      <Select
        aria-label="Önceliğe göre filtrele"
        value={filters.priority}
        onChange={event => onChange({ ...filters, priority: event.target.value })}
        className={`${CONTROL} flex-1 hover:border-muted sm:flex-none`}
      >
        <option value="">Tüm öncelikler</option>
        <Options items={TASK_PRIORITIES} />
      </Select>
    </search>
  );
}
