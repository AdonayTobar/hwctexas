// src/hooks/usePhotoUpload.js
// Versión 2: Envía la foto comprimida a la Edge Function (upload-photo)

import { useState, useCallback } from 'react';
import imageCompression from 'browser-image-compression';
import { storageConfig } from '../config/storage';
import { supabase } from '../lib/supabase';

export function usePhotoUpload() {
    const [status, setStatus] = useState('idle');
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState(null);

    const compressImage = async (file, config) => {
        return await imageCompression(file, {
            maxSizeMB: config.maxSizeMB,
            maxWidthOrHeight: config.maxWidthOrHeight,
            initialQuality: config.initialQuality,
            fileType: config.fileType,
            useWebWorker: true,
        });
    };

    // Nueva función: envía el archivo directamente a la Edge Function
    const uploadToEdgeFunction = async (compressedFile, entityType, entityId, photoType, fileName) => {
        const { data, error } = await supabase.functions.invoke('upload-photo', {
            body: compressedFile,
            headers: {
                'x-entity-type': entityType,
                'x-entity-id': entityId,
                'x-photo-type': photoType,
                'x-file-name': fileName,
                'Content-Type': 'image/webp',
            },
        });
        if (error) {
            console.error('Error de la Edge Function:', error);
            throw new Error('Error al subir a la nube');
        }
        return data; // Devuelve { publicUrl, filePath }
    };

    // Función para guardar los metadatos (URLs) en Supabase
    const saveMetadata = async (entityType, entityId, photoType, thumbnailUrl, originalUrl, filePath, fileSizeKb) => {
        const isProperty = entityType === 'property';
        const table = isProperty ? 'property_photos' : 'service_photos';
        const foreignKey = isProperty ? 'property_id' : 'service_id';
        const conflictColumn = isProperty ? 'property_id' : 'service_id,photo_type';

        // Construimos los datos a guardar
        const payload = {
            [foreignKey]: entityId,
            thumbnail_url: thumbnailUrl,
            original_url: originalUrl,
            file_path: filePath,
            file_size_kb: fileSizeKb,
        };

        // Solo agregamos photo_type si es un servicio (la tabla de propiedades no tiene esa columna)
        if (!isProperty) {
            payload.photo_type = photoType;
        }

        const { data, error } = await supabase
            .from(table)
            .upsert(payload, { onConflict: conflictColumn })
            .select()
            .single();

        if (error) {
            console.error('Error detallado de Supabase:', error);
            throw new Error(`Error al guardar en base de datos: ${error.message}`);
        }
        return data;
    };

    const upload = useCallback(async ({ file, entityType, entityId, photoType = 'main' }) => {
        if (!file || !entityType || !entityId) return;

        try {
            setStatus('compressing');
            setProgress(0);
            setError(null);

            // 1. Comprimir ambas versiones
            const thumbnailFile = await compressImage(file, storageConfig.compression.thumbnail);
            const originalFile = await compressImage(file, storageConfig.compression.original);

            setStatus('uploading');

            const timestamp = Date.now();
            const thumbFileName = `${photoType}-thumbnail-${timestamp}.webp`;
            const origFileName = `${photoType}-original-${timestamp}.webp`;

            // 2. Subir thumbnail
            const thumbResult = await uploadToEdgeFunction(thumbnailFile, entityType, entityId, photoType, thumbFileName);
            setProgress(50);

            // 3. Subir original
            const origResult = await uploadToEdgeFunction(originalFile, entityType, entityId, photoType, origFileName);
            setProgress(100);

            // 4. Guardar metadatos en Supabase
            const photoRecord = await saveMetadata(
                entityType, entityId, photoType,
                thumbResult.publicUrl, origResult.publicUrl,
                origResult.filePath,
                Math.round(originalFile.size / 1024)
            );

            setStatus('success');
            return photoRecord;
        } catch (err) {
            console.error('Error en subida de foto:', err);
            setError(err.message || 'Error desconocido');
            setStatus('error');
            throw err;
        }
    }, []);

    return { upload, status, progress, error };
}