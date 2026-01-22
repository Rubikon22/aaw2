// Moduł zarządzania przelewami
class TransfersManager {
    static init() {
        this.loadTransfers();
    }

    static loadTransfers() {
        const transfers = Storage.getTransfers();
        const container = document.getElementById('transfersList');

        if (!container) return;

        if (transfers.length === 0) {
            container.innerHTML = this.getEmptyState();
            return;
        }

        // Sortujemy po dacie (najnowsze na górze)
        transfers.sort((a, b) => new Date(b.date) - new Date(a.date));

        const transfersHTML = transfers.map(transfer =>
            this.createTransferHTML(transfer)
        ).join('');

        container.innerHTML = transfersHTML;
    }

    static createTransferHTML(transfer) {
        const accounts = Storage.getAccounts();
        const fromAccount = accounts.find(a => a.id === transfer.fromAccountId);
        const toAccount = accounts.find(a => a.id === transfer.toAccountId);

        const fromAccountName = fromAccount ? fromAccount.name : 'Nieznane konto';
        const toAccountName = toAccount ? toAccount.name : 'Nieznane konto';

        const date = new Date(transfer.date).toLocaleDateString('pl-PL');

        return `
            <div class="transfer-item" data-id="${transfer.id}">
                <div class="transfer-info">
                    <div class="transfer-icon">
                        <i class="fas fa-exchange-alt"></i>
                    </div>
                    <div class="transfer-details">
                        <h4>${transfer.description || 'Przelew między kontami'}</h4>
                        <div class="transfer-accounts">
                            <span class="account-from">${fromAccountName}</span>
                            <i class="fas fa-arrow-right"></i>
                            <span class="account-to">${toAccountName}</span>
                        </div>
                    </div>
                </div>
                <div class="transfer-amount">${transfer.amount} zł</div>
                <div class="transfer-date">${date}</div>
                <div class="transfer-actions">
                    <button onclick="TransfersManager.deleteTransfer('${transfer.id}')"
                            class="btn-icon delete" title="Usuń">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    static getEmptyState() {
        return `
            <div class="empty-state">
                <i class="fas fa-exchange-alt"></i>
                <h3>Brak przelewów</h3>
                <p>Przelewy między Twoimi kontami będą wyświetlane tutaj</p>
            </div>
        `;
    }

    static addTransfer(transferData) {
        // Walidacja danych
        if (!transferData.amount || transferData.amount <= 0) {
            alert('Podaj prawidłową kwotę');
            return;
        }

        if (!transferData.fromAccountId || !transferData.toAccountId) {
            alert('Wybierz konta do przelewu');
            return;
        }

        if (transferData.fromAccountId === transferData.toAccountId) {
            alert('Nie można przelewać na to samo konto');
            return;
        }

        const accounts = Storage.getAccounts();
        const fromAccount = accounts.find(a => a.id === transferData.fromAccountId);

        if (!fromAccount) {
            alert('Konto źródłowe nie zostało znalezione');
            return;
        }

        if (fromAccount.balance < transferData.amount) {
            alert('Niewystarczające środki na koncie');
            return;
        }

        // Zapisujemy przelew
        Storage.addTransfer(transferData);

        // Aktualizujemy salda kont
        this.updateAccountsBalances(
            transferData.fromAccountId,
            transferData.toAccountId,
            transferData.amount
        );

        // Dodajemy wpis aktywności
        if (window.AuthManager) {
            window.AuthManager.addActivity('transfer',
                `Przelew: ${transferData.amount} zł`);
        }

        // Aktualizujemy interfejs
        this.loadTransfers();

        // Pokazujemy powiadomienie
        this.showNotification('Przelew wykonany pomyślnie', 'success');
    }

    static updateAccountsBalances(fromAccountId, toAccountId, amount) {
        const accounts = Storage.getAccounts();

        // Pobieramy z konta źródłowego
        const fromAccount = accounts.find(a => a.id === fromAccountId);
        if (fromAccount) {
            fromAccount.balance -= amount;
            Storage.updateAccount(fromAccount);
        }

        // Dodajemy na konto docelowe
        const toAccount = accounts.find(a => a.id === toAccountId);
        if (toAccount) {
            toAccount.balance += amount;
            Storage.updateAccount(toAccount);
        }
    }

    static deleteTransfer(transferId) {
        if (!confirm('Czy na pewno chcesz usunąć ten przelew? Salda kont nie zostaną przywrócone.')) {
            return;
        }

        const transfers = Storage.getTransfers();
        const filteredTransfers = transfers.filter(t => t.id !== transferId);
        Storage.setTransfers(filteredTransfers);

        // Dodajemy wpis aktywności
        if (window.AuthManager) {
            window.AuthManager.addActivity('transfer_delete', 'Przelew usunięty');
        }

        // Aktualizujemy interfejs
        this.loadTransfers();

        this.showNotification('Przelew usunięty', 'info');
    }

    static showNotification(message, type = 'info') {
        // Używamy metody z TransactionsManager
        if (window.TransactionsManager && window.TransactionsManager.showNotification) {
            window.TransactionsManager.showNotification(message, type);
        }
    }
}

// Eksportujemy do użycia w innych modułach
window.TransfersManager = TransfersManager;
