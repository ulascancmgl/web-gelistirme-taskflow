import Header from './components/Header.jsx';
import BoardPage from './pages/BoardPage.jsx';

/** @param {{ store: ReturnType<typeof import('./services/taskStore.js').createTaskStore> }} props */
export default function App({ store }) {
  return (
    <div className="min-h-screen bg-surface text-gray-200">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <BoardPage store={store} />
      </main>
    </div>
  );
}
