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
- 📊 **Śledzenie transakcji** - dodawanie dochodów i wydatków
- 💸 **Przelewy między kontami** - zarządzanie środkami
- 📈 **Raporty i analityka** - wizualizacja wydatków
- ⚙️ **Ustawienia** - kategorie, konta, motyw
- 👤 **Profil użytkownika** - statystyki i preferencje

### Funkcje PWA
- 📱 **Instalacja na urządzeniu** - działa jak natywna aplikacja
- 🔌 **Tryb offline** - pełna funkcjonalność bez internetu
- 📷 **Zdjęcia paragonów** - robienie zdjęć kamerą lub wybór z galerii
- 🔔 **Powiadomienia** - przypomnienia o wydatkach
- 🧾 **Podgląd paragonów** - miniatura w historii transakcji z możliwością powiększenia

### Interfejs mobilny
- ☰ **Menu hamburger** - dostęp do pełnego menu bocznego
- 📱 **Responsywny design** - optymalizacja dla urządzeń mobilnych

## Wymagania PWA

| Wymaganie | Status | Opis |
|-----------|--------|------|
| Instalacja | ✅ | Manifest z ikonami i metadanymi |
| Natywne funkcje (2+) | ✅ | Kamera + Powiadomienia |
| Tryb offline | ✅ | Service Worker + Cache API |
| Min. 3 widoki | ✅ | Transakcje, Raporty, Ustawienia, Profil, Narzędzia, Przelewy |
| Responsywność | ✅ | Dostosowanie do różnych ekranów |
| HTTPS | ✅ | Wymaga hostingu (Netlify/Surge) |

## Struktura projektu

```
aaw2/
├── index.html          # Główny plik HTML z szablonami
├── manifest.json       # Manifest PWA
├── sw.js              # Service Worker
├── css/
│   ├── style.css      # Główne style
│   ├── auth.css       # Style ekranu startowego
│   ├── pwa.css        # Style elementów PWA
│   ├── transactions.css
│   ├── transfers.css
│   ├── tools.css
│   ├── reports.css
│   ├── settings.css
│   └── profile.css
├── js/
│   ├── app.js         # Główna logika aplikacji
│   ├── pwa.js         # Moduł PWA (Service Worker, kamera, powiadomienia)
│   ├── auth.js        # Autoryzacja
│   ├── storage.js     # LocalStorage API
│   ├── i18n.js        # Internacjonalizacja
│   ├── transactions.js
│   ├── transfers.js
│   ├── tools.js
│   ├── reports.js
│   ├── settings.js
│   └── profile.js
├── icons/             # Ikony PWA (różne rozmiary)
└── screenshots/       # Zrzuty ekranu dla manifestu
```

## Uruchomienie

### Lokalne testowanie

1. Sklonuj repozytorium:
```bash
git clone <repo-url>
cd aaw2
```

2. Uruchom lokalny serwer HTTP:
```bash
# Python 3
python -m http.server 8080

# Node.js (npx)
npx serve

# VS Code - użyj rozszerzenia "Live Server"
```

3. Otwórz w przeglądarce:
```
http://localhost:8080
```

### Generowanie ikon

1. Otwórz `generate-icons.html` w przeglądarce
2. Kliknij "Generuj ikony"
3. Pobierz ikony i umieść w folderze `icons/`

### Hosting (HTTPS)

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
- **Service Worker** - offline, cache
- **Web APIs**:
  - LocalStorage API - przechowywanie danych
  - Notifications API - powiadomienia
  - MediaDevices API - dostęp do kamery
  - Cache API - buforowanie zasobów

## Strategie buforowania

Service Worker używa różnych strategii dla różnych typów zasobów:

| Typ zasobu | Strategia | Opis |
|------------|-----------|------|
| HTML | Network First | Zawsze pobiera świeżą wersję, fallback do cache |
| CSS, JS | Cache First | Najpierw cache, potem sieć |
| Czcionki, CDN | Stale While Revalidate | Zwraca z cache i aktualizuje w tle |
| API | Network First | Zawsze aktualne dane |

## Natywne funkcje urządzenia

### 1. Kamera i Galeria (MediaDevices API + File API)
- **Lokalizacja**: `js/pwa.js` - metody `openReceiptScanner()`, `startCamera()`, `captureReceipt()`, `openGalleryPicker()`, `handleGallerySelect()`, `openReceiptViewer()`
- **Użycie**: Dodawanie zdjęć paragonów przy transakcjach
- **Funkcje**:
  - Robienie zdjęć paragonów kamerą
  - Wybór zdjęcia z galerii urządzenia
  - Zapis zdjęcia wraz z transakcją (base64)
  - Podgląd miniatur w historii transakcji
  - Powiększenie paragonu w trybie pełnoekranowym
- **Implementacja**:
  ```javascript
  // Kamera
  navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })

  // Galeria
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  ```

### 2. Powiadomienia (Notifications API)
- **Lokalizacja**: `js/pwa.js` - metody `requestNotificationPermission()`, `showLocalNotification()`
- **Użycie**: Przypomnienia, powiadomienia o dużych wydatkach
- **Implementacja**:
  ```javascript
  Notification.requestPermission()
  new Notification(title, { body, icon })
  ```

## Widoki aplikacji

1. **Ekran startowy** - przycisk "Rozpocznij"
2. **Transakcje** - lista transakcji z miniaturami paragonów, filtry, podsumowanie
3. **Przelewy** - przelewy między kontami
4. **Narzędzia** - skaner paragonów, powiadomienia, import/eksport
5. **Raporty** - wykresy, analityka
6. **Ustawienia** - kategorie, konta, motyw
7. **Profil** - statystyki użytkownika

### Nawigacja mobilna

Na urządzeniach mobilnych (szerokość < 768px):
- **Górny header** - tytuł aplikacji + przycisk menu hamburger
- **Menu boczne** - pełna nawigacja z dostępem do wszystkich sekcji, profilu i wylogowania

## Testowanie PWA

### Lighthouse
1. Otwórz aplikację w Chrome
2. DevTools → Lighthouse
3. Wybierz "Progressive Web App"
4. Generuj raport

### Checklist
- [ ] Manifest załadowany poprawnie
- [ ] Service Worker zarejestrowany
- [ ] Ikony wyświetlane poprawnie
- [ ] Aplikacja działa offline
- [ ] Responsywność na różnych urządzeniach
- [ ] Powiadomienia działają
- [ ] Kamera działa
- [ ] Wybór zdjęcia z galerii działa
- [ ] Paragony zapisują się z transakcjami
- [ ] Podgląd paragonów w historii działa
- [ ] Menu hamburger działa na mobile

## Autor

Projekt studencki - Aplikacje Webowe

## Licencja

MIT License
