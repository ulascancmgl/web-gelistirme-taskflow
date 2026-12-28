/** Tarayıcının kenara yapışan oku yerine, boşluğu her yerde aynı olan kendi okumuzu kullanır. */
export default function Select({ className = '', ...props }) {
  return <select className={`select-arrow cursor-pointer appearance-none pr-9 ${className}`} {...props} />;
}
