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

---

## 7. Etap 3 — Desktop, wydajność i porządki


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
