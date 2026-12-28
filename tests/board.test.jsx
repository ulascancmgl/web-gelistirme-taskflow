import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import App from '../src/App.jsx';
import { createTaskStore } from '../src/services/taskStore.js';

const sample = { title: 'Çökmeyi düzelt', description: 'Giriş ekranı', priority: 'high', status: 'pending', assignee: null };

function openBoard(...tasks) {
  const store = createTaskStore(() => window.localStorage);
  tasks.forEach(task => store.add({ ...sample, ...task }));
  render(<App store={store} />);
  return { user: userEvent.setup(), store };
}
const column = name => within(screen.getByRole('region', { name }));

test('boş pano üç durum sütununu sırayla gösterir', () => {
  openBoard();
  const columns = screen.getAllByRole('heading', { level: 2 }).map(heading => heading.textContent);
  expect(columns).toEqual(['Bekliyor', 'Devam ediyor', 'Tamamlandı']);
  expect(screen.getAllByText('Bu sütunda görev yok.')).toHaveLength(3);
});

test('formdan görev eklenir ve listelenir', async () => {
  const { user } = openBoard();
  await user.click(screen.getByRole('button', { name: 'Yeni görev' }));
  await user.type(screen.getByLabelText('Başlık'), 'Bildirimleri ekle');
  await user.type(screen.getByLabelText('Açıklama'), 'Görev atanınca bildirim gönder');
  await user.selectOptions(screen.getByLabelText('Durum'), 'Devam ediyor');
  await user.click(screen.getByRole('button', { name: 'Ekle' }));

  expect(column('Devam ediyor').getByRole('heading', { name: 'Bildirimleri ekle' })).toBeInTheDocument();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Görev eklendi');
});

test('eksik form kaydedilmez, hatalar gösterilir ve ilk hatalı alana gidilir', async () => {
  const { user, store } = openBoard();
  await user.click(screen.getByRole('button', { name: 'Yeni görev' }));
  await user.click(screen.getByRole('button', { name: 'Ekle' }));

  const title = screen.getByLabelText('Başlık');
  expect(title).toHaveAccessibleDescription('Başlık 3-120 karakter olmalıdır.');
  expect(title).toHaveFocus();
  expect(screen.getByLabelText('Açıklama')).toBeInvalid();
  expect(store.getSnapshot().tasks).toHaveLength(0);
});

test('görev düzenlenir', async () => {
  const { user } = openBoard({});
  await user.click(screen.getByRole('button', { name: 'Düzenle: Çökmeyi düzelt' }));
  const title = screen.getByLabelText('Başlık');
  expect(title).toHaveValue('Çökmeyi düzelt');
  await user.clear(title);
  await user.type(title, 'Yeni başlık');
  await user.click(screen.getByRole('button', { name: 'Kaydet' }));

  expect(screen.getByRole('heading', { name: 'Yeni başlık' })).toBeInTheDocument();
  expect(screen.queryByText('Çökmeyi düzelt')).not.toBeInTheDocument();
});

test('durum karttan değişir ve odak kartla birlikte taşınır', async () => {
  const { user } = openBoard({});
  await user.selectOptions(screen.getByLabelText('Durum: Çökmeyi düzelt'), 'Tamamlandı');

  expect(column('Tamamlandı').getByLabelText('Durum: Çökmeyi düzelt')).toHaveFocus();
  expect(column('Bekliyor').getByText('Bu sütunda görev yok.')).toBeInTheDocument();
});

test('görev ancak onaydan sonra silinir', async () => {
  const { user } = openBoard({});
  await user.click(screen.getByRole('button', { name: 'Sil: Çökmeyi düzelt' }));
  await user.click(screen.getByRole('button', { name: 'Vazgeç' }));
  expect(screen.getByRole('heading', { name: 'Çökmeyi düzelt' })).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Sil: Çökmeyi düzelt' }));
  await user.click(screen.getByRole('button', { name: 'Sil' }));
  expect(screen.queryByRole('heading', { name: 'Çökmeyi düzelt' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Yeni görev' })).toHaveFocus();
});

test('sütunda yüksek öncelikli görevler üsttedir', () => {
  openBoard({ title: 'Düşük', priority: 'low' }, { title: 'Yüksek iş' }, { title: 'Orta iş', priority: 'medium' });
  const titles = screen.getAllByRole('heading', { level: 3 }).map(heading => heading.textContent);
  expect(titles).toEqual(['Yüksek iş', 'Orta iş', 'Düşük']);
});

test('arama panoyu daraltır, temizlenince tüm görevler döner', async () => {
  const { user } = openBoard({}, { title: 'Tema ekle', priority: 'low' });
  await user.type(screen.getByRole('searchbox', { name: 'Görevlerde ara' }), 'tema');

  expect(screen.getByText('2 görevden 1 tanesi gösteriliyor')).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Çökmeyi düzelt' })).not.toBeInTheDocument();
  expect(screen.getAllByText('Filtreye uyan görev yok.')).toHaveLength(2);

  await user.click(screen.getByRole('button', { name: 'Filtreleri temizle' }));
  expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2);
});

test('filtre açıkken eklenen görev gizli kalmaz', async () => {
  const { user } = openBoard({});
  await user.type(screen.getByRole('searchbox', { name: 'Görevlerde ara' }), 'çökme');
  await user.click(screen.getByRole('button', { name: 'Yeni görev' }));
  await user.type(screen.getByLabelText('Başlık'), 'Tema ekle');
  await user.type(screen.getByLabelText('Açıklama'), 'Koyu tema');
  await user.click(screen.getByRole('button', { name: 'Ekle' }));

  expect(screen.getByRole('heading', { name: 'Tema ekle' })).toBeInTheDocument();
});
