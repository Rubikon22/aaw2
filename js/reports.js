// Moduł raportów i analityki
class ReportsManager {
    static init() {
        this.currentPeriod = 'month';
        this.loadReports();
    }

    static changePeriod(period) {
        this.currentPeriod = period;

        // Aktualizujemy aktywną zakładkę
        document.querySelectorAll('.period-tab').forEach(tab => {
            tab.classList.remove('active');
        });

        document.querySelector(`[data-period="${period}"]`)?.classList.add('active');

        // Przeładowujemy raporty
        this.loadReports();
    }

    static loadReports() {
        this.loadSummary();
        this.loadCategoryBreakdown();
        this.loadAccountBreakdown();
        this.renderCharts();
    }

    static loadSummary() {
        const statistics = this.getStatistics(this.currentPeriod);

        // Aktualizujemy elementy interfejsu
        this.updateElement('reportIncome', `${statistics.income.toFixed(2)} zł`);
        this.updateElement('reportExpenses', `${statistics.expenses.toFixed(2)} zł`);
        this.updateElement('reportSavings', `${statistics.balance.toFixed(2)} zł`);
        this.updateElement('reportTransactions', statistics.transactionCount.toString());

        // Aktualizujemy trendy (dla uproszczenia pokazujemy statyczne dane)
        this.updateTrend('incomeTrend', statistics.income > 0 ? 'up' : 'neutral', '+0%');
        this.updateTrend('expensesTrend', statistics.expenses > 0 ? 'down' : 'neutral', '+0%');
        this.updateTrend('savingsTrend', statistics.balance >= 0 ? 'up' : 'down', '0%');
        this.updateTrend('transactionsTrend', 'neutral', '0%');
    }

    static getStatistics(period) {
        const transactions = Storage.getTransactions();
        const now = new Date();
        let startDate;

        switch (period) {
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
            case 'all':
            default:
                startDate = new Date(0);
                break;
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

    static updateElement(id, text) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = text;
        }
    }

    static updateTrend(id, direction, value) {
        const element = document.getElementById(id);
        if (element) {
            const span = element.querySelector('span');
            const icon = element.querySelector('i');

            if (span) span.textContent = value;

            if (icon) {
                icon.className = direction === 'up' ? 'fas fa-arrow-up' :
                                direction === 'down' ? 'fas fa-arrow-down' : 'fas fa-minus';
            }

            element.className = `trend-indicator ${direction}`;
        }
    }

    static loadCategoryBreakdown() {
        const statistics = this.getStatistics(this.currentPeriod);
        const categories = Storage.getCategories();

        // Grupujemy wydatki według kategorii
        const categoryExpenses = {};
        statistics.transactions
            .filter(t => t.type === 'expense')
            .forEach(t => {
                if (categoryExpenses[t.categoryId]) {
                    categoryExpenses[t.categoryId] += t.amount;
                } else {
                    categoryExpenses[t.categoryId] = t.amount;
                }
            });

        // Sortujemy malejąco według kwoty
        const sortedCategories = Object.entries(categoryExpenses)
            .map(([categoryId, amount]) => {
                const category = categories.find(c => c.id === categoryId);
                return {
                    id: categoryId,
                    name: category ? category.name : 'Nieznana kategoria',
                    icon: category ? category.icon : 'fas fa-question',
                    amount,
                    percentage: statistics.expenses > 0 ? (amount / statistics.expenses * 100) : 0
                };
            })
            .sort((a, b) => b.amount - a.amount);

        // Aktualizujemy łączną kwotę
        this.updateElement('totalCategoryExpenses', `${statistics.expenses.toFixed(2)} zł`);

        // Wyświetlamy top kategorii
        const container = document.getElementById('categoryBreakdown');
        if (container) {
            if (sortedCategories.length === 0) {
                container.innerHTML = this.getEmptyBreakdownState('Brak wydatków');
            } else {
                const html = sortedCategories.slice(0, 5).map(cat =>
                    this.createBreakdownItemHTML(cat)
                ).join('');
                container.innerHTML = html;
            }
        }
    }

    static loadAccountBreakdown() {
        const statistics = this.getStatistics(this.currentPeriod);
        const accounts = Storage.getAccounts();

        // Grupujemy wydatki według kont
        const accountExpenses = {};
        statistics.transactions
            .filter(t => t.type === 'expense')
            .forEach(t => {
                if (accountExpenses[t.accountId]) {
                    accountExpenses[t.accountId] += t.amount;
                } else {
                    accountExpenses[t.accountId] = t.amount;
                }
            });

        // Sortujemy malejąco według kwoty
        const sortedAccounts = Object.entries(accountExpenses)
            .map(([accountId, amount]) => {
                const account = accounts.find(a => a.id === accountId);
                return {
                    id: accountId,
                    name: account ? account.name : 'Nieznane konto',
                    icon: 'fas fa-credit-card',
                    amount,
                    percentage: statistics.expenses > 0 ? (amount / statistics.expenses * 100) : 0
                };
            })
            .sort((a, b) => b.amount - a.amount);

        // Aktualizujemy łączną kwotę
        this.updateElement('totalAccountExpenses', `${statistics.expenses.toFixed(2)} zł`);

        // Wyświetlamy top kont
        const container = document.getElementById('accountBreakdown');
        if (container) {
            if (sortedAccounts.length === 0) {
                container.innerHTML = this.getEmptyBreakdownState('Brak wydatków');
            } else {
                const html = sortedAccounts.slice(0, 5).map(acc =>
                    this.createBreakdownItemHTML(acc)
                ).join('');
                container.innerHTML = html;
            }
        }
    }

    static createBreakdownItemHTML(item) {
        return `
            <div class="breakdown-item">
                <div class="breakdown-item-info">
                    <div class="breakdown-item-icon">
                        <i class="${item.icon}"></i>
                    </div>
                    <div class="breakdown-item-name">${item.name}</div>
                </div>
                <div>
                    <div class="breakdown-item-amount">
                        ${item.amount.toFixed(2)} zł
                        <span class="breakdown-item-percentage">${item.percentage.toFixed(1)}%</span>
                    </div>
                </div>
            </div>
        `;
    }

    static getEmptyBreakdownState(message) {
        return `
            <div class="no-data">
                <i class="fas fa-chart-pie"></i>
                <h3>${message}</h3>
                <p>Dane pojawią się po dodaniu transakcji</p>
            </div>
        `;
    }

    static renderCharts() {
        this.renderCategoryChart();
        this.renderIncomeExpenseChart();
    }

    static renderCategoryChart() {
        const canvas = document.getElementById('categoryChart');
        if (!canvas) return;

        const statistics = this.getStatistics(this.currentPeriod);
        const categories = Storage.getCategories();

        // Przygotowujemy dane dla wykresu
        const categoryData = {};
        statistics.transactions
            .filter(t => t.type === 'expense')
            .forEach(t => {
                if (categoryData[t.categoryId]) {
                    categoryData[t.categoryId] += t.amount;
                } else {
                    categoryData[t.categoryId] = t.amount;
                }
            });

        if (Object.keys(categoryData).length === 0) {
            this.showNoChartData(canvas, 'Brak danych do wyświetlenia');
            return;
        }

        // Tworzymy prosty wykres tekstowy (ponieważ Chart.js nie jest podłączony)
        this.createSimpleChart(canvas, categoryData, categories, 'pie');
    }

    static renderIncomeExpenseChart() {
        const canvas = document.getElementById('incomeExpenseChart');
        if (!canvas) return;

        const statistics = this.getStatistics(this.currentPeriod);

        if (statistics.transactionCount === 0) {
            this.showNoChartData(canvas, 'Brak danych do wyświetlenia');
            return;
        }

        // Grupujemy według miesięcy (ostatnie 12 miesięcy)
        const monthlyData = this.getMonthlyData(this.currentPeriod);

        // Tworzymy prosty wykres
        this.createSimpleLineChart(canvas, monthlyData);
    }

    static getMonthlyData(period) {
        const transactions = Storage.getTransactions();
        const now = new Date();
        const monthsCount = period === 'year' ? 12 : 6;

        const monthlyData = [];

        for (let i = monthsCount - 1; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthTransactions = transactions.filter(t => {
                const tDate = new Date(t.date);
                return tDate.getMonth() === date.getMonth() &&
                       tDate.getFullYear() === date.getFullYear();
            });

            const income = monthTransactions
                .filter(t => t.type === 'income')
                .reduce((sum, t) => sum + t.amount, 0);

            const expenses = monthTransactions
                .filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + t.amount, 0);

            monthlyData.push({
                month: date.toLocaleDateString('pl-PL', { month: 'short', year: 'numeric' }),
                income,
                expenses
            });
        }

        return monthlyData;
    }

    static createSimpleChart(canvas, data, categories, type) {
        const ctx = canvas.getContext('2d');
        // Resetujemy rozmiary canvas przed pobraniem rozmiarów z CSS
        canvas.width = 0;
        canvas.height = 0;
        const { width, height } = canvas.getBoundingClientRect();
        canvas.width = width * 2;
        canvas.height = height * 2;
        ctx.scale(2, 2);

        // Czyścimy canvas
        ctx.clearRect(0, 0, width, height);

        if (type === 'pie') {
            this.drawPieChart(ctx, data, categories, width, height);
        }
    }

    static createSimpleLineChart(canvas, data) {
        const ctx = canvas.getContext('2d');
        // Resetujemy rozmiary canvas przed pobraniem rozmiarów z CSS
        canvas.width = 0;
        canvas.height = 0;
        const { width, height } = canvas.getBoundingClientRect();
        canvas.width = width * 2;
        canvas.height = height * 2;
        ctx.scale(2, 2);

        // Czyścimy canvas
        ctx.clearRect(0, 0, width, height);

        this.drawLineChart(ctx, data, width, height);
    }

    static drawPieChart(ctx, data, categories, width, height) {
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) * 0.3;

        const total = Object.values(data).reduce((sum, val) => sum + val, 0);
        const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe'];

        let startAngle = 0;
        let colorIndex = 0;

        // Rysujemy segmenty
        Object.entries(data).forEach(([categoryId, amount]) => {
            const sliceAngle = (amount / total) * 2 * Math.PI;

            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
            ctx.lineTo(centerX, centerY);
            ctx.fillStyle = colors[colorIndex % colors.length];
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();

            startAngle += sliceAngle;
            colorIndex++;
        });

        // Dodajemy legendę
        this.drawChartLegend(data, categories, colors);
    }

    static drawLineChart(ctx, data, width, height) {
        const padding = 50;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;

        // Znajdujemy maksymalne wartości
        const maxIncome = Math.max(...data.map(d => d.income));
        const maxExpenses = Math.max(...data.map(d => d.expenses));
        const maxValue = Math.max(maxIncome, maxExpenses) || 100;

        // Rysujemy osie
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Rysujemy linie
        this.drawLine(ctx, data.map(d => d.income), '#10b981', padding, chartWidth, chartHeight, maxValue);
        this.drawLine(ctx, data.map(d => d.expenses), '#ef4444', padding, chartWidth, chartHeight, maxValue);

        // Podpisy miesięcy
        ctx.fillStyle = '#64748b';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';

        data.forEach((item, index) => {
            const x = padding + (index * chartWidth / (data.length - 1));
            ctx.fillText(item.month, x, height - padding + 20);
        });
    }

    static drawLine(ctx, values, color, padding, chartWidth, chartHeight, maxValue) {
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;

        values.forEach((value, index) => {
            const x = padding + (index * chartWidth / (values.length - 1));
            const y = padding + chartHeight - (value / maxValue * chartHeight);

            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();
    }

    static drawChartLegend(data, categories, colors) {
        const legendContainer = document.getElementById('categoryLegend');
        if (!legendContainer) return;

        let colorIndex = 0;
        const legendHTML = Object.entries(data).map(([categoryId, amount]) => {
            const category = categories.find(c => c.id === categoryId);
            const name = category ? category.name : 'Nieznana kategoria';
            const color = colors[colorIndex % colors.length];
            colorIndex++;

            return `
                <div class="legend-item">
                    <div class="legend-color" style="background-color: ${color}"></div>
                    <span>${name}</span>
                </div>
            `;
        }).join('');

        legendContainer.innerHTML = legendHTML;
    }

    static showNoChartData(canvas, message) {
        const ctx = canvas.getContext('2d');
        // Resetujemy rozmiary canvas przed pobraniem rozmiarów z CSS
        canvas.width = 0;
        canvas.height = 0;
        const { width, height } = canvas.getBoundingClientRect();
        canvas.width = width * 2;
        canvas.height = height * 2;
        ctx.scale(2, 2);

        // Czyścimy canvas
        ctx.clearRect(0, 0, width, height);

        // Pokazujemy komunikat
        ctx.fillStyle = '#94a3b8';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(message, width / 2, height / 2);
    }
}

// Globalne funkcje dla HTML
function changePeriod(period) {
    ReportsManager.changePeriod(period);
}

// Eksportujemy do użycia w innych modułach
window.ReportsManager = ReportsManager;
