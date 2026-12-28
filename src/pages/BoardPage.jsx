import { useEffect, useRef, useState } from 'react';
import Button from '../components/Button.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Modal from '../components/Modal.jsx';
import TaskColumn from '../components/TaskColumn.jsx';
import TaskFilters from '../components/TaskFilters.jsx';
import TaskForm from '../components/TaskForm.jsx';
import { useTasks } from '../hooks/useTasks.js';
import { TASK_STATUSES } from '../interfaces/task.js';
import { ADD_BUTTON_ID, statusControlId } from '../utils/controlIds.js';
import { filterTasks, sortTasks } from '../utils/taskQuery.js';

const NO_FILTERS = { keyword: '', priority: '' };

/** @param {{ store: ReturnType<typeof import('../services/taskStore.js').createTaskStore> }} props */
export default function BoardPage({ store }) {
  const { tasks, error } = useTasks(store);
  /** @type {[null | { type: 'add' } | { type: 'edit' | 'delete', task: import('../interfaces/task.js').Task }, Function]} */
  const [dialog, setDialog] = useState(null);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [notice, setNotice] = useState('');
  const focusId = useRef(null);

  // Kart taşınınca veya silinince odaktaki düğme kaybolur; klavye kullanıcısı yerini yitirmesin.
  useEffect(() => {
    if (!focusId.current) return;
    document.getElementById(focusId.current)?.focus();
    focusId.current = null;
  });

  function openDialog(next) {
    store.dismissError();
    setDialog(next);
  }

  function saved(message, focusTarget = null) {
    focusId.current = focusTarget;
    setNotice(message);
    setDialog(null);
  }

  function handleSubmit(input) {
    if (dialog.type === 'add') {
      if (store.add(input)) {
        // Yeni görev, açık bir filtre yüzünden gizli kalmasın.
        setFilters(NO_FILTERS);
        saved(`Görev eklendi: ${input.title}`);
      }
    } else if (store.update(dialog.task.id, input)) {
      saved(`Görev güncellendi: ${input.title}`, statusControlId(dialog.task.id));
    }
  }

  function handleDelete() {
    if (store.remove(dialog.task.id)) saved(`Görev silindi: ${dialog.task.title}`, ADD_BUTTON_ID);
  }

  function handleStatusChange(task, status) {
    if (store.update(task.id, { status })) {
      const { label } = TASK_STATUSES.find(({ value }) => value === status);
      saved(`${task.title}: ${label}`, statusControlId(task.id));
    }
  }

  const closeDialog = () => setDialog(null);
  const visible = sortTasks(filterTasks(tasks, filters));
  const isFiltered = filters.keyword.trim() !== '' || filters.priority !== '';

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <TaskFilters filters={filters} onChange={setFilters} />
        <Button id={ADD_BUTTON_ID} variant="primary" onClick={() => openDialog({ type: 'add' })}>
          Yeni görev
        </Button>
      </div>

      <div className="mb-6 flex min-h-5 items-center gap-3 text-sm text-muted">
        <p>{isFiltered ? `${tasks.length} görevden ${visible.length} tanesi gösteriliyor` : `Toplam ${tasks.length} görev`}</p>
        {isFiltered && (
          <button type="button" onClick={() => setFilters(NO_FILTERS)} className="cursor-pointer underline">
            Filtreleri temizle
          </button>
        )}
      </div>

      <p role="status" className="sr-only">
        {notice}
      </p>
      {error && !dialog && <ErrorMessage message={error} onDismiss={store.dismissError} />}

      <div className="grid items-start gap-4 md:grid-cols-3">
        {TASK_STATUSES.map(({ value, label }) => (
          <TaskColumn
            key={value}
            title={label}
            tasks={visible.filter(task => task.status === value)}
            emptyText={isFiltered ? 'Filtreye uyan görev yok.' : 'Bu sütunda görev yok.'}
            onStatusChange={handleStatusChange}
            onEdit={task => openDialog({ type: 'edit', task })}
            onDelete={task => openDialog({ type: 'delete', task })}
          />
        ))}
      </div>

      {(dialog?.type === 'add' || dialog?.type === 'edit') && (
        <Modal title={dialog.type === 'add' ? 'Yeni görev' : 'Görevi düzenle'} onClose={closeDialog}>
          {error && <ErrorMessage message={error} />}
          <TaskForm task={dialog.task} onSubmit={handleSubmit} onCancel={closeDialog} />
        </Modal>
      )}
      {dialog?.type === 'delete' && (
        <Modal title="Görev silinsin mi?" onClose={closeDialog}>
          {error && <ErrorMessage message={error} />}
          <p className="mb-6 text-sm wrap-anywhere">
            <strong>{dialog.task.title}</strong> kalıcı olarak silinecek.
          </p>
          <div className="flex justify-end gap-3">
            <Button onClick={closeDialog}>Vazgeç</Button>
            <Button variant="danger" onClick={handleDelete}>
              Sil
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
