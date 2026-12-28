const VARIANTS = {
  primary: 'bg-brand font-semibold text-surface hover:bg-green-400',
  secondary: 'border border-line hover:bg-line',
  danger: 'bg-red-700 font-semibold text-white hover:bg-red-600',
};

export default function Button({ variant = 'secondary', type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={`cursor-pointer rounded-lg px-4 py-2 text-sm transition-colors ${VARIANTS[variant]}`}
      {...props}
    />
  );
}
