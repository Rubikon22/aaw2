/**
 * Główny plik aplikacji - Finance App
 *
 * Odpowiada za:
 * - Zarządzanie nawigacją między widokami
 * - Obsługę panelu bocznego (formularze)
 * - Autoryzację użytkownika
 * - Inicjalizację modułów
 *
 * @author Student Project
 * @version 1.0.0
 */

class FinanceApp {
    /**
     * Konstruktor - inicjalizuje właściwości aplikacji
     */
    constructor() {
        this.currentTab = 'transactions';  // Aktualnie wyświetlana zakładka
        this.currentUser = null;            // Zalogowany użytkownik
        this.sidebarCollapsed = false;      // Stan bocznego menu
        this.init();
    }

    /**
     * Inicjalizacja aplikacji
     * - Uruchamia system lokalizacji (i18n)
     * - Konfiguruje nasłuchiwacze zdarzeń
     * - Sprawdza autoryzację użytkownika
     */
    init() {
        // Inicjalizacja systemu lokalizacji
        if (window.i18n) {
            window.i18n.init();
        }

        this.setupEventListeners();
        this.checkAuth();
    }

    /**
     * Konfiguracja nasłuchiwaczy zdarzeń
     * - Przełączanie menu bocznego
     * - Obsługa klawiszy (ESC zamyka panel)
     * - Obsługa zmiany rozmiaru okna
     */
    setupEventListeners() {
        // Przełączanie menu bocznego
        const menuToggle = document.getElementById('menuToggle');
        if (menuToggle) {
            menuToggle.addEventListener('click', () => this.toggleSidebar());
        }

        // Obsługa klawiatury - ESC zamyka panel boczny
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeSidePanel();
            }
        });

        // Responsywność - zwijanie menu na małych ekranach
        window.addEventListener('resize', () => this.handleResize());
    }

    /**
     * Sprawdzenie autoryzacji użytkownika
     * Jeśli użytkownik jest zalogowany - pokazuje główny ekran
     * W przeciwnym razie - ekran startowy
     */
    checkAuth() {
        const user = Storage.getCurrentUser();
        if (user) {
            this.currentUser = user;
            this.showMainScreen();
        } else {
            this.showAuthScreen();
        }
    }

    showAuthScreen() {
        document.getElementById('authScreen').classList.remove('hidden');
        document.getElementById('mainScreen').classList.add('hidden');
    }

    showMainScreen() {
        console.log('Wyświetlanie głównego ekranu...');

        // Stosujemy zapisany motyw
        if (window.SettingsManager) {
            window.SettingsManager.loadTheme();
        }

        document.getElementById('authScreen').classList.add('hidden');
        document.getElementById('mainScreen').classList.remove('hidden');
        console.log('Przełączanie ekranów wykonane');

        // Określamy początkową zakładkę z hash lub domyślną
        const validTabs = ['transactions', 'transfers', 'tools', 'reports', 'settings', 'profile'];
        const hashTab = window.location.hash.slice(1);
        const initialTab = validTabs.includes(hashTab) ? hashTab : 'transactions';

        this.showTab(initialTab);

        // Obsługa zmiany hash (nawigacja przeglądarki wstecz/dalej)
        window.addEventListener('hashchange', () => {
            const newTab = window.location.hash.slice(1);
            if (validTabs.includes(newTab) && newTab !== this.currentTab) {
                this.showTab(newTab);
            }
        });
    }

    /**
     * Nawigacja do wybranej zakładki
     * @param {string} tabName - nazwa zakładki (transactions, reports, settings, etc.)
     */
    async showTab(tabName) {
        this.currentTab = tabName;

        // Aktualizujemy URL hash
        window.location.hash = tabName;

        // Aktualizujemy aktywny stan w menu bocznym
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });

        const activeMenuItem = document.querySelector(`.sidebar [onclick="showTab('${tabName}')"]`);
        if (activeMenuItem) {
            activeMenuItem.classList.add('active');
        }

        // Ładujemy zawartość zakładki
        await this.loadTabContent(tabName);

        // Inicjalizujemy funkcjonalność zakładki
        this.initializeTab(tabName);
    }

    async loadTabContent(tabName) {
        try {
            console.log('Ładowanie zakładki:', tabName);

            // Pobieramy zawartość z wbudowanego szablonu
            const template = document.getElementById(`template-${tabName}`);

            if (!template) {
                throw new Error(`Szablon template-${tabName} nie znaleziony`);
            }

            const content = template.innerHTML;

            const tabContent = document.getElementById('tabContent');
            tabContent.innerHTML = content;
            tabContent.className = 'animate-fade-in';

            // Stosujemy tłumaczenia do załadowanej zawartości
            if (window.i18n) {
                window.i18n.updatePageContent();
            }
        } catch (error) {
            console.error('Błąd ładowania zakładki:', error);
            document.getElementById('tabContent').innerHTML =
                '<div class="error">Błąd ładowania zawartości: ' + error.message + '</div>';
        }
    }

    initializeTab(tabName) {
        switch (tabName) {
            case 'transactions':
                if (window.TransactionsManager) {
                    window.TransactionsManager.init();
                }
                break;
            case 'transfers':
                if (window.TransfersManager) {
                    window.TransfersManager.init();
                }
                break;
            case 'tools':
                if (window.ToolsManager) {
                    window.ToolsManager.init();
                }
                break;
            case 'reports':
                if (window.ReportsManager) {
                    window.ReportsManager.init();
                }
                break;
            case 'settings':
                if (window.SettingsManager) {
                    window.SettingsManager.init();
                }
                break;
            case 'profile':
                if (window.ProfileManager) {
                    window.ProfileManager.init();
                }
                break;
        }
    }

    /**
     * Przełączanie widoczności bocznego menu (zwijanie/rozwijanie)
     */
    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        this.sidebarCollapsed = !this.sidebarCollapsed;
        
        if (this.sidebarCollapsed) {
            sidebar.classList.add('collapsed');
        } else {
            sidebar.classList.remove('collapsed');
        }
    }

    /**
     * Otwarcie panelu bocznego z formularzem
     * @param {string} type - typ formularza (addTransaction, addCategory, etc.)
     * @param {string} title - tytuł panelu
     * @param {Object} data - dane do edycji (opcjonalne)
     */
    openSidePanel(type, title, data = null) {
        const sidePanel = document.getElementById('sidePanel');
        const sidePanelTitle = document.getElementById('sidePanelTitle');
        const sidePanelBody = document.getElementById('sidePanelBody');

        // Przy edycji transakcji z paragonem, załaduj istniejące zdjęcie
        if (type === 'addTransaction' && data && data.receiptImage && window.pwa) {
            window.pwa.currentReceiptImage = data.receiptImage;
        }

        sidePanelTitle.textContent = title;
        sidePanelBody.innerHTML = this.getSidePanelContent(type, data);

        sidePanel.classList.add('open');
        document.body.style.overflow = 'hidden';

        // Fokus na pierwszym polu wprowadzania
        setTimeout(() => {
            const firstInput = sidePanelBody.querySelector('input, select, textarea');
            if (firstInput) {
                firstInput.focus();
            }
        }, 100);
    }

    closeSidePanel() {
        const sidePanel = document.getElementById('sidePanel');
        sidePanel.classList.remove('open');
        document.body.style.overflow = '';

        // Wyczyść zdjęcie paragonu przy zamknięciu panelu
        if (window.pwa) {
            window.pwa.clearReceiptImage();
        }
    }

    getSidePanelContent(type, data) {
        switch (type) {
            case 'addTransaction':
                return this.getTransactionForm(data);
            case 'addTransfer':
                return this.getTransferForm(data);
            case 'addCategory':
                return this.getCategoryForm(data);
            case 'addAccount':
                return this.getAccountForm(data);
            case 'changePassword':
                return this.getPasswordForm();
            case 'exportData':
                return this.getExportForm();
            case 'importData':
                return this.getImportForm();
            default:
                return '<p>Zawartość formularza</p>';
        }
    }

    getTransactionForm(data = null) {
        const categories = Storage.getCategories();
        const accounts = Storage.getAccounts();

        const categoriesOptions = categories.map(cat =>
            `<option value="${cat.id}" ${data && data.categoryId === cat.id ? 'selected' : ''}>
                ${cat.name}
            </option>`
        ).join('');

        const accountsOptions = accounts.map(acc =>
            `<option value="${acc.id}" ${data && data.accountId === acc.id ? 'selected' : ''}>
                ${acc.name}
            </option>`
        ).join('');

        const today = new Date().toISOString().split('T')[0];

        return `
            <form onsubmit="app.submitTransactionForm(event)">
                <div class="form-group">
                    <label for="transactionType">Typ:</label>
                    <select id="transactionType" required>
                        <option value="expense" ${!data || data.type === 'expense' ? 'selected' : ''}>Wydatek</option>
                        <option value="income" ${data && data.type === 'income' ? 'selected' : ''}>Przychód</option>
                    </select>
                </div>

                <div class="form-group">
                    <label for="transactionAmount">Kwota:</label>
                    <input type="number" id="transactionAmount" step="0.01" min="0"
                           value="${data ? data.amount : ''}" required>
                </div>

                <div class="form-group">
                    <label for="transactionCategory">Kategoria:</label>
                    <select id="transactionCategory" required>
                        <option value="">Wybierz kategorię</option>
                        ${categoriesOptions}
                    </select>
                </div>

                <div class="form-group">
                    <label for="transactionAccount">Konto:</label>
                    <select id="transactionAccount" required>
                        <option value="">Wybierz konto</option>
                        ${accountsOptions}
                    </select>
                </div>

                <div class="form-group">
                    <label for="transactionDescription">Opis:</label>
                    <input type="text" id="transactionDescription"
                           value="${data ? data.description : ''}" placeholder="Opis transakcji">
                </div>

                <div class="form-group">
                    <label for="transactionDate">Data:</label>
                    <input type="date" id="transactionDate" value="${data ? data.date : today}" required>
                </div>

                <div class="form-group">
                    <label>Paragon:</label>
                    <div id="receiptPreview" class="receipt-preview" ${data && data.receiptImage ? '' : 'style="display: none;"'}>
                        ${data && data.receiptImage ? `
                            <div class="receipt-preview-image" onclick="pwa.openReceiptViewer(this.querySelector('img').src)">
                                <img src="${data.receiptImage}" alt="Paragon">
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
                        ` : ''}
                    </div>
                    <div class="receipt-buttons">
                        <button type="button" onclick="pwa.openReceiptScanner()" class="btn btn-secondary btn-receipt">
                            <i class="fas fa-camera"></i> <span>Aparat</span>
                        </button>
                        <button type="button" onclick="pwa.openGalleryPicker()" class="btn btn-secondary btn-receipt">
                            <i class="fas fa-images"></i> <span>Galeria</span>
                        </button>
                    </div>
                    <input type="file" id="galleryInput" accept="image/*" style="display: none;" onchange="pwa.handleGallerySelect(event)">
                </div>

                <button type="submit" class="btn btn-primary">
                    ${data ? 'Aktualizuj' : 'Dodaj'} transakcję
                </button>
                ${data ? `<input type="hidden" id="transactionId" value="${data.id}">` : ''}
                ${data && data.receiptImage ? `<input type="hidden" id="existingReceiptImage" value="true">` : ''}
            </form>
        `;
    }

    getTransferForm(data = null) {
        const accounts = Storage.getAccounts();

        const accountsOptions = accounts.map(acc =>
            `<option value="${acc.id}">${acc.name}</option>`
        ).join('');

        const today = new Date().toISOString().split('T')[0];

        return `
            <form onsubmit="app.submitTransferForm(event)">
                <div class="form-group">
                    <label for="transferAmount">Kwota:</label>
                    <input type="number" id="transferAmount" step="0.01" min="0"
                           value="${data ? data.amount : ''}" required>
                </div>

                <div class="form-group">
                    <label for="transferFromAccount">Z konta:</label>
                    <select id="transferFromAccount" required>
                        <option value="">Wybierz konto</option>
                        ${accountsOptions}
                    </select>
                </div>

                <div class="form-group">
                    <label for="transferToAccount">Na konto:</label>
                    <select id="transferToAccount" required>
                        <option value="">Wybierz konto</option>
                        ${accountsOptions}
                    </select>
                </div>

                <div class="form-group">
                    <label for="transferDescription">Opis:</label>
                    <input type="text" id="transferDescription"
                           value="${data ? data.description : ''}" placeholder="Opis przelewu">
                </div>

                <div class="form-group">
                    <label for="transferDate">Data:</label>
                    <input type="date" id="transferDate" value="${data ? data.date : today}" required>
                </div>

                <button type="submit" class="btn btn-primary">
                    ${data ? 'Aktualizuj' : 'Wykonaj'} przelew
                </button>
            </form>
        `;
    }

    getCategoryForm(data = null) {
        const icons = [
            'fas fa-shopping-cart', 'fas fa-utensils', 'fas fa-car', 'fas fa-home',
            'fas fa-gamepad', 'fas fa-heart', 'fas fa-graduation-cap', 'fas fa-briefcase',
            'fas fa-plane', 'fas fa-gift', 'fas fa-mobile', 'fas fa-book'
        ];

        const iconOptions = icons.map(icon =>
            `<div class="icon-option ${data && data.icon === icon ? 'selected' : ''}"
                  onclick="selectIcon('${icon}')">
                <i class="${icon}"></i>
            </div>`
        ).join('');

        return `
            <form onsubmit="app.submitCategoryForm(event)">
                <div class="form-group">
                    <label for="categoryName">Nazwa kategorii:</label>
                    <input type="text" id="categoryName" value="${data ? data.name : ''}"
                           placeholder="Nazwa kategorii" required>
                </div>

                <div class="form-group">
                    <label>Ikona:</label>
                    <div class="icon-selector">
                        ${iconOptions}
                    </div>
                    <input type="hidden" id="categoryIcon" value="${data ? data.icon : 'fas fa-tag'}">
                </div>

                <button type="submit" class="btn btn-primary">
                    ${data ? 'Aktualizuj' : 'Dodaj'} kategorię
                </button>
                ${data ? `<input type="hidden" id="categoryId" value="${data.id}">` : ''}
            </form>
        `;
    }

    getAccountForm(data = null) {
        return `
            <form onsubmit="app.submitAccountForm(event)">
                <div class="form-group">
                    <label for="accountName">Nazwa konta:</label>
                    <input type="text" id="accountName" value="${data ? data.name : ''}"
                           placeholder="Nazwa konta" required>
                </div>

                <div class="form-group">
                    <label for="accountBalance">Saldo początkowe:</label>
                    <input type="number" id="accountBalance" step="0.01"
                           value="${data ? data.balance : '0'}" required>
                </div>

                <button type="submit" class="btn btn-primary">
                    ${data ? 'Aktualizuj' : 'Dodaj'} konto
                </button>
                ${data ? `<input type="hidden" id="accountId" value="${data.id}">` : ''}
            </form>
        `;
    }

    getPasswordForm() {
        return `
            <form onsubmit="app.submitPasswordForm(event)">
                <div class="form-group">
                    <label for="currentPassword">Aktualne hasło:</label>
                    <input type="password" id="currentPassword" required>
                </div>

                <div class="form-group">
                    <label for="newPassword">Nowe hasło:</label>
                    <input type="password" id="newPassword" minlength="6" required>
                </div>

                <div class="form-group">
                    <label for="confirmPassword">Potwierdź hasło:</label>
                    <input type="password" id="confirmPassword" minlength="6" required>
                </div>

                <button type="submit" class="btn btn-primary">
                    Zmień hasło
                </button>
            </form>
        `;
    }

    getExportForm() {
        return `
            <div class="export-options">
                <h4>Wybierz format eksportu:</h4>
                <div class="format-options">
                    <div class="format-option selected" onclick="selectFormat('csv')">
                        <i class="fas fa-file-csv"></i>
                        <h4>CSV</h4>
                        <p>Tabela dla Excel</p>
                    </div>
                    <div class="format-option" onclick="selectFormat('json')">
                        <i class="fas fa-file-code"></i>
                        <h4>JSON</h4>
                        <p>Plik danych</p>
                    </div>
                </div>

                <div class="date-range">
                    <h4>Okres:</h4>
                    <div class="date-inputs">
                        <div class="form-group">
                            <label for="exportDateFrom">Od:</label>
                            <input type="date" id="exportDateFrom">
                        </div>
                        <div class="form-group">
                            <label for="exportDateTo">Do:</label>
                            <input type="date" id="exportDateTo">
                        </div>
                    </div>
                </div>

                <button onclick="app.performExport()" class="btn btn-primary">
                    <i class="fas fa-download"></i> Eksportuj dane
                </button>
            </div>
        `;
    }

    getImportForm() {
        return `
            <div class="import-options">
                <h4>Import danych:</h4>
                <div class="file-upload" onclick="document.getElementById('importFile').click()">
                    <input type="file" id="importFile" accept=".csv,.json" style="display: none;"
                           onchange="app.handleFileSelect(event)">
                    <i class="fas fa-cloud-upload-alt"></i>
                    <h4>Wybierz plik</h4>
                    <p>Obsługiwane formaty: CSV, JSON</p>
                </div>

                <div id="uploadProgress" class="upload-progress hidden">
                    <div class="progress-bar">
                        <div class="progress-fill"></div>
                    </div>
                    <div class="progress-text">Ładowanie...</div>
                </div>

                <button id="importButton" onclick="app.performImport()" class="btn btn-primary" disabled>
                    <i class="fas fa-upload"></i> Importuj dane
                </button>
            </div>
        `;
    }

    // ==========================================
    // OBSŁUGA FORMULARZY
    // ==========================================

    /**
     * Obsługa formularza transakcji
     * Dodaje nową transakcję lub aktualizuje istniejącą
     */
    submitTransactionForm(event) {
        event.preventDefault();

        // Pobierz zdjęcie paragonu
        let receiptImage = null;
        if (window.pwa && window.pwa.getReceiptImage()) {
            receiptImage = window.pwa.getReceiptImage();
        } else if (document.getElementById('existingReceiptImage')) {
            // Zachowaj istniejące zdjęcie przy edycji
            const previewImg = document.querySelector('#receiptPreview img');
            if (previewImg) {
                receiptImage = previewImg.src;
            }
        }

        const formData = {
            id: document.getElementById('transactionId')?.value || Date.now().toString(),
            type: document.getElementById('transactionType').value,
            amount: parseFloat(document.getElementById('transactionAmount').value),
            categoryId: document.getElementById('transactionCategory').value,
            accountId: document.getElementById('transactionAccount').value,
            description: document.getElementById('transactionDescription').value,
            date: document.getElementById('transactionDate').value,
            receiptImage: receiptImage,
            timestamp: new Date().toISOString()
        };

        if (window.TransactionsManager) {
            if (document.getElementById('transactionId')) {
                window.TransactionsManager.updateTransaction(formData);
            } else {
                window.TransactionsManager.addTransaction(formData);
            }
        }

        // Wyczyść zdjęcie paragonu po zapisaniu
        if (window.pwa) {
            window.pwa.clearReceiptImage();
        }

        this.closeSidePanel();
    }

    submitTransferForm(event) {
        event.preventDefault();
        
        const fromAccount = document.getElementById('transferFromAccount').value;
        const toAccount = document.getElementById('transferToAccount').value;
        
        if (fromAccount === toAccount) {
            alert('Nie można przelewać na to samo konto');
            return;
        }

        const formData = {
            id: Date.now().toString(),
            amount: parseFloat(document.getElementById('transferAmount').value),
            fromAccountId: fromAccount,
            toAccountId: toAccount,
            description: document.getElementById('transferDescription').value,
            date: document.getElementById('transferDate').value,
            timestamp: new Date().toISOString()
        };

        if (window.TransfersManager) {
            window.TransfersManager.addTransfer(formData);
        }

        this.closeSidePanel();
    }

    submitCategoryForm(event) {
        event.preventDefault();
        
        const formData = {
            id: document.getElementById('categoryId')?.value || Date.now().toString(),
            name: document.getElementById('categoryName').value,
            icon: document.getElementById('categoryIcon').value,
            timestamp: new Date().toISOString()
        };

        if (window.SettingsManager) {
            if (document.getElementById('categoryId')) {
                window.SettingsManager.updateCategory(formData);
            } else {
                window.SettingsManager.addCategory(formData);
            }
        }

        this.closeSidePanel();
    }

    submitAccountForm(event) {
        event.preventDefault();
        
        const formData = {
            id: document.getElementById('accountId')?.value || Date.now().toString(),
            name: document.getElementById('accountName').value,
            balance: parseFloat(document.getElementById('accountBalance').value),
            timestamp: new Date().toISOString()
        };

        if (window.SettingsManager) {
            if (document.getElementById('accountId')) {
                window.SettingsManager.updateAccount(formData);
            } else {
                window.SettingsManager.addAccount(formData);
            }
        }

        this.closeSidePanel();
    }

    submitPasswordForm(event) {
        event.preventDefault();
        
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (newPassword !== confirmPassword) {
            alert('Hasła nie są zgodne');
            return;
        }

        if (window.AuthManager) {
            const result = window.AuthManager.changePassword(currentPassword, newPassword);
            if (result.success) {
                alert('Hasło zostało zmienione');
                this.closeSidePanel();
            } else {
                alert(result.message);
            }
        }
    }

    // Dodatkowe metody
    handleResize() {
        if (window.innerWidth <= 768) {
            const sidebar = document.getElementById('sidebar');
            if (!this.sidebarCollapsed) {
                sidebar.classList.add('collapsed');
                this.sidebarCollapsed = true;
            }
        }
    }

    performExport() {
        // Eksport danych
        console.log('Eksport danych...');
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
            console.log('Wybrany plik:', file.name);
            document.getElementById('importButton').disabled = false;
        }
    }

    performImport() {
        // Import danych
        console.log('Import danych...');
    }

    logout() {
        if (confirm('Czy na pewno chcesz się wylogować?')) {
            Storage.clearCurrentUser();
            this.currentUser = null;
            this.showAuthScreen();
        }
    }
}

// ==========================================
// FUNKCJE GLOBALNE (dostępne z HTML)
// ==========================================

/** Nawigacja do zakładki */
function showTab(tabName) {
    app.showTab(tabName);
    // Zamknij menu mobilne po wyborze zakładki
    closeMobileMenu();
}

/** Otwarcie panelu bocznego */
function openSidePanel(type, title, data) {
    app.openSidePanel(type, title, data);
}

/** Zamknięcie panelu bocznego */
function closeSidePanel() {
    app.closeSidePanel();
}

/** Wylogowanie użytkownika */
function logout() {
    app.logout();
}

/** Wybór ikony w formularzu kategorii */
function selectIcon(iconClass) {
    document.querySelectorAll('.icon-option').forEach(option => {
        option.classList.remove('selected');
    });
    event.target.closest('.icon-option').classList.add('selected');
    document.getElementById('categoryIcon').value = iconClass;
}

/** Wybór formatu eksportu (CSV/JSON) */
function selectFormat(format) {
    document.querySelectorAll('.format-option').forEach(option => {
        option.classList.remove('selected');
    });
    event.target.closest('.format-option').classList.add('selected');
}

/** Otwórz/zamknij menu mobilne */
function toggleMobileMenu() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');

    sidebar.classList.toggle('open');
    overlay.classList.toggle('visible');

    // Zablokuj scrollowanie body gdy menu jest otwarte
    if (sidebar.classList.contains('open')) {
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = '';
    }
}

/** Zamknij menu mobilne */
function closeMobileMenu() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');

    sidebar.classList.remove('open');
    overlay.classList.remove('visible');
    document.body.style.overflow = '';
}

// ==========================================
// INICJALIZACJA APLIKACJI
// ==========================================

console.log('[App] Inicjalizacja aplikacji...');
const app = new FinanceApp();
window.app = app;
console.log('[App] Aplikacja zainicjalizowana');