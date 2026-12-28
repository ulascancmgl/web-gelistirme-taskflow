import { isTask, normalizeTaskInput, validateTaskInput } from '../utils/taskValidation.js';

export const STORAGE_KEY = 'taskflow.tasks';

const MESSAGES = {
  corrupt: 'Kayıtlı görevler okunamadı. Eski veri tarayıcıda yedeklendi ve boş bir pano açıldı.',
  unavailable: 'Tarayıcı deposuna erişilemiyor. Görevler kaydedilemez.',
  write: 'Değişiklik kaydedilemedi. Tarayıcı deposu dolu veya kapalı olabilir.',
  missing: 'Görev bulunamadı. Başka bir sekmede silinmiş olabilir.',
};

function parseTasks(raw) {
  if (raw === null) return [];
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) && value.every(isTask) ? value : null;
  } catch {
    return null;
  }
}

/**
 * Görevleri LocalStorage'da tutar. Her değişiklik deponun en güncel hâli üzerine yazılır; böylece açık olan
 * başka bir sekmenin eklediği görevler kaybolmaz.
 *
 * @param {() => Storage} getStorage Tarayıcı depoyu engellediğinde hata fırlatabildiği için işlev olarak alınır
 */
export function createTaskStore(getStorage) {
  const listeners = new Set();
  /** @type {{ tasks: import('../interfaces/task.js').Task[], error: string | null }} */
  let snapshot = { tasks: [], error: null };

  function publish(next) {
    snapshot = { ...snapshot, ...next };
    listeners.forEach(listener => listener());
  }

  /** @returns {{ tasks: import('../interfaces/task.js').Task[], error: string | null }} */
  function read() {
    const storage = getStorage();
    const raw = storage.getItem(STORAGE_KEY);
    const tasks = parseTasks(raw);
    if (tasks) return { tasks, error: null };

    // Bozuk veri silinmeden önce yedeklenir; yedek alınamazsa asıl veriye dokunulmaz.
    storage.setItem(`${STORAGE_KEY}.yedek-${Date.now()}`, raw);
    storage.removeItem(STORAGE_KEY);
    return { tasks: [], error: MESSAGES.corrupt };
  }

  function reload() {
    try {
      publish(read());
    } catch {
      publish({ error: MESSAGES.unavailable });
    }
  }

  /** @returns {boolean} Değişikliğin kaydedilip kaydedilmediği */
  function change(apply) {
    try {
      const current = read();
      const tasks = apply(current.tasks);
      if (!tasks) {
        publish({ tasks: current.tasks, error: MESSAGES.missing });
        return false;
      }
      getStorage().setItem(STORAGE_KEY, JSON.stringify(tasks));
      publish({ tasks, error: current.error });
      return true;
    } catch {
      publish({ error: MESSAGES.write });
      return false;
    }
  }

  function requireValid(input) {
    const normalized = normalizeTaskInput(input);
    const errors = validateTaskInput(normalized);
    if (Object.keys(errors).length > 0) throw new TypeError(Object.values(errors).join(' '));
    return normalized;
  }

  function onStorage(event) {
    // `key`, depo tümüyle temizlendiğinde null gelir.
    if (event.key === STORAGE_KEY || event.key === null) reload();
  }

  reload();

  return {
    getSnapshot: () => snapshot,

    subscribe(listener) {
      if (listeners.size === 0) window.addEventListener('storage', onStorage);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener('storage', onStorage);
      };
    },

    /** @param {import('../interfaces/task.js').TaskInput} input */
    add(input) {
      const now = new Date().toISOString();
      const task = { ...requireValid(input), id: crypto.randomUUID(), createdAt: now, updatedAt: now };
      return change(tasks => [...tasks, task]);
    },

    /** @param {string} id @param {Partial<import('../interfaces/task.js').TaskInput>} changes */
    update(id, changes) {
      const updatedAt = new Date().toISOString();
      return change(tasks => {
        const existing = tasks.find(task => task.id === id);
        if (!existing) return null;
        const updated = { ...existing, ...requireValid({ ...existing, ...changes }), updatedAt };
        return tasks.map(task => (task === existing ? updated : task));
      });
    },

    /** Zaten silinmiş bir görevi silmek hata değildir. @param {string} id */
    remove: id => change(tasks => tasks.filter(task => task.id !== id)),

    dismissError: () => publish({ error: null }),
  };
}
