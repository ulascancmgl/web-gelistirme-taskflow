import { useId } from 'react';

const CONTROL =
  'w-full rounded-lg border border-line bg-surface px-3 py-2 text-gray-200 aria-invalid:border-red-500';

/** Etiketi, hata mesajı ve erişilebilirlik bağlantılarıyla tek bir form alanı. */
export default function FormField({ as: Control = 'input', label, error, ...props }) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <Control
        id={id}
        className={CONTROL}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && (
        <p id={errorId} className="mt-1 text-sm text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
