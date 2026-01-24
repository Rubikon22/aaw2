// Moduł zarządzania transakcjami
class TransactionsManager {
    static init() {
        this.loadTransactions();
        this.updateDashboard();
        this.setupFilters();
        this.loadFilterOptions();
    }

    static loadTransactions() {
        const transactions = Storage.getTransactions();
        const container = document.getElementById('transactionsList');

        if (!container) return;

        if (transactions.length === 0) {
            container.innerHTML = this.getEmptyState();
            return;
        }

        // Sortujemy po dacie (najnowsze na górze)
        transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

        const transactionsHTML = transactions.map(transaction =>
            this.createTransactionHTML(transaction)
        ).join('');

        container.innerHTML = transactionsHTML;
    }

    static createTransactionHTML(transaction) {
        const category = Storage.getCategories().find(c => c.id === transaction.categoryId);
        const account = Storage.getAccounts().find(a => a.id === transaction.accountId);

        const categoryName = category ? category.name : 'Nieznana kategoria';
        const categoryIcon = category ? category.icon : 'fas fa-question';
        const accountName = account ? account.name : 'Nieznane konto';

        const typeClass = transaction.type === 'income' ? 'income' : 'expense';
        const typeIcon = transaction.type === 'income' ? 'fas fa-arrow-up' : 'fas fa-arrow-down';
        const amount = transaction.type === 'income' ? `+${transaction.amount}` : `-${transaction.amount}`;

        const date = new Date(transaction.date).toLocaleDateString('pl-PL');

        // Miniatura paragonu (jeśli istnieje)
        const receiptThumbnail = transaction.receiptImage ? `
            <div class="transaction-receipt-container">
                <div class="transaction-receipt" onclick="TransactionsManager.viewReceipt('${transaction.id}')" title="Kliknij aby powiększyć">
                    <img src="${transaction.receiptImage}" alt="Paragon">
                    <div class="receipt-overlay">
                        <i class="fas fa-search-plus"></i>
                    </div>
                </div>
                <span class="receipt-label">Paragon</span>
            </div>
        ` : '';

        return `
            <div class="transaction-item ${transaction.receiptImage ? 'has-receipt' : ''}" data-id="${transaction.id}">
                <div class="transaction-info">
                    <div class="transaction-icon ${typeClass}">
                        <i class="${typeIcon}"></i>
                    </div>
                    <div class="transaction-details">
                        <h4>${transaction.description || categoryName}</h4>
                        <p>
                            <i class="${categoryIcon}"></i> ${categoryName} •
                            <i class="fas fa-credit-card"></i> ${accountName}
                            ${transaction.receiptImage ? '<span class="receipt-badge"><i class="fas fa-camera"></i> Zdjęcie</span>' : ''}
                        </p>
                    </div>
                </div>
                ${receiptThumbnail}
                <div class="transaction-amount ${typeClass}">${amount} zł</div>
                <div class="transaction-date">${date}</div>
                <div class="transaction-actions">
                    <button onclick="TransactionsManager.editTransaction('${transaction.id}')"
                            class="btn-icon edit" title="Edytuj">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="TransactionsManager.deleteTransaction('${transaction.id}')"
                            class="btn-icon delete" title="Usuń">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Otwórz podgląd paragonu
     */
    static viewReceipt(transactionId) {
        const transactions = Storage.getTransactions();
        const transaction = transactions.find(t => t.id === transactionId);

        if (transaction && transaction.receiptImage && window.pwa) {
            window.pwa.openReceiptViewer(transaction.receiptImage);
        }
    }

    static getEmptyState() {
        return `
            <div class="empty-state">
                <i class="fas fa-receipt"></i>
                <h3>Brak transakcji</h3>
                <p>Dodaj swoją pierwszą transakcję, aby rozpocząć śledzenie finansów</p>
            </div>
        `;
    }

    static updateDashboard() {
        const transactions = Storage.getTransactions();

        let totalIncome = 0;
        let totalExpenses = 0;

        transactions.forEach(transaction => {
            if (transaction.type === 'income') {
                totalIncome += transaction.amount;
            } else {
                totalExpenses += transaction.amount;
            }
        });

        const totalBalance = totalIncome - totalExpenses;

        // Aktualizujemy elementy interfejsu
        const incomeElement = document.getElementById('totalIncome');
        const expensesElement = document.getElementById('totalExpenses');
        const balanceElement = document.getElementById('totalBalance');

        if (incomeElement) {
            incomeElement.textContent = `${totalIncome.toFixed(2)} zł`;
        }

        if (expensesElement) {
            expensesElement.textContent = `${totalExpenses.toFixed(2)} zł`;
        }

        if (balanceElement) {
            balanceElement.textContent = `${totalBalance.toFixed(2)} zł`;
            balanceElement.className = `amount ${totalBalance >= 0 ? 'income' : 'expense'}`;
        }
    }

    static setupFilters() {
        const searchInput = document.getElementById('searchTransactions');
        const categoryFilter = document.getElementById('filterCategory');
        const accountFilter = document.getElementById('filterAccount');

        if (searchInput) {
            searchInput.addEventListener('input', () => this.filterTransactions());
        }

        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => this.filterTransactions());
        }

        if (accountFilter) {
            accountFilter.addEventListener('change', () => this.filterTransactions());
        }
    }

    static loadFilterOptions() {
        const categories = Storage.getCategories();
        const accounts = Storage.getAccounts();

        // Wypełniamy select kategorii
        const categoryFilter = document.getElementById('filterCategory');
        if (categoryFilter) {
            const categoryOptions = categories.map(cat =>
                `<option value="${cat.id}">${cat.name}</option>`
            ).join('');

            categoryFilter.innerHTML = `
                <option value="">Wszystkie kategorie</option>
                ${categoryOptions}
            `;
        }

        // Wypełniamy select kont
        const accountFilter = document.getElementById('filterAccount');
        if (accountFilter) {
            const accountOptions = accounts.map(acc =>
                `<option value="${acc.id}">${acc.name}</option>`
            ).join('');

            accountFilter.innerHTML = `
                <option value="">Wszystkie konta</option>
                ${accountOptions}
            `;
        }
    }

    static filterTransactions() {
        const searchTerm = document.getElementById('searchTransactions')?.value.toLowerCase() || '';
        const selectedCategory = document.getElementById('filterCategory')?.value || '';
        const selectedAccount = document.getElementById('filterAccount')?.value || '';

        const transactions = Storage.getTransactions();
        const categories = Storage.getCategories();

        const filteredTransactions = transactions.filter(transaction => {
            // Filtr po zapytaniu wyszukiwania
            const category = categories.find(c => c.id === transaction.categoryId);
            const categoryName = category ? category.name : '';
            const description = transaction.description || '';

            const matchesSearch =
                description.toLowerCase().includes(searchTerm) ||
                categoryName.toLowerCase().includes(searchTerm);

            // Filtr po kategorii
            const matchesCategory = selectedCategory === '' || transaction.categoryId === selectedCategory;

            // Filtr po koncie
            const matchesAccount = selectedAccount === '' || transaction.accountId === selectedAccount;

            return matchesSearch && matchesCategory && matchesAccount;
        });

        // Wyświetlamy przefiltrowane transakcje
        this.displayFilteredTransactions(filteredTransactions);
    }

    static displayFilteredTransactions(transactions) {
        const container = document.getElementById('transactionsList');
        if (!container) return;

        if (transactions.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h3>Nie znaleziono transakcji</h3>
                    <p>Spróbuj zmienić parametry wyszukiwania</p>
                </div>
            `;
            return;
        }

        // Sortujemy po dacie
        transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

        const transactionsHTML = transactions.map(transaction =>
            this.createTransactionHTML(transaction)
        ).join('');

        container.innerHTML = transactionsHTML;
    }

    static addTransaction(transactionData) {
        // Walidacja danych
        if (!transactionData.amount || transactionData.amount <= 0) {
            alert('Podaj prawidłową kwotę');
            return;
        }

        if (!transactionData.categoryId) {
            alert('Wybierz kategorię');
            return;
        }

        if (!transactionData.accountId) {
            alert('Wybierz konto');
            return;
        }

        // Zapisujemy transakcję
        Storage.addTransaction(transactionData);

        // Aktualizujemy saldo konta
        this.updateAccountBalance(transactionData.accountId, transactionData.amount, transactionData.type);

        // Dodajemy wpis aktywności
        if (window.AuthManager) {
            const description = transactionData.type === 'income'
                ? `Dodano przychód: ${transactionData.amount} zł`
                : `Dodano wydatek: ${transactionData.amount} zł`;
            window.AuthManager.addActivity('transaction', description);
        }

        // Aktualizujemy interfejs
        this.loadTransactions();
        this.updateDashboard();
        this.loadFilterOptions();

        // Pokazujemy powiadomienie
        this.showNotification('Transakcja dodana', 'success');
    }

    static editTransaction(transactionId) {
        const transactions = Storage.getTransactions();
        const transaction = transactions.find(t => t.id === transactionId);

        if (!transaction) {
            alert('Transakcja nie została znaleziona');
            return;
        }

        // Otwieramy formularz edycji
        if (window.app) {
            window.app.openSidePanel('addTransaction', 'Edytuj transakcję', transaction);
        }
    }

    static updateTransaction(transactionData) {
        const oldTransaction = Storage.getTransactions().find(t => t.id === transactionData.id);
        if (!oldTransaction) {
            alert('Transakcja nie została znaleziona');
            return;
        }

        // Przywracamy stare saldo
        this.updateAccountBalance(
            oldTransaction.accountId,
            oldTransaction.amount,
            oldTransaction.type === 'income' ? 'expense' : 'income'
        );

        // Stosujemy nowe saldo
        this.updateAccountBalance(
            transactionData.accountId,
            transactionData.amount,
            transactionData.type
        );

        // Aktualizujemy transakcję
        Storage.updateTransaction(transactionData);

        // Dodajemy wpis aktywności
        if (window.AuthManager) {
            window.AuthManager.addActivity('transaction_update', 'Transakcja zaktualizowana');
        }

        // Aktualizujemy interfejs
        this.loadTransactions();
        this.updateDashboard();

        this.showNotification('Transakcja zaktualizowana', 'success');
    }

    static deleteTransaction(transactionId) {
        if (!confirm('Czy na pewno chcesz usunąć tę transakcję?')) {
            return;
        }

        const transaction = Storage.getTransactions().find(t => t.id === transactionId);
        if (!transaction) {
            alert('Transakcja nie została znaleziona');
            return;
        }

        // Przywracamy saldo konta
        this.updateAccountBalance(
            transaction.accountId,
            transaction.amount,
            transaction.type === 'income' ? 'expense' : 'income'
        );

        // Usuwamy transakcję
        Storage.deleteTransaction(transactionId);

        // Dodajemy wpis aktywności
        if (window.AuthManager) {
            window.AuthManager.addActivity('transaction_delete', 'Transakcja usunięta');
        }

        // Aktualizujemy interfejs
        this.loadTransactions();
        this.updateDashboard();

        this.showNotification('Transakcja usunięta', 'info');
    }

    static updateAccountBalance(accountId, amount, type) {
        const accounts = Storage.getAccounts();
        const account = accounts.find(a => a.id === accountId);

        if (!account) return;

        if (type === 'income') {
            account.balance += amount;
        } else {
            account.balance -= amount;
        }

        Storage.updateAccount(account);
    }

    static showNotification(message, type = 'info') {
        // Tworzymy powiadomienie
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'times' : 'info'}"></i>
            <span>${message}</span>
        `;

        // Dodajemy style dla powiadomienia
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--${type === 'success' ? 'success' : type === 'error' ? 'danger' : 'info'}-color);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: var(--border-radius);
            box-shadow: var(--shadow-lg);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            animation: slideInRight 0.3s ease-out;
        `;

        document.body.appendChild(notification);

        // Usuwamy powiadomienie po 3 sekundach
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Statystyki dla raportów
    static getStatistics(period = 'month') {
        const transactions = Storage.getTransactions();
        const now = new Date();
        let startDate;

        switch (period) {
            case 'week':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'quarter':
                const quarter = Math.floor(now.getMonth() / 3);
                startDate = new Date(now.getFullYear(), quarter * 3, 1);
                break;
            case 'year':
                startDate = new Date(now.getFullYear(), 0, 1);
                break;
            default:
                startDate = new Date(0); // Cały czas
        }

        const filteredTransactions = transactions.filter(t =>
            new Date(t.date) >= startDate
        );

        const income = filteredTransactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);

        const expenses = filteredTransactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);

        return {
            income,
            expenses,
            balance: income - expenses,
            transactionCount: filteredTransactions.length,
            transactions: filteredTransactions
        };
    }
}

// Globalne funkcje dla HTML
function filterTransactions() {
    TransactionsManager.filterTransactions();
}

// Eksportujemy do użycia w innych modułach
window.TransactionsManager = TransactionsManager;
