/**
 * db.js - IndexedDB Helper for Storing Large Image Data
 * 
 * LocalStorage has a strict 5MB quota across all keys.
 * Storing large Base64-encoded images from file uploads in LocalStorage
 * can quickly exceed that quota. We use browser IndexedDB for file uploads,
 * storing only an image ID reference in LocalStorage.
 */

const CarShopDB = (function() {
    const DB_NAME = 'CarOnlineShopDB';
    const DB_VERSION = 1;
    const STORE_NAME = 'uploaded_images';
    let dbInstance = null;

    // Open or create the IndexedDB database
    function openDB() {
        return new Promise((resolve, reject) => {
            if (dbInstance) {
                resolve(dbInstance);
                return;
            }

            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onupgradeneeded = function(event) {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                }
            };

            request.onsuccess = function(event) {
                dbInstance = event.target.result;
                resolve(dbInstance);
            };

            request.onerror = function(event) {
                console.error('IndexedDB Error:', event.target.error);
                reject(event.target.error);
            };
        });
    }

    // Save an image data URL (Base64) and return a unique ID
    async function saveImage(dataUrl) {
        try {
            const db = await openDB();
            const id = 'img_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
            return new Promise((resolve, reject) => {
                const transaction = db.transaction([STORE_NAME], 'readwrite');
                const store = transaction.objectStore(STORE_NAME);
                const request = store.put({ id: id, data: dataUrl, createdAt: new Date().toISOString() });

                request.onsuccess = () => resolve(id);
                request.onerror = (e) => reject(e.target.error);
            });
        } catch (err) {
            console.error('Failed to save image in IndexedDB:', err);
            // Fallback: return dataUrl itself if IndexedDB is blocked in some sandboxes
            return dataUrl;
        }
    }

    // Retrieve an image by its ID. If it is already a full URL or data URI, return as-is.
    async function getImage(idOrUrl) {
        if (!idOrUrl) return getFallbackImage('Car');
        if (idOrUrl.startsWith('http://') || idOrUrl.startsWith('https://') || idOrUrl.startsWith('data:image/')) {
            return idOrUrl;
        }

        try {
            const db = await openDB();
            return new Promise((resolve) => {
                const transaction = db.transaction([STORE_NAME], 'readonly');
                const store = transaction.objectStore(STORE_NAME);
                const request = store.get(idOrUrl);

                request.onsuccess = (e) => {
                    if (e.target.result && e.target.result.data) {
                        resolve(e.target.result.data);
                    } else {
                        resolve(getFallbackImage('Car'));
                    }
                };
                request.onerror = () => resolve(getFallbackImage('Car'));
            });
        } catch (e) {
            return getFallbackImage('Car');
        }
    }

    // Delete an image by ID
    async function deleteImage(id) {
        if (!id || id.startsWith('http') || id.startsWith('data:')) return;
        try {
            const db = await openDB();
            const transaction = db.transaction([STORE_NAME], 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            store.delete(id);
        } catch (e) {
            console.warn('Could not delete image:', e);
        }
    }

    // Helper to generate a clean SVG data URI for cars when offline or loading fails
    function getFallbackImage(title = 'Automobile', brand = 'AutoVerse') {
        const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="100%" height="100%">
            <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:#0d6efd;stop-opacity:1" />
                    <stop offset="100%" style="stop-color:#052c65;stop-opacity:1" />
                </linearGradient>
            </defs>
            <rect width="600" height="400" fill="#f8f9fa"/>
            <rect x="20" y="20" width="560" height="360" rx="12" fill="url(#grad)" opacity="0.08"/>
            <g transform="translate(150, 110)">
                <!-- Car Body Silhouette -->
                <path d="M40,110 L80,50 L220,50 L270,110 L290,110 Q300,110 300,125 L300,150 Q300,160 290,160 L270,160 Q260,135 235,135 Q210,135 200,160 L100,160 Q90,135 65,135 Q40,135 30,160 L10,160 Q0,160 0,150 L0,125 Q0,110 10,110 Z" fill="#0d6efd" opacity="0.85"/>
                <!-- Wheels -->
                <circle cx="65" cy="160" r="24" fill="#212529"/>
                <circle cx="65" cy="160" r="10" fill="#ced4da"/>
                <circle cx="235" cy="160" r="24" fill="#212529"/>
                <circle cx="235" cy="160" r="10" fill="#ced4da"/>
                <!-- Windows -->
                <path d="M85,58 L145,58 L145,105 L55,105 Z" fill="#ffffff" opacity="0.75"/>
                <path d="M155,58 L212,58 L255,105 L155,105 Z" fill="#ffffff" opacity="0.75"/>
            </g>
            <text x="300" y="320" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="bold" fill="#212529" text-anchor="middle">${title}</text>
            <text x="300" y="348" font-family="system-ui, -apple-system, sans-serif" font-size="14" fill="#6c757d" text-anchor="middle">${brand} Premium Automobile</text>
        </svg>`;
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim());
    }

    // Default placeholder for user avatar
    function getFallbackAvatar(name = 'User') {
        const initial = name ? name.charAt(0).toUpperCase() : 'U';
        const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
            <circle cx="60" cy="60" r="58" fill="#e9ecef" stroke="#0d6efd" stroke-width="2"/>
            <text x="60" y="74" font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="bold" fill="#0d6efd" text-anchor="middle">${initial}</text>
        </svg>`;
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim());
    }

    return {
        saveImage,
        getImage,
        deleteImage,
        getFallbackImage,
        getFallbackAvatar
    };
})();
