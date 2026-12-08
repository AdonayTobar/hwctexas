// src/config/storage.js
// ============================================
// Configuración central de almacenamiento de fotos.
// Modificar este archivo para cambiar bucket, tamaños,
// formatos o límites sin tocar el resto del código.
// ============================================

export const storageConfig = {
    // Credenciales de Cloudflare R2 (leídas del archivo .env.local)
    r2: {
        accountId: import.meta.env.VITE_R2_ACCOUNT_ID,
        accessKeyId: import.meta.env.VITE_R2_ACCESS_KEY_ID,
        secretAccessKey: import.meta.env.VITE_R2_SECRET_ACCESS_KEY,
        bucketName: import.meta.env.VITE_R2_BUCKET_NAME || 'limpiezas-fotos',
        publicUrl: import.meta.env.VITE_R2_PUBLIC_URL,
        // Endpoint para generar URLs firmadas (lo usa la Edge Function)
        endpoint: `https://${import.meta.env.VITE_R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    },

    // Configuración de compresión de imágenes
    // Se usa la librería browser-image-compression
    compression: {
        // Thumbnail: versión miniatura para listas y vista rápida
        thumbnail: {
            maxSizeMB: 0.02,          // 20 KB máximo
            maxWidthOrHeight: 200,    // 200 píxeles de ancho/alto máximo
            initialQuality: 0.6,      // Calidad de compresión (0 a 1)
            fileType: 'image/webp',   // Formato de salida: WebP (más ligero que JPG)
        },
        // Original: versión optimizada para vista detallada
        original: {
            maxSizeMB: 0.20,          // 200 KB máximo
            maxWidthOrHeight: 1280,   // 1280 píxeles de ancho/alto máximo
            initialQuality: 0.75,     // Calidad de compresión (0 a 1)
            fileType: 'image/webp',   // Formato de salida: WebP
        },
    },

    // Límites por entidad — centralizados para poder cambiarlos en un solo lugar.
    // property: 1 foto fija (no hay planes de agregar más).
    // service: hasta 3 (main + extra1 + extra2). Actualmente solo se usa 'main'.
    limits: {
        property: { maxPhotos: 1, photoTypes: ['main'] },
        service: { maxPhotos: 3, photoTypes: ['main', 'extra1', 'extra2'] },
    },

    // Prefijos de ruta en R2 para organizar las carpetas
    // Ej: properties/uuid-del-prop/main-thumbnail-123456.webp
    pathPrefixes: {
        property: 'properties',
        service: 'services',
    },

    // URL de la Edge Function de Supabase que genera las URLs firmadas
    // La crearemos en el siguiente paso
    edgeFunctionUrl: `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/get-upload-url`,
};