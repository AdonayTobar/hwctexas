// src/components/PhotoModal.jsx
// Modal que muestra la foto en pantalla completa

export default function PhotoModal({ photoUrl, onClose }) {
    if (!photoUrl) return null;

    return (
        <div
            className="fixed inset-0 z-[110] bg-black/90 flex items-center justify-center p-4"
            onClick={onClose}
        >
            {/* Botón de cerrar */}
            <button
                className="absolute top-4 right-4 text-white text-3xl hover:text-sky-400 transition"
                onClick={onClose}
            >
                ✕
            </button>

            {/* La foto grande. Al hacerle clic no se cierra (solo se cierra al clickear el fondo negro) */}
            <img
                src={photoUrl}
                alt="Foto ampliada"
                className="max-w-full max-h-full object-contain rounded-xl shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            />
        </div>
    );
}