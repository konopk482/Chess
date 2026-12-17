# Aktualizacje - plan (priorytet: WYŻSZY)

> **Status:** plan funkcjonalny o wyższym stopniu ważności niż `aktualizacje-stylistyczne-plan.md`.
> **Kolejność:** najpierw etapy z tego pliku (funkcje strony dopracowane), potem porządki stylistyczne z pliku `aktualizacje-stylistyczne-plan.md`.
> **Baseline:** wersja `v82`, branch `main`.

## Cel

Dopracować funkcje strony tak, aby wszystkie tryby (otwarcia, powtórki błędów, wolny trening, analiza/Game Review, trener, termometr, nawigacja ruchów) działały spójnie, były zrozumiałe i nie miały braków funkcjonalnych. Ten plik zawiera gotowy prompt dla przyszłych modeli i podział na etapy — **jeden etap na raz**.

## Prompt do skopiowania dla przyszłego agenta

```text
Pracujesz nad aplikacją PWA „Trener partii Chess.com” w tym repozytorium.
Przeczytaj README.md, aktualizacje-plan.md oraz aktualizacje-stylistyczne-plan.md.
Realizujesz WYŁĄCZNIE jeden wskazany etap z pliku aktualizacje-plan.md (priorytet wyższy).

Zasady obowiązkowe:
1. Zweryfikuj aktualny kod i działanie UI przed zmianami. Plan opisuje intencję i wymagania — kod mógł się zmienić.
2. Nie psuj istniejących funkcji: analiza Stockfishem, MultiPV/Top 3, IndexedDB, offline/PWA, kursy wbudowane/Lichess/PGN, powtórki, wolny trening, blokada zoomu, CSP.
3. Nie dodawaj zewnętrznych bibliotek, API ani zależności bez potrzeby. Korzystaj z istniejącego silnika (`run`, `getMainEngine`), `Chess`, `LS`, IndexedDB i stylów aplikacji.
4. Wszystkie teksty UI po polsku, notacja szachowa przez `plSan`/istniejące helpery. Zachowaj styl wizualny (kolory, karty, dymki).
5. Trzymaj się istniejących wzorców: funkcje globalne w `app.js`, style w `style.css`, struktura w `index.html`, mobilny podział ≤760 px, tablet 761–1023 px, desktop ≥1024 px.
6. Nowe analizy silnika uruchamiaj asynchronicznie, z limitem czasu i tokenem unieważnienia (wzór: `o.token`, `PL.token`, `S.aid`), aby nie blokować UI i nie nadpisywać wyników po zmianie pozycji/trybu.
7. Po każdym etapie: `node --check app.js`, test kluczowych ścieżek (desktop + telefon), podbicie wersji `bash tools/bump-version.sh vNN`, commit z opisem etapu. Nie pushuj bez polecenia.
8. Jeżeli etap wymaga zmian w stylach — trzymaj je minimalne i spójne; większe porządki stylistyczne odkładaj do pliku aktualizacje-stylistyczne-plan.md.
9. Raport końcowy: co zrobiono, jakie scenariusze przetestowano, ograniczenia/ryzyka, wersja i commit.
```

## Etapy

### Etap 1 — Wyjaśnianie możliwych błędów przeciwnika w ćwiczeniach otwarć (PRIORYTET NAJWYŻSZY)

**Cel:** w ćwiczeniach otwarć pokazywać nie tylko, co zagrał przeciwnik, ale też **jaki błąd może popełnić** i jak go wykorzystać.

Zakres:
- **Tryb książkowy (Lichess Explorer + Stockfish):**
  - Po poprawnym ruchu gracza (i ewentualnie po odpowiedzi przeciwnika) sprawdzić dostępne odpowiedzi przeciwnika: Top 3 / ścieżki z Lichess oraz najlepszą linię silnika dla pozycji po ruchu gracza.
  - Jeśli istnieje popularna/książkowa odpowiedź przeciwnika, która jest wyraźnie słabsza od najlepszej (np. strata ≥ 5% szans wg `mw`/`classifyLoss`), pokazać ją jako: „Przeciwnik może popełnić błąd: **X** — wtedy zagraj **Y**” wraz z krótkim uzasadnieniem (`info()` / PV silnika).
  - Pokazać to w dymku trenera/panelu po prawej (desktop) i w dymku `#mCoachBubble` (telefon), bez blokowania rozgrywki.
  - Opcjonalnie delikatna strzałka/oznaczenie na planszy tylko po rozwinięciu szczegółów lub w dymku — nie zaśmiecać planszy domyślnie.
- **Kursy / studia (w tym Lichess i własny PGN):**
  - Jeśli komentarz autora przy ruchu/chapterze opisuje błąd przeciwnika — wyświetlić go w dymku trenera w trakcie ćwiczenia (nie tylko w szczegółach).
  - Jeśli komentarza nie ma, a pozycja na to pozwala, wygenerować krótką podpowiedź silnika o typowym błędzie przeciwnika (opcjonalnie, z limitem czasu; nie w Teście Wiedzy).
- **Widoczność i UX:**
  - Dodać zwięzłą sekcję „Możliwe błędy przeciwnika” (rozwijaną) w panelu trenera / szczegółach na telefonie.
  - W Teście Wiedzy nie ujawniać odpowiedzi ani błędów przeciwnika.
  - Cache'ować wyniki per FEN, żeby nie liczyć silnika wielokrotnie przy cofaniu ruchów.
  - Unieważniać obliczenia po zmianie rozdziału/pozycji/trybu (`token`).

Kryteria akceptacji:
- W trybie książkowym po poprawnym ruchu gracza widać co najmniej informację o potencjalnym błędzie przeciwnika, gdy taki istnieje w danych Lichess/silnika.
- W kursie ze studium Lichess komentarz autora o błędzie przeciwnika jest widoczny jako dymek/panel w trakcie ćwiczenia.
- Quiz nie zdradza odpowiedzi.
- Brak zamrożeń UI; nawigacja/cofanie działa.

### Etap 2 — Spójność termometru oceny i klasyfikacji ruchów we wszystkich trybach

Zakres:
- Termometr (`#bar`, opcja `#showThermo`) działa w: analizie/Game Review, otwarciach (książka, kurs, lekcja, quiz — bez zdradzania w quizie), powtórkach, wolnym treningu, przeglądzie partii tymczasowej.
- Ocena pozycji aktualizuje się po każdym ruchu (także po odpowiedzi przeciwnika i po cofnięciu), z sensownym fallbackiem gdy silnik nie odpowie.
- Ruchy eksploracyjne w przeglądzie partii mają ikonkę klasyfikacji (★/✓/•/?!/?/??) i spójny opis, a nie tylko ocenę.
- Sprawdzić, czy po zakończeniu wolnego treningu przegląd partii tymczasowej ma poprawne oceny/termometr.

Kryteria akceptacji:
- Termometr reaguje na ruchy i cofanie we wszystkich trybach; wyłączenie w Ustawieniach ukrywa go wszędzie.
- Każdy ruch gracza w przeglądzie/analizie ma klasyfikację lub jasny stan „brak oceny”.

### Etap 3 — Dopracowanie przepływów treningowych (otwarcia, powtórki, wolny trening)

Zakres:
- Spójne komunikaty trenera i dymki (desktop/telefon), bez duplikowania informacji.
- Poprawna obsługa końca partii/rozdziału: podsumowanie, pytanie trenera, polecane warianty, przejście do przeglądu partii tymczasowej w wolnym treningu.
- Cofanie/ponawianie ruchów: brak zawieszonych timerów, poprawna pozycja, termometr i notacja zgodne ze stanem.
- Klawiatura/ARIA/focus na planszy i przyciskach; blokada zoomu nie psuje przewijania ani przeciągania figur.
- Sprawdzić wydajność: brak wielokrotnych równoległych analiz tej samej pozycji, porządkowanie timerów i tokenów.

Kryteria akceptacji:
- Przejście przez każdy tryb od startu do końca działa bez błędów w konsoli.
- Po cofnięciu i ponownym ruchu stan (pionki, notacja, ocena, dymek) jest poprawny.

### Etap 4 — Analiza, przegląd i nawigacja partii

Zakres:
- Spójność desktop/mobile: notacja, oceny ruchów, przyciski Wstecz/Dalej, wykres, podsumowanie partii, eksport PGN, „Graj od tej pozycji”.
- Poprawne działanie po wczytaniu analizy z IndexedDB (status, wersja, brak duplikatów informacji).
- Klasyfikacje ruchów i statystyki faz spójne z tym, co pokazuje plansza.
- Sprawdzić zapis analiz i powtórek historii (IndexedDB) po zmianach.

Kryteria akceptacji:
- Analiza z pamięci i świeża analiza dają ten sam widok podsumowania.
- Nawigacja po ruchach działa na telefonie i desktopie, także klawiaturą.

### Etap 5 — Testy końcowe funkcji i wydanie

Zakres:
- Test pełny na 1440×900, 1024×768, 820×1180, 390×844, 360×640 oraz landscape telefonu.
- `node --check app.js`, `node --check pwa.js`, test offline/service workera.
- Podbicie wersji `bash tools/bump-version.sh vNN`, commit, oraz wpis w README jeśli zmieniło się zachowanie użytkownika.

## Backlog funkcjonalny (dopisywać tutaj)

Format: `- [ ] [obszar] [problem/pomysł] [priorytet]`

- [ ] Otwarcia — wyjaśnianie możliwych błędów przeciwnika (Etap 1, najwyższy priorytet)
- [ ] **F-1 [telefon, otwarcia] Brak dymku komentarza `#mCoachBubble`** — w `initMobileUI` element `#mCoachBubble` nie powstaje, bo `$('#mTrainHolder')` jest szukany w dokumencie, zanim `wrap` z holderem zostanie dołączony do DOM. Efekt: komentarze (np. ze studium Lichess) nie pokazują się jako dymek nad planszą — widać tylko mały druk `#mSmallPrint` na dole. Naprawić tworzenie elementu (szukać wewnątrz `wrap` lub tworzyć po dołączeniu) i sprawdzić `renderMobileCoachBubble`; docelowe miejsce dymku to wspólny szkielet z S-14 (pod notacją, nad termometrem). [priorytet: wysoki]
  Zrzut: `plan-screenshots/phone-openings.png` (brak dymku mimo komentarza w małym druku)
- [ ] (miejsce na kolejne zgłoszenia)

## Zasady nadrzędne

- Nie realizować poprawek stylistycznych z `aktualizacje-stylistyczne-plan.md` w tych commitach (chyba że są niezbędne do działania funkcji).
- Nie zmieniać działania silnika/analizy bez testu regresji.
- Nie łamać offline, PWA, CSP ani blokady zoomu.
- Jeden etap = jeden commit = jeden numer wersji.
