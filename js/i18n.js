// System lokalizacji (i18n)
class I18n {
    constructor() {
        this.currentLanguage = 'pl';
        this.translations = {
            ru: {
                // Ogólne
                'app.title': 'Анализ расходов',
                'app.subtitle': 'Управляйте своими финансами легко и эффективно',
                'app.start': 'Начать работу',
                'app.info': 'Персональный инструмент для учёта доходов и расходов<br>Все данные сохраняются в вашем браузере',

                // Menu
                'menu.finances': 'Финансы',
                'menu.transactions': 'Транзакции',
                'menu.transfers': 'Переводы',
                'menu.tools': 'Инструменты',
                'menu.reports': 'Отчёты',
                'menu.settings': 'Настройки',
                'menu.profile': 'Профиль',
                'menu.logout': 'Выход',

                // Transakcje
                'transactions.title': 'Транзакции',
                'transactions.add': 'Добавить транзакцию',
                'transactions.income': 'Доходы',
                'transactions.expenses': 'Расходы',
                'transactions.balance': 'Баланс',
                'transactions.search': 'Поиск транзакций...',
                'transactions.all_categories': 'Все категории',
                'transactions.all_accounts': 'Все счета',
                'transactions.history': 'История транзакций',

                // Przelewy
                'transfers.title': 'Переводы между счетами',
                'transfers.new': 'Новый перевод',

                // Narzędzia
                'tools.title': 'Инструменты',
                'tools.scanner': 'Сканер чеков',
                'tools.scanner_desc': 'Сфотографируйте чек и добавьте его к транзакции',
                'tools.scanner_btn': 'Сканировать чек',
                'tools.notifications': 'Уведомления',
                'tools.notifications_desc': 'Включите уведомления о расходах и напоминания',
                'tools.notifications_btn': 'Включить уведомления',
                'tools.export': 'Экспорт данных',
                'tools.export_desc': 'Экспортируйте ваши финансовые данные в различных форматах для анализа или резервного копирования',
                'tools.export_btn': 'Экспортировать',
                'tools.import': 'Импорт данных',
                'tools.import_desc': 'Импортируйте транзакции из файлов CSV или других источников данных',
                'tools.import_btn': 'Импортировать',

                // Raporty
                'reports.title': 'Отчёты и аналитика',
                'reports.period.month': 'Месяц',
                'reports.period.quarter': 'Квартал',
                'reports.period.year': 'Год',
                'reports.period.all': 'Всё время',
                'reports.income_period': 'Доходы за период',
                'reports.expenses_period': 'Расходы за период',
                'reports.savings': 'Накопления',
                'reports.transactions': 'Транзакций',
                'reports.by_category': 'Расходы по категориям',
                'reports.income_expense_dynamics': 'Динамика доходов и расходов',
                'reports.top_categories': 'Топ категории расходов',
                'reports.by_accounts': 'Расходы по счетам',

                // Ustawienia
                'settings.title': 'Настройки',
                'settings.theme': 'Тема',
                'settings.theme_light': 'Светлая',
                'settings.theme_dark': 'Тёмная',
                'settings.categories': 'Категории',
                'settings.add_category': 'Добавить категорию',
                'settings.accounts': 'Счета',
                'settings.add_account': 'Добавить счёт',

                // Profil
                'profile.title': 'Профиль',
                'profile.statistics': 'Статистика',
                'profile.total_transactions': 'Всего транзакций',
                'profile.total_spent': 'Всего потрачено',
                'profile.favorite_category': 'Любимая категория',
                'profile.monthly_savings': 'Накоплено в месяц',
                'profile.this_month': 'в этом месяце',
                'profile.average_savings': 'Средняя экономия',
                'profile.settings': 'Настройки профиля',
                'profile.change_avatar': 'Изменить',
                'profile.name': 'Имя:',
                'profile.email': 'Email:',
                'profile.language': 'Язык интерфейса:',
                'profile.save': 'Сохранить изменения',
                'profile.security': 'Безопасность',
                'profile.change_password': 'Изменить пароль',
                'profile.change_password_desc': 'Обновите пароль для обеспечения безопасности аккаунта',
                'profile.export_data': 'Экспорт данных',
                'profile.export_data_desc': 'Скачайте копию всех ваших данных',
                'profile.danger_zone': 'Опасная зона',
                'profile.danger_zone_desc': 'Действия в этой зоне необратимы. Пожалуйста, будьте осторожны.',
                'profile.delete_all': 'Удалить все данные',
                'profile.last_activity': 'Последняя активность',
                'profile.no_activity': 'Нет активности',
                'profile.no_activity_desc': 'История ваших действий будет отображаться здесь',
                'profile.transactions_count': 'транзакций',

                // Przyciski
                'btn.change': 'Изменить',
                'btn.export': 'Экспорт',
                'btn.save': 'Сохранить',

                // Języki
                'lang.ru': 'Русский',
                'lang.pl': 'Polski',

                // Wiadomości
                'msg.guest_mode': 'Гостевой режим',
                'msg.user': 'Пользователь',
            },
            pl: {
                // Ogólne
                'app.title': 'Analiza Wydatków',
                'app.subtitle': 'Zarządzaj swoimi finansami łatwo i efektywnie',
                'app.start': 'Rozpocznij',
                'app.info': 'Osobiste narzędzie do śledzenia przychodów i wydatków<br>Wszystkie dane są zapisywane w przeglądarce',

                // Menu
                'menu.finances': 'Finanse',
                'menu.transactions': 'Transakcje',
                'menu.transfers': 'Przelewy',
                'menu.tools': 'Narzędzia',
                'menu.reports': 'Raporty',
                'menu.settings': 'Ustawienia',
                'menu.profile': 'Profil',
                'menu.logout': 'Wyloguj',

                // Transakcje
                'transactions.title': 'Transakcje',
                'transactions.add': 'Dodaj transakcję',
                'transactions.income': 'Przychody',
                'transactions.expenses': 'Wydatki',
                'transactions.balance': 'Saldo',
                'transactions.search': 'Szukaj transakcji...',
                'transactions.all_categories': 'Wszystkie kategorie',
                'transactions.all_accounts': 'Wszystkie konta',
                'transactions.history': 'Historia transakcji',

                // Przelewy
                'transfers.title': 'Przelewy między kontami',
                'transfers.new': 'Nowy przelew',

                // Narzędzia
                'tools.title': 'Narzędzia',
                'tools.scanner': 'Skaner paragonów',
                'tools.scanner_desc': 'Zrób zdjęcie paragonu i dodaj je do transakcji',
                'tools.scanner_btn': 'Skanuj paragon',
                'tools.notifications': 'Powiadomienia',
                'tools.notifications_desc': 'Włącz powiadomienia o wydatkach i przypomnienia',
                'tools.notifications_btn': 'Włącz powiadomienia',
                'tools.export': 'Eksport danych',
                'tools.export_desc': 'Eksportuj dane finansowe w różnych formatach do analizy lub kopii zapasowej',
                'tools.export_btn': 'Eksportuj',
                'tools.import': 'Import danych',
                'tools.import_desc': 'Importuj transakcje z plików CSV lub innych źródeł danych',
                'tools.import_btn': 'Importuj',

                // Raporty
                'reports.title': 'Raporty i analityka',
                'reports.period.month': 'Miesiąc',
                'reports.period.quarter': 'Kwartał',
                'reports.period.year': 'Rok',
                'reports.period.all': 'Cały czas',
                'reports.income_period': 'Przychody za okres',
                'reports.expenses_period': 'Wydatki za okres',
                'reports.savings': 'Oszczędności',
                'reports.transactions': 'Transakcji',
                'reports.by_category': 'Wydatki według kategorii',
                'reports.income_expense_dynamics': 'Dynamika przychodów i wydatków',
                'reports.top_categories': 'Top kategorie wydatków',
                'reports.by_accounts': 'Wydatki według kont',

                // Ustawienia
                'settings.title': 'Ustawienia',
                'settings.theme': 'Motyw',
                'settings.theme_light': 'Jasny',
                'settings.theme_dark': 'Ciemny',
                'settings.categories': 'Kategorie',
                'settings.add_category': 'Dodaj kategorię',
                'settings.accounts': 'Konta',
                'settings.add_account': 'Dodaj konto',

                // Profil
                'profile.title': 'Profil',
                'profile.statistics': 'Statystyki',
                'profile.total_transactions': 'Wszystkich transakcji',
                'profile.total_spent': 'Łącznie wydano',
                'profile.favorite_category': 'Ulubiona kategoria',
                'profile.monthly_savings': 'Oszczędności miesięczne',
                'profile.this_month': 'w tym miesiącu',
                'profile.average_savings': 'Średnie oszczędności',
                'profile.settings': 'Ustawienia profilu',
                'profile.change_avatar': 'Zmień',
                'profile.name': 'Imię:',
                'profile.email': 'Email:',
                'profile.language': 'Język interfejsu:',
                'profile.save': 'Zapisz zmiany',
                'profile.security': 'Bezpieczeństwo',
                'profile.change_password': 'Zmień hasło',
                'profile.change_password_desc': 'Zaktualizuj hasło, aby zapewnić bezpieczeństwo konta',
                'profile.export_data': 'Eksport danych',
                'profile.export_data_desc': 'Pobierz kopię wszystkich swoich danych',
                'profile.danger_zone': 'Strefa niebezpieczna',
                'profile.danger_zone_desc': 'Działania w tej strefie są nieodwracalne. Proszę zachować ostrożność.',
                'profile.delete_all': 'Usuń wszystkie dane',
                'profile.last_activity': 'Ostatnia aktywność',
                'profile.no_activity': 'Brak aktywności',
                'profile.no_activity_desc': 'Historia twoich działań będzie wyświetlana tutaj',
                'profile.transactions_count': 'transakcji',

                // Przyciski
                'btn.change': 'Zmień',
                'btn.export': 'Eksportuj',
                'btn.save': 'Zapisz',

                // Języki
                'lang.ru': 'Русский',
                'lang.pl': 'Polski',

                // Wiadomości
                'msg.guest_mode': 'Tryb gościa',
                'msg.user': 'Użytkownik',
            }
        };
    }

    // Pobierz aktualny język
    getCurrentLanguage() {
        return this.currentLanguage;
    }

    // Ustaw język
    setLanguage(lang) {
        if (this.translations[lang]) {
            this.currentLanguage = lang;
            localStorage.setItem('app_language', lang);
            this.updatePageContent();
            return true;
        }
        return false;
    }

    // Pobierz tłumaczenie
    t(key, defaultValue = '') {
        const translation = this.translations[this.currentLanguage]?.[key];
        return translation !== undefined ? translation : (defaultValue || key);
    }

    // Aktualizuj zawartość strony
    updatePageContent() {
        // Aktualizujemy elementy z atrybutem data-i18n
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = this.t(key);

            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                if (element.hasAttribute('placeholder')) {
                    element.placeholder = translation;
                } else {
                    element.value = translation;
                }
            } else {
                element.innerHTML = translation;
            }
        });

        // Aktualizujemy atrybut lang w html
        document.documentElement.lang = this.currentLanguage;

        // Aktualizujemy tytuł strony
        document.title = this.t('app.title');

        // Wywołujemy zdarzenie dla aktualizacji dynamicznej zawartości
        window.dispatchEvent(new CustomEvent('languageChanged', { detail: { language: this.currentLanguage } }));
    }

    // Inicjalizacja
    init() {
        // Wczytujemy zapisany język
        const savedLang = localStorage.getItem('app_language');

        // Sprawdzamy język użytkownika
        const currentUser = Storage?.getCurrentUser();
        const userLang = currentUser?.language;

        // Priorytet: zapisany język > język użytkownika > pl
        const lang = savedLang || userLang || 'pl';

        this.setLanguage(lang);
    }
}

// Tworzymy globalną instancję
const i18n = new I18n();

// Eksportujemy do użycia w innych modułach
window.i18n = i18n;
window.I18n = I18n;
