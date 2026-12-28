import { expect, test } from 'vitest';
import { filterTasks } from '../src/utils/taskQuery.js';

const tasks = [
  { title: 'Işık temasını ekle', description: 'Ayarlar ekranı', priority: 'low', assignee: 'Çağrı' },
  { title: 'İndirme hatası', description: 'Dosya inmiyor', priority: 'high', assignee: null },
];
const titles = filters => filterTasks(tasks, { keyword: '', priority: '', ...filters }).map(task => task.title);

test.each([
  ['isik', ['Işık temasını ekle']],
  ['IŞIK', ['Işık temasını ekle']],
  ['indirme', ['İndirme hatası']],
  ['INDIRME', ['İndirme hatası']],
  ['cagri', ['Işık temasını ekle']],
  ['  dosya ', ['İndirme hatası']],
  ['yok böyle bir şey', []],
  ['', ['Işık temasını ekle', 'İndirme hatası']],
])('"%s" araması', (keyword, expected) => {
  expect(titles({ keyword })).toEqual(expected);
});

test('öncelik ve arama birlikte uygulanır', () => {
  expect(titles({ priority: 'high' })).toEqual(['İndirme hatası']);
  expect(titles({ priority: 'high', keyword: 'ışık' })).toEqual([]);
});
