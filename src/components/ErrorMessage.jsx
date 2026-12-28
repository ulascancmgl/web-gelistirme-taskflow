export default function ErrorMessage({ message, onDismiss }) {
  return (
    <div
      role="alert"
      className="mb-4 flex items-center justify-between gap-4 rounded-lg border border-red-800 bg-red-950 px-4 py-3 text-sm text-red-100"
    >
      <p>{message}</p>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className="cursor-pointer underline">
          Kapat
        </button>
      )}
    </div>
  );
}
