// Uproszczony moduł autoryzacji
class AuthManager {
    static startApp() {
        console.log('Uruchamianie aplikacji...');

        // Sprawdzamy, czy użytkownik już istnieje
        let currentUser = Storage.getCurrentUser();

        if (!currentUser) {
            // Tworzymy użytkownika automatycznie
            currentUser = {
                id: 'user_' + Date.now().toString(),
                name: 'Użytkownik',
                email: 'user@example.com',
                language: 'pl',
                createdAt: new Date().toISOString(),
                lastLoginAt: new Date().toISOString()
            };

            console.log('Utworzono nowego użytkownika:', currentUser);

            // Zapisujemy użytkownika
            Storage.setCurrentUser(currentUser);

            // Inicjalizujemy podstawowe dane dla użytkownika
            this.initializeUserData(currentUser.id);
        } else {
            console.log('Znaleziono istniejącego użytkownika:', currentUser);
        }

        // Dodajemy wpis aktywności
        this.addActivity('app_start', 'Uruchomienie aplikacji');

        console.log('Przechodzimy do głównego ekranu...');

        // Przechodzimy do głównego ekranu
        if (window.app) {
            window.app.currentUser = currentUser;
            window.app.showMainScreen();
        } else {
            console.error('window.app nie znaleziony! Próbujemy bezpośredniego przełączenia ekranów...');
            // Bezpośrednie przełączenie ekranów jeśli app nie znaleziony
            document.getElementById('authScreen').classList.add('hidden');
            document.getElementById('mainScreen').classList.remove('hidden');
        }
    }

    static initializeUserData(userId) {
        // Tworzenie domyślnych kategorii
        const defaultCategories = [
            { id: '1', name: 'Jedzenie i napoje', icon: 'fas fa-utensils', userId },
            { id: '2', name: 'Transport', icon: 'fas fa-car', userId },
            { id: '3', name: 'Zakupy', icon: 'fas fa-shopping-cart', userId },
            { id: '4', name: 'Rozrywka', icon: 'fas fa-gamepad', userId },
            { id: '5', name: 'Zdrowie', icon: 'fas fa-heart', userId },
            { id: '6', name: 'Praca', icon: 'fas fa-briefcase', userId }
        ];

        // Tworzenie domyślnych kont
        const defaultAccounts = [
            { id: '1', name: 'Konto główne', balance: 0, userId },
            { id: '2', name: 'Gotówka', balance: 0, userId }
        ];

        // Zapisujemy dane
        const existingCategories = Storage.getCategories();
        const existingAccounts = Storage.getAccounts();

        Storage.setCategories([...existingCategories, ...defaultCategories]);
        Storage.setAccounts([...existingAccounts, ...defaultAccounts]);
    }

    static changePassword(currentPassword, newPassword) {
        const currentUser = Storage.getCurrentUser();
        if (!currentUser) {
            return { success: false, message: 'Użytkownik niezalogowany' };
        }

        if (currentUser.password !== currentPassword) {
            return { success: false, message: 'Nieprawidłowe aktualne hasło' };
        }

        // Aktualizujemy hasło
        currentUser.password = newPassword;

        // Aktualizujemy na liście użytkowników
        const users = Storage.getUsers();
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            users[userIndex] = currentUser;
            Storage.setUsers(users);
            Storage.setCurrentUser(currentUser);
        }

        // Dodajemy wpis aktywności
        this.addActivity('password_change', 'Zmiana hasła');

        return { success: true, message: 'Hasło zostało zmienione' };
    }

    static addActivity(type, description) {
        const currentUser = Storage.getCurrentUser();
        if (!currentUser) return;

        const activity = {
            id: Date.now().toString(),
            type,
            description,
            timestamp: new Date().toISOString(),
            userId: currentUser.id
        };

        const activities = Storage.getUserActivities(currentUser.id);
        activities.unshift(activity); // Dodajemy na początek listy

        // Zostawiamy tylko ostatnie 100 wpisów
        if (activities.length > 100) {
            activities.splice(100);
        }

        Storage.setUserActivities(currentUser.id, activities);
    }

    static loginAsGuest() {
        console.log('Logowanie jako gość...');

        // Tworzymy tymczasowego użytkownika-gościa
        const guestUser = {
            id: 'guest_' + Date.now().toString(),
            name: 'Gość',
            email: 'guest@example.com',
            password: '',
            language: 'pl',
            isGuest: true,
            registeredAt: new Date().toISOString(),
            lastLoginAt: new Date().toISOString()
        };

        console.log('Utworzono użytkownika-gościa:', guestUser);

        // Zapisujemy gościa jako bieżącego użytkownika
        Storage.setCurrentUser(guestUser);

        // Inicjalizujemy podstawowe dane dla gościa
        this.initializeUserData(guestUser.id);

        // Dodajemy wpis aktywności
        this.addActivity('guest_login', 'Logowanie w trybie gościa');

        console.log('Przechodzimy do głównego ekranu...');

        // Przechodzimy do głównego ekranu
        if (window.app) {
            window.app.currentUser = guestUser;
            window.app.showMainScreen();
        } else {
            console.error('window.app nie znaleziony! Próbujemy bezpośredniego przełączenia ekranów...');
            // Bezpośrednie przełączenie ekranów jeśli app nie znaleziony
            document.getElementById('authScreen').classList.add('hidden');
            document.getElementById('mainScreen').classList.remove('hidden');
        }
    }

    static addDemoData(userId) {
        // Dodajemy demo transakcje dla przykładu
        const demoTransactions = [
            {
                id: 'demo_1',
                type: 'expense',
                amount: 1500,
                categoryId: '1', // Jedzenie i napoje
                accountId: '2', // Gotówka
                description: 'Zakupy w supermarkecie',
                date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                userId
            },
            {
                id: 'demo_2',
                type: 'expense',
                amount: 800,
                categoryId: '2', // Transport
                accountId: '1', // Konto główne
                description: 'Przejazd metrem',
                date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                userId
            },
            {
                id: 'demo_3',
                type: 'income',
                amount: 50000,
                categoryId: '6', // Praca
                accountId: '1', // Konto główne
                description: 'Wynagrodzenie',
                date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                userId
            },
            {
                id: 'demo_4',
                type: 'expense',
                amount: 2500,
                categoryId: '4', // Rozrywka
                accountId: '2', // Gotówka
                description: 'Kino ze znajomymi',
                date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
                userId
            },
            {
                id: 'demo_5',
                type: 'expense',
                amount: 12000,
                categoryId: '3', // Zakupy
                accountId: '1', // Konto główne
                description: 'Ubrania',
                date: new Date().toISOString().split('T')[0],
                timestamp: new Date().toISOString(),
                userId
            }
        ];

        // Zapisujemy demo-transakcje
        const existingTransactions = JSON.parse(localStorage.getItem(Storage.KEYS.TRANSACTIONS) || '[]');
        const updatedTransactions = [...existingTransactions, ...demoTransactions];
        localStorage.setItem(Storage.KEYS.TRANSACTIONS, JSON.stringify(updatedTransactions));

        // Aktualizujemy salda kont
        const accounts = Storage.getAccounts();
        accounts.forEach(account => {
            if (account.id === '1') { // Konto główne
                account.balance = 35700; // 50000 - 800 - 12000
            } else if (account.id === '2') { // Gotówka
                account.balance = 6000; // 10000 - 1500 - 2500
            }
        });
        Storage.setAccounts(accounts);

        // Dodajemy demo-przelew
        const demoTransfer = {
            id: 'demo_transfer_1',
            amount: 10000,
            fromAccountId: '1',
            toAccountId: '2',
            description: 'Wypłata gotówki',
            date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
            userId
        };

        const existingTransfers = JSON.parse(localStorage.getItem(Storage.KEYS.TRANSFERS) || '[]');
        const updatedTransfers = [...existingTransfers, demoTransfer];
        localStorage.setItem(Storage.KEYS.TRANSFERS, JSON.stringify(updatedTransfers));
    }

    static logout() {
        const currentUser = Storage.getCurrentUser();
        if (currentUser) {
            if (currentUser.isGuest) {
                // Dla gościa czyścimy wszystkie dane
                this.clearGuestData(currentUser.id);
            } else {
                this.addActivity('logout', 'Wylogowanie z systemu');
            }
        }

        Storage.clearCurrentUser();

        if (window.app) {
            window.app.currentUser = null;
            window.app.showAuthScreen();
        }
    }

    static clearGuestData(userId) {
        // Czyścimy dane gościa przy wylogowaniu
        Storage.clearUserData(userId);
    }

    static deleteAllUserData() {
        const currentUser = Storage.getCurrentUser();
        if (!currentUser) return;

        if (!confirm('Czy na pewno chcesz usunąć WSZYSTKIE dane? Ta operacja jest nieodwracalna!')) {
            return;
        }

        if (!confirm('To ostateczne potwierdzenie. Wszystkie twoje transakcje, konta i ustawienia zostaną trwale usunięte. Kontynuować?')) {
            return;
        }

        // Usuwamy wszystkie dane użytkownika
        Storage.clearUserData(currentUser.id);

        // Usuwamy użytkownika
        const users = Storage.getUsers();
        const filteredUsers = users.filter(u => u.id !== currentUser.id);
        Storage.setUsers(filteredUsers);

        // Czyścimy bieżącą sesję
        Storage.clearCurrentUser();

        alert('Wszystkie dane zostały pomyślnie usunięte');

        // Przechodzimy do ekranu autoryzacji
        if (window.app) {
            window.app.currentUser = null;
            window.app.showAuthScreen();
        }
    }
}

// Globalna funkcja dla HTML
function startApp() {
    AuthManager.startApp();
}

function changePassword() {
    // Ta funkcja będzie wywołana z profilu przez panel boczny
}

function confirmDeleteAllData() {
    AuthManager.deleteAllUserData();
}

// Eksportujemy do użycia w innych modułach
window.AuthManager = AuthManager;
