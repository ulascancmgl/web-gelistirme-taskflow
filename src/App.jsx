import Header from './components/Header.jsx';
import BoardPage from './pages/BoardPage.jsx';

export default function App() {
  return (
    <div className="min-h-screen bg-surface text-gray-200">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <BoardPage />
      </main>
    </div>
  );
}
