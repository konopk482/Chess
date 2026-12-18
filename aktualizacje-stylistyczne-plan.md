> **Aktualizacja 18.12:** `S-10` został połączony z `F-4` (`PR-3` w `aktualizacje-plan.md`). W `S-14` punkty 3 i 5 nie obowiązują w czystym Wolnym treningu (brak termometru i ocen, akcje `🏳`/`📊` pod planszą — patrz `F-3`). Nie nadpisuj tych zmian przy pracach stylistycznych.

> **Priorytet:** średni / porządkowy. Najpierw realizuj plan z pliku `aktualizacje-plan.md` (wyższy stopień ważności), a ten plik traktuj jako paczkę poprawek stylistycznych do zrobienia „za jednym razem”, etapami.
> **Baseline:** wersja aplikacji `v82`, branch `main`.

## Cel pliku

Ten plik jest źródłem prawdy dla przyszłych modeli/agentów pracujących nad warstwą wizualną aplikacji „Trener partii Chess.com”. Zawiera gotowy prompt oraz podział na etapy. **Jeden etap = jedna sesja agenta = jeden commit** (chyba że etap wyraźnie mówi inaczej). Nie mieszaj etapów i nie wykonuj całego pliku naraz.

## Prompt do skopiowania dla przyszłego agenta

```text
Pracujesz nad aplikacją PWA „Trener partii Chess.com” w tym repozytorium.
Najpierw przeczytaj README.md oraz pliki: aktualizacje-plan.md, aktualizacje-stylistyczne-plan.md.
Realizujesz WYŁĄCZNIE jeden wskazany etap z pliku aktualizacje-stylistyczne-plan.md.

Zasady obowiązkowe:
1. Najpierw sprawdź aktualny stan kodu i UI (desktop 1440x900, laptop 1024–1279 px, tablet 761–1023 px, telefon 390x844). Nie zakładaj, że opis w planie jest w 100% aktualny — zweryfikuj.
2. Nie zmieniaj logiki gry, analizy ani treningu, jeśli etap nie dotyczy bezpośrednio stylu/UX. Poprawki stylistyczne nie mogą psuć funkcji.
3. Zachowaj działanie offline/PWA, IndexedDB, Stockfisha i service workera. Nie dodawaj zewnętrznych bibliotek ani zależności.
4. UI i komunikaty są po polsku. Zachowaj istniejące klasy, id i strukturę DOM, chyba że etap wymaga zmiany; wtedy sprawdź wszystkie miejsca w app.js/style.css/index.html.
5. Po zmianach uruchom `node --check app.js` oraz test ręczny/headless kluczowych ekranów. Sprawdź brak poziomego scrolla i brak nachodzenia elementów.
6. Po zakończeniu etapu podbij wersję: `bash tools/bump-version.sh vNN` (kolejny numer), zrób commit z opisem etapu i nie pushuj bez polecenia użytkownika.
7. Jeżeli zauważysz błąd spoza etapu — dopisz go do listy w sekcji „Backlog” w tym pliku zamiast naprawiać go w tym commicie.
8. Nie usuwaj istniejących funkcji ani nie upraszczaj układu poniżej wymagań: telefon ≤760 px ma pełnoekranowy interfejs, desktop ≥1024 px ma stałą nawigację i prawą kolumnę, tablet 761–1023 px ma układ jednokolumnowy.
9. Wynik zakończ krótkim raportem: co zmieniono, jakie pliki, jak przetestowano, jaki numer wersji/commit.
```

## Etapy

### Etap 0 — Audyt i zebranie listy (bez zmian w kodzie)

**Cel:** zebrać większość drobnych błędów stylistycznych w jednej liście, zamiast łatać je pojedynczo.

Do zrobienia:
- Przejrzeć ekrany: Partie, Analiza/Game Review, Powtórki, Otwarcia (kurs, tryb książkowy, podgląd, quiz), Wolny trening, ustawienia/menu, menu telefonu ☰, nakładki szczegółów.
- Sprawdzić widoki: desktop ≥1280 px, laptop 1024–1279 px, tablet 761–1023 px, telefon ≤760 px (portrait + landscape, mała wysokość).
- Sprawdzić stany: zwinięte/rozwinięte panele, brak ruchów, długie komentarze, otwarte menu, włączone/wyłączone opcje, paski przewijania, disabled buttons, stany po zakończeniu partii.
- Sprawdzić: nachodzenie elementów, ucięcia tekstu, poziomy scroll, niespójne fonty/paddingi/ikony, żółte podświetlenia toggle, stale wysokości, elementy poza ekranem, nakładanie się sticky nagłówków.

Wynik: lista `[ekran] [problem] [plik/funkcja] [priorytet]` dopisana do sekcji „Backlog” w tym pliku. **Brak commitów kodu w tym etapie.**

> **Status 18.12:** zrobione (audyt v82, commity `ebffa26`, `d6056ed`). **Sesja 1 (v1.01):** Etap 1 zrealizowany; z Etapu 2 wykonano S-11, S-12, S-13. Pozostałe pozycje Etapów 2–5: do realizacji. Kolejność względem poprawek funkcjonalnych: `aktualizacje-plan.md` → Audyt §5 (etapy stylistyczne na końcu; wyjątki S-10/S-16 → PR-3, S-15 → PR-8, S-17 → PR-6).

### Etap 1 — Telefon: menu, nagłówki, zwijane elementy

> **Status (Sesja 1, v1.01):** zrealizowane — `#mMenuClose` 52×52 px (sticky, prawy górny róg), zwijane panele zablokowane po zwinięciu (overflow hidden, scrollTop 0), sticky nagłówki podczas przewijania rozwiniętej treści, spójne nagłówki z ▸/▾; nagłówek „Otwarcia” w menu telefonu nie zostaje sticky po zwinięciu.

Zakres:
- Duży przycisk X zamykania menu (`#mMenuClose`) — prawy górny róg, czytelny, sticky podczas przewijania menu, nie zasłania treści.
- Wszystkie zwijane elementy (`#turnLog`, `#sumCard`, `#openCtrl`, `#pop`, `details.card`, `details.ai-set`, `details.more-det`):
  - po zwinięciu nie mają własnego przewijania (zablokowany overflow, wyzerowany scrollTop),
  - przycisk zwijania pozostaje widoczny przy przewijaniu rozwiniętej treści,
  - spójny wygląd nagłówków (pełna szerokość, pogrubienie, strzałka ▸/▾).
- Sprawdzić, czy nagłówek „Otwarcia” na telefonie w widoku menu nie ucieka przy scrollu, a po zwinięciu nie zostaje wiszący sticky.

Kryteria akceptacji:
- Na telefonie żaden zwinięty panel nie daje się przewinąć.
- X menu jest łatwy do trafienia (min. 48×48 px) i widoczny po przewinięciu menu.
- Brak nakładania się sticky nagłówków na treść.

### Etap 2 — Telefon: plansza, termometr, paski akcji, Game Review

Zakres:
- Termometr oceny (`#bar`) na telefonie: widoczny w trybach gry/analizy, gdy włączony; ukryty po wyłączeniu w Ustawieniach; poprawna orientacja pozioma i miejsce w układzie.
- Pasek notacji nad szachownicą (`#mTrainMoves`, `#mRvMoves`): bezpośrednio nad planszą, bez pustych dziur, bez widocznego paska przewijania, aktywny ruch podświetlony.
- Ćwiczenia otwarć: dolny pasek bez „Auto obrót” i bez martwego „Dalej”; jest „◀ Wstecz” oraz właściwe akcje; przyciski mieszczą się na szerokości 320–430 px.
- Wolny trening: brak zbędnych dopisków o ruchu/ocenie pod planszą; plansza nie skacze.
- Game Review na telefonie: kolejność `notacja → oceny ruchów → szachownica → ◀ Wstecz / ▶ Dalej → dolny pasek`, przyciski nawigacji bezpośrednio pod planszą, blokowane na krańcach partii; brak ucięć na małej wysokości.
- Dymek trenera (`#mCoachBubble`): czytelna czcionka, przewijanie długich komentarzy, nie zasłania kluczowych elementów bez możliwości kliknięcia.
- **Górny panel Game Review (S-10):** stała, nieco większa wysokość obszaru z notacją, oceną ruchu i termometrem; brak skoków/flickeru przy zmianie ruchu; opis ruchu domyślnie skrócony (stała liczba linii) i rozwijany po tapnięciu bez przesuwania planszy.
- **Wspólny szkielet ekranu gry na telefonie (S-14):** notacja zawsze na górze → dymek/opis pod notacją i nad termometrem → termometr → plansza → strzałki pod planszą → dolny pasek tylko z akcjami; dotyczy `#t-train`, `#t-analysis`, `#mRvReview`.
- **Trener AI na telefonie (S-11):** naprawić `nth-of-type` — karta czatu ma wypełniać ekran, karta ustawień API ma być zwinięta.
- **Menu startowe Otwarcia/Powtórki (S-12, S-13):** jeden nagłówek, wspólny szablon sekcji i pozycji głównego przycisku.

Kryteria akceptacji:
- Na 390×844 i 360×640 nie ma poziomego scrolla ani przyciętych przycisków.
- Włączenie/wyłączenie termometru w Ustawieniach działa w każdym trybie.
- W Game Review przyciski Wstecz/Dalej są pod planszą i poprawnie się blokują.

### Etap 3 — Desktop: prawa kolumna, notacja, panele, szerokości 1024–1279 px

Zakres:
- Prawa kolumna przy 1024–1279 px: lupa w nagłówku nie znika, gdy rozwija się menu po lewej; rozwinięte wyszukiwanie jest nad menu; brak nakładania.
- Notacja treningu (`#trainMoves`) po prawej w stałej tabelce: stała wysokość, własne przewijanie, ukryty pasek przewijania, nie rośnie po zwinięciu „Ostatniej wymiany” ani „Podsumowania partii”.
- Analiza desktop: tabela `#moves` ma stałą wysokość i nie powiększa się po zwinięciu „Podsumowania partii”; „Podsumowanie partii” zostaje czytelne przy mniejszych wysokościach okna.
- Prawa kolumna na niskich oknach (640–760 px wysokości): nic nie wychodzi poza ekran, `#t-train`/`#t-analysis` przewijają się poprawnie, kontrolki pozostają dostępne.
- Spójne odstępy i wysokości kart: `#studyCoach`, `#turnLog`, `#trainMoves`, `#sumCard`.

Kryteria akceptacji:
- Brak poziomego scrolla całej strony na desktopie.
- Po zwinięciu dowolnego panelu notacja nie zmienia wymiarów.
- Menu boczne i wyszukiwarka nie zasłaniają się nawzajem.

### Etap 4 — Spójność wizualna: ikony, toggle, typografia

Zakres:
- Opcje klikalne (termometr, auto obrót, żarówka, podpowiedź książkowa itd. — poza menu/nawigacją): aktywna = normalna ikona bez żółtego tła, wyłączona = przekreślona ikona; spójne rozmiary i kolory.
- Spójne nagłówki kart, przyciski primary/secondary, disabled, hover/focus-visible.
- Jednolite font-size w dymkach/panelu trenera (komentarze nie mniejsze niż ~14 px na telefonie) i odstępy w kartach.
- Porządek ikon w paskach: brak zdublowanych symboli ▶ dla różnych akcji, brak mylących stanów.
- Poprawki z listy „Backlog” zakwalifikowane jako stylistyczne.

Kryteria akceptacji:
- Żaden toggle-opcja nie świeci na żółto; stany on/off są jednoznaczne.
- Brak niespójności wizualnych z listy Backlog dla tego etapu.

### Etap 5 — Test końcowy i wydanie

Zakres:
- Test całej aplikacji na 4 szerokościach + landscape telefonu.
- Sprawdzenie konsoli (brak błędów JS), `node --check app.js`, `node --check pwa.js`.
- Sprawdzenie offline (service worker) i braku błędów IndexedDB.
- Podbicie wersji przez `bash tools/bump-version.sh vNN`, commit, ewentualna aktualizacja README jeśli zmieniono zachowanie widoczne dla użytkownika.

## Backlog (dopisywać tutaj znalezione problemy)

Format: `- [ ] [ekran] [problem] [priorytet: niski/średni/wysoki]`

### Znalezione w audycie v82 (do przeanalizowania przez użytkownika przed wdrożeniem)

- [ ] **S-1 [telefon, wysoki ekran] Pusta przestrzeń nad paskiem notacji** — w otwarciach i wolnym treningu grupa „pasek notacji + plansza” jest wyśrodkowana w pionie, przez co na 390×844 nad paskiem notacji zostaje ~120 px pustej przestrzeni. [priorytet: średni]
  Zrzuty: `plan-screenshots/phone-openings.png`, `plan-screenshots/phone-play.png`
  **Status 18.12:** niezrealizowane (kod bez zmian od v82; potwierdzone na `phone-play.png`). Realizować w ramach S-14.
- [ ] **S-2 [telefon, Game Review] Pusty pas między nawigacją a paskiem Opcje** — na wysokich ekranach przyciski ◀ Wstecz / ▶ Dalej są pod planszą, ale nad dolnym paskiem „Opcje” zostaje duża pusta luka; samotny przycisk Opcje na dole wygląda nieproporcjonalnie. [priorytet: niski/średni]
  Zrzut: `plan-screenshots/phone-review.png`
  **Status 18.12:** niezrealizowane; `#mRvBottom{margin-top:auto}` (style.css:1484) wypycha pasek na dół. Zależne od S-14 i F-4 (stała wysokość `#mRvExpl`).
- [ ] **S-3 [telefon, nagłówek] Przekreślona żarówka nieczytelna** — ikona 💡 z przekreśleniem (`.m-info-btn:not(.on)::after`) wygląda jak przypadkowy biały znak; poprawić czytelność stanu wyłączonego lub użyć innej ikony. [priorytet: średni]
  Zrzuty: `plan-screenshots/phone-openings.png`, `plan-screenshots/phone-review.png`
  **Status 18.12:** niezrealizowane (style.css:1452–1454). W czystym Wolnym treningu 💡 ma być ukryta (F-3), więc dotyczy tylko pozostałych trybów.
- [ ] **S-4 [desktop ≥1280, analiza] Ucięta karta „Najpopularniejsze ruchy”** — przy 1440×900 karta na dole prawej kolumny jest przycięta przez `#rightCol{overflow:hidden}` (widać tylko początek nagłówka); pomóc może przewijanie prawej kolumny lub elastyczny układ. [priorytet: wysoki]
  Zrzut: `plan-screenshots/desktop-analysis.png`
  **Status 18.12:** niezrealizowane (style.css:655 `#rightCol{overflow:hidden}`).
- [ ] **S-5 [laptop 1024–1279, analiza 1024×768] „Podsumowanie partii” ściśnięte do ~110 px** — widać tylko nagłówki kolumn, reszta jest w mikro-przewijaniu; karta „Najpopularniejsze ruchy” ucięta na dole. Prawa kolumna nie mieści action + summary + stałej notacji. [priorytet: wysoki]
  Zrzut: `plan-screenshots/laptop-1024x768-analysis.png`
  **Status 18.12:** niezrealizowane; ten sam mechanizm co S-4 — realizować razem.
- [ ] **S-6 [laptop 1024×700, otwarcia] Panel „Otwarcia” ucięty pod tabelą „Ruchy sesji”** — prawa kolumna jest przeładowana: dymek trenera 170 px + Ostatnia wymiana 200 px + stała notacja 150 px zostawiają bardzo mało miejsca na kontrolki kursu. [priorytet: wysoki/średni]
  Zrzut: `plan-screenshots/laptop-1024x700-openings.png`
  **Status 18.12:** niezrealizowane; wspólna przyczyna z S-4/S-5 (prawa kolumna bez przewijania).
- [ ] **S-7 [desktop, otwarcia] Zdublowana nazwa kursu w banerze** — „Kurs: Gambit Królewski — Gambit Królewski”, gdy nazwa kursu i rozdziału są takie same (STUDY.name == chapter.name). [priorytet: średni]
  Zrzut: `plan-screenshots/desktop-openings.png`
  **Status 18.12:** niezrealizowane — `renderOpenInfo` składa `STUDY.name+' — '+ch.name` bez porównania (app.js:4783).
- [ ] **S-8 [iPhone, dźwięk] Brak dźwięku w trybie wyciszonym (wibracje)** — mimo włączonej opcji dźwięku na iPhonie z przełącznikiem wibracji dźwięk nie odtwarza się; obecne `navigator.audioSession.type='playback'` w `SFX` nie wystarcza na zgłaszanym urządzeniu. Sprawdzić realny iPhone i dodać pewne odblokowanie audio (np. element audio / sesja audio / test na Safari PWA). [priorytet: wysoki]
  **Status 18.12:** niezrealizowane (app.js:402 — tylko `audioSession`); wymaga testu na fizycznym urządzeniu.
- [ ] **S-9 [dźwięk/ikona] Automatyczna synchronizacja ikony z głośnością** — przy podgłośnieniu ikona dźwięku ma się automatycznie włączać, a przy ściszeniu do 0 wyłączać (powiązać stan ikony z poziomem głośności, jeśli dostępny jest suwak/system). [priorytet: średni]
  **Status 18.12:** niewykonalne w tej postaci — przeglądarka/PWA nie udostępnia głośności systemowej, a w aplikacji nie ma suwaka głośności (brak w app.js/index.html). Przeformułować: suwak w Ustawieniach + ikona zależna od suwaka.
- [ ] **S-10 [telefon, Game Review — górny panel] Stały, większy panel nad szachownicą + rozwijany opis ruchu** — górny obszar z aktualizowanymi elementami (notacja ruchów `#mRvMoves`, ocena/opis ruchu `#mRvExpl`, termometr `#bar`) powinien mieć stałą, większą wysokość i nie „skakać”/nie migotać przy zmianie ruchu (zmiana treści nie może zmieniać wysokości ani przesuwać planszy). Opis ruchu ma być domyślnie skrócony (np. stałe 2–3 linie), a po kliknięciu/tapnięciu rozwijany do pełnej treści (np. w dymku/nakładce lub rozwijanym panelu), żeby nie powiększać na stałe górnej sekcji i nie powodować flickeru. [priorytet: wysoki]
  Zrzut: `plan-screenshots/phone-review-360x640.png` (górny panel: notacja + opis ruchu + termometr nad planszą)
  **Status 18.12:** częściowo — `min-height` 3 linie i skrót do 2 linii (style.css:1148–1151), ale bez stałej wysokości (rozjazd ~2 px przez `border-box` + padding 5+6 px, style.css:1476), bez `nowrap` pierwszej linii i bez rozwijania po tapnięciu. **Duplikat** części F-4 (`aktualizacje-plan.md`, Audyt §2.3) — realizować razem (PR-3).
- [x] **S-11 [telefon, Trener AI] Pierwsza karta „Ustawienia API” rozciągnięta na pół ekranu (pusty prostokąt)** — na telefonie karta z `#aiSet` ma wysokość ~450 px i puste wnętrze, a karta czatu nie wypełnia ekranu. Przyczyna: w CSS mobilnym `#t-ai>.card:nth-of-type(2)` łapie pierwszą kartę, bo `initMobileUI` dodaje wcześniej `div.m-head` (zmienia numerację `nth-of-type`). Poprawić selektor (np. `:last-child` / klasa), aby czat zajmował wolną przestrzeń, a karta ustawień była zwinięta. [priorytet: wysoki]
  Zrzut: `plan-screenshots/phone-ai.png`
  **Status 18.12:** zrealizowane (Sesja 1, v1.01) — selektor `#t-ai>.card:last-child`; `#aiSet` zwinięty ma ~56 px, karta czatu wypełnia ekran (546 px na 390×844); po rozwinięciu `#aiSet` panel przewija się, a nagłówek zostaje sticky.
- [x] **S-12 [telefon, menu startowe Otwarcia/Powtórki] Zdublowane nagłówki** — na ekranie widać tytuł w górnym pasku („Otwarcia” / „Powtórz błędy”) i zaraz pod nim taki sam nagłówek karty. Ujednolicić: zostawić jeden nagłówek (np. tylko w górnym pasku albo tylko w karcie) we wszystkich menu początkowych. [priorytet: średni]
  Zrzuty: `plan-screenshots/phone-openings-menu.png`, `plan-screenshots/phone-retry-menu.png`
  **Status 18.12:** zrealizowane (Sesja 1, v1.01) — jeden nagłówek w górnym pasku (`.m-head .m-title`), nagłówki `h3` w kartach ukryte w obu menu telefonu.
- [x] **S-13 [telefon, menu startowe] Niespójny układ ekranów początkowych** — Otwarcia wypełniają cały ekran przewijaną listą, a Powtórki to mała karta u góry z pustym tłem; przyciski główne są w różnych miejscach („Zacznij ćwiczenie” na górze, „Rozpocznij powtórkę” w karcie). Ujednolicić szablon menu: nagłówek, krótki opis, sekcje, główny przycisk na dole/na górze w tym samym miejscu. [priorytet: średni]
  Zrzuty: `plan-screenshots/phone-openings-menu.png`, `plan-screenshots/phone-retry-menu.png`
  **Status 18.12:** zrealizowane (Sesja 1, v1.01) — wspólny szablon: tytuł w pasku → krótki opis `.m-menu-lead` → główny przycisk (identyczny styl i pozycja w obu menu) → sekcje; w Otwarciach nagłówek zwijania jest sticky tylko przy rozwiniętej treści.
- [ ] **S-14 [telefon, wszystkie tryby — wspólny szkielet ekranu gry] Wspólny układ: notacja → dymek/opis → termometr → plansza → strzałki pod planszą** — obecnie każdy tryb układa elementy inaczej:
  - Game Review: notacja przyklejona pod nagłówkiem, opis ruchu pod notacją, termometr nad planszą, strzałki Wstecz/Dalej pod planszą (najbliżej docelowego układu),
  - Otwarcia / Powtórki / Wolny trening: pasek notacji jest wyśrodkowany w pionie z planszą (na 390×844 ~120 px pustki nad nim), dymek trenera w ogóle nie istnieje (F-1), termometr nad planszą, a nawigacja/akcje są w dolnym pasku zamiast pod planszą.
  Docelowo na telefonie wszystkie tryby powinny mieć stały, powtarzalny układ od góry:
  1. **Notacja** — zawsze na górze ekranu, pod nagłówkiem, stała wysokość (~40–48 px), poziomy scroll bez paska, bez pustej dziury nad nią.
  2. **Dymek/opis (chmurka trenera)** — bezpośrednio pod notacją i **nad termometrem**; stała/minimalna wysokość, treść skracana i rozwijana po tapnięciu (S-10), bez przykrywania planszy.
  3. **Termometr oceny** — poziomy pasek pełnej szerokości bezpośrednio nad szachownicą (pod dymkiem). To najlepsze miejsce, gdyż nie koliduje z notacją ani dymkiem; na niskich ekranach wariant slim (ok. 16–18 px) lub ukrywany opcją w Ustawieniach — nigdy w dolnym menu.
  4. **Szachownica**.
  5. **Strzałki nawigacji bezpośrednio pod planszą** (wspólne miejsce dla wszystkich trybów): Game Review ◀ Wstecz / ▶ Dalej; Otwarcia ◀ Wstecz + akcja główna; Wolny trening Cofnij/Reset — bez duplikowania tych samych strzałek w dolnym pasku.
  6. **Dolny pasek** — tylko akcje kontekstowe/menu (Opcje, Kurs, Ruchy, Podpowiedź, Rozwiązanie itp.), spójne szerokości i ikony.
  Do tego ujednolicić wysokości/marginesy nagłówków, pasków i dymków między `#t-train`, `#t-analysis`, `#mRvReview`, żeby przełączanie trybów nie powodowało skoków planszy. [priorytet: wysoki]
  Zrzuty: `plan-screenshots/phone-review.png`, `plan-screenshots/phone-openings.png`, `plan-screenshots/phone-retry-board.png`, `plan-screenshots/phone-play.png`
  **Status 18.12:** niezrealizowane. **Konflikty z F-3** (`aktualizacje-plan.md`, Audyt §2.2):
  - pkt 3 — w czystym Wolnym treningu nie ma termometru,
  - pkt 5 — pod planszą Wolnego treningu dochodzą „🏳 Poddaj się” i „📊 Przegląd”,
  - pkt 2 — dymek trenera vs decyzja S2.1 w `trener-plan-sesji.md` §1 (dymek na planszy zastąpiony 💡) — wymaga decyzji przed F-1.

  Szkielet musi mieć stałe wysokości segmentów, inaczej wraca F-4.

### Miejsce na kolejne zgłoszenia

- [ ] **S-15 [telefon/desktop, przeciąganie] Wygląd ghosta przy drag & drop** — ghost ma ~98% pola (app.js:3559 × `.ghost .piece` 84% × `scale(1.17)`, style.css:70, 1444), więc palec go zasłania, a reguły `.ghost` są zdublowane (style.css:69–70 i 1442–1445). Docelowo (wzór chess.com, do kalibracji): na dotyku powiększenie ok. 1.3–1.5× i offset Y nad palcem, myszą 1.0×; `transform` zamiast `left/top`; jedna definicja reguł. Logika: F-2 / PR-8. [priorytet: wysoki]
- [ ] **S-16 [telefon, termometr poziomy] Brak przejścia szerokości i skaczący napis** — `#barw` ma `transition` tylko na `height` (style.css:26), więc w poziomie (`#bar.hbar`) pasek skacze; etykieta zmienia stronę (app.js:3094–3095); brak `tabular-nums`. Część F-4 / PR-3. [priorytet: średni]
- [ ] **S-17 [Wolny trening] Tryb czystej gry — elementy do ukrycia i nowe przyciski** — klasa `body.pure-game`:
  - ukryć: `#bar`, `#turnLog`, `#pop`, `.badge`, `.ci`, `.m-rv-ic`, 💡 `train` oraz warstwy/termometr w Ustawieniach,
  - zostawić: obrót, dźwięk, wygląd, Elo/przeciwnik/kolor/tryb odpowiedzi,
  - dodać pod planszą: 🏳 / 📊 / Cofnij.

  Logika: F-3 / PR-6–7. [priorytet: wysoki]
- [ ] **S-18 [CSS, dług] Warstwowe nadpisywanie reguł „per wersja”** — wielokrotne definicje `#mRvExpl` (style.css:1037, 1149, 1476), `#mRvReview #boardBlock` (style.css:1035, 1478, 1495), `#bar` (style.css:828, 1061, 1492–1493), 14× `!important`. Skonsolidować w Etapie 4 przed Etapem 5. [priorytet: średni]
- [ ] **S-19 [telefon, menu Otwarcia] Ucięta nazwa opcji „Kurs / Studium Lichess”** — w 2-kolumnowym `.open-grid` select `#openMode` ma ~170 px szerokości i przycina tekst opcji (widoczne „Kurs / Studium Liches…” na 360–390 px). Na telefonie dać polom pełną szerokość (1 kolumna) lub krótszą etykietę. [priorytet: niski]
- [ ] (dopisywać tutaj nowe uwagi użytkownika)

## Czego nie robić

- Nie realizować funkcji z `aktualizacje-plan.md` w ramach poprawek stylistycznych.
- Nie zmieniać klasyfikacji ruchów, silnika, zapisu analiz ani logiki kursów bez wyraźnego powodu.
- Nie dodawać nowych frameworków, bibliotek ani zewnętrznych fontów/ikon.
- Nie usuwać istniejących zabezpieczeń PWA, CSP, offline ani blokady zoomu.
- Nie robić kilku etapów w jednym commicie.
