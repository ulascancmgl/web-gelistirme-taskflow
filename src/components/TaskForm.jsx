import { useState } from 'react';
import { TASK_LIMITS, TASK_PRIORITIES, TASK_STATUSES } from '../interfaces/task.js';
import { normalizeTaskInput, validateTaskInput } from '../utils/taskValidation.js';
import Button from './Button.jsx';
import FormField from './FormField.jsx';
import Options from './Options.jsx';
import Select from './Select.jsx';

const EMPTY = { title: '', description: '', priority: 'medium', status: 'pending', assignee: '' };

/**
 * Ekleme ve güncelleme için ortak form.
 * @param {{
 *   task?: import('../interfaces/task.js').Task,
 *   onSubmit: (input: import('../interfaces/task.js').TaskInput) => void,
 *   onCancel: () => void,
 * }} props
 */
export default function TaskForm({ task, onSubmit, onCancel }) {
  const [errors, setErrors] = useState({});
  const initial = task ?? EMPTY;

  function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const input = normalizeTaskInput(Object.fromEntries(new FormData(form)));
    const found = validateTaskInput(input);
    setErrors(found);

    const [firstInvalid] = Object.keys(found);
    if (firstInvalid) form.elements.namedItem(firstInvalid).focus();
    else onSubmit(input);
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      <FormField
        label="Başlık"
        name="title"
        defaultValue={initial.title}
        maxLength={TASK_LIMITS.title.max}
        error={errors.title}
        required
        autoFocus
      />
      <FormField
        as="textarea"
        label="Açıklama"
        name="description"
        rows={4}
        defaultValue={initial.description}
        maxLength={TASK_LIMITS.description.max}
        error={errors.description}
        required
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField as={Select} label="Öncelik" name="priority" defaultValue={initial.priority} error={errors.priority}>
          <Options items={TASK_PRIORITIES} />
        </FormField>
        <FormField as={Select} label="Durum" name="status" defaultValue={initial.status} error={errors.status}>
          <Options items={TASK_STATUSES} />
        </FormField>
      </div>
      <FormField
        label="Atanan kişi (isteğe bağlı)"
        name="assignee"
        defaultValue={initial.assignee ?? ''}
        maxLength={TASK_LIMITS.assignee.max}
        error={errors.assignee}
        autoComplete="off"
      />
      <div className="flex justify-end gap-3 pt-2">
        <Button onClick={onCancel}>Vazgeç</Button>
        <Button type="submit" variant="primary">
          {task ? 'Kaydet' : 'Ekle'}
        </Button>
      </div>
    </form>
  );
}
