/**
 * db.js - IndexedDB Helper for Storing Large Image Data
 * 
 * LocalStorage has a strict 5MB quota across all keys.
 * Storing large Base64-encoded images from file uploads in LocalStorage
 * can quickly exceed that quota. We use browser IndexedDB for file uploads,
 * storing only an image ID reference in LocalStorage.
 */

const FoodShopDB = (function() {
    const DB_NAME = 'FoodOnlineShopDB';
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
        if (!idOrUrl) return getFallbackImage('Food');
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
                        resolve(getFallbackImage('Food'));
                    }
                };
                request.onerror = () => resolve(getFallbackImage('Food'));
            });
        } catch (e) {
            return getFallbackImage('Food');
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

    // Helper to generate a clean SVG data URI for foods when offline or loading fails
    function getFallbackImage(title = 'Delicious Dish', category = 'Tasty Bites') {
        const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="100%" height="100%">
            <rect width="600" height="400" fill="#fff4e6"/>
            <g transform="translate(300, 165)">
                <!-- Plate -->
                <ellipse cx="0" cy="20" rx="140" ry="38" fill="#ffffff" stroke="#f0c9a0" stroke-width="3"/>
                <ellipse cx="0" cy="16" rx="100" ry="24" fill="#fbe3c8"/>
                <!-- Food dome / cloche -->
                <path d="M-95,10 Q-95,-90 0,-90 Q95,-90 95,10 Z" fill="#e8590c" opacity="0.9"/>
                <circle cx="0" cy="-98" r="12" fill="#c2410c"/>
                <path d="M-60,-30 Q-50,-65 -15,-72" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.6"/>
            </g>
            <text x="300" y="320" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="bold" fill="#3b2a20" text-anchor="middle">${title}</text>
            <text x="300" y="348" font-family="system-ui, -apple-system, sans-serif" font-size="14" fill="#8a6d5a" text-anchor="middle">${category} - Tasty Bites</text>
        </svg>`;
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim());
    }

    // Default placeholder for user avatar
    function getFallbackAvatar(name = 'User') {
        const initial = name ? name.charAt(0).toUpperCase() : 'U';
        const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
            <circle cx="60" cy="60" r="58" fill="#fff4e6" stroke="#e8590c" stroke-width="2"/>
            <text x="60" y="74" font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="bold" fill="#e8590c" text-anchor="middle">${initial}</text>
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
