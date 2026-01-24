# Analiza Wydatków - PWA

Progressive Web Application do zarządzania finansami osobistymi.

![PWA](https://img.shields.io/badge/PWA-Ready-brightgreen)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

## Opis

Aplikacja PWA do śledzenia wydatków i dochodów. Działa w trybie offline, można ją zainstalować na urządzeniu mobilnym lub komputerze. Wykorzystuje natywne możliwości urządzenia takie jak kamera i powiadomienia.

## Funkcjonalności

### Główne funkcje
- **Śledzenie transakcji** - dodawanie dochodów i wydatków
- **Przelewy między kontami** - zarządzanie środkami
- **Raporty i analityka** - wizualizacja wydatków
- **Ustawienia** - kategorie, konta, motyw
- **Profil użytkownika** - statystyki i preferencje

### Funkcje PWA
- **Instalacja na urządzeniu** - działa jak natywna aplikacja
- **Tryb offline** - pełna funkcjonalność bez internetu
- **Zdjęcia paragonów** - robienie zdjęć kamerą lub wybór z galerii (w formularzu transakcji)
- **Powiadomienia** - przypomnienia o wydatkach
- **Podgląd paragonów** - miniatura w historii transakcji z możliwością powiększenia

### Interfejs mobilny
- **Menu hamburger** - dostęp do pełnego menu bocznego
- **Responsywny design** - optymalizacja dla urządzeń mobilnych

## Wymagania PWA

| Wymaganie | Status | Opis |
|-----------|--------|------|
| Instalacja | Manifest z ikonami i metadanymi |
| Natywne funkcje (2+) | Kamera (MediaDevices API) + Galeria (File API) + Powiadomienia (Notifications API) |
| Tryb offline | Service Worker + Cache API |
| Min. 3 widoki | Transakcje, Raporty, Ustawienia, Profil, Narzędzia, Przelewy (6 widoków) |
| Responsywność | Dostosowanie do różnych ekranów |
| HTTPS | Wymaga hostingu (Netlify/Surge) |

## Struktura projektu

```
aaw2/
├── index.html          # Główny plik HTML z szablonami
├── manifest.json       # Manifest PWA
├── sw.js               # Service Worker
├── generate-icons.html # Generator ikon PNG
├── README.md           # Dokumentacja
├── css/
│   ├── style.css       # Główne style
│   ├── auth.css        # Style ekranu startowego
│   ├── pwa.css         # Style elementów PWA
│   ├── transactions.css
│   ├── transfers.css
│   ├── tools.css
│   ├── reports.css
│   ├── settings.css
│   └── profile.css
├── js/
│   ├── app.js          # Główna logika aplikacji
│   ├── pwa.js          # Moduł PWA (Service Worker, kamera, powiadomienia)
│   ├── auth.js         # Autoryzacja
│   ├── storage.js      # LocalStorage API
│   ├── i18n.js         # Internacjonalizacja
│   ├── transactions.js
│   ├── transfers.js
│   ├── tools.js
│   ├── reports.js
│   ├── settings.js
│   └── profile.js
├── templates/          # Szablony HTML widoków (nieużywane - szablony w index.html)
│   ├── transactions.html
│   ├── transfers.html
│   ├── tools.html
│   ├── reports.html
│   ├── settings.html
│   └── profile.html
└── icons/              # Ikony PWA
    └── icon.svg        # Źródłowa ikona (PNG trzeba wygenerować)
```

## Uruchomienie

### 1. Generowanie ikon PNG (wymagane przed uruchomieniem)

1. Otwórz `generate-icons.html` w przeglądarce
2. Kliknij "Generuj ikony"
3. Pobierz wszystkie wygenerowane ikony PNG i umieść w folderze `icons/`

Wymagane rozmiary: 72x72, 96x96, 128x128, 144x144, 152x152, 192x192, 384x384, 512x512

### 2. Lokalne testowanie

```bash
# Sklonuj repozytorium
git clone <repo-url>
cd aaw2

# Uruchom lokalny serwer HTTP (wybierz jeden):

# Python 3
python -m http.server 8080

# Node.js (npx)
npx serve

# VS Code - użyj rozszerzenia "Live Server"
```

Otwórz w przeglądarce: `http://localhost:8080`

### 3. Hosting (HTTPS wymagany dla PWA)

#### Netlify
```bash
# Zainstaluj Netlify CLI
npm install -g netlify-cli

# Zaloguj się
netlify login

# Wdróż
netlify deploy --prod --dir=.
```

#### Surge
```bash
# Zainstaluj Surge
npm install -g surge

# Wdróż
surge . your-app-name.surge.sh
```

## Technologie

- **HTML5** - struktura aplikacji
- **CSS3** - style, responsywność, animacje
- **JavaScript (ES6+)** - logika aplikacji
- **Service Worker** - obsługa offline, cache
- **Web APIs**:
  - LocalStorage API - przechowywanie danych
  - Notifications API - powiadomienia
  - MediaDevices API - dostęp do kamery
  - File API - wybór zdjęć z galerii
  - Cache API - buforowanie zasobów

## Strategie buforowania

Service Worker (`sw.js`) używa różnych strategii dla różnych typów zasobów:

| Typ zasobu | Strategia | Opis |
|------------|-----------|------|
| HTML | Network First | Zawsze pobiera świeżą wersję, fallback do cache |
| CSS, JS | Cache First | Najpierw cache, potem sieć |
| Czcionki, CDN | Stale While Revalidate | Zwraca z cache i aktualizuje w tle |

## Natywne funkcje urządzenia

### 1. Kamera i Galeria (MediaDevices API + File API)

**Lokalizacja**: `js/pwa.js`

**Metody**:
- `openReceiptScanner()` - otwiera interfejs kamery
- `startCamera()` - uruchamia strumień wideo
- `captureReceipt()` - robi zdjęcie
- `openGalleryPicker()` - otwiera wybór pliku z galerii
- `handleGallerySelect(event)` - obsługuje wybrany plik
- `openReceiptViewer(imageData)` - otwiera podgląd pełnoekranowy

**Użycie**: W formularzu dodawania/edycji transakcji - przyciski "Aparat" i "Galeria"

**Funkcje**:
- Robienie zdjęć paragonów kamerą (tylna kamera preferowana)
- Wybór zdjęcia z galerii urządzenia (max 5MB)
- Zapis zdjęcia wraz z transakcją (format base64)
- Podgląd miniatur w historii transakcji
- Powiększenie paragonu w trybie pełnoekranowym

**Implementacja**:
```javascript
// Kamera
navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })

// Galeria
const input = document.createElement('input');
input.type = 'file';
input.accept = 'image/*';
```

### 2. Powiadomienia (Notifications API)

**Lokalizacja**: `js/pwa.js`

**Metody**:
- `requestNotificationPermission()` - prosi o pozwolenie
- `enableNotifications()` - włącza powiadomienia + test
- `showLocalNotification(title, body)` - wyświetla powiadomienie
- `notifyLargeExpense(amount, category)` - powiadomienie o dużym wydatku
- `notifyBudgetExceeded(category, spent, budget)` - powiadomienie o przekroczeniu budżetu

**Użycie**: Sekcja Narzędzia → Powiadomienia

**Implementacja**:
```javascript
Notification.requestPermission()
new Notification(title, { body, icon })
```

## Widoki aplikacji

1. **Ekran startowy** - przycisk "Rozpocznij"
2. **Transakcje** - lista transakcji z miniaturami paragonów, filtry, podsumowanie, dodawanie z kamerą/galerią
3. **Przelewy** - przelewy między kontami
4. **Narzędzia** - powiadomienia, import/eksport danych
5. **Raporty** - wykresy, analityka
6. **Ustawienia** - kategorie, konta, motyw (jasny/ciemny)
7. **Profil** - statystyki użytkownika

### Nawigacja mobilna

Na urządzeniach mobilnych (szerokość < 768px):
- **Górny header** - tytuł aplikacji + przycisk menu hamburger
- **Menu boczne** - pełna nawigacja z dostępem do wszystkich sekcji

## Testowanie PWA

### Lighthouse
1. Otwórz aplikację w Chrome
2. DevTools (F12) → Lighthouse
3. Wybierz "Progressive Web App"
4. Generuj raport

### Application Panel
1. DevTools → Application
2. Sprawdź: Manifest, Service Workers, Cache Storage

### Checklist
- [ ] Manifest załadowany poprawnie (Application → Manifest)
- [ ] Service Worker zarejestrowany (Application → Service Workers)
- [ ] Ikony PNG wygenerowane i w folderze icons/
- [ ] Aplikacja działa offline (Network → Offline)
- [ ] Responsywność na różnych urządzeniach
- [ ] Powiadomienia działają (Narzędzia → Powiadomienia)
- [ ] Kamera działa (Dodaj transakcję → Aparat)
- [ ] Wybór zdjęcia z galerii działa (Dodaj transakcję → Galeria)
- [ ] Paragony zapisują się z transakcjami
- [ ] Podgląd paragonów w historii działa
- [ ] Menu hamburger działa na mobile

## Znane ograniczenia

- Ikony PNG muszą być wygenerowane przed pierwszym uruchomieniem
- Pełna funkcjonalność PWA (instalacja) wymaga hostingu HTTPS
- Kamera może nie działać na niektórych przeglądarkach bez HTTPS

## Autor

Roman Postnikov 44974

## Licencja

MIT License
