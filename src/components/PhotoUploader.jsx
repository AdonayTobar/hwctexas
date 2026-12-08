// src/components/PhotoUploader.jsx
// Componente reutilizable para subir fotos con drag & drop
// Props:
//   entityType: 'property' | 'service'
//   entityId: UUID de la propiedad o servicio
//   photoType: 'main' | 'extra1' | 'extra2' (default: 'main')
//   label: texto opcional encima del uploader
//   existingPhoto: foto existente (para mostrar preview)
//   onUploadSuccess: callback que se ejecuta al subir correctamente
//   className: clases CSS adicionales

import { useRef, useState } from 'react';
import { usePhotoUpload } from '../hooks/usePhotoUpload';
import PhotoDisplay from './PhotoDisplay';

export default function PhotoUploader({
    entityType,
    entityId,
    photoType = 'main',
    label,
    existingPhoto,
    onUploadSuccess,
    onDelete,
    className = ''
}) {
    const inputRef = useRef(null);
    const { upload, status, progress, error } = usePhotoUpload();
    const [isDragging, setIsDragging] = useState(false);

    // Maneja cuando el usuario selecciona o arrastra un archivo
    const handleFile = async (file) => {
        if (!file) return;
        if (!entityId) {
            alert('Guarda primero la propiedad antes de subir una foto.');
            return;
        }
        try {
            const result = await upload({ file, entityType, entityId, photoType });
            if (onUploadSuccess) onUploadSuccess(result);
        } catch (e) {
            // El error ya está manejado dentro del hook
        }
    };

    // Maneja el evento de soltar un archivo (drag & drop)
    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
    };

    return (
        <div className={className}>
            {label && <label className="lbl">{label}</label>}

            <div
                onClick={() => inputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition min-h-[180px] flex items-center justify-center
          ${isDragging ? 'border-sky-500 bg-sky-50' : 'border-slate-200 hover:border-sky-300'}`}
            >
                {/* Estado: Esperando (sin foto previa) */}
                {status === 'idle' && !existingPhoto && (
                    <div className="text-slate-400 text-sm py-8">
                        <p className="text-4xl mb-2">📸</p>
                        <p className="font-semibold">Arrastra una foto aquí</p>
                        <p className="text-xs mt-1">o haz clic para seleccionar</p>
                    </div>
                )}

                {/* Estado: Esperando (con foto previa) */}
                {status === 'idle' && existingPhoto && (
                    <div className="w-full relative">
                        <PhotoDisplay photo={existingPhoto} size="original" className="w-full h-40 mb-2" />
                        {onDelete && (
                            <button
                                onClick={(e) => { e.stopPropagation(); onDelete(); }}
                                className="absolute top-2 right-2 bg-rose-500 text-white rounded-full w-8 h-8 flex items-center justify-center shadow-lg hover:bg-rose-600 transition text-sm"
                                title="Eliminar foto"
                            >
                                🗑️
                            </button>
                        )}
                        <p className="text-xs text-slate-400">Haz clic en la foto para reemplazarla</p>
                    </div>
                )}

                {/* Estado: Comprimiendo imagen */}
                {status === 'compressing' && (
                    <div className="text-sky-600 text-sm font-bold py-8">
                        <div className="animate-spin inline-block w-6 h-6 border-2 border-sky-200 border-t-sky-600 rounded-full mb-2"></div>
                        <p>Comprimiendo imagen...</p>
                    </div>
                )}

                {/* Estado: Subiendo a Cloudflare */}
                {status === 'uploading' && (
                    <div className="text-sky-600 text-sm font-bold py-8 w-full max-w-xs">
                        <p className="mb-2">Subiendo foto... {progress}%</p>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-sky-500 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                        </div>
                    </div>
                )}

                {/* Estado: Éxito */}
                {status === 'success' && (
                    <div className="text-emerald-600 text-sm font-bold py-8">
                        <p className="text-3xl mb-1">✅</p>
                        <p>¡Foto subida correctamente!</p>
                    </div>
                )}

                {/* Estado: Error */}
                {error && status === 'error' && (
                    <div className="text-rose-600 text-sm font-bold py-8">
                        <p className="text-3xl mb-1">❌</p>
                        <p>{error}</p>
                    </div>
                )}

                {/* Input de archivo oculto */}
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files[0])}
                />
            </div>
        </div>
    );
}