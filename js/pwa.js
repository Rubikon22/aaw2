/**
 * Moduł PWA - Progressive Web App
 *
 * Odpowiada za:
 * - Rejestrację Service Worker
 * - Obsługę instalacji aplikacji
 * - Powiadomienia (Notifications API)
 * - Dostęp do kamery (MediaDevices API)
 * - Wykrywanie stanu offline/online
 */

class PWA {
    constructor() {
        this.deferredPrompt = null;
        this.isOnline = navigator.onLine;
        this.notificationPermission = Notification.permission;

        this.init();
    }

    /**
     * Inicjalizacja modułu PWA
     */
    async init() {
        console.log('[PWA] Inicjalizacja...');

        // Rejestracja Service Worker
        await this.registerServiceWorker();

        // Obsługa instalacji
        this.setupInstallPrompt();

        // Obsługa stanu sieci
        this.setupNetworkStatus();

        // Sprawdzenie parametrów URL (shortcuts)
        this.handleUrlParams();

        console.log('[PWA] Zainicjalizowano');
    }

    /**
     * Rejestracja Service Worker
     */
    async registerServiceWorker() {
        if (!('serviceWorker' in navigator)) {
            console.warn('[PWA] Service Worker nie jest obsługiwany');
            return;
        }

        try {
            const registration = await navigator.serviceWorker.register('/sw.js', {
                scope: '/'
            });

            console.log('[PWA] Service Worker zarejestrowany:', registration.scope);

            // Obsługa aktualizacji
            registration.addEventListener('updatefound', () => {
                const newWorker = registration.installing;
                console.log('[PWA] Nowa wersja Service Worker...');

                newWorker.addEventListener('statechange', () => {
                    if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                        this.showUpdateNotification();
                    }
                });
            });

        } catch (error) {
            console.error('[PWA] Błąd rejestracji Service Worker:', error);
        }
    }

    /**
     * Konfiguracja promptu instalacji
     */
    setupInstallPrompt() {
        window.addEventListener('beforeinstallprompt', (event) => {
            console.log('[PWA] Prompt instalacji dostępny');
            event.preventDefault();
            this.deferredPrompt = event;

            // Pokaż przycisk instalacji
            this.showInstallButton();
        });

        window.addEventListener('appinstalled', () => {
            console.log('[PWA] Aplikacja zainstalowana');
            this.deferredPrompt = null;
            this.hideInstallButton();

            // Pokaż powiadomienie o instalacji
            this.showLocalNotification(
                'Aplikacja zainstalowana!',
                'Możesz teraz korzystać z aplikacji jak z natywnej aplikacji.'
            );
        });
    }

    /**
     * Pokaż przycisk instalacji
     */
    showInstallButton() {
        let installBtn = document.getElementById('installBtn');

        if (!installBtn) {
            installBtn = document.createElement('button');
            installBtn.id = 'installBtn';
            installBtn.className = 'install-btn';
            installBtn.innerHTML = '<i class="fas fa-download"></i> Zainstaluj aplikację';
            installBtn.onclick = () => this.installApp();

            // Dodaj do auth screen lub sidebar
            const authScreen = document.getElementById('authScreen');
            const startApp = authScreen?.querySelector('.start-app');
            if (startApp) {
                startApp.appendChild(installBtn);
            }
        }

        installBtn.style.display = 'flex';
    }

    /**
     * Ukryj przycisk instalacji
     */
    hideInstallButton() {
        const installBtn = document.getElementById('installBtn');
        if (installBtn) {
            installBtn.style.display = 'none';
        }
    }

    /**
     * Instalacja aplikacji
     */
    async installApp() {
        if (!this.deferredPrompt) {
            console.log('[PWA] Prompt instalacji niedostępny');
            return;
        }

        console.log('[PWA] Wyświetlanie promptu instalacji...');
        this.deferredPrompt.prompt();

        const { outcome } = await this.deferredPrompt.userChoice;
        console.log('[PWA] Wynik instalacji:', outcome);

        this.deferredPrompt = null;
    }

    /**
     * Konfiguracja obsługi stanu sieci
     */
    setupNetworkStatus() {
        // Utwórz wskaźnik offline
        this.createOfflineIndicator();

        window.addEventListener('online', () => {
            console.log('[PWA] Online');
            this.isOnline = true;
            this.updateOfflineIndicator(false);
            this.showLocalNotification('Połączenie przywrócone', 'Jesteś ponownie online.');
        });

        window.addEventListener('offline', () => {
            console.log('[PWA] Offline');
            this.isOnline = false;
            this.updateOfflineIndicator(true);
            this.showLocalNotification('Brak połączenia', 'Pracujesz w trybie offline. Dane są zapisywane lokalnie.');
        });

        // Ustaw początkowy stan
        this.updateOfflineIndicator(!this.isOnline);
    }

    /**
     * Utwórz wskaźnik offline
     */
    createOfflineIndicator() {
        const indicator = document.createElement('div');
        indicator.id = 'offlineIndicator';
        indicator.className = 'offline-indicator';
        indicator.innerHTML = `
            <i class="fas fa-wifi-slash"></i>
            <span>Tryb offline</span>
        `;
        document.body.appendChild(indicator);
    }

    /**
     * Aktualizuj wskaźnik offline
     */
    updateOfflineIndicator(isOffline) {
        const indicator = document.getElementById('offlineIndicator');
        if (indicator) {
            indicator.classList.toggle('visible', isOffline);
        }
    }

    /**
     * Pokaż powiadomienie o aktualizacji
     */
    showUpdateNotification() {
        const notification = document.createElement('div');
        notification.className = 'update-notification';
        notification.innerHTML = `
            <p>Dostępna jest nowa wersja aplikacji!</p>
            <button onclick="location.reload()">Odśwież</button>
            <button onclick="this.parentElement.remove()">Później</button>
        `;
        document.body.appendChild(notification);
    }

    // ==========================================
    // POWIADOMIENIA (Notifications API)
    // ==========================================

    /**
     * Prośba o pozwolenie na powiadomienia
     */
    async requestNotificationPermission() {
        if (!('Notification' in window)) {
            console.warn('[PWA] Powiadomienia nie są obsługiwane');
            return false;
        }

        if (Notification.permission === 'granted') {
            return true;
        }

        if (Notification.permission !== 'denied') {
            const permission = await Notification.requestPermission();
            this.notificationPermission = permission;
            return permission === 'granted';
        }

        return false;
    }

    /**
     * Włącz powiadomienia i wyślij testowe powiadomienie
     */
    async enableNotifications() {
        const granted = await this.requestNotificationPermission();

        if (granted) {
            // Wyślij testowe powiadomienie
            this.showLocalNotification(
                'Powiadomienia włączone!',
                'Wszystko działa poprawnie. Będziesz otrzymywać powiadomienia o wydatkach.'
            );
            this.showToast('Powiadomienia włączone!');
        } else {
            this.showToast('Brak pozwolenia na powiadomienia');
        }

        return granted;
    }

    /**
     * Pokaż lokalne powiadomienie
     */
    async showLocalNotification(title, body, options = {}) {
        const hasPermission = await this.requestNotificationPermission();

        if (!hasPermission) {
            console.log('[PWA] Brak pozwolenia na powiadomienia');
            // Fallback - pokaż toast
            this.showToast(title + ': ' + body);
            return;
        }

        const notification = new Notification(title, {
            body: body,
            icon: '/icons/icon-192x192.png',
            badge: '/icons/icon-72x72.png',
            vibrate: [100, 50, 100],
            ...options
        });

        notification.onclick = () => {
            window.focus();
            notification.close();
        };

        return notification;
    }

    /**
     * Zaplanuj powiadomienie o przypomnieniu
     */
    scheduleReminder(title, body, delayMinutes) {
        const delayMs = delayMinutes * 60 * 1000;

        setTimeout(() => {
            this.showLocalNotification(title, body, {
                tag: 'reminder',
                requireInteraction: true
            });
        }, delayMs);

        console.log(`[PWA] Zaplanowano przypomnienie za ${delayMinutes} minut`);
    }

    /**
     * Powiadomienie o dużych wydatkach
     */
    notifyLargeExpense(amount, category) {
        this.showLocalNotification(
            'Duży wydatek!',
            `Wydano ${amount} zł w kategorii "${category}"`,
            {
                tag: 'large-expense',
                data: { amount, category }
            }
        );
    }

    /**
     * Powiadomienie o przekroczeniu budżetu
     */
    notifyBudgetExceeded(category, spent, budget) {
        this.showLocalNotification(
            'Przekroczono budżet!',
            `Kategoria "${category}": wydano ${spent} zł z ${budget} zł`,
            {
                tag: 'budget-exceeded',
                data: { category, spent, budget }
            }
        );
    }

    // ==========================================
    // KAMERA (MediaDevices API)
    // ==========================================

    /**
     * Sprawdź dostępność kamery
     */
    async isCameraAvailable() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            return false;
        }

        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            return devices.some(device => device.kind === 'videoinput');
        } catch (error) {
            console.error('[PWA] Błąd sprawdzania kamery:', error);
            return false;
        }
    }

    /**
     * Otwórz skaner paragonu
     */
    async openReceiptScanner() {
        const cameraAvailable = await this.isCameraAvailable();

        if (!cameraAvailable) {
            this.showToast('Kamera nie jest dostępna na tym urządzeniu');
            return;
        }

        // Utwórz modal skanera
        const modal = document.createElement('div');
        modal.id = 'cameraModal';
        modal.className = 'camera-modal';
        modal.innerHTML = `
            <div class="camera-container">
                <div class="camera-header">
                    <h3><i class="fas fa-camera"></i> Skanowanie paragonu</h3>
                    <button class="close-camera" onclick="pwa.closeReceiptScanner()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="camera-preview">
                    <video id="cameraVideo" autoplay playsinline></video>
                    <canvas id="cameraCanvas" style="display: none;"></canvas>
                    <div class="camera-overlay">
                        <div class="scan-area"></div>
                    </div>
                </div>
                <div class="camera-controls">
                    <button class="btn btn-secondary" onclick="pwa.switchCamera()">
                        <i class="fas fa-sync"></i> Przełącz kamerę
                    </button>
                    <button class="btn btn-primary capture-btn" onclick="pwa.captureReceipt()">
                        <i class="fas fa-camera"></i> Zrób zdjęcie
                    </button>
                </div>
                <div class="camera-result" id="cameraResult" style="display: none;">
                    <img id="capturedImage" src="" alt="Zrobione zdjęcie">
                    <div class="result-actions">
                        <button class="btn btn-secondary" onclick="pwa.retakePhoto()">
                            <i class="fas fa-redo"></i> Powtórz
                        </button>
                        <button class="btn btn-primary" onclick="pwa.usePhoto()">
                            <i class="fas fa-check"></i> Użyj zdjęcia
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Uruchom kamerę
        await this.startCamera();
    }

    /**
     * Uruchom strumień kamery
     */
    async startCamera(facingMode = 'environment') {
        try {
            let constraints = {
                video: {
                    facingMode: facingMode,
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            };

            try {
                this.cameraStream = await navigator.mediaDevices.getUserMedia(constraints);
                this.currentFacingMode = facingMode;
            } catch (e) {
                // Fallback - użyj dowolnej dostępnej kamery (dla PC)
                console.log('[PWA] Fallback na dowolną kamerę');
                constraints = {
                    video: {
                        width: { ideal: 1280 },
                        height: { ideal: 720 }
                    }
                };
                this.cameraStream = await navigator.mediaDevices.getUserMedia(constraints);
                this.currentFacingMode = 'user';
            }

            const video = document.getElementById('cameraVideo');
            if (video) {
                video.srcObject = this.cameraStream;
            }

            console.log('[PWA] Kamera uruchomiona');
        } catch (error) {
            console.error('[PWA] Błąd uruchamiania kamery:', error);
            this.showToast('Nie można uruchomić kamery: ' + error.message);
        }
    }

    /**
     * Przełącz kamerę (przód/tył)
     */
    async switchCamera() {
        const newFacingMode = this.currentFacingMode === 'environment' ? 'user' : 'environment';

        // Zatrzymaj bieżący strumień
        this.stopCamera();

        // Uruchom z nowym trybem
        await this.startCamera(newFacingMode);
    }

    /**
     * Zatrzymaj strumień kamery
     */
    stopCamera() {
        if (this.cameraStream) {
            this.cameraStream.getTracks().forEach(track => track.stop());
            this.cameraStream = null;
        }
    }

    /**
     * Zrób zdjęcie paragonu
     */
    captureReceipt() {
        const video = document.getElementById('cameraVideo');
        const canvas = document.getElementById('cameraCanvas');
        const capturedImage = document.getElementById('capturedImage');
        const cameraResult = document.getElementById('cameraResult');
        const cameraPreview = document.querySelector('.camera-preview');

        if (!video || !canvas) return;

        // Ustaw rozmiar canvas
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Narysuj klatkę na canvas
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0);

        // Pobierz dane obrazu
        const imageData = canvas.toDataURL('image/jpeg', 0.8);

        // Pokaż wynik
        capturedImage.src = imageData;
        cameraPreview.style.display = 'none';
        cameraResult.style.display = 'block';

        // Zatrzymaj strumień
        this.stopCamera();

        // Zapisz dane do późniejszego użycia
        this.capturedImageData = imageData;

        console.log('[PWA] Zdjęcie zrobione');
    }

    /**
     * Powtórz zdjęcie
     */
    async retakePhoto() {
        const cameraResult = document.getElementById('cameraResult');
        const cameraPreview = document.querySelector('.camera-preview');

        cameraResult.style.display = 'none';
        cameraPreview.style.display = 'block';

        await this.startCamera(this.currentFacingMode || 'environment');
    }

    /**
     * Użyj zrobionego zdjęcia
     */
    usePhoto() {
        if (!this.capturedImageData) return;

        // Zapisz zdjęcie do późniejszego użycia przy zapisie transakcji
        this.currentReceiptImage = this.capturedImageData;

        // Zamknij skaner
        this.closeReceiptScanner();

        // Otwórz panel dodawania transakcji z obrazem
        if (typeof openSidePanel === 'function') {
            openSidePanel('addTransaction', i18n?.t('transactions.add') || 'Dodaj transakcję');

            // Ustaw obrazek po krótkim opóźnieniu (czekając na załadowanie panelu)
            setTimeout(() => {
                const receiptPreview = document.getElementById('receiptPreview');
                if (receiptPreview) {
                    receiptPreview.innerHTML = `
                        <div class="receipt-preview-image" onclick="pwa.openReceiptViewer(this.querySelector('img').src)">
                            <img src="${this.capturedImageData}" alt="Paragon">
                            <div class="receipt-preview-overlay">
                                <i class="fas fa-search-plus"></i>
                                <span>Kliknij aby powiększyć</span>
                            </div>
                        </div>
                        <button type="button" class="btn-remove-receipt" onclick="event.stopPropagation(); pwa.removeReceipt()">
                            <i class="fas fa-times"></i>
                        </button>
                        <div class="receipt-status">
                            <i class="fas fa-check-circle"></i>
                            <span>Zdjęcie paragonu dodane</span>
                        </div>
                    `;
                    receiptPreview.style.display = 'block';

                    // Zmień tekst przycisku skanera
                    const scanText = document.getElementById('scanReceiptText');
                    if (scanText) {
                        scanText.textContent = 'Zmień zdjęcie';
                    }
                }
            }, 300);
        }

        this.showToast('Zdjęcie paragonu dodane do transakcji');
    }

    /**
     * Usuń zdjęcie paragonu
     */
    removeReceipt() {
        this.currentReceiptImage = null;
        const receiptPreview = document.getElementById('receiptPreview');
        if (receiptPreview) {
            receiptPreview.innerHTML = '';
            receiptPreview.style.display = 'none';
        }

        // Usuń również hidden input z informacją o istniejącym zdjęciu
        const existingReceiptInput = document.getElementById('existingReceiptImage');
        if (existingReceiptInput) {
            existingReceiptInput.remove();
        }

        // Przywróć tekst przycisku skanera
        const scanText = document.getElementById('scanReceiptText');
        if (scanText) {
            scanText.textContent = 'Skanuj paragon';
        }

        this.showToast('Zdjęcie paragonu usunięte');
    }

    /**
     * Pobierz aktualne zdjęcie paragonu
     */
    getReceiptImage() {
        return this.currentReceiptImage || null;
    }

    /**
     * Wyczyść aktualne zdjęcie paragonu
     */
    clearReceiptImage() {
        this.currentReceiptImage = null;
    }

    /**
     * Otwórz podgląd paragonu w pełnym ekranie
     */
    openReceiptViewer(imageData) {
        const modal = document.createElement('div');
        modal.id = 'receiptViewerModal';
        modal.className = 'receipt-viewer-modal';
        modal.innerHTML = `
            <div class="receipt-viewer-container">
                <div class="receipt-viewer-header">
                    <h3><i class="fas fa-receipt"></i> Paragon</h3>
                    <button class="close-viewer" onclick="pwa.closeReceiptViewer()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="receipt-viewer-content">
                    <img src="${imageData}" alt="Paragon" onclick="event.stopPropagation()">
                </div>
            </div>
        `;

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeReceiptViewer();
            }
        });

        document.body.appendChild(modal);
    }

    /**
     * Zamknij podgląd paragonu
     */
    closeReceiptViewer() {
        const modal = document.getElementById('receiptViewerModal');
        if (modal) {
            modal.remove();
        }
    }

    /**
     * Zamknij skaner paragonu
     */
    closeReceiptScanner() {
        this.stopCamera();

        const modal = document.getElementById('cameraModal');
        if (modal) {
            modal.remove();
        }
    }

    // ==========================================
    // GALERIA (File Input API)
    // ==========================================

    /**
     * Otwórz wybór zdjęcia z galerii
     */
    openGalleryPicker() {
        const input = document.getElementById('galleryInput');
        if (input) {
            input.click();
        }
    }

    /**
     * Obsługa wybranego zdjęcia z galerii
     */
    handleGallerySelect(event) {
        const file = event.target.files[0];
        if (!file) return;

        // Sprawdź czy to obraz
        if (!file.type.startsWith('image/')) {
            this.showToast('Wybierz plik obrazu');
            return;
        }

        // Sprawdź rozmiar (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            this.showToast('Zdjęcie jest za duże (max 5MB)');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const imageData = e.target.result;
            this.setReceiptFromGallery(imageData);
        };
        reader.onerror = () => {
            this.showToast('Błąd wczytywania zdjęcia');
        };
        reader.readAsDataURL(file);

        // Wyczyść input, aby można było wybrać ten sam plik ponownie
        event.target.value = '';
    }

    /**
     * Ustaw zdjęcie z galerii jako paragon
     */
    setReceiptFromGallery(imageData) {
        this.currentReceiptImage = imageData;

        const receiptPreview = document.getElementById('receiptPreview');
        if (receiptPreview) {
            receiptPreview.innerHTML = `
                <div class="receipt-preview-image" onclick="pwa.openReceiptViewer(this.querySelector('img').src)">
                    <img src="${imageData}" alt="Paragon">
                    <div class="receipt-preview-overlay">
                        <i class="fas fa-search-plus"></i>
                        <span>Kliknij aby powiększyć</span>
                    </div>
                </div>
                <button type="button" class="btn-remove-receipt" onclick="event.stopPropagation(); pwa.removeReceipt()">
                    <i class="fas fa-times"></i>
                </button>
                <div class="receipt-status">
                    <i class="fas fa-check-circle"></i>
                    <span>Zdjęcie paragonu dodane</span>
                </div>
            `;
            receiptPreview.style.display = 'block';
        }

        this.showToast('Zdjęcie z galerii dodane');
    }

    // ==========================================
    // POMOCNICZE
    // ==========================================

    /**
     * Pokaż toast
     */
    showToast(message, duration = 3000) {
        // Usuń istniejące toasty
        const existingToast = document.querySelector('.pwa-toast');
        if (existingToast) {
            existingToast.remove();
        }

        const toast = document.createElement('div');
        toast.className = 'pwa-toast';
        toast.textContent = message;
        document.body.appendChild(toast);

        // Animacja wejścia
        setTimeout(() => toast.classList.add('visible'), 10);

        // Usuń po czasie
        setTimeout(() => {
            toast.classList.remove('visible');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    /**
     * Obsługa parametrów URL (shortcuts)
     */
    handleUrlParams() {
        const params = new URLSearchParams(window.location.search);
        const action = params.get('action');

        if (action) {
            console.log('[PWA] Akcja z URL:', action);

            // Poczekaj na załadowanie aplikacji
            setTimeout(() => {
                switch (action) {
                    case 'add-transaction':
                        if (typeof openSidePanel === 'function') {
                            openSidePanel('addTransaction', 'Dodaj transakcję');
                        }
                        break;
                    case 'reports':
                        if (typeof showTab === 'function') {
                            showTab('reports');
                        }
                        break;
                }
            }, 500);
        }
    }

    /**
     * Sprawdź czy aplikacja jest zainstalowana
     */
    isInstalled() {
        return window.matchMedia('(display-mode: standalone)').matches ||
               window.navigator.standalone === true;
    }

    /**
     * Pobierz informacje o urządzeniu
     */
    getDeviceInfo() {
        return {
            online: this.isOnline,
            installed: this.isInstalled(),
            notificationPermission: this.notificationPermission,
            serviceWorkerSupported: 'serviceWorker' in navigator,
            cameraSupported: 'mediaDevices' in navigator,
            userAgent: navigator.userAgent
        };
    }
}

// Inicjalizacja PWA
const pwa = new PWA();

// Eksport dla użycia w innych modułach
window.pwa = pwa;
