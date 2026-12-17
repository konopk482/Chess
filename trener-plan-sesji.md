# Plan sesji naprawczych — Trener partii

Baseline: commit `883daf7` (branch `main`, 17.12.2026), wersja aplikacji `v23`. Plik powstał po audycie. Repozytorium nie zostało jeszcze zmienione.

**Jak używać tego pliku**
- Każda sesja wykonuje jedno zadanie przypisane do swojego ID (np. `S1.2`).
- Po udanym zakończeniu i przetestowaniu zadania **usuń jego sekcję** oraz **wiersz w tabeli kolejki** (sekcja 3). Nie zostawiaj wpisów „zrobione”, żeby zadania się nie podwajały.
- Sekcja, która zniknęła z pliku, oznacza zadanie wykonane. Zależności są wtedy spełnione.

---

## 0. Zasady wspólne (każda sesja czyta tę sekcję)

### 0.1 Kontekst
- Repozytorium: `/Users/kacperkonopka/Documents/Default Project`.
- Aplikacja: PWA „Trener partii Chess.com”. Czysty JavaScript, bez bundlera i bez `package.json`.
- Pliki: `index.html`, `style.css` (ok. 1100 linii), `app.js` (ok. 5800 linii, wszystko w jednym pliku), `pieces.js`, `openings-db.js`, `pwa.js`, `sw.js`, `manifest.json`, `vendor/` (chess.js, Stockfish 19 Lite WASM). Katalogu `vendor/` nie zmieniaj.
- Zmienne globalne dostępne w konsoli przeglądarki: `S` (analiza i tryby), `P` i `PL` (gra), `MUI` (stan telefonu), `MAIN`, `ENG`, `AE` (silniki), `STUDY` (kursy).
- Szukaj po nazwach funkcji, nie po numerach linii. Numery w planie są orientacyjne i przesuwają się po zmianach: `run`, `runGameAnalysis`, `classify`, `draw`, `renderMobileReview`, `renderMobileTrain`, `mOpenScreen`, `phoneNav`, `startPlay`, `startOpenings`, `loadGame`, `go`, `cancelPlay`, `tabCore`.
- Telefon: `isPhoneUI()` oznacza szerokość ≤ 760 px. Tablet i desktop sterują się regułami CSS `@media`.
- Środowisko: macOS. Nie ma `node`, a JXA (`osascript -l JavaScriptForAutomation`) jest niedostępne. `python3` jest w `/usr/bin/python3`.

### 0.2 Zasady pracy
1. Wykonujesz **wyłącznie** zadanie swojej sesji. Inne problemy, które zauważysz, zapisz w protokole (0.5). Nie naprawiaj ich.
2. Czytaj tylko sekcje 0, 1, 2 i swoją sekcję. Resztę pliku pomiń.
3. Zmieniaj najwyżej 3 pliki na sesję, chyba że zadanie mówi inaczej. Jeśli zakres rośnie, zatrzymaj się, zapisz „Stan (nieukończone)” (0.5) i zaproponuj podział.
4. Nie commituj i nie pushuj bez wyraźnego polecenia. Zmiany zostają w working tree.
5. Nie zmieniaj identyfikatorów, z których korzystają inne skrypty: `#installBtn`, `#netStatus` i `#toast` (używa ich `pwa.js`) oraz `#stat` i `#msg` (używane w komunikatach i testach). Zmieniaj je tylko wtedy, gdy zadanie tego wymaga.
6. Tekst interfejsu pisz po polsku. Komentarze w kodzie dodawaj tylko tam, gdzie logika nie jest oczywista, w stylu istniejącego kodu.
7. Nie dodawaj zależności.

### 0.3 Wersja aplikacji
- Sesja, która zmienia pliki aplikacji, podbija wersję o jeden numer (`v23` → `v24` → …). Zmieniasz:
  - `VERSION` w `sw.js`,
  - `?v=` przy `style.css`, `openings-db.js`, `pieces.js`, `app.js` i `pwa.js` w `index.html` (5 miejsc).
- Sprawdzenie: `grep -n "VERSION" sw.js` oraz `grep -n "?v=" index.html`. Wszystkie numery muszą być takie same.
- Sesja, która nie zmienia plików aplikacji (np. S0.1), nie podbija wersji.

### 0.4 Testy
- Serwer: w katalogu repo `python3 -m http.server 8000` (w tle). Jeśli port jest zajęty, użyj 8001. Adres: `http://localhost:8000`. Nie otwieraj przez `file://`, bo Service Worker i WASM tam nie działają.
- Przeglądarka: przed pierwszym użyciem narzędzi przeglądarki załaduj skill `browser`. W konsoli nie może pojawić się nowy błąd.
- Rozmiary: telefon 375×667 i 390×844, laptop 1366×768 i 1440×900 (emulacja w DevTools lub odpowiednik).
- Dane testowe bez internetu. PGN wklejaj w zakładce „Partie” → „Wklej własny PGN” → „Wczytaj PGN”:
  - **Partia A:** `1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6 8. c3 O-O`
  - **Partia B (mat):** `1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7#`
- Symulacje w konsoli (bez zmian w plikach):
  - martwy silnik: `(ENG.concat(AE)).forEach(e => e.w.onerror && e.w.onerror())`
  - błąd silnika bez crasha: `_run = run; run = async () => ({lines:[], best:null, error:'engine'})`. Po teście przywróć: `run = _run`
  - pat: `startPlay('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')`
  - zdarzenie aktualizacji SW: `navigator.serviceWorker.dispatchEvent(new Event('controllerchange'))`
- Zrzuty ekranu i pliki pomocnicze zapisuj **poza repozytorium**, w `/private/var/folders/z1/54bqp_h90lz2ch3hjc15w_yw0000gn/T/opencode/`.

### 0.5 Protokół zakończenia sesji (obowiązkowy)
Na końcu sesji napisz w czacie:
1. **Zrobione:** 3–6 punktów oraz wynik każdej pozycji checklisty (✔ lub ✘).
2. **Plan:** czy usunięto sekcję `<ID>` i jej wiersz w tabeli. Jeśli test nie przeszedł, sekcji NIE usuwaj. Dopisz w niej blok `Stan (nieukończone)` z tym, co zrobiono i co zostało.
3. **Gotowość:** „Gotowy na kolejną sesję: `<ID>` — `<tytuł>`”, albo „Nie jestem gotowy, bo …”.
4. **Ustawienia na następny prompt:** model i tryb myślenia następnej sesji (z tabeli w sekcji 3).
5. **Zmiana etapu** (ostatnia sesja Etapu 0, 1 albo 2): napisz wprost „**Trzeba się przełączyć na kolejną sesję: `<model>`, tryb myślenia: `<tryb>`**” i dołącz blok oznaczony **prompt dla kolejnej sesji**. Gotowy tekst jest w sekcji 8.

### 0.6 Usuwanie zrobionego
- Po udanej sesji usuń jej sekcję (od nagłówka `### <ID>` do następnego nagłówka `###`) oraz jej wiersz w tabeli sekcji 3.

---

## 1. Decyzje po audycie
- **Szczegóły ostatniej wymiany na telefonie:** ikona 💡 w nagłówku ekranu otwiera dymek z wyjaśnieniem. Kliknięcie poza dymkiem go zamyka. Dymek nie zajmuje miejsca w układzie. Zastępuje stały dymek na planszy (`#mCoachBubble`, `#mRvBubble`), który zasłaniał pola. (S2.1)
- **Anulowanie analizy i zapis częściowy:** wdrażamy, bo to zmiana na lepszą. (S1.3a, S1.3b)
- **Stała nawigacja na desktopie:** wdrażamy bez dodatkowej wysokości. Od 1280 px to kolumna 220 px. W zakresie 1025–1279 px to zwijany pasek ikon 56 px. Ustawienia otwiera przycisk ⚙. (S3.1, S3.2)
- **Kategoria „Jedyny”:** przy domyślnym MultiPV 1 jest nieosiągalna. Ukrywamy ją w legendzie i podsumowaniu z wyjaśnieniem. Drugiej linii nie liczymy, bo to koszt czasu analizy. (S3.11)

---

## 2. Dobór modeli i trybów myślenia

| Model | Tryb myślenia | Do jakich zadań |
| --- | --- | --- |
| Haiku 5.5 Max | Max | zadania z zależnościami i logiką: silnik, wyścigi, asynchroniczność, duże zmiany układu z JS |
| DeepSeek V4 Pro | włączone | zmiany w jednym obszarze z UI, przenoszenie elementów DOM, zachowanie wymagające testów |
| DeepSeek V4.1 Flash | szybki (bez rozszerzonego myślenia) | CSS, teksty, usuwanie martwego kodu, drobne skrypty, zrzuty bazowe |

Nazwy modeli są jak w tabeli. Wybierz odpowiedni wpis w swoim UI.

---

## 3. Kolejka sesji (od góry do dołu)

| ID | Zadanie | Model | Tryb myślenia | Zależy od | Etap |
| --- | --- | --- | --- | --- | --- |
| S1.1 | Silnik: odtwarzanie workera, ponowny start, timeout | Haiku 5.5 Max | Max | — | 1 |
| S1.2 | Integralność analiz: błędy zamiast zer | DeepSeek V4 Pro | włączone | S1.1 | 1 |
| S1.3a | Analiza odizolowana od nawigacji | Haiku 5.5 Max | Max | S1.1 | 1 |
| S1.3b | Anulowanie analizy i zapis częściowy | Haiku 5.5 Max | Max | S1.3a | 1 |
| S1.4 | Tryb „Baza ruchów Lichess” na telefonie | DeepSeek V4 Pro | włączone | — | 1 |
| S1.5 | Komunikaty błędów widoczne na telefonie | DeepSeek V4.1 Flash | szybki | S1.2 | 1 |
| S1.6 | Aktualizacja SW bez przerywania pracy | DeepSeek V4 Pro | włączone | — | 1 |
| S1.7 | Odporność: globalny handler, strażniki, ID | DeepSeek V4 Pro | włączone | — | 1 |
| S2.1 | Dymek 💡 „Szczegóły” zamiast dymka na planszy | DeepSeek V4 Pro | włączone | S1.4 | 2 |
| S2.2 | Czytelność wyjaśnień (typografia) | DeepSeek V4.1 Flash | szybki | S2.1 | 2 |
| S2.3 | Przeciąganie figur palcem | DeepSeek V4 Pro | włączone | — | 2 |
| S2.4 | Cele dotykowe ≥ 44 px, usuwanie użytkowników | DeepSeek V4.1 Flash | szybki | — | 2 |
| S2.5 | Telefon w poziomie: układ dwukolumnowy, safe-area | DeepSeek V4 Pro | włączone | — | 2 |
| S2.6 | Przegląd: eksport PGN, graj od pozycji, wykres | DeepSeek V4 Pro | włączone | S2.1 | 2 |
| S2.7 | Arkusz „Ruchy” w treningu | DeepSeek V4 Pro | włączone | S2.1 | 2 |
| S2.8 | Stan pusty, tytuł partii, menu: instalacja, status, wersja | DeepSeek V4.1 Flash | szybki | — | 2 |
| S3.1 | Desktop: stała kolumna nawigacji i wyszukiwarka | Haiku 5.5 Max | Max | — | 3 |
| S3.2 | Desktop: rozmiar planszy na laptopie | DeepSeek V4 Pro | włączone | S3.1 | 3 |
| S3.3 | Klawiatura: plansza i ruchy | Haiku 5.5 Max | Max | S3.1 | 3 |
| S3.4 | Dostępność: komunikaty, ukryte panele, lista ruchów | DeepSeek V4 Pro | włączone | S3.3 | 3 |
| S3.5 | Wydajność `draw()` | DeepSeek V4 Pro | włączone | — | 3 |
| S3.6 | Pula silników na urządzeniu i pamięć | DeepSeek V4 Pro | włączone | S1.1 | 3 |
| S3.7 | Eksplorator Lichess: anulowanie, kolejka, książka w tle | Haiku 5.5 Max | Max | S1.3a | 3 |
| S3.8 | IndexedDB: indeks `savedAt`, błędy zapisu, limity | DeepSeek V4 Pro | włączone | — | 3 |
| S3.9 | Klasyfikacja: jedna definicja progów | Haiku 5.5 Max | Max | S1.2 | 3 |
| S3.10 | Start treningu i import PGN z FEN | DeepSeek V4 Pro | włączone | — | 3 |
| S3.11 | „Jedyny”, Elo orientacyjnie, teksty komunikatów | DeepSeek V4.1 Flash | szybki | S3.9 | 3 |
| S3.12 | Porządki: martwy kod i duplikaty | DeepSeek V4.1 Flash | szybki | — | 3 |
| S3.13 | CSS: porządek kaskady, mniej `!important` | DeepSeek V4 Pro | włączone | sesje UI z Etapów 1–3 | 3 |
| S3.14 | Bezpieczeństwo: CSP, CDN, klucze, historia AI | DeepSeek V4 Pro | włączone | — | 3 |
| S3.15 | Proces: skrypt wersji i walidacja kursów (opcjonalne) | DeepSeek V4.1 Flash | szybki | — | 3 |

---

## 5. Etap 1 — Hotfixy i stabilność

### S1.1 — Silnik: odtwarzanie workera, ponowny start, timeout
- Model: Haiku 5.5 Max · Tryb: Max · Zależności: S0.1
- Cel: martwy worker nie blokuje silnika, start silnika jest ponawiany, a zapytanie nie wisi bez końca.
- Pliki i funkcje (`app.js`): `spawnWorker`, `initEngine`, `createEngine`, `ENG_READY`, `getMainEngine`, `ensurePool`, `run`, `chooseEngineMove`, `updateEngineUI`, `stopEngine`.
- Zakres:
  1. `respawnEngine(e)`: usuwa `e` z `ENG`, `AE` i `MAIN`, wywołuje `terminate()` i tworzy nowy silnik przez `createEngine`. Działa jednocześnie tylko jedno odtwarzanie (single-flight).
  2. `ensureMain()` zastępuje `ENG_READY` w `getMainEngine`. Gdy `MAIN` jest `null` albo martwy, ponawia start (do 3 prób, odstępy 1 s, 3 s, 10 s), zapisuje wynik w `MAIN` i odświeża `updateEngineUI`.
  3. `ensurePool(n)`: usuwa martwe silniki z `AE` i dopełnia pulę do `n`. Błędy tworzenia nie przerywają pracy (jak dziś).
  4. `run()`: zwraca `{error:'engine'}` (nie `cancelled`) dla martwego lub zerwanego silnika. Dodaj timeout: domyślnie 45 s na zapytanie, parametr `timeoutMs` w opcjach, a w `chooseEngineMove` 8 s na ruch bota. Po timeoucie: `stop`, `respawnEngine(e)`, zwrot `{error:'timeout'}`. Timer czyść przy `bestmove`.
  5. `updateEngineUI()`: gdy silnik jest niedostępny, w `#engStat` pokaż przycisk „Spróbuj ponownie”, który wywołuje `ensureMain()`.
- Poza zakresem: `runGameAnalysis`, `classify` i UI analizy (S1.2, S1.3).
- Testy:
  - [ ] Konsola: `MAIN.w.terminate()`, potem „Analizuj” na partii A. Analiza kończy się komunikatem albo działa dalej po respawnie. Kolejne uruchomienie działa bez przeładowania.
  - [ ] Konsola: `MAIN.w.postMessage = () => {}` (silnik przestaje odpowiadać), potem ruch w „Wolny trening” z silnikiem. Po ok. 8 s pojawia się komunikat o błędzie silnika zamiast wiecznego „myśli…”. Następna próba działa po respawnie.
  - [ ] DevTools → Network → zablokuj `stockfish-19-lite-single.wasm`, przeładuj. W `#engStat` widać komunikat i przycisk „Spróbuj ponownie”. Po odblokowaniu i kliknięciu silnik startuje.
  - [ ] Brak nowych błędów w konsoli poza zamierzonymi komunikatami.
- Stan (nieukończone): —

### S1.2 — Integralność analiz: błędy zamiast zer
- Model: DeepSeek V4 Pro · Tryb: włączone · Zależności: S1.1
- Cel: pozycja bez oceny nie zostaje oceniona zerem, a niekompletna analiza nie trafia do IndexedDB.
- Pliki i funkcje (`app.js`): `runGameAnalysis`, `classify`, `saveAnalysisToIDB`, `buildAnalysisRecord`, `tryRestoreAnalysis`, `ANALYSIS_VER`, `drawChart`, `setBar`, `curView`, `renderMobileReview`.
- Zakres:
  1. W `runGameAnalysis`: gdy po 3 próbach wynik to błąd, zapisz `S.ana[i] = {error:true, cp:null, lines:[]}` zamiast `cp:0`.
  2. Na początku `classify()`: `if (S.ana.some(a => a && a.error)) { S.cls = []; S.summary = null; return; }`.
  3. Po zakończeniu analizy, gdy są pozycje z błędem, pokaż komunikat „N pozycji bez oceny — kliknij Przelicz” w `#stat`.
  4. `saveAnalysisToIDB`: zapisuj tylko wtedy, gdy `S.ana.every(a => a && !a.error)`.
  5. `ANALYSIS_VER` = 3. `tryRestoreAnalysis` odrzuca rekordy zawierające `error`.
  6. Odbiorcy `S.ana` muszą traktować `error` jak brak danych: `drawChart`, `setBar` i `curView` (ocena paska), `renderMobileReview` (warunek `analyzed` ma dziś `every(Boolean)`). Bez tego `cp:null` daje NaN.
- Poza zakresem: anulowanie i zapis częściowy (S1.3b).
- Testy:
  - [ ] Partia A bez błędów: analiza zapisuje się w IDB. Po odświeżeniu pojawia się „analiza wczytana z pamięci”, a oceny są takie same jak przed zmianą.
  - [ ] Konsola: `_run = run; run = async () => ({lines:[], best:null, error:'engine'})`, potem „Analizuj”. Oczekiwany wynik: komunikat o pozycjach bez oceny, brak nowego rekordu w IDB (DevTools → Application → IndexedDB → `tp_chess_analyses`), wykres bez NaN. Potem `run = _run`.
  - [ ] Stare rekordy `ver:2` nie są przywracane. Analiza przelicza się od nowa.
- Stan (nieukończone): —

### S1.3a — Analiza odizolowana od nawigacji
- Model: Haiku 5.5 Max · Tryb: Max · Zależności: S1.1
- Cel: kliknięcia w ruchy, zmiana zakładki i wczytanie partii nie psują trwającej analizy, więc nie powstają fałszywe `cp:0`.
- Pliki i funkcje (`app.js`): `engineStopAll`, `stopEngine`, `cancelPlay`, `go`, `tabCore`, `loadGame`, `runGameAnalysis`, `ensurePool`, `run`.
- Zakres:
  1. `engineStopAll(scope)`: `'training'` zatrzymuje tylko `MAIN` i kolejkę treningu, `'analysis'` tylko pulę `AE`, `'all'` oba. Domyślnie `'all'`.
  2. `cancelPlay()` i wywołania z `go`, `tabCore`, `loadGame` podają `'training'`. Analizę przerywa tylko nowe uruchomienie analizy albo wczytanie innej partii. Wtedy zmienia się `S.aid`, a stara analiza kończy się bez zapisu.
  3. W `runGameAnalysis` wynik `cancelled` przy niezmienionym `S.aid` ponawiaj bez limitu prób, z pauzą 50 ms. Nie ustawiaj błędu po trzech próbach.
  4. Gdy pula `AE` jest pusta, analiza używa `MAIN`, ale trening ma pierwszeństwo. Analiza czeka, aż trening zwolni silnik. Dodaj jednolinijkowy komentarz.
- Poza zakresem: przycisk anulowania i zapis częściowy (S1.3b).
- Testy:
  - [ ] Partia A: podczas analizy 20 razy kliknij ruchy w liście i przełączaj „Partie” ↔ „Analiza”. Analiza kończy się bez `cp:0` (w `S.ana` i w IDB), a licznik postępu rośnie.
  - [ ] Równolegle z analizą działa „Wolny trening” z silnikiem. Ruch bota pojawia się w rozsądnym czasie (poniżej 10 s).
  - [ ] Wczytanie innej partii w trakcie analizy: stara analiza nie zapisuje się pod nowym ID.
- Stan (nieukończone): —

### S1.3b — Anulowanie analizy i zapis częściowy
- Model: Haiku 5.5 Max · Tryb: Max · Zależności: S1.3a
- Cel: użytkownik może przerwać analizę. Przerwana analiza zostaje zapisana i można ją wznowić.
- Pliki i funkcje: `runGameAnalysis`, `saveAnalysisToIDB`, `buildAnalysisRecord`, `tryRestoreAnalysis`, `loadHistoryRetryData` (filtr rekordów), `#anaBtn` i `#reanaBtn` (`index.html` L165–166), `#mRvLoad` i `#mRvRecalc` (telefon).
- Zakres:
  1. Podczas `S.analyzing` przycisk „Analizuj” zmienia się w „Anuluj analizę” (desktop: `#anaBtn`; telefon: przycisk w `#mRvLoad`). `cancelAnalysis()`: `S.aid++`, `engineStopAll('analysis')`, `S.analyzing = false`, zapis częściowy, komunikat „Przerwano: k z n pozycji zapisano”.
  2. Zapis częściowy co 10 ocenionych pozycji i przy anulowaniu: rekord ze `status: 'partial'`, polem `done` (liczba ocenionych) i tylko ocenionymi pozycjami. Pełny zapis dostaje `status: 'complete'`. Zapis częściowy nie wymaga `S.cls`.
  3. Wznowienie: gdy istnieje rekord `partial` dla tego `S.curGameId` i tej samej wersji, `runGameAnalysis` wypełnia `S.ana` z rekordu i liczy tylko brakujące pozycje.
  4. `tryRestoreAnalysis` ignoruje rekordy `partial` (nie ustawia `S.cls`). Zamiast tego pisze w `#stat`: „Zapisana częściowa analiza (k z n) — kliknij Analizuj, aby wznowić”.
  5. `loadHistoryRetryData` pomija rekordy `partial`. Sprawdź filtr.
  6. `#reanaBtn` („Przelicz ponownie”) usuwa rekord (`IDB.del`) i liczy od zera. Tooltip ma opisywać to, co robi przycisk.
- Poza zakresem: UI dymka 💡 (S2.1).
- Testy:
  - [ ] Partia A (ponad 40 półruchów): „Analizuj”, po ok. połowie „Anuluj analizę”. W IDB rekord `status: 'partial'` z `done` bliskim liczbie ocenionych pozycji. Komunikat jest poprawny.
  - [ ] Odśwież stronę i wczytaj partię A. Widać komunikat o częściowej analizie. „Analizuj” liczy tylko brakujące pozycje i kończy się `complete`.
  - [ ] „Przelicz ponownie” usuwa rekord i liczy od zera.
  - [ ] Telefon 375×667: przycisk „Anuluj” jest widoczny i ma co najmniej 44 px.
- Stan (nieukończone): —

### S1.4 — Tryb „Baza ruchów Lichess” na telefonie
- Model: DeepSeek V4 Pro · Tryb: włączone · Zależności: brak
- Cel: tryb książkowy na telefonie pokazuje planszę, ma działające przyciski i sposób powrotu do ustawień.
- Pliki i funkcje (`app.js`): `phoneNav`, `startOpenings`, `mOpenScreen`, `mTrainAction`, `renderMobileTrain`, `openingsContinueFromLesson`. Przyciski: `#showBookB` (`index.html` L217) i `#openContB`.
- Zakres:
  1. `phoneNav('openings')`: po `startOpenings()` w trybie książkowym ustaw `MUI.trainView = 'board'`, żeby plansza była od razu widoczna. Tryb „Kurs/Studium” zostaje bez zmian, bo już działa.
  2. `renderMobileTrain` dla trybu `openings` bez kursu: pasek `#mPlayBar` ma: ☰ Opcje, ↶ Cofnij, ⚙ Kurs (przełącza `MUI.trainView = 'menu'`), ▶ Podpowiedź książkowa (przełącza `S.open.showBook`). Przycisk „Pokaż” usuń w tym trybie.
  3. Gdy `S.open.lesson` istnieje i nie jest `continued`, dodaj „▶ Graj dalej” (wywołuje `openingsContinueFromLesson()`).
  4. Menu w trybie `openings` (`MUI.trainView === 'menu'`): przycisk „▶ Zacznij ćwiczenie” wywołuje `startOpenings()` i przełącza na `board`.
- Poza zakresem: dymek 💡 (S2.1), komunikaty błędów (S1.5).
- Testy:
  - [ ] 375×667: Partia → Ćwicz otwarcia → Baza ruchów Lichess. Plansza jest widoczna. Mój ruch działa, a odpowiedź przeciwnika się pojawia.
  - [ ] Zagraj wyraźnie słaby ruch. „Graj dalej” działa. „Podpowiedź” pokazuje strzałki książkowe.
  - [ ] ⚙ Kurs otwiera menu z ustawieniami. „Zacznij ćwiczenie” wraca do planszy.
  - [ ] Tryb Kurs/Studium działa jak dotąd (regresja).
- Stan (nieukończone): —

### S1.5 — Komunikaty błędów widoczne na telefonie
- Model: DeepSeek V4.1 Flash · Tryb: szybki · Zależności: S1.2
- Cel: błędy są widoczne na telefonie. Dziś trafiają do ukrytego `#stat`.
- Pliki i funkcje (`app.js`): `msg` (obok dodaj `notify`), `runGameAnalysis`, `loadGame`, handler `#pgnBtn`.
- Zakres:
  1. Dodaj `notify(html, kind)` obok `msg`. Na telefonie (`isPhoneUI()`) pisze do `#mRvLoadTxt` (ekran przeglądu) albo do `#mSmallPrint` (tryby treningowe) i pokazuje `#toast`. Na desktopie pisze do `#stat` albo `#msg`, jak dotąd.
  2. Przepnij na `notify`: komunikat „Nie udało się uruchomić silnika”, komunikat o pozycjach bez oceny (S1.2), `alert` przy błędnym PGN (`#pgnBtn`) i przy nieudanym wczytaniu partii (`loadGame`).
- Poza zakresem: zmiana treści innych komunikatów.
- Testy:
  - [ ] 375×667: błąd silnika (symulacja z S1.2) pokazuje komunikat bez przewijania.
  - [ ] Desktop: komunikat w `#stat` jak dotąd.
  - [ ] Błędny PGN na telefonie: toast albo komunikat zamiast blokującego okna.
- Stan (nieukończone): —

### S1.6 — Aktualizacja SW bez przerywania pracy
- Model: DeepSeek V4 Pro · Tryb: włączone · Zależności: brak
- Cel: nowa wersja nie przeładowuje strony w trakcie analizy albo gry.
- Pliki i funkcje: `pwa.js` (L50–55, obsługa `controllerchange`), `app.js` (nowa funkcja pomocnicza), `style.css` (baner).
- Zakres:
  1. `app.js`: `window.trenerBusy = () => …`. Zwraca `true`, gdy trwa analiza (`S.analyzing`), gdy czeka silnik (`busy`) albo gdy trwa gra z silnikiem (`S.mode === 'play'` z aktywną partią).
  2. `pwa.js` przy `controllerchange`: gdy `!trenerBusy()` i karta jest ukryta (`document.hidden`), przeładuj jak dziś. W przeciwnym razie pokaż baner `#swBanner` z przyciskiem „Odśwież”. Co 30 s sprawdzaj, czy można już przeładować bez przerywania pracy. Przy bezczynności przeładuj automatycznie.
  3. Styl banera w `style.css`: mały, nad dolnym paskiem nawigacji na telefonie, z `env(safe-area-inset-bottom)`.
- Poza zakresem: `sw.js` (poza numerem wersji), logika cache.
- Testy:
  - [ ] Konsola: `navigator.serviceWorker.dispatchEvent(new Event('controllerchange'))` podczas analizy. Strona się nie przeładowuje, widać baner. Po zakończeniu analizy i kliknięciu „Odśwież” strona się przeładowuje.
  - [ ] Ten sam event bez żadnej pracy: przeładowanie następuje automatycznie.
  - [ ] Baner nie zasłania przycisków przy 360 px.
- Stan (nieukończone): —

### S1.7 — Odporność: globalny handler, strażniki, ID
- Model: DeepSeek V4 Pro · Tryb: włączone · Zależności: brak
- Cel: pojedynczy wyjątek nie zostawia UI w zawieszonym stanie, a niepełna analiza nie powoduje błędu w podpowiedzi.
- Pliki i funkcje (`app.js`): początek pliku (nowe handlery), `retryMove` (linia z `bu.slice`), handler `#hintB` (`bestUci.slice`), `renderRetryBox` (`#badBackB`), `draw`.
- Zakres:
  1. Na początku `app.js`: `window.addEventListener('error', …)` i `'unhandledrejection'`. Pokazują komunikat „Wystąpił błąd. Odśwież stronę, jeśli problem wraca.” Komunikaty są rzadziej niż co 5 s. Obie obsługi ustawiają `busy = false`.
  2. Handler `#hintB`: gdy `!S.cls[bi].best`, pokaż „Brak rozwiązania dla tej pozycji (analiza niepełna)” i zakończ. Taki sam strażnik przy `bu.slice` w timeoucie `retryMove`.
  3. `renderRetryBox`: drugi przycisk „Wróć do pozycji sprzed błędu” dostaje `id="badBackB2"`. Obsługa przez delegację na `box`, bez `$('#badBackB')`.
  4. `draw()`: owiń treść w `try/catch`. Przy błędzie wypisz `console.error` tylko na `localhost`.
- Poza zakresem: refaktoryzacja `draw()` (S3.5).
- Testy:
  - [ ] Konsola: `setTimeout(() => { throw new Error('test') })`. Pojawia się komunikat, a aplikacja działa dalej.
  - [ ] Powtórka: po złym ruchu w kontynuacji oba przyciski „Wróć do pozycji sprzed błędu” działają.
  - [ ] Podpowiedź w powtórce działa (regresja).
- Stan (nieukończone): —

---

## 6. Etap 2 — Mobile UX (≤ 760 px)

### S2.1 — Dymek 💡 „Szczegóły” zamiast dymka na planszy
- Model: DeepSeek V4 Pro · Tryb: włączone · Zależności: S1.4
- Cel: szczegóły ostatniej wymiany i pełne wyjaśnienie są dostępne na żądanie przez 💡. Dymek nie zasłania planszy.
- Pliki i funkcje (`app.js`): `mMakeHead` (L5455), `initMobileUI` (L5466), `renderTurnLog` (L2117), `renderMobileReview` (L5646), `renderMobileTrain` (L5693), `mTrainAction` (L5543), przyciski 💬 w dolnych paskach (`mTrainAction('coach')` i `data-rv="coach"` w `initMobileUI`), `#mCoachBubble` i `#mRvBubble`.
- Zakres:
  1. Wspólny komponent `#mOverlay` (`hidden` domyślnie), dołączony do `body`, a nie do `#boardBlock`, bo ten blok jest przenoszony. Styl jak dotychczasowy biały dymek (`#mCoachBubble`): `position: fixed`, `max-width: 88vw`, `max-height: 60dvh`, `overflow: auto`. Z komponentu korzystają też S2.6 i S2.7.
  2. Przycisk `.m-info-btn` (💡, co najmniej 44×44 px) w nagłówkach: Trening (`mMakeHead('Trening')`) i Game Review (`#mRvHome` oraz `#mRvReview`). Na ekranie Partia go nie dodawaj.
  3. Treść: wydziel z `renderTurnLog` funkcję `turnLogHtml()`, która zwraca HTML bez zapisu do DOM. W przeglądzie treść to pełne `info().t`, ocena i lepszy ruch (z `renderMobileReview`). Gdy overlay jest otwarty, `draw()` odświeża jego treść.
  4. Otwieranie i zamykanie: 💡 przełącza. Handler `pointerdown` w fazie capture na `document`: gdy overlay jest otwarty, a cel jest poza nim i poza 💡, zamknij overlay, wywołaj `preventDefault()` i `stopPropagation()`. Następny `click` zablokuj flagą na 350 ms, żeby plansza nie wykonała ruchu. Klawisz Escape zamyka. Zmiana ekranu (`mOpenScreen`, `mCloseScreen`, `mReviewShow`) również zamyka.
  5. Usuń stały dymek z planszy: `renderMobileTrain` i `renderMobileReview` nie wypełniają już `#mCoachBubble` i `#mRvBubble`. Przycisk 💬 w dolnych paskach zamień na 💡 albo usuń, jeśli brakuje miejsca.
  6. Pod planszą zostaje krótka linia `#mSmallPrint` (najwyżej 2 linie). Jej treść się nie zmienia.
- Poza zakresem: typografia (S2.2), przeciąganie (S2.3).
- Testy:
  - [ ] 375×667, powtórka błędu: 💡 pokazuje „Ostatnia wymiana” (mój ruch i odpowiedź przeciwnika). Tap na planszę zamyka dymek i nie wykonuje ruchu.
  - [ ] Game Review: 💡 pokazuje pełne wyjaśnienie bieżącego ruchu. Zamknięcie działa.
  - [ ] Przy zamkniętym dymku nic nie zasłania planszy.
  - [ ] Dymek nie wychodzi poza ekran przy 360 px i przewija się w środku.
  - [ ] Tryb „Po kliknięciu” (`replyMode` = manual): tap poza dymkiem zamyka go i NIE uruchamia ruchu przeciwnika.
- Stan (nieukończone): —

### S2.2 — Czytelność wyjaśnień (typografia)
- Model: DeepSeek V4.1 Flash · Tryb: szybki · Zależności: S2.1
- Cel: wyjaśnienia pod planszą są czytelne i nie są ucinane.
- Pliki i funkcje: `style.css` (`#mRvExpl`, `#mSmallPrint`, `.m-simple-bar button small`), `app.js` (`renderMobileReview`, ucinanie tekstu).
- Zakres:
  1. `#mRvExpl`: usuń stałe `height`, `min-height`, `max-height: 56px` i `overflow: hidden` z bloku `@media(max-width:760px)`. Ustaw `min-height` na 3 linie, font 13 px, `line-height: 1.4`.
  2. `#mSmallPrint`: usuń stałą wysokość 42 px. Font 12.5–13 px, `-webkit-line-clamp: 2`.
  3. `renderMobileReview`: usuń ucinanie tekstu do 220 znaków. Pełny tekst jest w 💡.
  4. Etykiety dolnego paska: z 11 px na 12 px.
- Testy:
  - [ ] 360 px: długi komentarz w `#mRvExpl` jest widoczny w 2–3 liniach, a resztę pokazuje 💡.
  - [ ] Zmiana tekstu nie przesuwa planszy (brak przeskoku układu).
- Stan (nieukończone): —

### S2.3 — Przeciąganie figur palcem
- Model: DeepSeek V4 Pro · Tryb: włączone · Zależności: brak
- Cel: podczas przeciągania figury na telefonie widać figurę i pole docelowe.
- Pliki i funkcje: `app.js` (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`, `sqAt`, `draw`, cache `SC`), `style.css` (`.ghost`, `#board` z `touch-action`).
- Zakres:
  1. Dla `e.pointerType === 'touch'` ghost przesuń o ok. 0,8 pola nad punkt dotyku. `transform: translate(-50%, -50%)` zostaje.
  2. Pole docelowe pod ghostem: w `pointermove` oblicz pole (`sqAt(x, y − offset)`) i dodaj klasę `drop`. Usuwaj ją z poprzedniego pola. Klasa musi przetrwać `draw()`, więc dodawaj ją po przerysowaniu (uważaj na cache `SC`).
  3. Próg startu przeciągania: 10 px dla dotyku, 6 px dla myszy.
  4. Bez zmian: `touch-action: none` na planszy i tap-to-move (`onSq`).
- Testy:
  - [ ] 360 px: przeciągnięcie figury pokazuje ghost nad palcem i podświetlone pole docelowe. Upuszczenie na pole wykonuje ruch.
  - [ ] Upuszczenie poza planszą anuluje ruch, a figura wraca na miejsce.
  - [ ] Tap-tap działa. Strona się nie przewija.
  - [ ] Desktop (mysz): zachowanie bez zmian.
- Stan (nieukończone): —

### S2.4 — Cele dotykowe ≥ 44 px i usuwanie użytkowników
- Model: DeepSeek V4.1 Flash · Tryb: szybki · Zależności: brak
- Cel: wszystkie przyciski w mobilnych widokach mają co najmniej 44 px, a zapamiętanego użytkownika nie da się usunąć przypadkowym dotknięciem.
- Pliki i funkcje: `style.css` (L233, L679, L765, L785, L817, L857, L943, L1029, L1050), `app.js` (`renderSavedUsers` L100–116, `forgetUser` L121).
- Zakres:
  1. Co najmniej 44×44 px (padding albo `::after` jako obszar dotyku): `#mAppBar button`, `.m-head .m-back`, `#mPlayBar button`, `.m-rv-tok`, `.qb-mode` (do 520 px), `.set-tabs button` (co najmniej 40 px), `.g .g-ana` (co najmniej 36 px na telefonie).
  2. Chip z „×” (L233): obszar dotyku 36×36 px. Wizualnie zostaje 18×18 px.
  3. Usuwanie zapamiętanego użytkownika dwukrokowo: pierwszy tap zmienia „×” na „Usuń?” na 3 s, drugi tap usuwa. Bez `confirm` i `alert`.
- Testy:
  - [ ] Lighthouse albo axe nie zgłasza błędu „target size” w widokach Partia, Przegląd i Trening.
  - [ ] 360 px: każdy przycisk paska trafia za pierwszym razem.
  - [ ] Usunięcie zapamiętanego użytkownika wymaga dwóch tapów.
- Stan (nieukończone): —

### S2.5 — Telefon w poziomie: układ dwukolumnowy i safe-area
- Model: DeepSeek V4 Pro · Tryb: włączone · Zależności: brak
- Cel: w poziomie plansza ma prawie pełną wysokość ekranu, a wycięcia nie zasłaniają treści.
- Pliki i funkcje: `style.css` (blok `@media(max-width:1024px)` ok. L643–658, `main` L646, `#cornerBar` L305, `#mAppBar`, `#mTabBar`, `.m-simple-bar`, `#mRvExpl`).
- Zakres:
  1. Dodaj regułę `@media (max-width:1024px) and (orientation:landscape) and (max-height:500px)`. `main` ma dwie kolumny: po lewej plansza o wysokości `100dvh − 16px` (szerokość z `aspect-ratio: 1`), po prawej `#rightCol` z przewijaniem.
  2. `env(safe-area-inset-left)` i `env(safe-area-inset-right)` w `main`, paskach i panelu prawym.
  3. Portret bez zmian (regresja).
- Testy:
  - [ ] Emulacja 844×390 (poziomo): plansza ma co najmniej 340 px wysokości, nie ma poziomego przewijania, a prawy panel się przewija.
  - [ ] Portret 360×640 i 390×844 bez regresji (porównaj z zrzutami z S0.1).
  - [ ] Insety safe-area (emulacja DevTools lub urządzenie): nic nie jest pod wycięciem.
- Stan (nieukończone): —

### S2.6 — Przegląd: eksport PGN, graj od pozycji, wykres
- Model: DeepSeek V4 Pro · Tryb: włączone · Zależności: S2.1 (wspólny `#mOverlay`)
- Cel: funkcje dostępne dziś tylko na desktopie są dostępne także w przeglądzie na telefonie.
- Pliki i funkcje: `app.js` (`downloadAnnotatedPgn` L795, handler `#playHereBtn` L2556, `drawChart` L2443, klik w `#chart` L2538, `mRvHome` i `mRvReview` w `initMobileUI`), `index.html` (`#exportPgnBtn` L167, `#playHereBtn` L168, `#chart` L150), `style.css`.
- Zakres:
  1. Przycisk „⋯” (co najmniej 44×44 px) w nagłówku przeglądu otwiera `#mOverlay` z pozycjami: „⬇ Eksportuj PGN” (`downloadAnnotatedPgn`), „♟ Graj od tej pozycji” (logika z `#playHereBtn`, na telefonie `mOpenScreen('play')`) i „Pokaż/ukryj wykres”.
  2. Wykres oceny: przenieś `#chart` razem z `#chartHint` do `#mRvHome`, pod podsumowanie, o wysokości 46 px. `drawChart` pisze do `#chart`, więc działa po przeniesieniu. Klik w wykres już wywołuje `go()`.
  3. `#exportPgnBtn` i `#playHereBtn` w starym DOM zostają z tymi samymi ID.
- Testy:
  - [ ] Przegląd przy 375 px: eksport pobiera plik `.pgn`. Otwarty w edytorze ma nagłówki i komentarze `{…}`.
  - [ ] „Graj od tej pozycji” z pozycji w środku partii startuje trening z tą pozycją. Powrót działa.
  - [ ] Wykres jest widoczny po analizie. Klik ustawia pozycję. Nie ma NaN.
- Stan (nieukończone): —

### S2.7 — Arkusz „Ruchy” w treningu
- Model: DeepSeek V4 Pro · Tryb: włączone · Zależności: S2.1
- Cel: lista ruchów sesji jest dostępna na telefonie, choć dziś jest ukryta.
- Pliki i funkcje: `app.js` (`renderTrainMoves` L3603, `placeMoveNav` L2594, `renderMobileTrain` L5693), `index.html` (`#trainMoves` L126), `style.css` (ukrycie `#trainMoves` na telefonie, ok. L977 i L983).
- Zakres:
  1. W `#mPlayBar` dla trybów play, openings i retry dodaj „📜 Ruchy” (co najmniej 44×44 px).
  2. Przycisk otwiera `#mOverlay` z zawartością `#trainMovesBody`. Po zamknięciu węzeł wraca na swoje miejsce. Tap na ruch pokazuje podgląd (`mv-peek`) i zamyka overlay.
  3. Logiki `renderTrainMoves` nie zmieniaj.
- Testy:
  - [ ] Wolny trening, 5 ruchów: „📜 Ruchy” pokazuje tabelę Nr | Białe | Czarne.
  - [ ] Tap na ruch ustawia podgląd i zamyka arkusz.
  - [ ] Tap poza arkuszem zamyka go (jak 💡).
- Stan (nieukończone): —

### S2.8 — Stan pusty, tytuł partii, menu: instalacja, status, wersja
- Model: DeepSeek V4.1 Flash · Tryb: szybki · Zależności: brak
- Cel: ekran Partia prowadzi użytkownika, a menu pokazuje instalację, status połączenia i wersję.
- Pliki i funkcje: `index.html` (`#mTitle` L22, `#installBtn` L16, `#netStatus` L15, `#sideMenu` L42), `app.js` (`restoreLastGameOnStart` L5817, `loadGame` L934, `showAppVersion` L2677, `initMobileUI`), `style.css`. `pwa.js` zostaje bez zmian w logice.
- Zakres:
  1. Tytuł na telefonie: po wczytaniu partii `#mTitle` = „Partia: <biały> – <czarny>” (skrócony, przez `esc`). Bez partii: „Partia”.
  2. Stan pusty: gdy nie ma wczytanej partii, pod planszą na ekranie Partia pokaż kartę „Wczytaj partię: wpisz nazwę użytkownika i kliknij 📋 albo wklej PGN” z przyciskiem „📋 Moje partie” (`#mGamesBtn`). Tylko na telefonie.
  3. W menu ☰ na telefonie przenieś `#installBtn` i `#netStatus` do sekcji „Aplikacja”. Przenieś węzły i zachowaj ID, bo `pwa.js` wiąże je po ID. Dodaj `<div id="appVer">` w menu, bo `showAppVersion` go szuka.
- Testy:
  - [ ] Wyczyść `localStorage` i odśwież. Ekran Partia pokazuje stan pusty z CTA.
  - [ ] ☰ pokazuje status Online/Offline (DevTools → wyłącz sieć → status się zmienia) i wersję aplikacji.
  - [ ] Po wczytaniu partii tytuł pokazuje nazwy graczy.
- Stan (nieukończone): —

---

## 7. Etap 3 — Desktop, wydajność i porządki

### S3.1 — Desktop: stała kolumna nawigacji i wyszukiwarka
- Model: Haiku 5.5 Max · Tryb: Max · Zależności: brak
- Cel: tryby i wyszukiwarka są widoczne od razu, bez najechania myszą, i nie zabierają wysokości.
- Pliki i funkcje: `style.css` (`header` L315–316, `#sideMenu.col-left` L330–331 i L475, `main` L20/L327/L609, `#cornerBar` i jego reguły), `app.js` (`initHeaderPeek` L170–216, `initSideMenu` L146–166).
- Zakres:
  1. Zmieniaj najpierw CSS, a nie DOM. `initMobileUI` przenosi `#hdr` do `#mHdrSlot` tylko na telefonie (L5508–5516). Tego nie ruszaj.
  2. Od 1280 px: lewa kolumna 220 px jest stale widoczna. U góry pole wyszukiwania (`#hdr` ustawiony jako kolumna), poniżej tryby (`#modeNav`), na dole przycisk ⚙, który otwiera `#sideSettings` jako overlay. Zachowaj `#netStatus` i `#installBtn`.
  3. Od 1025 do 1279 px: zwijany pasek ikon 56 px (tryby jako ikony z `title`). Rozwija się w overlay po najechaniu lub fokusie, bez przesuwania planszy.
  4. `#cornerBar` (☰ i lupa, `index.html` L12–17) na desktopie ukryj, bo jego funkcje przejmuje kolumna.
  5. `main`: lewy padding równy szerokości kolumny plus odstęp. Identyfikatory `#user`, `#fetchBtn`, `#modeNav`, `[data-tab]` i `[data-train]` bez zmian.
  6. Usuń reveal po najechaniu na desktopie (`initHeaderPeek` i `mouseenter`/`mouseleave` w `initSideMenu`). Te mechanizmy zostają tylko poniżej 1025 px.
- Poza zakresem: rozmiar planszy (S3.2), telefon.
- Testy:
  - [ ] 1440×900: pole wyszukiwania i tryby są widoczne od razu. Klik w tryb zmienia zakładkę. Wyszukiwanie działa.
  - [ ] 1280×720: kolumna 220 px. 1024×768: rail 56 px z rozwinięciem w overlay. Plansza się nie przesuwa.
  - [ ] Telefon 375×667 bez regresji (porównaj ze zrzutami z S0.1).
  - [ ] Overlay ustawień zamyka się po kliknięciu poza nim i nie zasłania planszy na stałe.
- Stan (nieukończone): —

### S3.2 — Desktop: rozmiar planszy na laptopie
- Model: DeepSeek V4 Pro · Tryb: włączone · Zależności: S3.1
- Cel: na laptopie plansza ma co najmniej 420 px, bo zniknęły niepotrzebne paski pod nią.
- Pliki i funkcje: `style.css` (`--bs` L607, `.board-quick-bar` L105 i L612, `.eng-panel` L497).
- Zakres:
  1. Przenieś narzędzia z paska pod planszą (Auto obrót, Reset, warstwy strzałek) do kolumny nawigacji w sekcji „Narzędzia”. Tryby są już w menu, więc pasek znika na desktopie.
  2. Panel linii silnika zostaje w prawej kolumnie, nie pod planszą.
  3. `--bs = min(100dvh − 180px, 100vw − (szerokość kolumny nawigacji + 360 px prawej kolumny + odstępy))`.
- Testy:
  - [ ] 1366×768 (okno ok. 660 px): plansza ma co najmniej 420 px.
  - [ ] 1920×1080: plansza bez regresji, prawa kolumna czytelna.
  - [ ] Auto obrót, Reset i warstwy strzałek działają.
- Stan (nieukończone): —

### S3.3 — Klawiatura: plansza i ruchy
- Model: Haiku 5.5 Max · Tryb: Max · Zależności: S3.1
- Cel: pełna gra możliwa klawiaturą.
- Pliki i funkcje (`app.js`): tworzenie pól (L1733–1740), `draw` (zapis `className` i `innerHTML`, L2375), `onSq` (L2740), `keydown` (L2540–2546), `navBack` (L2528).
- Zakres:
  1. Pola `.sq`: roving tabindex (jedno pole ma `tabindex=0`, reszta −1), `role="gridcell"`, `aria-label` (np. „e2, białe pionek” albo „e2, pole puste”), `aria-selected` dla zaznaczonego pola.
  2. Gdy fokus jest na planszy: strzałki przesuwają fokus po polach z uwzględnieniem `S.flip`. Enter i Spacja działają jak klik (`onSq`). Escape czyści zaznaczenie (już działa).
  3. `keydown`: ←/→ przesuwają fokus, gdy fokus jest na planszy. Poza planszą działają jak dotąd (nawigacja historii).
  4. `draw()` odbudowuje pola. Nie kasuj `tabindex` i `aria-*` przy odbudowie. Po ruchu przywróć fokus na pole, które go miało.
- Testy:
  - [ ] Tab wchodzi na planszę (jedno pole). Strzałki przechodzą po polach. Enter zaznacza, a drugi Enter wykonuje ruch. Działa dla ruchu poprawnego i błędnego.
  - [ ] Partia A do końca bez myszy (Wolny trening, obie strony).
  - [ ] Fokus nie ginie po ruchu.
- Stan (nieukończone): —

### S3.4 — Dostępność: komunikaty, ukryte panele, lista ruchów
- Model: DeepSeek V4 Pro · Tryb: włączone · Zależności: S3.3
- Cel: czytniki ekranu ogłaszają zmiany, a ukryte elementy nie przyjmują fokusu.
- Pliki i funkcje: `index.html` (`#msg` L218, `#stat` L170), `app.js` (`drawMoves`, pole `.mv` L2465; `navBack`), `style.css`.
- Zakres:
  1. `#msg` i `#stat` dostają `aria-live="polite"`.
  2. Panele ukryte transformacją (menu, wyszukiwarka poza ekranem) dostają `inert`, gdy są zamknięte. JS przełącza atrybut przy zmianie klasy `open`.
  3. Ruchy w `#moves` i w liście ruchów sesji: `role="button"`, `tabindex="0"`, Enter wykonuje klik.
  4. W trybach treningowych ← cofa ruch tylko z Shiftem. Zwykłe ← w widoku partii działa jak dotąd.
- Testy:
  - [ ] Czytnik ekranu (VoiceOver albo NVDA) ogłasza zmiany `#msg`.
  - [ ] Tab nie wchodzi w ukryte menu ani w ukrytą wyszukiwarkę.
  - [ ] Ruch z listy da się wybrać Enterem.
- Stan (nieukończone): —

### S3.5 — Wydajność `draw()`
- Model: DeepSeek V4 Pro · Tryb: włączone · Zależności: brak
- Cel: nawigacja po ruchach jest płynna, a `draw()` nie tworzy zbędnych obiektów i HTML.
- Pliki i funkcje (`app.js`): `draw` (L2303), `renderTurnLog` (L2117), `renderInteractiveMoves` (L2859), `parseSanOnFen` (L2816), `findPins` (L1290), `drawChart` (L2443), `renderCaptured` (L2219).
- Zakres:
  1. Najpierw pomiar (tymczasowo, tylko na `localhost`): czas `draw()` i liczba `new Chess` na krok nawigacji. Porównaj z baseline z S0.1.
  2. Potem: cache wyniku `renderTurnLog` po kluczu (tryb, ply, stan `tl`). LRU 500 wpisów dla `parseSanOnFen` i tokenów. Cache `findPins` po FEN. `drawChart` i `renderCaptured` porównują klucz przed `innerHTML`.
  3. Usuń pomiar albo zostaw go pod `localStorage.tp_debug === '1'`.
- Testy:
  - [ ] Liczba `new Chess` na krok nawigacji spadła (przed i po).
  - [ ] Mediana czasu `draw()` z 20 kroków nie jest gorsza. Wynik wpisz do protokołu.
  - [ ] Zrzuty przed i po są identyczne (telefon i desktop).
- Stan (nieukończone): —

### S3.6 — Pula silników na urządzeniu i pamięć
- Model: DeepSeek V4 Pro · Tryb: włączone · Zależności: S1.1
- Cel: na telefonie analiza zużywa mniej pamięci, a pula silników zwalnia się po pracy.
- Pliki i funkcje (`app.js`): `AN` (L521), `ensurePool` (L524), `spawnWorker` (L473–486), `initEngine` (L504, Hash 16).
- Zakres:
  1. `AN`: na telefonie 2 workery. Wykrycie przez `isPhoneUI()` albo `navigator.maxTouchPoints > 1`. Na desktopie `min(4, hardwareConcurrency − 1)`.
  2. Zwalnianie: po zakończeniu analizy, gdy nie działa trening z silnikiem, wywołaj `terminate` na pulę `AE` po 60 s bezczynności. `ensurePool` odtwarza pulę przy następnej analizie.
  3. `spawnWorker` (ścieżka CDN): `URL.revokeObjectURL` po utworzeniu workera, czyli po `uciok`, nie wcześniej.
- Testy:
  - [ ] Pamięć (DevTools → Memory) przed analizą, w jej trakcie i po 60 s bezczynności. Po bezczynności pamięć spada.
  - [ ] Ponowna analiza po zwolnieniu puli działa.
  - [ ] Na emulacji telefonu `AE.length` jest co najwyżej 2.
- Stan (nieukończone): —

### S3.7 — Eksplorator Lichess: anulowanie, kolejka, książka w tle
- Model: Haiku 5.5 Max · Tryb: Max · Zależności: S1.3a
- Cel: zapytania do Lichess nie zalegają w kolejce, a analiza nie czeka na pełną książkę.
- Pliki i funkcje (`app.js`): `explorerFetch` (L1595), `bookFenPos` (L1617), `popular` (L1649), `prefetchBook` (L1644), `ensurePop` (L1675), `checkPinExceptions` (L1352), `runGameAnalysis` (oczekiwanie na `bookP`, ok. L999).
- Zakres:
  1. `AbortController` dla zapytań do explorera. `ensurePop` i prefetch anulują poprzednie zapytanie, gdy `curFen()` się zmienił.
  2. Debounce 250 ms dla prefetchu następnej pozycji w `ensurePop`.
  3. `prefetchBook`: najwyżej 2 zapytania równolegle (semafor). Globalny odstęp 260 ms zostaje.
  4. `runGameAnalysis`: czekaj na książkę najwyżej 3 s. Potem klasyfikuj z tym, co jest. Pozycje bez danych książkowych dostają brak książki.
  5. `checkPinExceptions`: jedna analiza naraz i anulowanie przy zmianie FEN (częściowo już działa).
- Testy:
  - [ ] Przeklikanie 30 ruchów strzałkami: brak błędów 429 w zakładce Sieć. Panel `#pop` pokazuje bieżącą pozycję.
  - [ ] Analiza partii z tokenem Lichess nie czeka na pełną książkę (pomiar przed i po).
  - [ ] Bez tokenu: brak zapytań do explorera poza pierwszym 401 (regresja).
- Stan (nieukończone): —

### S3.8 — IndexedDB: indeks `savedAt`, błędy zapisu, limity
- Model: DeepSeek V4 Pro · Tryb: włączone · Zależności: brak
- Cel: historia analiz ładuje się szybko, a błędy zapisu są widoczne dla użytkownika.
- Pliki i funkcje (`app.js`): `IDB` (L627–651, indeks `savedAt` z L636), `loadHistoryRetryData` (L3071), `refreshRetryHistInfo` (L3105), `LS.set` (L69), `keyStore` (L75), `trCacheLoad` (L3832), postęp powtórek (L3035).
- Zakres:
  1. `IDB.recent(n)`: kursor po indeksie `savedAt` (`openCursor(null, 'prev')`) z limitem. Filtr `user` stosuj po pobraniu 3×n rekordów i obcięciu do n.
  2. `loadHistoryRetryData` używa `IDB.recent(15)` zamiast `IDB.all()`. `refreshRetryHistInfo` cache'uje wynik. Kluczem jest `savedAt` najnowszego rekordu i liczba rekordów.
  3. `LS.set` i `keyStore.set` zwracają `false` przy błędzie. Wywołujący pokazuje komunikat, najwyżej raz na 60 s.
  4. `tp_tr_cache` i `tp_retry_progress`: limit 500 wpisów. Najstarsze są usuwane.
- Testy:
  - [ ] 100 zapisanych analiz (wklejanie PGN albo skrypt w konsoli): otwarcie „Powtórz błędy” trwa poniżej 300 ms. Na liście jest 15 najnowszych.
  - [ ] Zapchany `localStorage` (symulacja w konsoli): pojawia się komunikat i nie ma wyjątku.
- Stan (nieukończone): —

### S3.9 — Klasyfikacja: jedna definicja progów
- Model: Haiku 5.5 Max · Tryb: Max · Zależności: S1.2
- Cel: ten sam ruch dostaje tę samą etykietę w analizie, w grze i w powtórce.
- Pliki i funkcje (`app.js`): `classify` (L1128), `playStatusFromEval` (L2101), `retryTriedClass` (L3208), `retryMove` (`good` w L3358), `retryContinuationMove` (`good` w L3293).
- Zakres:
  1. `classifyLoss(lossPct)` zwraca `excellent`, `good`, `inaccuracy`, `mistake` albo `blunder`. Progi są takie jak w `classify()` (poniżej 2, 5, 10, 20, reszta).
  2. `classify()` i `playStatusFromEval` używają tej funkcji. Mapowanie `excellent` na `good` w grze zostaje.
  3. `retryTriedClass` stosuje ten sam podział. „best” bez zmian.
  4. `retryMove` i `retryContinuationMove`: „dobry ruch” to `classifyLoss(loss)` ∈ {`excellent`, `good`}. Zastępuje to `cpLossPawns < 0.25`. To zmiana zachowania. Opisz ją w protokole.
  5. Test jednostkowy w konsoli: tablica przypadków (strata 1%, 3%, 7%, 15%, 25%) i oczekiwane kody.
- Testy:
  - [ ] Ten sam ruch ma tę samą etykietę w analizie i w powtórce (strata 3% daje „Okej” w obu).
  - [ ] Partia A: rozkład klas zmienia się tylko przy granicach progów. Porównaj z rozkładem zapisanym przed zmianą.
- Stan (nieukończone): —

### S3.10 — Start treningu i import PGN z FEN
- Model: DeepSeek V4 Pro · Tryb: włączone · Zależności: brak
- Cel: pierwszy ruch w treningu nie jest oceniany względem cudzej pozycji, a PGN z nagłówkiem FEN wczytuje się od właściwej pozycji.
- Pliki i funkcje (`app.js`): `startPlay` (L3653), `playMove` (L3672), `afterMove` (L3686), `startOpenings` (L4666, `curCp = 0` w L4670), `startStudyChapter` (L4330, `curCp = 0` w L4336), `loadGame` (L934, `r` w L936).
- Zakres:
  1. `startPlay`: `PL.cp = null` zamiast `curCp`. W `playMove`, gdy `cpBefore == null`, ruch nie dostaje klasy. Ocena po ruchu uzupełnia tylko `cpAfter`. Wybierz tę prostszą wersję. Alternatywą jest blokada ruchu do pierwszej oceny z komunikatem „Silnik ocenia pozycję…”. Opisz wybór w protokole.
  2. `startOpenings` i `startStudyChapter`: ujednolicić na `curCp = null`.
  3. `loadGame`: gdy istnieje nagłówek `FEN` (i `SetUp` = 1), użyj `r = new Chess(hd.FEN)`. W pętli sprawdzaj wynik `r.move`. Gdy zwraca `null`, przerwij wczytywanie z komunikatem.
- Testy:
  - [ ] „Wolny trening” i od razu 1.e4: etykieta ma sens. Nie ma „błędu” wynikającego z cudzej oceny.
  - [ ] Wklejony PGN: `[SetUp "1"] [FEN "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2"]` oraz `1. Nf3 Nc6 2. Bb5 *`. Partia się wczytuje, a analiza zaczyna się od właściwej pozycji.
  - [ ] PGN z niezgodnym FEN: pojawia się komunikat i nie ma cichej analizy.
- Stan (nieukończone): —

### S3.11 — „Jedyny”, Elo orientacyjnie, teksty komunikatów
- Model: DeepSeek V4.1 Flash · Tryb: szybki · Zależności: S3.9
- Cel: użytkownik nie widzi kategorii, której nie da się osiągnąć, a komunikaty pasują do widoku.
- Pliki i funkcje (`app.js`): legenda (`#legend`, L1259), `renderSummaryDom` (L1212), Game Review (`mobileReviewSummaryHtml`, L5630–5645), `estimateElo` i jego wyświetlenie (L1230–1234), komunikaty w `afterMove` (L3715), `$('#opp').onchange` (L3791) i `$('#playCol').onchange` (L3801), `renderGameEnd` (L2237), koniec partii w `afterMove` (L3691).
- Zakres:
  1. Kategoria „Jedyny” (`only`): ukryj w legendzie, w podsumowaniu i w Game Review, gdy `S.engMpv !== 3`. Dodaj wyjaśnienie: „Jedyny ruch wymaga Top 3 linii (Analiza → Linie silnika)”. Logikę klasyfikacji nie zmieniaj.
  2. Elo: dopisz „(orientacyjnie)” i `title` z opisem metody.
  3. Komunikaty „wybierz jedną z linii 1–3”: wariant desktopowy („…w panelu po prawej”) i wariant telefonowy („Przeciągnij figurę”).
  4. Koniec partii i `renderGameEnd`: przyczyna remisu w kolejności pat, powtórzenie, 50 ruchów, brak materiału (`in_stalemate`, `in_threefold_repetition`, `in_draw`, `insufficient_material`).
- Testy:
  - [ ] MultiPV 1: brak „Jedyny” w legendzie i w Game Review. MultiPV 3: kategoria jest widoczna.
  - [ ] Konsola: `startPlay('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')` pokazuje komunikat „Pat”.
  - [ ] Komunikaty w grze pasują do widoku (desktop i telefon).
- Stan (nieukończone): —

### S3.12 — Porządki: martwy kod i duplikaty
- Model: DeepSeek V4.1 Flash · Tryb: szybki · Zależności: brak
- Cel: usunąć kod, którego nic nie wywołuje, i połączyć duplikaty.
- Pliki i funkcje: `app.js` (L74, L83–87, L2748, L4029–4052, L3671, L2399, wszystkie `$('#nextB')` np. L3170, `clampCp` w L1110, L1130, L3289, L3354, `mat()` w L3442 i L3476), `index.html` (L203 `#legacyTrainActions`), `style.css` (L353 `.legacy-actions`, L832–840 `#mAnalysisBody`).
- Zakres:
  1. Przed usunięciem sprawdź `grep -n "<nazwa>"`. Musi pokazać tylko definicję. Usuń: `rememberKeysOn`, `syncKeyStorage` (zostaw `migrateKeysAtStart`), `isWaitingManualEngineMove`, `renderStudyResults`, `renderLocalStudyResults`, `undoLegacyBtn`, wszystkie odwołania do `#nextB` i `#mPlayAuto` (ich nie ma w HTML). Usuń też CSS `#mAnalysisBody` i `.legacy-actions`.
  2. `#legacyTrainActions` jest ukryty. Zostaw go tylko wtedy, gdy JS nadal klika `#retry`, `#whatif` lub `#openTrain`. Wtedy zamień te kliknięcia na wywołania funkcji (`startRetryCurrent`, `startPlay`, `startOpenings`).
  3. Duplikaty: jedna globalna `clampCp` zamiast czterech lokalnych. Jedna `materialBalance(fen, side)` zamiast dwóch `mat()`.
- Testy:
  - [ ] Analiza, trening, powtórka, otwarcia i kurs działają bez `ReferenceError` w konsoli.
  - [ ] Zrzuty przed i po są identyczne (S0.1).
- Stan (nieukończone): —

### S3.13 — CSS: porządek kaskady i mniej `!important`
- Model: DeepSeek V4 Pro · Tryb: włączone · Zależności: sesje UI z Etapów 1–3
- Cel: style są czytelne i przewidywalne, bez zmiany wyglądu.
- Pliki i funkcje: `style.css` (108 wystąpień `!important`, reguły `#pop` w L123, L280, L389–393, L405, L621, L844).
- Zakres:
  1. Scal reguły `#pop` w jedną sekcję na warstwę: bazowa, desktop (od 1025 px), telefon (do 760 px).
  2. Usuń `!important` tam, gdzie wystarczy specyficzność. Cel: poniżej 20 wystąpień. `[hidden]{display:none!important}` zostaje.
  3. Nie zmieniaj wyglądu. Wzorcem są zrzuty z S0.1. Różnice wynikają tylko z zamierzonych zmian z poprzednich sesji.
- Testy:
  - [ ] Zrzuty przy 360×640, 390×844, 1280×720 i 1920×1080 w widokach: Partia, Przegląd, Trening (plansza), Otwarcia (menu), Powtórka (menu i plansza), Ustawienia (wszystkie zakładki).
  - [ ] Konsola bez nowych błędów.
- Stan (nieukończone): —

### S3.14 — Bezpieczeństwo: CSP, CDN, klucze, historia AI
- Model: DeepSeek V4 Pro · Tryb: włączone · Zależności: brak
- Cel: aplikacja działa w trybie z polityką bezpieczeństwa treści, a klucze API zostają tylko tam, gdzie użytkownik chce.
- Pliki i funkcje: `index.html` (meta CSP, `#rememberKeys` w L108), `app.js` (`SF_CANDIDATES` L467–471, `spawnWorker` L473–486, `keyStore` L75–81, `initKeyPrefs` L2664, `callLLM` L5245 z nagłówkiem w L5260, `buildChatHistory` L5226, `AI.log` L5022).
- Zakres:
  1. Meta CSP w `index.html`: `default-src 'self'`; `script-src 'self'`; `style-src 'self' 'unsafe-inline'` (aplikacja używa atrybutów `style` w HTML); `worker-src 'self' blob:`; `connect-src 'self'` plus hosty API: `api.chess.com`, `lichess.org`, `explorer.lichess.org`, `api.openai.com`, `api.anthropic.com`, `generativelanguage.googleapis.com`; `img-src 'self' data:`; `object-src 'none'`; `base-uri 'self'`.
  2. Fallback CDN silnika (`SF_CANDIDATES`, wpisy 2–3) usuń. Zostają lokalne pliki. Powód: działanie offline i brak SRI dla `importScripts`.
  3. Opcja „Nie zapamiętuj kluczy”: odblokuj `#rememberKeys`. Gdy jest wyłączona, `keyStore.set` zapisuje tylko w `sessionStorage` i usuwa wpisy z `localStorage`.
  4. `buildChatHistory`: najwyżej 10 ostatnich wiadomości. `AI.log` przycinany do 50 wpisów.
  5. Przy zapisie klucza Anthropic pokaż krótki komunikat, że klucz jest wysyłany z przeglądarki. Nagłówek `anthropic-dangerous-direct-browser-access` zostaje, bo API tego wymaga.
- Testy:
  - [ ] Konsola bez naruszeń CSP w: analiza, trening z silnikiem, kurs i Trener AI w trybie lokalnym.
  - [ ] Silnik ładuje się z `vendor/` przy wyłączonej sieci (DevTools → Offline).
  - [ ] Przy wyłączonym „Nie zapamiętuj” klucze nie są w `localStorage` (DevTools → Application).
- Stan (nieukończone): —

### S3.15 — Proces: skrypt wersji i walidacja kursów (opcjonalne)
- Model: DeepSeek V4.1 Flash · Tryb: szybki · Zależności: brak
- Cel: podbicie wersji i sprawdzenie kursów są jednym poleceniem, a nie ręczną pracą.
- Pliki (tylko nowe): `tools/bump-version.sh` i `tools/validate-openings.html`.
- Zakres:
  1. `tools/bump-version.sh <nowa-wersja>`: ustawia `VERSION` w `sw.js` i `?v=` w `index.html` (5 miejsc). Na końcu sprawdza, czy wszystkie numery są równe, i wypisuje wynik.
  2. `tools/validate-openings.html`: ładuje `vendor/chess.min.js` i `openings-db.js`. Dla każdego kursu parsuje PGN (notacja PL i EN, warianty pomijane) i wypisuje nielegalne ruchy w tabeli. Działa przez lokalny serwer, bez Node.
- Testy:
  - [ ] `bash tools/bump-version.sh v99` zmienia wszystkie miejsca. Potem przywróć poprzedni numer tym samym skryptem.
  - [ ] `tools/validate-openings.html` pokazuje wynik dla wszystkich kursów. Ewentualne błędy zapisz w protokole.
- Stan (nieukończone): —

---

## 8. Prompty na starty etapów (dla kolejnej sesji)

### 8.1 Start planu — S0.1 (DeepSeek V4.1 Flash, tryb myślenia: szybki)
```
Jesteś agentem wykonującym JEDNĄ sesję planu naprawczego aplikacji „Trener partii” (PWA, czysty JavaScript).
Repozytorium: /Users/kacperkonopka/Documents/Default Project (branch main, baseline 883daf7)
Plan: /Users/kacperkonopka/Documents/Default Project/trener-plan-sesji.md
Twoja sesja: S0.1 — Zrzuty bazowe i pomiary przed zmianami.
Ustawienia tej sesji: model DeepSeek V4.1 Flash, tryb myślenia szybki.

1. Przeczytaj w planie sekcje 0 (zasady, testy, protokół), 1 (decyzje), 2 (modele) i sekcję S0.1. Resztę pomiń.
2. Sprawdź stan repo: git -C "/Users/kacperkonopka/Documents/Default Project" status --short oraz git log -1 --oneline. Nie zmieniaj plików repozytorium.
3. Wykonaj tylko zakres S0.1: uruchom serwer (python3 -m http.server 8000 w katalogu repo, w tle), zrób zrzuty i pomiar nawigacji, zapisz README.txt w katalogu baseline poza repozytorium.
4. Przed pierwszym użyciem przeglądarki załaduj skill browser. Jeśli narzędzie nie robi zrzutów, opisz stan i zapisz wynik konsoli.
5. Gdy wszystkie pozycje checklisty S0.1 są ✔: usuń sekcję S0.1 i jej wiersz w tabeli (sekcja 0.6). Nie podbijaj wersji, bo nie zmieniono plików aplikacji. Nie commituj.
6. Jeśli coś nie przechodzi: nie usuwaj sekcji, dopisz „Stan (nieukończone)” i zapytaj.
7. Zakończ protokołem z sekcji 0.5: zrobione i wyniki, informacja o usuniętej sekcji, „Gotowy na kolejną sesję: S1.1 — Silnik: odtwarzanie workera, ponowny start, timeout” oraz ustawienia następnego prompta: Haiku 5.5 Max, tryb myślenia Max.
8. Kończysz Etap 0, więc napisz wprost: „Trzeba się przełączyć na kolejną sesję: Haiku 5.5 Max, tryb myślenia: Max” i dołącz blok „prompt dla kolejnej sesji” z sekcji 8.2 planu.
```

### 8.2 Start Etapu 1 — S1.1 (Haiku 5.5 Max, tryb myślenia: Max)
```
Jesteś agentem wykonującym JEDNĄ sesję planu naprawczego aplikacji „Trener partii” (PWA, czysty JavaScript).
Repozytorium: /Users/kacperkonopka/Documents/Default Project (branch main)
Plan: /Users/kacperkonopka/Documents/Default Project/trener-plan-sesji.md
Twoja sesja: S1.1 — Silnik: odtwarzanie workera, ponowny start, timeout.
Ustawienia tej sesji: model Haiku 5.5 Max, tryb myślenia Max.

1. Przeczytaj w planie sekcje 0, 1, 2 i sekcję S1.1. Resztę pomiń.
2. Sprawdź stan repo (git status --short, git log -1 --oneline). Zmian, których nie rozumiesz, nie ruszaj — zapytaj.
3. Wykonaj tylko zakres S1.1: respawn silnika, ensureMain, timeout w run i chooseEngineMove, przycisk „Spróbuj ponownie” w #engStat. Nie zmieniaj logiki analizy (runGameAnalysis, classify).
4. Testy: załaduj skill browser przed pierwszym użyciem przeglądarki, uruchom serwer (python3 -m http.server 8000 w katalogu repo, w tle) i przejdź checklistę S1.1 oraz symulacje z sekcji 0.4.
5. Jeśli wszystkie testy przechodzą: podbij wersję v23 → v24 (sekcja 0.3), usuń sekcję S1.1 i jej wiersz w tabeli (0.6). Nie commituj.
6. Jeśli coś nie przechodzi: nie usuwaj sekcji, dopisz „Stan (nieukończone)”, zatrzymaj się i zapytaj.
7. Zakończ protokołem z sekcji 0.5: zrobione i wyniki, informacja o usuniętej sekcji, „Gotowy na kolejną sesję: S1.2 — Integralność analiz: błędy zamiast zer” oraz ustawienia następnego prompta: DeepSeek V4 Pro, tryb myślenia włączony.
```

### 8.3 Start Etapu 2 — S2.1 (DeepSeek V4 Pro, tryb myślenia: włączony)
```
Jesteś agentem wykonującym JEDNĄ sesję planu naprawczego aplikacji „Trener partii” (PWA, czysty JavaScript).
Repozytorium: /Users/kacperkonopka/Documents/Default Project (branch main)
Plan: /Users/kacperkonopka/Documents/Default Project/trener-plan-sesji.md
Twoja sesja: S2.1 — Dymek 💡 „Szczegóły” zamiast dymka na planszy.
Ustawienia tej sesji: model DeepSeek V4 Pro, tryb myślenia włączony.

1. Przeczytaj w planie sekcje 0, 1 (decyzja o 💡), 2 i sekcję S2.1. Resztę pomiń.
2. Sprawdź stan repo (git status --short, git log -1 --oneline). Zmian, których nie rozumiesz, nie ruszaj — zapytaj.
3. Wykonaj tylko zakres S2.1: wspólny #mOverlay, przycisk 💡 w nagłówkach, turnLogHtml(), zamykanie tapem poza dymkiem, usunięcie stałych dymków na planszy. Nie zmieniaj typografii (S2.2) ani przeciągania (S2.3).
4. Testy: załaduj skill browser, uruchom serwer (python3 -m http.server 8000, w tle), przejdź checklistę S2.1 przy 375×667 oraz test z trybem „Po kliknięciu”.
5. Jeśli wszystkie testy przechodzą: podbij wersję (0.3), usuń sekcję S2.1 i jej wiersz w tabeli (0.6). Nie commituj.
6. Jeśli coś nie przechodzi: nie usuwaj sekcji, dopisz „Stan (nieukończone)”, zatrzymaj się i zapytaj.
7. Zakończ protokołem z sekcji 0.5: zrobione i wyniki, informacja o usuniętej sekcji, „Gotowy na kolejną sesję: S2.2 — Czytelność wyjaśnień (typografia)” oraz ustawienia następnego prompta: DeepSeek V4.1 Flash, tryb szybki.
```

### 8.4 Start Etapu 3 — S3.1 (Haiku 5.5 Max, tryb myślenia: Max)
```
Jesteś agentem wykonującym JEDNĄ sesję planu naprawczego aplikacji „Trener partii” (PWA, czysty JavaScript).
Repozytorium: /Users/kacperkonopka/Documents/Default Project (branch main)
Plan: /Users/kacperkonopka/Documents/Default Project/trener-plan-sesji.md
Twoja sesja: S3.1 — Desktop: stała kolumna nawigacji i wyszukiwarka.
Ustawienia tej sesji: model Haiku 5.5 Max, tryb myślenia Max.

1. Przeczytaj w planie sekcje 0, 1 (decyzja o kolumnie desktopowej), 2 i sekcję S3.1. Resztę pomiń.
2. Sprawdź stan repo (git status --short, git log -1 --oneline). Zmian, których nie rozumiesz, nie ruszaj — zapytaj.
3. Wykonaj tylko zakres S3.1. Zmieniaj CSS, nie przenoś DOM na desktopie. Nie ruszaj telefonu (≤ 760 px) i nie zmieniaj rozmiaru planszy (to S3.2).
4. Testy: załaduj skill browser, uruchom serwer (python3 -m http.server 8000, w tle), przejdź checklistę S3.1 przy 1440×900, 1280×720, 1024×768 i 375×667 (regresja).
5. Jeśli wszystkie testy przechodzą: podbij wersję (0.3), usuń sekcję S3.1 i jej wiersz w tabeli (0.6). Nie commituj.
6. Jeśli coś nie przechodzi: nie usuwaj sekcji, dopisz „Stan (nieukończone)”, zatrzymaj się i zapytaj.
7. Zakończ protokołem z sekcji 0.5: zrobione i wyniki, informacja o usuniętej sekcji, „Gotowy na kolejną sesję: S3.2 — Desktop: rozmiar planszy na laptopie” oraz ustawienia następnego prompta: DeepSeek V4 Pro, tryb myślenia włączony.
```
