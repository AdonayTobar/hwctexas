// src/components/PhotoDisplay.jsx
// Muestra una foto o un placeholder si no hay

export default function PhotoDisplay({ photo, size = 'thumbnail', className = '', onClick }) {
    if (!photo) {
        // Si no hay foto, mostramos un placeholder
        return (
            <div className={`bg-slate-100 rounded-xl flex items-center justify-center text-slate-300 ${className}`}>
                <span className="text-3xl">📷</span>
            </div>
        );
    }

    // Si hay foto, mostramos la versión thumbnail o original según el parámetro
    const url = size === 'thumbnail' ? photo.thumbnail_url : photo.original_url;

    return (
        <img
            src={url}
            alt="Foto de propiedad"
            className={`rounded-xl object-cover ${className}`}
            onClick={onClick}
        />
    );
}