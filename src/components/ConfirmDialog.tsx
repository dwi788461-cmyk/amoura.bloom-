import { X } from 'lucide-react';

interface ConfirmDialogProps {
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  title,
  description,
  confirmLabel = 'Hapus',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 bg-dark-brown/45 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 no-print"
    >
      <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl border border-soft-beige overflow-hidden animate-fade">
        <div className="p-6 pb-4 flex items-start justify-between gap-4">
          <h3 className="font-serif text-xl font-semibold text-dark-brown">
            {title}
          </h3>
          <button
            type="button"
            aria-label="Tutup dialog"
            onClick={onCancel}
            className="p-1.5 rounded-full hover:bg-cream text-muted-brown cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 pb-6 space-y-5">
          <p className="text-sm text-muted-brown leading-relaxed">{description}</p>
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-xl border border-soft-beige text-sm font-medium text-dark-brown hover:bg-cream transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="px-5 py-2 rounded-xl bg-rose-700 text-white text-sm font-medium hover:bg-rose-800 transition cursor-pointer"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
