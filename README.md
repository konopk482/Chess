# Trener partii Chess.com

Aplikacja webowa (PWA) do analizy partii Chess.com, treningu otwarć i powtórek błędów ze Stockfishem.
Działa w przeglądarce, **bez serwera i bez instalacji** — wystarczy hosting plików statycznych.

## Funkcje
- **Partie** – pobieranie ostatnich partii z Chess.com (lista zapisuje się i jest dostępna offline) lub wklejenie PGN. Każda partia na liście ma przycisk **📊 Analizuj** (świeża analiza domyślnymi ustawieniami i okno z oceną ruchów); kliknięcie w resztę wiersza wczytuje partię na planszę. Po odświeżeniu strony aplikacja zawsze otwiera się w zakładce Partie (ostatnia partia i jej analiza są wczytywane w tle).
- **Analiza** – Stockfish 19 (lokalnie, offline), klasyfikacja ruchów, celność, wykres oceny, eksport PGN. Analizy zapisują się w IndexedDB. Domyślnie: głębokość 16, MultiPV 1 (mocniejsza i szybsza analiza); starsze zapisane analizy są automatycznie przeliczane, a analizy ze starą kategorią „Jedyny” są ponownie klasyfikowane bez przeliczania silnika. Ruchy mają wyjaśnienie (skutki taktyczne, materiał, zagrożenia) dostępne też w 💡. Opcja „Termometr oceny” włącza/wyłącza pasek oceny. Tabela „Najpopularniejsze ruchy (Lichess)” jest zwijana — domyślnie zwinięta, a rozwinięcie/zwinięcie jest zapamiętywane. Włączenie „Top 3 linie” przy analizie wykonanej na 1 linii automatycznie przelicza partię, żeby pokazać 3 warianty silnika.
- **Powtórz błędy** – ćwiczenie własnych pomyłek z bieżącej partii lub z historii; błędny ruch podświetla pola na czerwono, podpowiedź najpierw podświetla figurę, a kolejne kliknięcie pokazuje ruch (po 5 próbach podpowiedź włącza się sama); po „Rozwiązaniu” jest przycisk „Kontynuacja”. Błąd w kontynuacji cofa tylko o jeden ruch (nie resetuje zadania), dźwięki również w animacjach „Pokaż kontynuację”.
- **Ćwicz otwarcia** – katalog polecanych kursów (wbudowane, działają offline), kursy Lichess (link/ID studium), własny PGN. Kliknięcie kursu z katalogu pokazuje najpierw jego pozycję końcową i „Cel otwarcia”, a naukę rozpoczyna przycisk „Rozpocznij kurs”. Tryby: Tryb Nauki (domyślny — trener podświetla figurę, rysuje strzałkę i wyjaśnia ruch), Standardowy (wskazówka figura → pole → ruch) oraz Test Wiedzy. Kolor w menu otwarć filtruje kursy wbudowane (białe otwarcia / czarne obrony). Na telefonie podpowiedź trenera jest w dymku nad planszą, a kliknięcie dymku otwiera pełne szczegóły; po ruchu odpowiedź przeciwnika i komentarz autora pojawiają się od razu. Po ukończeniu kursu trener poleca warianty tej samej rodziny otwarcia (np. Obrona Pirca → Atak Austriacki, Atak Byrne'a, System 150) oraz zadaje pytanie podsumowujące. Wybrany wariant zaczyna się od pierwszego zmienionego ruchu, z adnotacją trenera: co jest wspólne, od którego ruchu linie się rozchodzą i dlaczego dana strona gra inaczej.
- **Wolny trening** – gra z silnikiem na wybranym poziomie Elo, reset (nowa gra od pozycji startowej), „Graj od tej pozycji” z analizy, obrót planszy (klawisz F) oraz przycisk „⇅ Auto obrót” pod planszą (aktywny: zwykła ikona, wyłączony: przekreślona ikona) — plansza obraca się po każdym ruchu tak, by strona na ruchu była na dole. Po wyborze koloru gracza plansza ustawia się po jego stronie (czarne na dole, gdy grasz czarnymi). W czystej grze pod planszą są przyciski „🏳 Poddaj się” i „📊 Przegląd do tej chwili” (przegląd tylko w pamięci, bez zapisywania w historii), a po zakończeniu partii ekran końca z przyciskiem „📊 Przegląd partii”.
- **Trener AI** – opcjonalnie z kluczem OpenAI / Anthropic / Gemini; bez klucza działa lokalny asystent oparty na silniku.

## Offline i online
| Działa offline | Wymaga internetu |
| --- | --- |
| interfejs, silnik Stockfish, analiza, zapisane analizy, wbudowane kursy, trening, ostatnio pobrane partie | pobieranie partii z Chess.com, kursy z Lichess, eksplorator Lichess (wymaga tokenu), Trener AI z kluczem, tłumaczenia |

Wskaźnik **Online/Offline** jest w lewym górnym rogu.

## Telefon
Na telefonie (≤ 760 px) aplikacja ma osobny, pełnoekranowy interfejs w stylu chess.com: górny pasek, planszę „Partia” i dolną nawigację (Partia, Analiza, Powtórki, Otwarcia, Trening).
- **Analiza = Game Review**: najpierw ekran podsumowania (celność, liczba ruchów genialnych/najlepszych/błędów, ocena gry, pasek postępu analizy na tym samym ekranie), przycisk „Rozpocznij przegląd” otwiera widok z przewijaną notacją u góry, dużą planszą, dymkiem trenera w rogu planszy, wyjaśnieniem małym drukiem pod planszą i prostym menu na dole (Opcje, Trener, Wstecz, Dalej).
- **Otwarcia** i **Powtórki** zaczynają się od pełnoekranowego menu wyboru, a po wybraniu pokazują planszę z dymkiem trenera, małym drukiem i prostym menu na dole. W poziomie telefonu dymek trenera jest obok planszy (żeby jej nie ściskał), a przyciski czystej gry mieszczą się pod planszą.
- **Ustawienia** są podzielone na kategorie (zakładki): Wygląd (zestawy figur Podstawowe/Proste/Cieniowane/Stalowe z podglądem, 6 kolorów planszy z podglądem), Gra (przeciwnik, kolor, Elo, auto obrót, termometr oceny), Analiza (głębokość, MultiPV, opcje otwarć), Dźwięki (włącznik, zestaw, odsłuch), Klucze i Info. Warstwy strzałek (Silnik/Popularne/Zagrożenia) są w sekcji **Narzędzia** w menu (na desktopie w lewej kolumnie). Wybór figur i kolorów planszy działa od razu i zapisuje się na urządzeniu; na telefonie przycisk zamykania menu jest przyklejony do góry, a pasek wyjaśnienia pod planszą ma stałą wysokość (brak migotania planszy).

## Uruchomienie lokalnie
```bash
python3 -m http.server 8000
# otwórz http://localhost:8000
```
Pliku nie da się otworzyć przez `file://` — przeglądarka zablokuje zapytania do API oraz service worker.

## Publikacja (GitHub Pages)
1. Utwórz repozytorium na GitHubie i wypchnij kod (`git remote add origin …`, `git push -u origin main`).
2. **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`**.
3. Po minucie aplikacja jest pod adresem `https://<użytkownik>.github.io/<repozytorium>/`.

Po zmianie plików aplikacji podbij `VERSION` w `sw.js` oraz parametr `?v=` przy `style.css`, `openings-db.js`, `app.js` i `pwa.js` w `index.html` (wymusza pobranie świeżych plików nawet u użytkowników bez aktywnego service workera). Numer z `?v=` jest pokazywany jako „Wersja aplikacji” małym drukiem na dole menu. Service worker pobiera wtedy świeże pliki z pominięciem cache HTTP; po przejęciu kontroli przez nową wersję ukryta i bezczynna karta przeładowuje się od razu, a widoczna karta lub trwająca nauka pokazuje baner „Odśwież” bez automatycznego przeładowania (aktualizacja sprawdzana jest przy starcie, powrocie do karty i co 15 minut).

## Dodanie do ekranu głównego (telefon)
- **iPhone (Safari):** Udostępnij → *Dodaj do ekranu początkowego*.
- **Android (Chrome):** przycisk **⬇ Zainstaluj** w aplikacji lub menu ⋮ → *Zainstaluj aplikację*.

## Klucze i prywatność
Klucze API (AI, token Lichess) każda osoba wpisuje u siebie. Są zapisywane trwale na urządzeniu użytkownika
(`localStorage`) i przetrwają zamknięcie aplikacji oraz aktualizacje; można je usunąć przyciskiem „Wyczyść zapisane klucze”. Nic nie trafia na żaden serwer poza wybranym dostawcą API.

## Struktura
- `index.html`, `style.css`, `app.js`, `pieces.js`, `openings-db.js` – aplikacja (`pieces.js` zawiera figury SVG – licencje i atrybucja w `pieces-LICENSES.md`)
- `pwa.js`, `sw.js`, `manifest.json`, `icons/` – PWA (offline, instalacja)
- `vendor/` – chess.js oraz Stockfish 19 Lite (WASM, licencja GPL-3.0 – patrz `STOCKFISH-LICENSE-GPL3.txt`)
- `tools/iphone-harness/` – test harness na iPhone'a przez Wi-Fi (15 testów funkcji i stylu, patrz `tools/iphone-harness/README.md`)

## Uwagi
- Dźwięki ruchów i zdarzeń są syntezowane w przeglądarce (Web Audio API) — własne, bez plików zewnętrznych, działają offline. W Ustawieniach jest przełącznik dźwięków, wybór trzech zestawów (Drewno, Marimba, Kryształ) i przyciski odsłuchu. Ustawienia (warstwy Linie: Silnik / Popularne / Zagrożenia, Elo, głębokość analizy, przeciwnik, tryb odpowiedzi, tryb i kolor kursu, kolor otwarć) zapisują się na urządzeniu i są przywracane po odświeżeniu.
- Eksplorator Lichess wymaga darmowego tokenu (lichess.org/account/oauth/token, bez uprawnień) wpisanego w Ustawieniach.
