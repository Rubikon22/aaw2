/**
 * Service Worker dla aplikacji PWA "Analiza Wydatków"
 *
 * Strategii buforowania:
 * 1. Cache First - dla zasobów statycznych (CSS, JS, ikony)
 * 2. Network First - dla HTML i API
 * 3. Stale While Revalidate - dla czcionek i obrazów zewnętrznych
 */

const CACHE_NAME = 'wydatki-pwa-v3';
const STATIC_CACHE = 'wydatki-static-v3';
const DYNAMIC_CACHE = 'wydatki-dynamic-v3';

// Zasoby do buforowania podczas instalacji (Cache First)
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/css/style.css',
    '/css/auth.css',
    '/css/transactions.css',
    '/css/transfers.css',
    '/css/tools.css',
    '/css/reports.css',
    '/css/settings.css',
    '/css/profile.css',
    '/css/pwa.css',
    '/js/app.js',
    '/js/auth.js',
    '/js/storage.js',
    '/js/i18n.js',
    '/js/transactions.js',
    '/js/transfers.js',
    '/js/tools.js',
    '/js/reports.js',
    '/js/settings.js',
    '/js/profile.js',
    '/js/pwa.js',
    '/manifest.json',
    '/icons/icon-192x192.png',
    '/icons/icon-512x512.png'
];

// Zasoby zewnętrzne (Stale While Revalidate)
const EXTERNAL_ASSETS = [
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css'
];

/**
 * Wydarzenie instalacji - buforowanie zasobów statycznych
 */
self.addEventListener('install', (event) => {
    console.log('[SW] Instalacja Service Worker...');

    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then((cache) => {
                console.log('[SW] Buforowanie zasobów statycznych...');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => {
                console.log('[SW] Zasoby statyczne zbuforowane');
                return self.skipWaiting();
            })
            .catch((error) => {
                console.error('[SW] Błąd buforowania:', error);
            })
    );
});

/**
 * Wydarzenie aktywacji - czyszczenie starych cache'ów
 */
self.addEventListener('activate', (event) => {
    console.log('[SW] Aktywacja Service Worker...');

    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames
                        .filter((name) => {
                            return name !== STATIC_CACHE &&
                                   name !== DYNAMIC_CACHE &&
                                   name.startsWith('wydatki-');
                        })
                        .map((name) => {
                            console.log('[SW] Usuwanie starego cache:', name);
                            return caches.delete(name);
                        })
                );
            })
            .then(() => {
                console.log('[SW] Service Worker aktywowany');
                return self.clients.claim();
            })
    );
});

/**
 * Wydarzenie fetch - obsługa żądań sieciowych
 */
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Ignoruj żądania nie-GET
    if (request.method !== 'GET') {
        return;
    }

    // Ignoruj żądania chrome-extension
    if (url.protocol === 'chrome-extension:') {
        return;
    }

    // Strategia dla zasobów zewnętrznych (czcionki, CDN)
    if (isExternalAsset(url)) {
        event.respondWith(staleWhileRevalidate(request));
        return;
    }

    // Strategia dla HTML - Network First
    if (request.headers.get('accept')?.includes('text/html')) {
        event.respondWith(networkFirst(request));
        return;
    }

    // Strategia dla zasobów statycznych - Cache First
    if (isStaticAsset(url)) {
        event.respondWith(cacheFirst(request));
        return;
    }

    // Domyślna strategia - Network First z fallback
    event.respondWith(networkFirst(request));
});

/**
 * Strategia Cache First
 * Najpierw sprawdza cache, potem sieć
 */
async function cacheFirst(request) {
    const cachedResponse = await caches.match(request);

    if (cachedResponse) {
        console.log('[SW] Cache First - z cache:', request.url);
        return cachedResponse;
    }

    console.log('[SW] Cache First - z sieci:', request.url);

    try {
        const networkResponse = await fetch(request);

        if (networkResponse.ok) {
            const cache = await caches.open(STATIC_CACHE);
            cache.put(request, networkResponse.clone());
        }

        return networkResponse;
    } catch (error) {
        console.error('[SW] Cache First - błąd:', error);
        return new Response('Zasób niedostępny offline', { status: 503 });
    }
}

/**
 * Strategia Network First
 * Najpierw sprawdza sieć, potem cache
 */
async function networkFirst(request) {
    try {
        console.log('[SW] Network First - próba sieci:', request.url);
        const networkResponse = await fetch(request);

        if (networkResponse.ok) {
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, networkResponse.clone());
        }

        return networkResponse;
    } catch (error) {
        console.log('[SW] Network First - fallback do cache:', request.url);
        const cachedResponse = await caches.match(request);

        if (cachedResponse) {
            return cachedResponse;
        }

        // Jeśli to żądanie HTML, zwróć stronę offline
        if (request.headers.get('accept')?.includes('text/html')) {
            return caches.match('/index.html');
        }

        return new Response('Brak połączenia z internetem', { status: 503 });
    }
}

/**
 * Strategia Stale While Revalidate
 * Zwraca z cache i aktualizuje w tle
 */
async function staleWhileRevalidate(request) {
    const cache = await caches.open(DYNAMIC_CACHE);
    const cachedResponse = await cache.match(request);

    const fetchPromise = fetch(request)
        .then((networkResponse) => {
            if (networkResponse.ok) {
                cache.put(request, networkResponse.clone());
            }
            return networkResponse;
        })
        .catch(() => cachedResponse);

    return cachedResponse || fetchPromise;
}

/**
 * Sprawdza czy URL to zasób zewnętrzny
 */
function isExternalAsset(url) {
    return url.origin !== self.location.origin;
}

/**
 * Sprawdza czy URL to zasób statyczny
 */
function isStaticAsset(url) {
    const staticExtensions = ['.css', '.js', '.png', '.jpg', '.jpeg', '.svg', '.ico', '.woff', '.woff2'];
    return staticExtensions.some(ext => url.pathname.endsWith(ext));
}

/**
 * Obsługa powiadomień push
 */
self.addEventListener('push', (event) => {
    console.log('[SW] Otrzymano push:', event);

    let data = {
        title: 'Analiza Wydatków',
        body: 'Masz nowe powiadomienie',
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-72x72.png'
    };

    if (event.data) {
        try {
            data = { ...data, ...event.data.json() };
        } catch (e) {
            data.body = event.data.text();
        }
    }

    event.waitUntil(
        self.registration.showNotification(data.title, {
            body: data.body,
            icon: data.icon,
            badge: data.badge,
            vibrate: [100, 50, 100],
            data: data.data || {},
            actions: data.actions || []
        })
    );
});

/**
 * Obsługa kliknięcia w powiadomienie
 */
self.addEventListener('notificationclick', (event) => {
    console.log('[SW] Kliknięto powiadomienie:', event);

    event.notification.close();

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true })
            .then((clientList) => {
                // Jeśli jest otwarte okno, przejdź do niego
                for (const client of clientList) {
                    if (client.url.includes('/index.html') && 'focus' in client) {
                        return client.focus();
                    }
                }
                // W przeciwnym razie otwórz nowe okno
                if (clients.openWindow) {
                    return clients.openWindow('/index.html');
                }
            })
    );
});

/**
 * Obsługa synchronizacji w tle
 */
self.addEventListener('sync', (event) => {
    console.log('[SW] Synchronizacja w tle:', event.tag);

    if (event.tag === 'sync-transactions') {
        event.waitUntil(syncTransactions());
    }
});

/**
 * Synchronizacja transakcji (placeholder)
 */
async function syncTransactions() {
    console.log('[SW] Synchronizacja transakcji...');
    // Tutaj można dodać logikę synchronizacji z serwerem
}

console.log('[SW] Service Worker załadowany');
