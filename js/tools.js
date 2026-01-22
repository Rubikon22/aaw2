// Moduł narzędzi (eksport/import)
class ToolsManager {
    static init() {
        this.selectedFormat = 'csv';
        this.selectedFile = null;
    }

    static selectFormat(format) {
        this.selectedFormat = format;

        // Aktualizujemy UI
        document.querySelectorAll('.format-option').forEach(option => {
            option.classList.remove('selected');
        });

        event.target.closest('.format-option').classList.add('selected');
    }

    static performExport() {
        const dateFrom = document.getElementById('exportDateFrom')?.value;
        const dateTo = document.getElementById('exportDateTo')?.value;

        // Pobieramy dane do eksportu
        const data = this.prepareExportData(dateFrom, dateTo);

        if (!data || data.length === 0) {
            alert('Brak danych do eksportu w wybranym okresie');
            return;
        }

        // Eksportujemy w wybranym formacie
        if (this.selectedFormat === 'csv') {
            this.exportToCSV(data, dateFrom, dateTo);
        } else if (this.selectedFormat === 'json') {
            this.exportToJSON(data, dateFrom, dateTo);
        }

        // Dodajemy wpis aktywności
        if (window.AuthManager) {
            window.AuthManager.addActivity('export',
                `Dane wyeksportowane (${this.selectedFormat.toUpperCase()})`);
        }

        this.showNotification('Dane pomyślnie wyeksportowane', 'success');
    }

    static prepareExportData(dateFrom, dateTo) {
        const transactions = Storage.getTransactions();
        const transfers = Storage.getTransfers();
        const categories = Storage.getCategories();
        const accounts = Storage.getAccounts();

        // Tworzymy mapy dla szybkiego wyszukiwania
        const categoryMap = Object.fromEntries(categories.map(c => [c.id, c]));
        const accountMap = Object.fromEntries(accounts.map(a => [a.id, a]));

        // Filtrujemy transakcje po dacie
        let filteredTransactions = transactions;
        if (dateFrom) {
            filteredTransactions = filteredTransactions.filter(t => t.date >= dateFrom);
        }
        if (dateTo) {
            filteredTransactions = filteredTransactions.filter(t => t.date <= dateTo);
        }

        // Przygotowujemy dane transakcji
        const transactionData = filteredTransactions.map(t => ({
            id: t.id,
            date: t.date,
            type: t.type === 'income' ? 'Przychód' : 'Wydatek',
            amount: t.amount,
            category: categoryMap[t.categoryId]?.name || 'Nieznana kategoria',
            account: accountMap[t.accountId]?.name || 'Nieznane konto',
            description: t.description || '',
            timestamp: t.timestamp
        }));

        // Filtrujemy przelewy po dacie
        let filteredTransfers = transfers;
        if (dateFrom) {
            filteredTransfers = filteredTransfers.filter(t => t.date >= dateFrom);
        }
        if (dateTo) {
            filteredTransfers = filteredTransfers.filter(t => t.date <= dateTo);
        }

        // Przygotowujemy dane przelewów
        const transferData = filteredTransfers.map(t => ({
            id: t.id,
            date: t.date,
            type: 'Przelew',
            amount: t.amount,
            from_account: accountMap[t.fromAccountId]?.name || 'Nieznane konto',
            to_account: accountMap[t.toAccountId]?.name || 'Nieznane konto',
            description: t.description || '',
            timestamp: t.timestamp
        }));

        return {
            transactions: transactionData,
            transfers: transferData,
            categories: categories.map(c => ({
                id: c.id,
                name: c.name,
                icon: c.icon
            })),
            accounts: accounts.map(a => ({
                id: a.id,
                name: a.name,
                balance: a.balance
            }))
        };
    }

    static exportToCSV(data, dateFrom, dateTo) {
        // Eksport transakcji
        if (data.transactions.length > 0) {
            const csvTransactions = this.arrayToCSV(data.transactions);
            this.downloadFile(csvTransactions, 'transactions', 'csv', dateFrom, dateTo);
        }

        // Eksport przelewów
        if (data.transfers.length > 0) {
            const csvTransfers = this.arrayToCSV(data.transfers);
            this.downloadFile(csvTransfers, 'transfers', 'csv', dateFrom, dateTo);
        }

        // Eksport kategorii
        if (data.categories.length > 0) {
            const csvCategories = this.arrayToCSV(data.categories);
            this.downloadFile(csvCategories, 'categories', 'csv');
        }

        // Eksport kont
        if (data.accounts.length > 0) {
            const csvAccounts = this.arrayToCSV(data.accounts);
            this.downloadFile(csvAccounts, 'accounts', 'csv');
        }
    }

    static exportToJSON(data, dateFrom, dateTo) {
        const jsonData = {
            ...data,
            exportInfo: {
                exportedAt: new Date().toISOString(),
                dateFrom: dateFrom || null,
                dateTo: dateTo || null,
                user: Storage.getCurrentUser()?.email
            }
        };

        const jsonString = JSON.stringify(jsonData, null, 2);
        this.downloadFile(jsonString, 'finance_data', 'json', dateFrom, dateTo);
    }

    static arrayToCSV(array) {
        if (array.length === 0) return '';

        const headers = Object.keys(array[0]);
        const csvRows = [];

        // Dodajemy nagłówki
        csvRows.push(headers.map(header => `"${header}"`).join(','));

        // Dodajemy dane
        for (const row of array) {
            const values = headers.map(header => {
                const value = row[header];
                return `"${String(value).replace(/"/g, '""')}"`;
            });
            csvRows.push(values.join(','));
        }

        return csvRows.join('\n');
    }

    static downloadFile(content, name, extension, dateFrom = null, dateTo = null) {
        const blob = new Blob([content], {
            type: extension === 'csv' ? 'text/csv' : 'application/json'
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');

        let filename = name;
        if (dateFrom && dateTo) {
            filename += `_${dateFrom}_${dateTo}`;
        } else if (dateFrom || dateTo) {
            filename += `_${dateFrom || dateTo}`;
        }
        filename += `_${new Date().toISOString().split('T')[0]}.${extension}`;

        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        URL.revokeObjectURL(url);
    }

    // Import danych
    static handleFileSelect(event) {
        const file = event.target.files[0];
        if (!file) return;

        this.selectedFile = file;

        // Aktualizujemy UI
        const uploadArea = document.querySelector('.file-upload');
        const importButton = document.getElementById('importButton');

        if (uploadArea) {
            uploadArea.innerHTML = `
                <i class="fas fa-file"></i>
                <h4>Wybrany plik: ${file.name}</h4>
                <p>Rozmiar: ${this.formatFileSize(file.size)}</p>
            `;
        }

        if (importButton) {
            importButton.disabled = false;
        }
    }

    static performImport() {
        if (!this.selectedFile) {
            alert('Wybierz plik do importu');
            return;
        }

        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const content = e.target.result;

                if (this.selectedFile.name.endsWith('.json')) {
                    this.importJSON(content);
                } else if (this.selectedFile.name.endsWith('.csv')) {
                    this.importCSV(content);
                } else {
                    alert('Nieobsługiwany format pliku');
                    return;
                }

                this.showNotification('Dane pomyślnie zaimportowane', 'success');

                // Dodajemy wpis aktywności
                if (window.AuthManager) {
                    window.AuthManager.addActivity('import', 'Dane zaimportowane');
                }

                // Aktualizujemy interfejs
                setTimeout(() => {
                    if (window.app && window.app.currentTab) {
                        window.app.showTab(window.app.currentTab);
                    }
                }, 1000);

            } catch (error) {
                console.error('Błąd importu:', error);
                alert('Błąd podczas importu pliku: ' + error.message);
            }
        };

        reader.readAsText(this.selectedFile);
    }

    static importJSON(content) {
        const data = JSON.parse(content);

        if (!data.transactions && !data.transfers && !data.categories && !data.accounts) {
            alert('Plik nie zawiera danych do importu');
            return;
        }

        // Importujemy kategorie (najpierw)
        if (data.categories && Array.isArray(data.categories)) {
            const existingCategories = Storage.getCategories();
            const newCategories = data.categories.filter(cat =>
                !existingCategories.some(existing => existing.name === cat.name)
            );

            newCategories.forEach(cat => {
                Storage.addCategory({
                    ...cat,
                    id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
                });
            });
        }

        // Importujemy konta
        if (data.accounts && Array.isArray(data.accounts)) {
            const existingAccounts = Storage.getAccounts();
            const newAccounts = data.accounts.filter(acc =>
                !existingAccounts.some(existing => existing.name === acc.name)
            );

            newAccounts.forEach(acc => {
                Storage.addAccount({
                    ...acc,
                    id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
                });
            });
        }

        // Tworzymy mapy odpowiedników dla importu transakcji
        const categories = Storage.getCategories();
        const accounts = Storage.getAccounts();

        // Importujemy transakcje
        if (data.transactions && Array.isArray(data.transactions)) {
            data.transactions.forEach(transaction => {
                const category = categories.find(c => c.name === transaction.category);
                const account = accounts.find(a => a.name === transaction.account);

                if (category && account) {
                    Storage.addTransaction({
                        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                        type: transaction.type === 'Przychód' ? 'income' : 'expense',
                        amount: parseFloat(transaction.amount),
                        categoryId: category.id,
                        accountId: account.id,
                        description: transaction.description || '',
                        date: transaction.date,
                        timestamp: transaction.timestamp || new Date().toISOString()
                    });
                }
            });
        }

        // Importujemy przelewy
        if (data.transfers && Array.isArray(data.transfers)) {
            data.transfers.forEach(transfer => {
                const fromAccount = accounts.find(a => a.name === transfer.from_account);
                const toAccount = accounts.find(a => a.name === transfer.to_account);

                if (fromAccount && toAccount) {
                    Storage.addTransfer({
                        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                        amount: parseFloat(transfer.amount),
                        fromAccountId: fromAccount.id,
                        toAccountId: toAccount.id,
                        description: transfer.description || '',
                        date: transfer.date,
                        timestamp: transfer.timestamp || new Date().toISOString()
                    });
                }
            });
        }
    }

    static importCSV(content) {
        // Prosty import CSV (tylko transakcje dla przykładu)
        const lines = content.split('\n').filter(line => line.trim());
        if (lines.length < 2) {
            alert('Plik CSV musi zawierać nagłówki i dane');
            return;
        }

        const headers = lines[0].split(',').map(header => header.replace(/"/g, '').trim());
        const transactions = [];

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(value => value.replace(/"/g, '').trim());

            if (values.length >= headers.length) {
                const transaction = {};
                headers.forEach((header, index) => {
                    transaction[header] = values[index];
                });
                transactions.push(transaction);
            }
        }

        // Importujemy transakcje
        const categories = Storage.getCategories();
        const accounts = Storage.getAccounts();

        transactions.forEach(t => {
            const category = categories.find(c => c.name === t.category);
            const account = accounts.find(a => a.name === t.account);

            if (category && account && t.date && t.amount) {
                Storage.addTransaction({
                    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                    type: t.type === 'Przychód' ? 'income' : 'expense',
                    amount: parseFloat(t.amount),
                    categoryId: category.id,
                    accountId: account.id,
                    description: t.description || '',
                    date: t.date,
                    timestamp: new Date().toISOString()
                });
            }
        });
    }

    static formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';

        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));

        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    static showNotification(message, type = 'info') {
        // Używamy metody z TransactionsManager
        if (window.TransactionsManager && window.TransactionsManager.showNotification) {
            window.TransactionsManager.showNotification(message, type);
        }
    }
}

// Globalne funkcje dla HTML
function selectFormat(format) {
    ToolsManager.selectFormat(format);
}

function exportData() {
    ToolsManager.performExport();
}

function importData() {
    ToolsManager.performImport();
}

// Eksportujemy do użycia w innych modułach
window.ToolsManager = ToolsManager;
