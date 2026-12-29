export default function ImageModal({ src, onClose }) {
  if (!src) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <button
        type="button"
        className="absolute top-4 left-6 text-4xl text-white"
        onClick={onClose}
        aria-label="بند کریں"
      >
        ×
      </button>
      <img
        src={src}
        alt="درخواست"
        className="max-h-[85vh] max-w-[90vw] rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}
