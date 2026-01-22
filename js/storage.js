/**
 * Moduł Storage - zarządzanie danymi w LocalStorage
 *
 * Odpowiada za:
 * - Przechowywanie danych użytkownika (transakcje, kategorie, konta)
 * - Eksport i import danych
 * - Separację danych między użytkownikami
 *
 * Wszystkie dane są zapisywane lokalnie w przeglądarce (LocalStorage API)
 * Dane są dostępne offline dzięki Service Worker
 */
class Storage {
    // Klucze do LocalStorage
    static KEYS = {
        USERS: 'finance_app_users',
        CURRENT_USER: 'finance_app_current_user',
        TRANSACTIONS: 'finance_app_transactions',
        TRANSFERS: 'finance_app_transfers',
        CATEGORIES: 'finance_app_categories',
        ACCOUNTS: 'finance_app_accounts',
        SETTINGS: 'finance_app_settings',
        USER_ACTIVITIES: 'finance_app_activities'
    };

    // Użytkownicy
    static getUsers() {
        const users = localStorage.getItem(this.KEYS.USERS);
        return users ? JSON.parse(users) : [];
    }

    static setUsers(users) {
        localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
    }

    static getCurrentUser() {
        const user = localStorage.getItem(this.KEYS.CURRENT_USER);
        return user ? JSON.parse(user) : null;
    }

    static setCurrentUser(user) {
        localStorage.setItem(this.KEYS.CURRENT_USER, JSON.stringify(user));

        // Aktualizujemy czas ostatniego logowania i dodajemy użytkownika do tablicy, jeśli go tam nie ma
        const users = this.getUsers();
        const userIndex = users.findIndex(u => u.id === user.id);
        if (userIndex !== -1) {
            // Użytkownik istnieje - aktualizujemy
            users[userIndex] = { ...user, lastLoginAt: new Date().toISOString() };
            this.setUsers(users);
        } else {
            // Użytkownika nie ma w tablicy - dodajemy
            user.lastLoginAt = new Date().toISOString();
            users.push(user);
            this.setUsers(users);
        }
    }

    static clearCurrentUser() {
        localStorage.removeItem(this.KEYS.CURRENT_USER);
    }

    // Transakcje
    static getTransactions() {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return [];

        const transactions = localStorage.getItem(this.KEYS.TRANSACTIONS);
        const allTransactions = transactions ? JSON.parse(transactions) : [];

        // Zwracamy tylko transakcje bieżącego użytkownika
        return allTransactions.filter(t => t.userId === currentUser.id);
    }

    static setTransactions(transactions) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return;

        // Pobieramy wszystkie transakcje
        const allTransactions = localStorage.getItem(this.KEYS.TRANSACTIONS);
        const existingTransactions = allTransactions ? JSON.parse(allTransactions) : [];

        // Usuwamy stare transakcje użytkownika
        const filteredTransactions = existingTransactions.filter(t => t.userId !== currentUser.id);

        // Dodajemy userId do wszystkich nowych transakcji
        const userTransactions = transactions.map(t => ({ ...t, userId: currentUser.id }));

        // Łączymy i zapisujemy
        const updatedTransactions = [...filteredTransactions, ...userTransactions];
        localStorage.setItem(this.KEYS.TRANSACTIONS, JSON.stringify(updatedTransactions));
    }

    static addTransaction(transaction) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return;

        const transactions = this.getTransactions();
        const newTransaction = { ...transaction, userId: currentUser.id };
        transactions.push(newTransaction);
        this.setTransactions(transactions);
    }

    static updateTransaction(transaction) {
        const transactions = this.getTransactions();
        const index = transactions.findIndex(t => t.id === transaction.id);
        if (index !== -1) {
            transactions[index] = { ...transaction, userId: this.getCurrentUser().id };
            this.setTransactions(transactions);
        }
    }

    static deleteTransaction(transactionId) {
        const transactions = this.getTransactions();
        const filteredTransactions = transactions.filter(t => t.id !== transactionId);
        this.setTransactions(filteredTransactions);
    }

    // Przelewy
    static getTransfers() {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return [];

        const transfers = localStorage.getItem(this.KEYS.TRANSFERS);
        const allTransfers = transfers ? JSON.parse(transfers) : [];

        return allTransfers.filter(t => t.userId === currentUser.id);
    }

    static setTransfers(transfers) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return;

        const allTransfers = localStorage.getItem(this.KEYS.TRANSFERS);
        const existingTransfers = allTransfers ? JSON.parse(allTransfers) : [];

        const filteredTransfers = existingTransfers.filter(t => t.userId !== currentUser.id);
        const userTransfers = transfers.map(t => ({ ...t, userId: currentUser.id }));

        const updatedTransfers = [...filteredTransfers, ...userTransfers];
        localStorage.setItem(this.KEYS.TRANSFERS, JSON.stringify(updatedTransfers));
    }

    static addTransfer(transfer) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return;

        const transfers = this.getTransfers();
        const newTransfer = { ...transfer, userId: currentUser.id };
        transfers.push(newTransfer);
        this.setTransfers(transfers);
    }

    // Kategorie
    static getCategories() {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return [];

        const categories = localStorage.getItem(this.KEYS.CATEGORIES);
        const allCategories = categories ? JSON.parse(categories) : [];

        return allCategories.filter(c => c.userId === currentUser.id);
    }

    static setCategories(categories) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return;

        const allCategories = localStorage.getItem(this.KEYS.CATEGORIES);
        const existingCategories = allCategories ? JSON.parse(allCategories) : [];

        const filteredCategories = existingCategories.filter(c => c.userId !== currentUser.id);
        const userCategories = categories.map(c => ({ ...c, userId: currentUser.id }));

        const updatedCategories = [...filteredCategories, ...userCategories];
        localStorage.setItem(this.KEYS.CATEGORIES, JSON.stringify(updatedCategories));
    }

    static addCategory(category) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return;

        const categories = this.getCategories();
        const newCategory = { ...category, userId: currentUser.id };
        categories.push(newCategory);
        this.setCategories(categories);
    }

    static updateCategory(category) {
        const categories = this.getCategories();
        const index = categories.findIndex(c => c.id === category.id);
        if (index !== -1) {
            categories[index] = { ...category, userId: this.getCurrentUser().id };
            this.setCategories(categories);
        }
    }

    static deleteCategory(categoryId) {
        const categories = this.getCategories();
        const filteredCategories = categories.filter(c => c.id !== categoryId);
        this.setCategories(filteredCategories);
    }

    // Konta
    static getAccounts() {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return [];

        const accounts = localStorage.getItem(this.KEYS.ACCOUNTS);
        const allAccounts = accounts ? JSON.parse(accounts) : [];

        return allAccounts.filter(a => a.userId === currentUser.id);
    }

    static setAccounts(accounts) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return;

        const allAccounts = localStorage.getItem(this.KEYS.ACCOUNTS);
        const existingAccounts = allAccounts ? JSON.parse(allAccounts) : [];

        const filteredAccounts = existingAccounts.filter(a => a.userId !== currentUser.id);
        const userAccounts = accounts.map(a => ({ ...a, userId: currentUser.id }));

        const updatedAccounts = [...filteredAccounts, ...userAccounts];
        localStorage.setItem(this.KEYS.ACCOUNTS, JSON.stringify(updatedAccounts));
    }

    static addAccount(account) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return;

        const accounts = this.getAccounts();
        const newAccount = { ...account, userId: currentUser.id };
        accounts.push(newAccount);
        this.setAccounts(accounts);
    }

    static updateAccount(account) {
        const accounts = this.getAccounts();
        const index = accounts.findIndex(a => a.id === account.id);
        if (index !== -1) {
            accounts[index] = { ...account, userId: this.getCurrentUser().id };
            this.setAccounts(accounts);
        }
    }

    static deleteAccount(accountId) {
        const accounts = this.getAccounts();
        const filteredAccounts = accounts.filter(a => a.id !== accountId);
        this.setAccounts(filteredAccounts);
    }

    // Ustawienia
    static getSettings() {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return this.getDefaultSettings();

        const settings = localStorage.getItem(this.KEYS.SETTINGS);
        const allSettings = settings ? JSON.parse(settings) : {};

        return allSettings[currentUser.id] || this.getDefaultSettings();
    }

    static setSettings(settings) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return;

        const allSettings = localStorage.getItem(this.KEYS.SETTINGS);
        const existingSettings = allSettings ? JSON.parse(allSettings) : {};

        existingSettings[currentUser.id] = settings;
        localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(existingSettings));
    }

    static getDefaultSettings() {
        return {
            theme: 'light',
            language: 'pl',
            currency: 'PLN',
            dateFormat: 'DD.MM.YYYY',
            notifications: true
        };
    }

    // Aktywność użytkownika
    static getUserActivities(userId) {
        const activities = localStorage.getItem(this.KEYS.USER_ACTIVITIES);
        const allActivities = activities ? JSON.parse(activities) : {};

        return allActivities[userId] || [];
    }

    static setUserActivities(userId, activities) {
        const allActivities = localStorage.getItem(this.KEYS.USER_ACTIVITIES);
        const existingActivities = allActivities ? JSON.parse(allActivities) : {};

        existingActivities[userId] = activities;
        localStorage.setItem(this.KEYS.USER_ACTIVITIES, JSON.stringify(existingActivities));
    }

    // Czyszczenie danych użytkownika
    static clearUserData(userId) {
        // Czyścimy transakcje
        const allTransactions = localStorage.getItem(this.KEYS.TRANSACTIONS);
        if (allTransactions) {
            const existingTransactions = JSON.parse(allTransactions);
            const filteredTransactions = existingTransactions.filter(t => t.userId !== userId);
            localStorage.setItem(this.KEYS.TRANSACTIONS, JSON.stringify(filteredTransactions));
        }

        // Czyścimy przelewy
        const allTransfers = localStorage.getItem(this.KEYS.TRANSFERS);
        if (allTransfers) {
            const existingTransfers = JSON.parse(allTransfers);
            const filteredTransfers = existingTransfers.filter(t => t.userId !== userId);
            localStorage.setItem(this.KEYS.TRANSFERS, JSON.stringify(filteredTransfers));
        }

        // Czyścimy kategorie
        const allCategories = localStorage.getItem(this.KEYS.CATEGORIES);
        if (allCategories) {
            const existingCategories = JSON.parse(allCategories);
            const filteredCategories = existingCategories.filter(c => c.userId !== userId);
            localStorage.setItem(this.KEYS.CATEGORIES, JSON.stringify(filteredCategories));
        }

        // Czyścimy konta
        const allAccounts = localStorage.getItem(this.KEYS.ACCOUNTS);
        if (allAccounts) {
            const existingAccounts = JSON.parse(allAccounts);
            const filteredAccounts = existingAccounts.filter(a => a.userId !== userId);
            localStorage.setItem(this.KEYS.ACCOUNTS, JSON.stringify(filteredAccounts));
        }

        // Czyścimy ustawienia
        const allSettings = localStorage.getItem(this.KEYS.SETTINGS);
        if (allSettings) {
            const existingSettings = JSON.parse(allSettings);
            delete existingSettings[userId];
            localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(existingSettings));
        }

        // Czyścimy aktywność
        const allActivities = localStorage.getItem(this.KEYS.USER_ACTIVITIES);
        if (allActivities) {
            const existingActivities = JSON.parse(allActivities);
            delete existingActivities[userId];
            localStorage.setItem(this.KEYS.USER_ACTIVITIES, JSON.stringify(existingActivities));
        }
    }

    // Eksport/import danych
    static exportUserData() {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return null;

        return {
            user: currentUser,
            transactions: this.getTransactions(),
            transfers: this.getTransfers(),
            categories: this.getCategories(),
            accounts: this.getAccounts(),
            settings: this.getSettings(),
            activities: this.getUserActivities(currentUser.id),
            exportedAt: new Date().toISOString()
        };
    }

    static importUserData(data, mergeMode = false) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return false;

        try {
            if (!mergeMode) {
                // Pełna zamiana danych
                this.setTransactions(data.transactions || []);
                this.setTransfers(data.transfers || []);
                this.setCategories(data.categories || []);
                this.setAccounts(data.accounts || []);
                this.setSettings(data.settings || this.getDefaultSettings());
            } else {
                // Łączenie danych
                if (data.transactions) {
                    const existing = this.getTransactions();
                    this.setTransactions([...existing, ...data.transactions]);
                }
                if (data.transfers) {
                    const existing = this.getTransfers();
                    this.setTransfers([...existing, ...data.transfers]);
                }
                if (data.categories) {
                    const existing = this.getCategories();
                    this.setCategories([...existing, ...data.categories]);
                }
                if (data.accounts) {
                    const existing = this.getAccounts();
                    this.setAccounts([...existing, ...data.accounts]);
                }
            }

            return true;
        } catch (error) {
            console.error('Błąd importu danych:', error);
            return false;
        }
    }

    // Narzędzia do debugowania
    static clearAllData() {
        Object.values(this.KEYS).forEach(key => {
            localStorage.removeItem(key);
        });
    }

    static getStorageSize() {
        let total = 0;
        Object.values(this.KEYS).forEach(key => {
            const item = localStorage.getItem(key);
            if (item) {
                total += item.length;
            }
        });
        return Math.round(total / 1024 * 100) / 100; // KB
    }
}

// Eksportujemy do użycia w innych modułach
window.Storage = Storage;
