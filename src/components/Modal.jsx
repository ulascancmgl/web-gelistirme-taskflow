import { useId, useLayoutEffect, useRef } from 'react';

/** Odağı içeride tutan ve Esc ile kapanan yerel `<dialog>` penceresi. */
export default function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  const headingId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function handleClose() {
    // StrictMode pencereyi kapatıp yeniden açar; o sırada gelen gecikmiş olay yok sayılır.
    if (ref.current && !ref.current.open) onClose();
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={headingId}
      onClose={handleClose}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-line bg-panel p-6 text-gray-200 backdrop:bg-black/70"
    >
      <h2 id={headingId} className="mb-4 text-lg font-semibold">
        {title}
      </h2>
      {children}
    </dialog>
  );
}
