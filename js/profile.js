// Moduł zarządzania profilem
class ProfileManager {
    static init() {
        this.loadProfileData();
        this.loadStatistics();
        this.loadActivity();
    }

    static loadProfileData() {
        const currentUser = Storage.getCurrentUser();
        if (!currentUser) return;

        // Szukamy elementów w aktywnej zawartości (tabContent), nie w ukrytym szablonie
        const tabContent = document.getElementById('tabContent');
        if (!tabContent) return;

        // Aktualizujemy informacje użytkownika
        const userNameElement = tabContent.querySelector('#userName');
        const userEmailElement = tabContent.querySelector('#userEmail');
        const avatarInitialsElement = tabContent.querySelector('#avatarInitials');
        const profileNameInput = tabContent.querySelector('#profileName');
        const profileEmailInput = tabContent.querySelector('#profileEmail');
        const profileLanguageSelect = tabContent.querySelector('#profileLanguage');

        if (userNameElement) userNameElement.textContent = currentUser.name;
        if (userEmailElement) {
            userEmailElement.textContent = currentUser.isGuest ? 'Tryb gościa' : currentUser.email;
        }
        if (avatarInitialsElement) {
            avatarInitialsElement.textContent = this.getInitials(currentUser.name);
        }

        if (profileNameInput) {
            profileNameInput.value = currentUser.name;
            profileNameInput.disabled = currentUser.isGuest;
        }
        if (profileEmailInput) {
            profileEmailInput.value = currentUser.email;
            profileEmailInput.disabled = currentUser.isGuest;
        }
        if (profileLanguageSelect) {
            profileLanguageSelect.value = currentUser.language || 'pl';
            profileLanguageSelect.disabled = currentUser.isGuest;
        }

        // Pokazujemy/ukrywamy powiadomienie dla gościa
        const guestNotice = tabContent.querySelector('#guestNotice');
        const saveButton = tabContent.querySelector('#saveProfileBtn');

        if (currentUser.isGuest) {
            if (guestNotice) guestNotice.style.display = 'block';
            if (saveButton) saveButton.style.display = 'none';
        } else {
            if (guestNotice) guestNotice.style.display = 'none';
            if (saveButton) saveButton.style.display = 'block';
        }
    }

    static loadStatistics() {
        const transactions = Storage.getTransactions();
        const categories = Storage.getCategories();

        // Szukamy elementów w aktywnej zawartości
        const tabContent = document.getElementById('tabContent');
        if (!tabContent) return;

        // Łączna liczba transakcji
        const totalTransactionsElement = tabContent.querySelector('#totalTransactions');
        if (totalTransactionsElement) {
            totalTransactionsElement.textContent = transactions.length;
        }

        // Łączna suma wydatków
        const totalExpenses = transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);

        const totalSpentElement = tabContent.querySelector('#totalSpent');
        if (totalSpentElement) {
            totalSpentElement.textContent = `${totalExpenses.toFixed(2)} zł`;
        }

        // Ulubiona kategoria
        const favoriteCategory = this.getFavoriteCategory(transactions, categories);
        const favoriteCategoryElement = tabContent.querySelector('#favoriteCategory');
        if (favoriteCategoryElement) {
            favoriteCategoryElement.textContent = favoriteCategory.name || '-';
        }

        // Miesięczne oszczędności
        const monthlySavings = this.getMonthlySavings(transactions);
        const monthlySavingsElement = tabContent.querySelector('#monthlySavings');
        if (monthlySavingsElement) {
            monthlySavingsElement.textContent = `${monthlySavings.toFixed(2)} zł`;
        }

        // Aktualizujemy trendy
        this.updateTrends(transactions);
    }

    static getFavoriteCategory(transactions, categories) {
        if (transactions.length === 0) return { name: '-', count: 0 };

        // Zliczamy liczbę transakcji według kategorii
        const categoryCount = {};
        transactions.forEach(t => {
            if (categoryCount[t.categoryId]) {
                categoryCount[t.categoryId]++;
            } else {
                categoryCount[t.categoryId] = 1;
            }
        });

        // Znajdujemy kategorię z największą liczbą transakcji
        let maxCount = 0;
        let favoriteId = null;

        for (const [categoryId, count] of Object.entries(categoryCount)) {
            if (count > maxCount) {
                maxCount = count;
                favoriteId = categoryId;
            }
        }

        const category = categories.find(c => c.id === favoriteId);
        return {
            name: category ? category.name : '-',
            count: maxCount
        };
    }

    static getMonthlySavings(transactions) {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const monthlyTransactions = transactions.filter(t =>
            new Date(t.date) >= startOfMonth
        );

        const income = monthlyTransactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);

        const expenses = monthlyTransactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);

        return income - expenses;
    }

    static updateTrends(transactions) {
        // Szukamy elementów w aktywnej zawartości
        const tabContent = document.getElementById('tabContent');
        if (!tabContent) return;

        // Transakcje za bieżący miesiąc
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthlyTransactions = transactions.filter(t =>
            new Date(t.date) >= startOfMonth
        );

        const transactionsTrendElement = tabContent.querySelector('#transactionsTrend');
        if (transactionsTrendElement) {
            const trendSpan = transactionsTrendElement.querySelector('span');
            if (trendSpan) {
                const thisMonth = window.i18n ? window.i18n.t('profile.this_month') : 'w tym miesiącu';
                trendSpan.textContent = `${monthlyTransactions.length} ${thisMonth}`;
            }
        }

        // Wydatki za miesiąc
        const monthlyExpenses = monthlyTransactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);

        const spentTrendElement = tabContent.querySelector('#spentTrend');
        if (spentTrendElement) {
            const trendSpan = spentTrendElement.querySelector('span');
            if (trendSpan) {
                const thisMonth = window.i18n ? window.i18n.t('profile.this_month') : 'w tym miesiącu';
                trendSpan.textContent = `${monthlyExpenses.toFixed(2)} zł ${thisMonth}`;
            }
        }

        // Ulubiona kategoria
        const categories = Storage.getCategories();
        const favoriteCategory = this.getFavoriteCategory(transactions, categories);

        const categoryTrendElement = tabContent.querySelector('#categoryTrend');
        if (categoryTrendElement) {
            const trendSpan = categoryTrendElement.querySelector('span');
            if (trendSpan) {
                const transactionsCount = window.i18n ? window.i18n.t('profile.transactions_count') : 'transakcji';
                trendSpan.textContent = `${favoriteCategory.count} ${transactionsCount}`;
            }
        }
    }

    static loadActivity() {
        const currentUser = Storage.getCurrentUser();
        if (!currentUser) return;

        // Szukamy elementów w aktywnej zawartości
        const tabContent = document.getElementById('tabContent');
        if (!tabContent) return;

        const activities = Storage.getUserActivities(currentUser.id);
        const container = tabContent.querySelector('#activityTimeline');

        if (!container) return;

        if (activities.length === 0) {
            container.innerHTML = this.getEmptyActivityState();
            return;
        }

        // Pokazujemy ostatnie 10 wpisów
        const recentActivities = activities.slice(0, 10);
        const activitiesHTML = recentActivities.map(activity =>
            this.createActivityHTML(activity)
        ).join('');

        container.innerHTML = activitiesHTML;
    }

    static createActivityHTML(activity) {
        const date = new Date(activity.timestamp);
        const timeAgo = this.getTimeAgo(date);

        const iconMap = {
            login: 'fas fa-sign-in-alt',
            logout: 'fas fa-sign-out-alt',
            register: 'fas fa-user-plus',
            transaction: 'fas fa-exchange-alt',
            transfer: 'fas fa-arrow-right-arrow-left',
            settings: 'fas fa-cog',
            password_change: 'fas fa-key',
            transaction_update: 'fas fa-edit',
            transaction_delete: 'fas fa-trash'
        };

        const icon = iconMap[activity.type] || 'fas fa-circle';

        return `
            <div class="activity-item">
                <div class="activity-icon ${activity.type}">
                    <i class="${icon}"></i>
                </div>
                <div class="activity-content">
                    <h4>${activity.description}</h4>
                    <p>Aktywność użytkownika</p>
                </div>
                <div class="activity-time">${timeAgo}</div>
            </div>
        `;
    }

    static getEmptyActivityState() {
        const noActivity = window.i18n ? window.i18n.t('profile.no_activity') : 'Brak aktywności';
        const noActivityDesc = window.i18n ? window.i18n.t('profile.no_activity_desc') : 'Historia twoich działań będzie wyświetlana tutaj';

        return `
            <div class="empty-state">
                <i class="fas fa-history"></i>
                <h3>${noActivity}</h3>
                <p>${noActivityDesc}</p>
            </div>
        `;
    }

    static getInitials(name) {
        if (!name) return 'U';

        const words = name.split(' ').filter(word => word.length > 0);
        if (words.length === 1) {
            return words[0].charAt(0).toUpperCase();
        }

        return words.slice(0, 2)
            .map(word => word.charAt(0).toUpperCase())
            .join('');
    }

    static getTimeAgo(date) {
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffMins < 1) {
            return 'przed chwilą';
        } else if (diffMins < 60) {
            return `${diffMins} min. temu`;
        } else if (diffHours < 24) {
            return `${diffHours} godz. temu`;
        } else if (diffDays < 7) {
            return `${diffDays} dni temu`;
        } else {
            return date.toLocaleDateString('pl-PL');
        }
    }

    // Metody do pracy z profilem
    static updateProfileData() {
        // Ta metoda jest wywoływana przy zmianie pól wprowadzania
        // Możemy dodać automatyczne zapisywanie tutaj
    }

    static saveProfileSettings() {
        const currentUser = Storage.getCurrentUser();
        if (!currentUser) {
            alert('Użytkownik niezalogowany');
            return;
        }

        if (currentUser.isGuest) {
            alert('W trybie gościa nie można zmieniać ustawień profilu');
            return;
        }

        // Szukamy elementów w aktywnej zawartości
        const tabContent = document.getElementById('tabContent');
        if (!tabContent) return;

        const profileNameInput = tabContent.querySelector('#profileName');
        const profileEmailInput = tabContent.querySelector('#profileEmail');
        const profileLanguageSelect = tabContent.querySelector('#profileLanguage');

        const profileName = profileNameInput ? profileNameInput.value.trim() : '';
        const profileEmail = profileEmailInput ? profileEmailInput.value.trim() : '';
        const profileLanguage = profileLanguageSelect ? profileLanguageSelect.value : currentUser.language;

        if (!profileName) {
            alert('Imię nie może być puste');
            return;
        }

        if (!profileEmail) {
            alert('Email nie może być pusty');
            return;
        }

        // Sprawdzamy unikalność email (jeśli zmieniony)
        if (profileEmail !== currentUser.email) {
            const users = Storage.getUsers();
            const existingUser = users.find(u => u.email === profileEmail && u.id !== currentUser.id);

            if (existingUser) {
                alert('Użytkownik z takim adresem email już istnieje');
                return;
            }
        }

        // Aktualizujemy dane użytkownika
        currentUser.name = profileName;
        currentUser.email = profileEmail;

        // Sprawdzamy, czy język się zmienił
        const languageChanged = currentUser.language !== profileLanguage;
        currentUser.language = profileLanguage;

        // Zapisujemy zaktualizowanego użytkownika (setCurrentUser również aktualizuje tablicę users)
        Storage.setCurrentUser(currentUser);

        // Jeśli język się zmienił, stosujemy go
        if (languageChanged && window.i18n) {
            window.i18n.setLanguage(profileLanguage);
        }

        // Dodajemy wpis aktywności
        if (window.AuthManager) {
            window.AuthManager.addActivity('settings', 'Profil zaktualizowany');
        }

        // Aktualizujemy interfejs - bezpośrednio aktualizujemy elementy
        const userNameEl = document.querySelector('#tabContent #userName');
        const userEmailEl = document.querySelector('#tabContent #userEmail');
        const avatarInitialsEl = document.querySelector('#tabContent #avatarInitials');

        if (userNameEl) userNameEl.textContent = profileName;
        if (userEmailEl) userEmailEl.textContent = profileEmail;
        if (avatarInitialsEl) avatarInitialsEl.textContent = this.getInitials(profileName);

        this.showNotification('Profil zapisany', 'success');
    }

    static changeAvatar() {
        // Dla uproszczenia po prostu zmieniamy inicjały
        // W prawdziwej aplikacji byłoby tu ładowanie obrazka
        const currentUser = Storage.getCurrentUser();
        if (!currentUser) return;

        const newName = prompt('Wprowadź imię do aktualizacji awatara:', currentUser.name);
        if (newName && newName.trim()) {
            // Szukamy elementów w aktywnej zawartości
            const tabContent = document.getElementById('tabContent');
            if (!tabContent) return;

            const profileNameInput = tabContent.querySelector('#profileName');
            if (profileNameInput) {
                profileNameInput.value = newName.trim();
                this.saveProfileSettings();
            }
        }
    }

    static showNotification(message, type = 'info') {
        // Używamy metody z TransactionsManager
        if (window.TransactionsManager && window.TransactionsManager.showNotification) {
            window.TransactionsManager.showNotification(message, type);
        }
    }
}

// Globalne funkcje dla HTML
function updateProfileData() {
    ProfileManager.updateProfileData();
}

function saveProfileSettings() {
    ProfileManager.saveProfileSettings();
}

function changeAvatar() {
    ProfileManager.changeAvatar();
}

// Eksportujemy do użycia w innych modułach
window.ProfileManager = ProfileManager;
