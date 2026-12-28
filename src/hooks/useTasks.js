import { useSyncExternalStore } from 'react';

/** @param {ReturnType<typeof import('../services/taskStore.js').createTaskStore>} store */
export function useTasks(store) {
  return useSyncExternalStore(store.subscribe, store.getSnapshot);
}
