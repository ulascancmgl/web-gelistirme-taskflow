import { expect, test, vi } from 'vitest';
import { createTaskStore, STORAGE_KEY } from '../src/services/taskStore.js';

const input = { title: 'Çökmeyi düzelt', description: 'Giriş ekranı', priority: 'high', status: 'pending', assignee: ' Elif ' };
const open = () => createTaskStore(() => window.localStorage);

test('eklenen görev yeni açılan panoda da bulunur', () => {
  expect(open().add(input)).toBe(true);

  const [task] = open().getSnapshot().tasks;
  expect(task).toMatchObject({ ...input, assignee: 'Elif' });
  expect(task.id).toBeTruthy();
});

test('güncelleme yalnızca verilen alanı değiştirir', () => {
  const store = open();
  store.add(input);
  store.add({ ...input, title: 'Diğer görev' });
  const [before, other] = store.getSnapshot().tasks;

  expect(store.update(before.id, { status: 'completed' })).toBe(true);

  const [after, untouched] = open().getSnapshot().tasks;
  expect(after).toEqual({ ...before, status: 'completed', updatedAt: after.updatedAt });
  expect(untouched).toEqual(other);
});

test('silinen görev depodan kalkar, tekrar silmek hata vermez', () => {
  const store = open();
  store.add(input);
  const [{ id }] = store.getSnapshot().tasks;

  expect(store.remove(id)).toBe(true);
  expect(store.remove(id)).toBe(true);
  expect(open().getSnapshot().tasks).toEqual([]);
});

test('geçersiz görev kaydedilmez', () => {
  const store = open();
  expect(() => store.add({ ...input, title: '  a  ' })).toThrow(TypeError);
  expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
});

test('iki sekmenin değişiklikleri birbirini ezmez', () => {
  const first = open();
  const second = open();
  first.add({ ...input, title: 'Birinci sekme' });
  second.add({ ...input, title: 'İkinci sekme' });

  expect(open().getSnapshot().tasks.map(task => task.title)).toEqual(['Birinci sekme', 'İkinci sekme']);
});

test('başka sekmedeki değişiklik açık panoya yansır', () => {
  const store = open();
  const listener = vi.fn();
  const unsubscribe = store.subscribe(listener);
  open().add(input);
  window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));

  expect(store.getSnapshot().tasks).toHaveLength(1);
  unsubscribe();
  listener.mockClear();
  window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
  expect(listener).not.toHaveBeenCalled();
});

test('başka sekmede silinen görevin güncellenmesi bildirilir', () => {
  const store = open();
  store.add(input);
  const [{ id }] = store.getSnapshot().tasks;
  open().remove(id);

  expect(store.update(id, { status: 'completed' })).toBe(false);
  expect(store.getSnapshot()).toMatchObject({ tasks: [], error: expect.stringContaining('bulunamadı') });
});

test.each(['{bozuk', '{"a":1}', '[{"id":"1","title":"Eksik alan"}]', '[null]'])(
  'okunamayan veri (%s) silinmez, yedeklenir',
  raw => {
    window.localStorage.setItem(STORAGE_KEY, raw);
    const { tasks, error } = open().getSnapshot();

    expect(tasks).toEqual([]);
    expect(error).toContain('yedeklendi');
    const backup = Object.keys(window.localStorage).find(key => key.startsWith(`${STORAGE_KEY}.yedek-`));
    expect(window.localStorage.getItem(backup)).toBe(raw);
  },
);

test('depo doluysa hata bildirilir ve liste değişmez', () => {
  const full = {
    getItem: () => null,
    setItem: () => {
      throw new DOMException('dolu', 'QuotaExceededError');
    },
  };
  const store = createTaskStore(() => full);

  expect(store.add(input)).toBe(false);
  expect(store.getSnapshot()).toMatchObject({ tasks: [], error: expect.stringContaining('kaydedilemedi') });
});

test('depo engelliyse uygulama çökmez', () => {
  const store = createTaskStore(() => {
    throw new DOMException('engelli', 'SecurityError');
  });
  expect(store.getSnapshot().error).toContain('erişilemiyor');
});
