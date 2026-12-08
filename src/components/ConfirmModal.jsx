// src/components/ConfirmModal.jsx
// Modal reutilizable de confirmación (sí/no)

export default function ConfirmModal({ isOpen, onClose, onConfirm, title, message, confirmText, cancelText }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[115] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative bg-white rounded-3xl p-6 max-w-sm w-full pop shadow-2xl text-center">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-100 flex items-center justify-center text-2xl mb-3">🗑️</div>
                <h3 className="font-extrabold text-lg">{title}</h3>
                <p className="text-slate-500 text-sm mt-2">{message}</p>
                <div className="flex gap-3 mt-6">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 font-semibold text-sm hover:bg-slate-50 transition"
                    >
                        {cancelText}
                    </button>
                    <button
                        onClick={onConfirm}
                        className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold px-4 py-2.5 rounded-xl shadow transition active:scale-95"
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}