// Moduł zarządzania ustawieniami
class SettingsManager {
    static init() {
        this.loadCategories();
        this.loadAccounts();
        this.loadTheme();
    }

    static loadCategories() {
        const categories = Storage.getCategories();
        const container = document.getElementById('categoriesList');

        if (!container) return;

        if (categories.length === 0) {
            container.innerHTML = this.getEmptyState('categories');
            return;
        }

        const categoriesHTML = categories.map(category =>
            this.createCategoryHTML(category)
        ).join('');

        container.innerHTML = categoriesHTML;
    }

    static createCategoryHTML(category) {
        return `
            <div class="item-row" data-id="${category.id}">
                <div class="item-info">
                    <div class="item-icon">
                        <i class="${category.icon}"></i>
                    </div>
                    <div class="item-details">
                        <h4>${category.name}</h4>
                        <p>Kategoria wydatków/przychodów</p>
                    </div>
                </div>
                <div class="item-actions">
                    <button onclick="SettingsManager.editCategory('${category.id}')"
                            class="btn-icon edit" title="Edytuj">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="SettingsManager.deleteCategory('${category.id}')"
                            class="btn-icon delete" title="Usuń">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    static loadAccounts() {
        const accounts = Storage.getAccounts();
        const container = document.getElementById('accountsList');

        if (!container) return;

        if (accounts.length === 0) {
            container.innerHTML = this.getEmptyState('accounts');
            return;
        }

        const accountsHTML = accounts.map(account =>
            this.createAccountHTML(account)
        ).join('');

        container.innerHTML = accountsHTML;
    }

    static createAccountHTML(account) {
        const balanceClass = account.balance >= 0 ? 'income' : 'expense';

        return `
            <div class="item-row" data-id="${account.id}">
                <div class="item-info">
                    <div class="item-icon">
                        <i class="fas fa-credit-card"></i>
                    </div>
                    <div class="item-details">
                        <h4>${account.name}</h4>
                        <p class="amount ${balanceClass}">Saldo: ${account.balance.toFixed(2)} zł</p>
                    </div>
                </div>
                <div class="item-actions">
                    <button onclick="SettingsManager.editAccount('${account.id}')"
                            class="btn-icon edit" title="Edytuj">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="SettingsManager.deleteAccount('${account.id}')"
                            class="btn-icon delete" title="Usuń">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    static getEmptyState(type) {
        const config = {
            categories: {
                icon: 'fas fa-tags',
                title: 'Brak kategorii',
                description: 'Dodaj kategorie do grupowania transakcji'
            },
            accounts: {
                icon: 'fas fa-credit-card',
                title: 'Brak kont',
                description: 'Dodaj konta do śledzenia finansów'
            }
        };

        const { icon, title, description } = config[type];

        return `
            <div class="empty-list">
                <i class="${icon}"></i>
                <h4>${title}</h4>
                <p>${description}</p>
            </div>
        `;
    }

    static loadTheme() {
        const settings = Storage.getSettings();
        const themeRadios = document.querySelectorAll('input[name="theme"]');

        themeRadios.forEach(radio => {
            if (radio.value === settings.theme) {
                radio.checked = true;
            }
        });

        this.applyTheme(settings.theme);
    }

    static changeTheme(theme) {
        const settings = Storage.getSettings();
        settings.theme = theme;
        Storage.setSettings(settings);

        this.applyTheme(theme);

        // Dodajemy wpis aktywności
        if (window.AuthManager) {
            window.AuthManager.addActivity('settings', `Motyw zmieniony na ${theme === 'dark' ? 'ciemny' : 'jasny'}`);
        }
    }

    static applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
    }

    // Zarządzanie kategoriami
    static addCategory(categoryData) {
        if (!categoryData.name.trim()) {
            alert('Wprowadź nazwę kategorii');
            return;
        }

        const categories = Storage.getCategories();

        // Sprawdzamy unikalność nazwy
        const existing = categories.find(c => c.name.toLowerCase() === categoryData.name.toLowerCase());
        if (existing) {
            alert('Kategoria o tej nazwie już istnieje');
            return;
        }

        Storage.addCategory(categoryData);

        // Dodajemy wpis aktywności
        if (window.AuthManager) {
            window.AuthManager.addActivity('settings', `Dodano kategorię: ${categoryData.name}`);
        }

        this.loadCategories();
        this.showNotification('Kategoria dodana', 'success');
    }

    static editCategory(categoryId) {
        const categories = Storage.getCategories();
        const category = categories.find(c => c.id === categoryId);

        if (!category) {
            alert('Kategoria nie znaleziona');
            return;
        }

        if (window.app) {
            window.app.openSidePanel('addCategory', 'Edytuj kategorię', category);
        }
    }

    static updateCategory(categoryData) {
        const categories = Storage.getCategories();

        // Sprawdzamy unikalność nazwy (wykluczając bieżącą kategorię)
        const existing = categories.find(c =>
            c.name.toLowerCase() === categoryData.name.toLowerCase() && c.id !== categoryData.id
        );
        if (existing) {
            alert('Kategoria o tej nazwie już istnieje');
            return;
        }

        Storage.updateCategory(categoryData);

        // Dodajemy wpis aktywności
        if (window.AuthManager) {
            window.AuthManager.addActivity('settings', `Zaktualizowano kategorię: ${categoryData.name}`);
        }

        this.loadCategories();
        this.showNotification('Kategoria zaktualizowana', 'success');
    }

    static deleteCategory(categoryId) {
        // Sprawdzamy, czy kategoria jest używana w transakcjach
        const transactions = Storage.getTransactions();
        const usedInTransactions = transactions.some(t => t.categoryId === categoryId);

        if (usedInTransactions) {
            alert('Nie można usunąć kategorii używanej w transakcjach');
            return;
        }

        if (!confirm('Czy na pewno chcesz usunąć tę kategorię?')) {
            return;
        }

        const categories = Storage.getCategories();
        const category = categories.find(c => c.id === categoryId);

        Storage.deleteCategory(categoryId);

        // Dodajemy wpis aktywności
        if (window.AuthManager && category) {
            window.AuthManager.addActivity('settings', `Usunięto kategorię: ${category.name}`);
        }

        this.loadCategories();
        this.showNotification('Kategoria usunięta', 'info');
    }

    // Zarządzanie kontami
    static addAccount(accountData) {
        if (!accountData.name.trim()) {
            alert('Wprowadź nazwę konta');
            return;
        }

        const accounts = Storage.getAccounts();

        // Sprawdzamy unikalność nazwy
        const existing = accounts.find(a => a.name.toLowerCase() === accountData.name.toLowerCase());
        if (existing) {
            alert('Konto o tej nazwie już istnieje');
            return;
        }

        Storage.addAccount(accountData);

        // Dodajemy wpis aktywności
        if (window.AuthManager) {
            window.AuthManager.addActivity('settings', `Dodano konto: ${accountData.name}`);
        }

        this.loadAccounts();
        this.showNotification('Konto dodane', 'success');
    }

    static editAccount(accountId) {
        const accounts = Storage.getAccounts();
        const account = accounts.find(a => a.id === accountId);

        if (!account) {
            alert('Konto nie znalezione');
            return;
        }

        if (window.app) {
            window.app.openSidePanel('addAccount', 'Edytuj konto', account);
        }
    }

    static updateAccount(accountData) {
        const accounts = Storage.getAccounts();

        // Sprawdzamy unikalność nazwy (wykluczając bieżące konto)
        const existing = accounts.find(a =>
            a.name.toLowerCase() === accountData.name.toLowerCase() && a.id !== accountData.id
        );
        if (existing) {
            alert('Konto o tej nazwie już istnieje');
            return;
        }

        Storage.updateAccount(accountData);

        // Dodajemy wpis aktywności
        if (window.AuthManager) {
            window.AuthManager.addActivity('settings', `Zaktualizowano konto: ${accountData.name}`);
        }

        this.loadAccounts();
        this.showNotification('Konto zaktualizowane', 'success');
    }

    static deleteAccount(accountId) {
        // Sprawdzamy, czy konto jest używane w transakcjach lub przelewach
        const transactions = Storage.getTransactions();
        const transfers = Storage.getTransfers();

        const usedInTransactions = transactions.some(t => t.accountId === accountId);
        const usedInTransfers = transfers.some(t =>
            t.fromAccountId === accountId || t.toAccountId === accountId
        );

        if (usedInTransactions || usedInTransfers) {
            alert('Nie można usunąć konta używanego w transakcjach lub przelewach');
            return;
        }

        if (!confirm('Czy na pewno chcesz usunąć to konto?')) {
            return;
        }

        const accounts = Storage.getAccounts();
        const account = accounts.find(a => a.id === accountId);

        Storage.deleteAccount(accountId);

        // Dodajemy wpis aktywności
        if (window.AuthManager && account) {
            window.AuthManager.addActivity('settings', `Usunięto konto: ${account.name}`);
        }

        this.loadAccounts();
        this.showNotification('Konto usunięte', 'info');
    }

    static showNotification(message, type = 'info') {
        // Używamy metody z TransactionsManager
        if (window.TransactionsManager && window.TransactionsManager.showNotification) {
            window.TransactionsManager.showNotification(message, type);
        }
    }
}

// Globalne funkcje dla HTML
function changeTheme(theme) {
    SettingsManager.changeTheme(theme);
}

// Eksportujemy do użycia w innych modułach
window.SettingsManager = SettingsManager;
