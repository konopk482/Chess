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

> **Status 18.12:** zrobione (audyt v82, commity `ebffa26`, `d6056ed`). **Sesja 1 (v1.01):** Etap 1 zrealizowany; z Etapu 2 wykonano S-11, S-12, S-13. **Sesja 2 (v1.03):** Etap 2 — S-14, S-1, S-2 zrealizowane; S-10/S-15/S-16 zweryfikowane; S-3–S-7 w zmianach spoza sesji (`1e52bd0`). **Sesja 3 (v1.04):** Etap 3 zrealizowany — S-4/S-5/S-6 zweryfikowane po `1e52bd0` bez dodatkowej zmiany, S-7 domknięte (wielkość liter i końcowe spacje), lupa/menu, stała notacja i przewijana prawa kolumna; S-19–S-22 zostają w Backlog. Pozostałe pozycje Etapów 4–5: do realizacji. Kolejność względem poprawek funkcjonalnych: `aktualizacje-plan.md` → Audyt §5 (etapy stylistyczne na końcu; wyjątki S-10/S-16 → PR-3, S-15 → PR-8, S-17 → PR-6).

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

> **Status (Sesja 2, v1.03):** S-14, S-1, S-2 zrealizowane — wspólny szkielet ekranu gry na telefonie (notacja → dymek/opis → termometr → plansza → akcje/nawigacja → dolny pasek tylko z akcjami kontekstowymi), wspólny pion planszy w Otwarciach/Powtórkach/Game Review/Eksploracji, brak pustki nad notacją, stała wysokość `#mRvExpl` (80 px), przewijany dymek trenera, przyciski otwarć bez „Auto obrót”/martwego „Dalej”. Regresja S-10/S-15/S-16 zweryfikowana. Szczegóły w raporcie Sesji 2.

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

> **Status (Sesja 3, v1.04):** zrealizowane — lupa w nagłówku pozostaje widoczna nad rozwiniętym menu (`z-index` 72 > 64), a rozwinięte wyszukiwanie jest nad menu i nie zasłania jego treści (`z-index` 76 > 60/64; treść menu przesuwa się pod wyszukiwarkę także przy `header:hover`, nie tylko `:focus-within`). `#trainMoves` i `#moves` mają stałą wysokość, własny scroll pionowy i ukryty pasek; zwinięcie `#turnLog`/`#sumCard` nie zmienia ich wymiarów (0 px). `#rightCol` przewija całą kolumnę na oknach 640–768 px; karty `#pop`, `#sumCard`, `#openCtrl` mają naturalną wysokość (bez ucinania), sticky nagłówki zwiniętych paneli wracają do `static`, a odstępy kart w prawej kolumnie są spójne (10 px). S-4, S-5, S-6 zweryfikowane po `1e52bd0` bez dodatkowej zmiany; S-7 domknięte (porównanie nazw kursu i rozdziału ignoruje wielkość liter i końcowe spacje).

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

- [x] **S-1 [telefon, wysoki ekran] Pusta przestrzeń nad paskiem notacji** — w otwarciach i wolnym treningu grupa „pasek notacji + plansza” jest wyśrodkowana w pionie, przez co na 390×844 nad paskiem notacji zostaje ~120 px pustej przestrzeni. [priorytet: średni]
  Zrzuty: `plan-screenshots/phone-openings.png`, `plan-screenshots/phone-play.png`
  **Status 18.12:** zrealizowane w Sesji 2 (v1.03) — pasek notacji bezpośrednio pod nagłówkiem (przerwa 0 px w pionie, 4 px w poziomie), wspólny pion planszy w trybach; `#mTrainWrap`/`#mTrainHolder` przebudowane w CSS.
- [x] **S-2 [telefon, Game Review] Pusty pas między nawigacją a paskiem Opcje** — na wysokich ekranach przyciski ◀ Wstecz / ▶ Dalej są pod planszą, ale nad dolnym paskiem „Opcje” zostaje duża pusta luka; samotny przycisk Opcje na dole wygląda nieproporcjonalnie. [priorytet: niski/średni]
  Zrzut: `plan-screenshots/phone-review.png`
  **Status 18.12:** zrealizowane w Sesji 2 (v1.03) — `#mRvBottom{margin-top:0}`, `#mRvBoardWrap` jest elastyczną strefą planszy, nawigacja styka się z paskiem Opcje na dole; `#mRvNav`/`#mRvBottom` mają spójną wysokość 52/54 px, przyciski blokowane na krańcach partii.
- [x] **S-3 [telefon, nagłówek] Przekreślona żarówka nieczytelna** — ikona 💡 z przekreśleniem (`.m-info-btn:not(.on)::after`) wygląda jak przypadkowy biały znak; poprawić czytelność stanu wyłączonego lub użyć innej ikony. [priorytet: średni]
  Zrzuty: `plan-screenshots/phone-openings.png`, `plan-screenshots/phone-review.png`
  **Status 18.12:** zrealizowane w zmianach spoza sesji (commit `1e52bd0`) — `.mi-emoji`, przyciemnienie ikony i kontrastowe przekreślenie; w `body.pure-game` 💡 nadal ukryta.
- [x] **S-4 [desktop ≥1280, analiza] Ucięta karta „Najpopularniejsze ruchy”** — przy 1440×900 karta na dole prawej kolumny jest przycięta przez `#rightCol{overflow:hidden}` (widać tylko początek nagłówka); pomóc może przewijanie prawej kolumny lub elastyczny układ. [priorytet: wysoki]
  Zrzut: `plan-screenshots/desktop-analysis.png`
  **Status 18.12:** zrealizowane w zmianach spoza sesji (commit `1e52bd0`) — `#rightCol` przewija się w pionie (`overflow-y:auto`), karta popularnych ruchów ma naturalną wysokość.
  **Status Sesja 3 (v1.04):** zweryfikowane po `1e52bd0`, bez dodatkowej zmiany — 1440×900 (`#rightCol` 876/1548 px, karta `#pop` naturalna, osiągalna po przewinięciu) i 1024×768 (`#rightCol` 744/1523 px, karta `#pop` w całości widoczna po przewinięciu).
- [x] **S-5 [laptop 1024–1279, analiza 1024×768] „Podsumowanie partii” ściśnięte do ~110 px** — widać tylko nagłówki kolumn, reszta jest w mikro-przewijaniu; karta „Najpopularniejsze ruchy” ucięta na dole. Prawa kolumna nie mieści action + summary + stałej notacji. [priorytet: wysoki]
  Zrzut: `plan-screenshots/laptop-1024x768-analysis.png`
  **Status 18.12:** zrealizowane w zmianach spoza sesji (commit `1e52bd0`) — podsumowanie bez `max-height`, tabela ruchów w stałej wysokości, prawa kolumna przewijana.
  **Status Sesja 3 (v1.04):** zweryfikowane po `1e52bd0`, bez dodatkowej zmiany — 1024×768 rozwinięta `#sumCard` ma 859,3 px wysokości (client 857, scrollHeight 857, bez mikro-przewijania), a `#moves` po jej zwinięciu pozostaje 220 px (różnica 0 px).
- [x] **S-6 [laptop 1024×700, otwarcia] Panel „Otwarcia” ucięty pod tabelą „Ruchy sesji”** — prawa kolumna jest przeładowana: dymek trenera 170 px + Ostatnia wymiana 200 px + stała notacja 150 px zostawiają bardzo mało miejsca na kontrolki kursu. [priorytet: wysoki/średni]
  Zrzut: `plan-screenshots/laptop-1024x700-openings.png`
  **Status 18.12:** zrealizowane w zmianach spoza sesji (commit `1e52bd0`) — `#rightCol>#t-train` ma naturalną wysokość, kontrolki kursu są osiągalne po przewinięciu kolumny.
  **Status Sesja 3 (v1.04):** zweryfikowane po `1e52bd0`, bez dodatkowej zmiany — 1024×700 (`#rightCol` 676/809 px) i 1024×640 (616/805 px) przewijają całą kolumnę; rozwinięty `#openCtrl` ma naturalną wysokość 775 px (`overflow:visible`) i jego dół jest osiągalny po przewinięciu.
- [x] **S-7 [desktop, otwarcia] Zdublowana nazwa kursu w banerze** — „Kurs: Gambit Królewski — Gambit Królewski”, gdy nazwa kursu i rozdziału są takie same (STUDY.name == chapter.name). [priorytet: średni]
  Zrzut: `plan-screenshots/desktop-openings.png`
  **Status 18.12:** zrealizowane w zmianach spoza sesji (commit `1e52bd0`) — `renderOpenInfo` pomija powtórzoną nazwę rozdziału.
  **Status Sesja 3 (v1.04):** domknięte — porównanie nazw kursu i rozdziału ignoruje wielkość liter i końcowe spacje (np. `Gambit Królewski` vs `gambit królewski   ` daje „Kurs: Gambit Królewski”), a dla różnych nazw zachowany jest format `Kurs — Rozdział` (`Kurs Testowy — Rozdział Testowy`).
- [ ] **S-8 [iPhone, dźwięk] Brak dźwięku w trybie wyciszonym (wibracje)** — mimo włączonej opcji dźwięku na iPhonie z przełącznikiem wibracji dźwięk nie odtwarza się; obecne `navigator.audioSession.type='playback'` w `SFX` nie wystarcza na zgłaszanym urządzeniu. Sprawdzić realny iPhone i dodać pewne odblokowanie audio (np. element audio / sesja audio / test na Safari PWA). [priorytet: wysoki]
  **Status 18.12:** niezrealizowane (app.js:402 — tylko `audioSession`); wymaga testu na fizycznym urządzeniu.
- [ ] **S-9 [dźwięk/ikona] Automatyczna synchronizacja ikony z głośnością** — przy podgłośnieniu ikona dźwięku ma się automatycznie włączać, a przy ściszeniu do 0 wyłączać (powiązać stan ikony z poziomem głośności, jeśli dostępny jest suwak/system). [priorytet: średni]
  **Status 18.12:** niewykonalne w tej postaci — przeglądarka/PWA nie udostępnia głośności systemowej, a w aplikacji nie ma suwaka głośności (brak w app.js/index.html). Przeformułować: suwak w Ustawieniach + ikona zależna od suwaka.
- [x] **S-10 [telefon, Game Review — górny panel] Stały, większy panel nad szachownicą + rozwijany opis ruchu** — górny obszar z aktualizowanymi elementami (notacja ruchów `#mRvMoves`, ocena/opis ruchu `#mRvExpl`, termometr `#bar`) powinien mieć stałą, większą wysokość i nie „skakać”/nie migotać przy zmianie ruchu (zmiana treści nie może zmieniać wysokości ani przesuwać planszy). Opis ruchu ma być domyślnie skrócony (np. stałe 2–3 linie), a po kliknięciu/tapnięciu rozwijany do pełnej treści (np. w dymku/nakładce lub rozwijanym panelu), żeby nie powiększać na stałe górnej sekcji i nie powodować flickeru. [priorytet: wysoki]
  Zrzut: `plan-screenshots/phone-review-360x640.png` (górny panel: notacja + opis ruchu + termometr nad planszą)
  **Status 18.12:** zrealizowane (PR-3) i zweryfikowane w Sesji 2 (v1.03) — `#mRvExpl` ma stałą wysokość 80 px + `contain: layout size`; krótki/długi komentarz nie zmienia wysokości ani pionu planszy; tapnięcie otwiera nakładkę z pełnymi sekcjami.
- [x] **S-11 [telefon, Trener AI] Pierwsza karta „Ustawienia API” rozciągnięta na pół ekranu (pusty prostokąt)** — na telefonie karta z `#aiSet` ma wysokość ~450 px i puste wnętrze, a karta czatu nie wypełnia ekranu. Przyczyna: w CSS mobilnym `#t-ai>.card:nth-of-type(2)` łapie pierwszą kartę, bo `initMobileUI` dodaje wcześniej `div.m-head` (zmienia numerację `nth-of-type`). Poprawić selektor (np. `:last-child` / klasa), aby czat zajmował wolną przestrzeń, a karta ustawień była zwinięta. [priorytet: wysoki]
  Zrzut: `plan-screenshots/phone-ai.png`
  **Status 18.12:** zrealizowane (Sesja 1, v1.01) — selektor `#t-ai>.card:last-child`; `#aiSet` zwinięty ma ~56 px, karta czatu wypełnia ekran (546 px na 390×844); po rozwinięciu `#aiSet` panel przewija się, a nagłówek zostaje sticky.
- [x] **S-12 [telefon, menu startowe Otwarcia/Powtórki] Zdublowane nagłówki** — na ekranie widać tytuł w górnym pasku („Otwarcia” / „Powtórz błędy”) i zaraz pod nim taki sam nagłówek karty. Ujednolicić: zostawić jeden nagłówek (np. tylko w górnym pasku albo tylko w karcie) we wszystkich menu początkowych. [priorytet: średni]
  Zrzuty: `plan-screenshots/phone-openings-menu.png`, `plan-screenshots/phone-retry-menu.png`
  **Status 18.12:** zrealizowane (Sesja 1, v1.01) — jeden nagłówek w górnym pasku (`.m-head .m-title`), nagłówki `h3` w kartach ukryte w obu menu telefonu.
- [x] **S-13 [telefon, menu startowe] Niespójny układ ekranów początkowych** — Otwarcia wypełniają cały ekran przewijaną listą, a Powtórki to mała karta u góry z pustym tłem; przyciski główne są w różnych miejscach („Zacznij ćwiczenie” na górze, „Rozpocznij powtórkę” w karcie). Ujednolicić szablon menu: nagłówek, krótki opis, sekcje, główny przycisk na dole/na górze w tym samym miejscu. [priorytet: średni]
  Zrzuty: `plan-screenshots/phone-openings-menu.png`, `plan-screenshots/phone-retry-menu.png`
  **Status 18.12:** zrealizowane (Sesja 1, v1.01) — wspólny szablon: tytuł w pasku → krótki opis `.m-menu-lead` → główny przycisk (identyczny styl i pozycja w obu menu) → sekcje; w Otwarciach nagłówek zwijania jest sticky tylko przy rozwiniętej treści.
- [x] **S-14 [telefon, wszystkie tryby — wspólny szkielet ekranu gry] Wspólny układ: notacja → dymek/opis → termometr → plansza → strzałki pod planszą** — obecnie każdy tryb układa elementy inaczej:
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
  **Status 18.12:** zrealizowane w Sesji 2 (v1.03). Wspólny szkielet: notacja 46 px pod nagłówkiem (0 px przerwy; w poziomie 40 px, 4 px) → dymek 84 px / `#mRvExpl` 80 px + 4 px → termometr 18 px (16 px na niskich ekranach) → plansza o wspólnym pionie (Otwarcia/Powtórki/Game Review/Eksploracja: 196 px @320×568, 198 px @360×640, 275 px @390×844) → wiersz akcji/nawigacji `#mTrainNav`/`#mRvNav` pod planszą → dolny pasek tylko z akcjami kontekstowymi. Konflikty z F-3/D-5 rozwiązane: w czystym Wolnym treningu (`free`/`fromPos`) brak termometru i dymku, akcje Poddaj/Przegląd/Cofnij są pod planszą; w `explore` termometr/pomoce pozostają; `#mTrainNav`/`#mRvNav` mają spójną wysokość 52 px (44 px w poziomie).

### Miejsce na kolejne zgłoszenia

- [x] **S-15 [telefon/desktop, przeciąganie] Wygląd ghosta przy drag & drop** — ghost ma ~98% pola (app.js:3559 × `.ghost .piece` 84% × `scale(1.17)`, style.css:70, 1444), więc palec go zasłania, a reguły `.ghost` są zdublowane (style.css:69–70 i 1442–1445). Docelowo (wzór chess.com, do kalibracji): na dotyku powiększenie ok. 1.3–1.5× i offset Y nad palcem, myszą 1.0×; `transform` zamiast `left/top`; jedna definicja reguł. Logika: F-2 / PR-8. [priorytet: wysoki]
  **Status:** zrealizowane (PR-8) i zweryfikowane w Sesji 2 (v1.03) — jeden `.ghost` (skala 1.4, `translate3d`), źródło ukryte, po upuszczeniu brak podwójnej figury.
- [x] **S-16 [telefon, termometr poziomy] Brak przejścia szerokości i skaczący napis** — `#barw` ma `transition` tylko na `height` (style.css:26), więc w poziomie (`#bar.hbar`) pasek skacze; etykieta zmienia stronę (app.js:3094–3095); brak `tabular-nums`. Część F-4 / PR-3. [priorytet: średni]
  **Status:** zrealizowane (PR-3) i zweryfikowane w Sesji 2 (v1.03) — `transition: width .2s`, `tabular-nums`, etykieta nie zmienia strony przy dodatniej/ujemnej ocenie.
- [x] **S-17 [Wolny trening] Tryb czystej gry — elementy do ukrycia i nowe przyciski** — klasa `body.pure-game`:
  - ukryć: `#bar`, `#turnLog`, `#pop`, `.badge`, `.ci`, `.m-rv-ic`, 💡 `train` oraz warstwy/termometr w Ustawieniach,
  - zostawić: obrót, dźwięk, wygląd, Elo/przeciwnik/kolor/tryb odpowiedzi,
  - dodać pod planszą: 🏳 / 📊 / Cofnij.

  Logika: F-3 / PR-6–7. [priorytet: wysoki]
  **Status:** zrealizowane (PR-6–7) i zweryfikowane w Sesji 2 (v1.03) — `body.pure-game` dla `free`/`fromPos`, ukryte #bar/#turnLog/#pop/dymek/💡, akcje Poddaj/Przegląd/Cofnij pod planszą, baner końca + Przegląd partii bez skoku planszy.
- [ ] **S-18 [CSS, dług] Warstwowe nadpisywanie reguł „per wersja”** — wielokrotne definicje `#mRvExpl` (style.css:1037, 1149, 1476), `#mRvReview #boardBlock` (style.css:1035, 1478, 1495), `#bar` (style.css:828, 1061, 1492–1493), 14× `!important`. Skonsolidować w Etapie 4 przed Etapem 5. [priorytet: średni]
- [ ] **S-19 [telefon, menu Otwarcia] Ucięta nazwa opcji „Kurs / Studium Lichess”** — w 2-kolumnowym `.open-grid` select `#openMode` ma ~170 px szerokości i przycina tekst opcji (widoczne „Kurs / Studium Liches…” na 360–390 px). Na telefonie dać polom pełną szerokość (1 kolumna) lub krótszą etykietę. [priorytet: niski]
- [ ] **S-20 [telefon w poziomie, Game Review] Bardzo mała plansza (~105 px) przy 695×393** — stałe segmenty (nagłówek 46, notacja 40, `#mRvExpl` 80, nawigacja 44, pasek Opcje 54) zostawiają na planszę ~105 px; przy 844×390 działa układ tabletu. Rozważyć w przyszłości kompaktowy układ boczny dla `#mRvReview` w landscape (bez zmiany stałej wysokości `#mRvExpl` w pionie). [priorytet: niski — wykryte w Sesji 2, v1.03]
- [ ] **S-21 [telefon, menu Otwarcia] Zwinięty `#openCtrl` ma ~181 px wysokości** — to celowy układ menu (S-12/S-13): `.m-menu-lead` (57,5 px) + `#mOpenStartBtn` (50 px) + nagłówek zwijania (28 px) + padding 24 px. Do decyzji, czy po zwinięciu ukrywać też opis/CTA; nie naprawiano w Sesji 2. [priorytet: niski]
- [ ] **S-22 [tools/iphone-harness, test 11] Próg „główny przycisk na górze menu” (≤40 px) w menu Powtórki** — `.m-menu-lead` nad przyciskiem ma 57,5 px (min-height 3 linii), więc `#mRetryStart` wypada 88,5 px od górnej krawędzi `#mTrainBody` (zgodnie z szablonem S-13: opis → CTA); test 11 zgłasza 1 fail mimo zgodności układu z S-12/S-13. Poprawić próg/odniesienie w harnessie poza Sesją 2 (Sesja 2 zaktualizowała tylko selektory przeniesionych przycisków). [priorytet: niski — test harness]
- [ ] **S-23 [desktop, Wolny trening — czysta gra] Puste karty w prawej kolumnie podczas gry** — w `body.pure-game` prawa kolumna nadal pokazuje kartę `#trainMsgCard` bez treści (po `msg('')` przed ruchem) oraz kartę wykresu z komunikatem „Wykres oceny pojawi się po analizie partii”. Na telefonie te elementy są ukryte w czystej grze. Do rozważenia ukrycie ich w `body.pure-game` spójnie z telefonem, bez zmian w logice PR-6/7. [priorytet: niski — wykryte w Sesji 3, v1.04]
- [ ] (dopisywać tutaj nowe uwagi użytkownika)

## Czego nie robić

- Nie realizować funkcji z `aktualizacje-plan.md` w ramach poprawek stylistycznych.
- Nie zmieniać klasyfikacji ruchów, silnika, zapisu analiz ani logiki kursów bez wyraźnego powodu.
- Nie dodawać nowych frameworków, bibliotek ani zewnętrznych fontów/ikon.
- Nie usuwać istniejących zabezpieczeń PWA, CSP, offline ani blokady zoomu.
- Nie robić kilku etapów w jednym commicie.
