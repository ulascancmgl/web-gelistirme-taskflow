export default function Header() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-baseline gap-x-3 px-4 py-5">
        <h1 className="text-2xl font-bold text-brand">TaskFlow Panel</h1>
        <p className="text-sm text-muted">Mobil uygulama ekibinin görev panosu</p>
      </div>
    </header>
  );
}
