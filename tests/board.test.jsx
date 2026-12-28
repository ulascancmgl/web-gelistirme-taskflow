import { render, screen, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import App from '../src/App.jsx';
import BoardPage from '../src/pages/BoardPage.jsx';

test('boş pano üç durum sütununu sırayla gösterir', () => {
  render(<App />);

  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('TaskFlow Panel');
  const columns = screen.getAllByRole('heading', { level: 2 }).map(heading => heading.textContent);
  expect(columns).toEqual(['Bekliyor', 'Devam ediyor', 'Tamamlandı']);
  expect(screen.getAllByText('Bu sütunda görev yok.')).toHaveLength(3);
});

test('görev yalnızca kendi durumunun sütununda görünür', () => {
  render(<BoardPage tasks={[{ id: '1', title: 'Çökmeyi düzelt', status: 'in_progress' }]} />);

  const column = screen.getByRole('region', { name: 'Devam ediyor' });
  expect(within(column).getByText('Çökmeyi düzelt')).toBeInTheDocument();
  expect(screen.getAllByText('Çökmeyi düzelt')).toHaveLength(1);
});
