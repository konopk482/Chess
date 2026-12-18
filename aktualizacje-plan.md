# Aktualizacje — plan funkcjonalny (priorytet: WYŻSZY)

> **Hierarchia:** wyższy priorytet niż `aktualizacje-stylistyczne-plan.md`. Najpierw funkcjonalność (PR-1–PR-14), potem etapy stylistyczne.
> **Baseline:** wersja `v82`, branch `main`, commit `2ed703b` (`app.js` 7189 l., `style.css` 1496 l.).
> **Uwaga:** po pierwszym commicie numery linii mogą się przesunąć — szukaj w kodzie przede wszystkim po **nazwach funkcji/selektorów**.
> **Powiązane pliki:** `aktualizacje-stylistyczne-plan.md` (nie ruszać poza niezbędnymi poprawkami), `trener-plan-sesji.md` (archiwum — nie czytać, chyba że wprost wskazano).
> **Zrzuty zweryfikowane 18.12:** `plan-screenshots/phone-review-360x640.png`, `plan-screenshots/phone-play.png`. Pozostałych 15 zrzutów nie otwierano (otwierać wyłącznie zrzut przypisany do danego PR).

## Zasady globalne dla każdej sesji

1. **Jeden zakres = jeden commit = jeden numer wersji** (`bash tools/bump-version.sh vNN`). Nie pushuj bez polecenia.
2. **Weryfikuj kod przed edycją.** Plan opisuje diagnozę z v82 — sprawdź aktualny stan funkcji przed zmianą.
3. **Nie psuj istniejących mechanizmów:** Stockfish, MultiPV/Top 3, IndexedDB, offline/PWA, kursy wbudowane/Lichess/PGN, powtórki, blokada zoomu, CSP. Nie zmieniaj działania silnika/analizy bez testu regresji.
4. **Zero nowych zależności/API** (poza opcjonalnym PR-12). Używaj istniejących: `run`, `getMainEngine`, `Chess`, `LS`, IndexedDB, `plSan`.
5. **Konwencje projektu:** teksty UI po polsku, funkcje globalne w `app.js`, style w `style.css`, struktura w `index.html`; progi: telefon ≤760 px, tablet 761–1023 px, desktop ≥1024 px.
6. **Asynchroniczność silnika:** limit czasu + token unieważnienia (`o.token`, `PL.token`, `S.aid`), aby nie blokować UI i nie nadpisywać wyników po zmianie pozycji/trybu.
7. **Minimalny CSS:** większe porządki odkładaj do `aktualizacje-stylistyczne-plan.md`. Wyjątek: konsoliduj duplikaty selektorów, które i tak modyfikujesz (np. `.ghost`, `#mRvExpl`).
8. **Po zmianach:** `node --check app.js` (+ `node --check pwa.js` jeśli zmieniany), test kluczowych ścieżek na desktop + telefon (dotyk), oznacz checkbox `[x]` w tym pliku.
9. **Krótki raport końcowy:** co zrobiono, co przetestowano, ryzyka/ograniczenia, wersja i commit (bez wklejania długich fragmentów kodu).

## Decyzje blokujące (uzupełnić przed odpowiednim PR)

| ID | PR | Decyzja | Wybór |
| --- | --- | --- | --- |
| D-1 | PR-2 | Miejsce `#mCoachBubble`: Pod notacją, nad termometrem (wg S-14) |
| D-2 | PR-8 | Drag & drop: 1:1 przez `transform: translate3d`  |
| D-3 | PR-7 | Partie z Wolnego treningu w IDB: `source:'play'` poza `IDB.recent(15)`  |
| D-4 | PR-7 | „Przegląd do tej chwili”: tylko w pamięci (`PL_SUSPENDED`, bez zapisu do IDB) — tak  |
| D-5 | PR-5/6 | `PL.kind==='fromPos'` („Graj od tej pozycji”): czysta gra bez pomocy — tak|
| D-6 | PR-12 | „Wyjaśnij szerzej (AI)” (`callLLM`):  Odłożyć (najpierw sprawdzić PR-10) |

## Stan prac i konflikty (po audycie 18.12)

- **Rozstrzygnięty konflikt (stary Etap 2 vs F-3):** czysty Wolny trening (`PL.kind==='free'`, ew. `fromPos` wg D-5) **nie ma** termometru, strzałek ani ocen. Spójność termometru i klasyfikacji dotyczy analizy, otwarć (bez zdradzania w Teście Wiedzy), powtórek, **eksploracji z Analizy (`PL.kind==='explore'`)** i przeglądu po partii.
- **Rozstrzygnięty konflikt (stary Etap 3 vs F-3):** auto-przegląd po końcu partii (`finishPlayToReview`) zastępujemy ekranem końca partii + przyciskiem przeglądu oraz dodajemy poddanie i przegląd do bieżącego momentu.
- **Połączony duplikat:** `S-10` z pliku stylistycznego realizowany razem z `F-4` (`PR-3`).
- **S-14 vs F-3:** pkt 3 i 5 w `S-14` nie obowiązują w czystym Wolnym treningu (akcje `🏳`/`📊` pod planszą, brak termometru).
- **Wykryte w audycie jako stylistyczne / poza tym planem:** `S-3` (`style.css:1454`), `S-4` (`style.css:655`), `S-7` (`app.js:4783`), `S-8` (`app.js:402`, wymaga iPhone'a), `S-9` (niewykonalne bez suwaka głośności w aplikacji), `S-11` (`style.css:931`), martwe `only` (`app.js:67, 3135, 6953` — usuwane w PR-13).
- **Do weryfikacji osobno (stary Etap 4):** spójność statystyk/IDB analiz i powtórek po zmianach (włączone do PR-14).

---

## Kolejka wdrożenia (PR-1 → PR-14)

### [x] PR-1 — Szybkie poprawki logiki (P1/P2)
- **Numeracja notacji od czarnych** (`renderMobileTrainMovesStrip`, `renderTrainMoves`, `app.js:4500–4502, 4530`): `mvNum=firstNum+floor(k/2)` zawodzi, gdy sesja startuje ruchem czarnych („Graj od tej pozycji”, eksploracja). Poprawka: `off=turn==='b'?1:0; mvNum=firstNum+floor((k+off)/2)`.
- **`undoMove` gdy zaczyna silnik** (`app.js:3188`): cofnięcie zdejmuje tylko ruch silnika, a `afterMove` go powtarza. Cofać do ostatniej pozycji z ruchem gracza; w przeciwnym razie `startPlay`.
- **`openingsEngineReply` timeout** (`app.js:5653`): natywne Elo bez `timeoutMs` wpada w domyślne 45 s. Dodać `timeoutMs:8000` jak w `chooseEngineMove` (`app.js:4687`).

### [x] PR-2 — F-1: `#mCoachBubble` na telefonie [wymaga D-1]
- **Zrzut:** `plan-screenshots/phone-openings.png`.
- **Przyczyna:** w `initMobileUI` (`app.js:6796`) `$('#mTrainHolder')` jest szukany w dokumencie, zanim `wrap` trafi do DOM. Komentarze ze studium Lichess lądują tylko w `#mSmallPrint`.
- **Zakres:** szukać wewnątrz `wrap` albo tworzyć po dołączeniu, zweryfikować `renderMobileCoachBubble`, umieścić wg D-1. Nie zmieniać stylów reszty ekranu.

### [x] PR-3 — F-4 + S-10: stabilizacja layoutu i CSS (flickering)
- **Przyczyny (CSS):**
  - `#mRvExpl` ma tylko `min-height: calc(3*1.4em + 9px)` przy `box-sizing:border-box` (`style.css:3, 1037, 1149`) i nadpisany padding `5+6 px` (`style.css:1476`) → skoki wysokości.
  - Pierwsza linia (ruch + tag + ocena) bez `nowrap` zawija się na 360 px.
  - Brak `transition: width` dla `#bar.hbar #barw` (`style.css:26` animuje tylko `height`).
  - Brak stałego slotu ikony w tokenach notacji.
- **Zakres:**
  - Skonsolidować nadpisania `#mRvExpl` do jednej definicji ze stałą `height` + `contain: layout size`; linia 1 `white-space:nowrap; text-overflow:ellipsis`; opis `line-clamp:2` + rozwinięcie po tapnięciu w nakładce (`S-10`).
  - `font-variant-numeric: tabular-nums` dla ocen; `transition: width .2s` na `#bar.hbar #barw`.
  - Stały slot `.m-rv-ic` (`visibility:hidden`, gdy brak klasy).
  - Przeliczyć wzory `calc(100dvh - 286/318px)` (`style.css:1035, 1478, 1494–1495`) i zweryfikować na 360×640 oraz 390×844.

### [x] PR-4 — F-4: stabilizacja renderów i stanu oceny (flickering)
- **Przyczyny (JS):**
  - `playMove` (`app.js:4589`) ustawia optymistycznie `status:'good'`, potem `updateTlMyEval` (`app.js:2714–2718`) podmienia badge „•” na wynik.
  - `setBar(null)` (`app.js:3081, 4573, 3189`) wraca do `0.0` (globalny `curCp=null`); etykieta skacze między stronami (`app.js:3094–3095`).
  - `#mRvMoves` (`app.js:6990–6995`) przebudowuje HTML przy każdym kroku (klasa `.on` łamie cache `_h`) + synchroniczny `scrollLeft` z reflow.
  - 3–5 pełnych `draw()` na ruch (`app.js:4633, 4660, 4665, 4679, 4730, 4739`, panel `app.js:3049`).
- **Zakres:**
  - Stan `pending` zamiast `'good'` (bez badge'a, zarezerwowane miejsce — wynik pojawia się raz).
  - Termometr trzyma ostatnią znaną ocenę do nadejścia nowej (bez wracania do 0; jawny reset tylko przy zmianie trybu/partii).
  - `requestDraw()` łączący wywołania w jedną klatkę `rAF` (mała nakładka bez przepisywania całej logiki `draw()`).
  - `#mRvMoves`: przełączanie klasy `.on` na istniejącym tokenie + `scrollTo({left, behavior:'smooth'})` tylko, gdy token poza widokiem.
- **Uwaga do PR-5/6:** nie przenosić tu jeszcze pełnego modelu `curCp` per tryb — zrobić to w PR-5.

### [x] PR-5 — Model sesji (`PL.kind`, `aidsOn()`, `curCp` per tryb) [wymaga D-5]
- **Przyczyna:** 47 porównań `S.mode==='play'` łączy Wolny trening (`phoneNav` `app.js:6876`, `#playResetBtn` `app.js:3257`), „Graj od tej pozycji” (`app.js:3263`) i eksplorację z Analizy (`tryMove` `app.js:3483–3491`, `PL.branchPly`). Wspólny `curCp` wycieka między trybami.
- **Zakres (refaktor bez zmian wizualnych w eksploracji):**
  - `PL.kind ∈ {'free','fromPos','explore'}` ustawiane w `startPlay` (parametr).
  - Funkcja `aidsOn()` = `!(S.mode==='play' && PL.kind!=='explore')` (albo zgodnie z D-5).
  - Ocena termometru przechowywana per tryb (`PL.cp`, `S.ana`) zamiast globalnego `curCp`; `cancelPlay` czyści `PL.tl`.
- **Ryzyko regresji:** pominięcie `PL.kind==='explore'` wyłączy termometr/oceny w eksploracji z Analizy.

### [x] PR-6 — F-3: izolacja czystego Wolnego treningu
- **Zrzut:** `plan-screenshots/phone-play.png` (dowód: termometr „+0.3” i 💡).
- **Zakres:**
  - Przez `aidsOn()` wyłączyć: strzałki taktyczne `info().a` (`app.js:2389`), teorię (`app.js:2984–2985`) i `ensurePop` (`app.js:3069`), termometr `cp:PL.cp` (`app.js:2390`), `tlMyBadge` (`app.js:2390`), `turnLogHtml` (`app.js:2744–2766, 2816`), 💡 `mOverlayContent` (`app.js:6607–6608`), ikonę „•” w notacji (`app.js:4476, 4464, 4503–4504`).
  - `body.pure-game` ukrywa: `#bar`, `#turnLog`, `#pop`, `.badge`, `.ci`, `.m-rv-ic`, `.m-info-btn[data-info=train]` oraz opcje `#lyE/#lyT/#lyX`, `#showThermo`, `#keepBothArrows`, `#depth`.
  - Aktywne zostają: obrót/auto-obrót, dźwięk, `#boardTheme`, `#pieceSet`, `#elo`, `#opp`, `#playCol`, `#replyMode`.
  - `afterMove` (`app.js:4653–4660, 4672–4680`): w trybie czystym bez `run()` oceny depth 10 — wyłącznie `chooseEngineMove`.

### [x] PR-7 — F-3: przepływ partii + bug `finishPlayToReview` + IDB [wymaga D-3, D-4]
- **Przyczyny (P1/P2):**
  - `finishPlayToReview` (`app.js:4615`, wywołanie `4635`) przy macie/pacie w `explore` (`PL.branchPly!=null`) nadpisuje `S.moves`/`S.fens`/`S.curGame` samą gałęzią.
  - Natychmiastowy skok do przeglądu (`app.js:4634–4646`) sprawia, że komunikaty mat/pat/remis są martwe, a gracz nie widzi pozycji końcowej.
  - `IDB.recent(15)` (`app.js:4616, 1010, 3929`) zapycha się partiami z Wolnego treningu (nowe ID przy każdym przeglądzie).
- **Zakres:**
  - Przy `PL.kind==='explore'`: nie wołać `finishPlayToReview`; komunikat końca + powrót do `branchPly`.
  - Po końcu partii w trybie czystym: zostawić planszę końcową + baner wyniku (mat/pat/remis/poddanie) + przycisk „Przegląd partii”.
  - W trakcie partii pod planszą: **„🏳 Poddaj się”** (potwierdzenie; wynik w nagłówku PGN) oraz **„📊 Przegląd do tej chwili”** (`PL_SUSPENDED` w pamięci wg D-4, analiza tylko do bieżącego ruchu, przycisk „↩ Wróć do partii”; czyszczony przy nowej partii / `cancelPlay`).
  - Zapis IDB dla `play_*` zgodnie z D-3 (`source:'play'`).

### [x] PR-8 — F-2: drag & drop (offset Y, skala, 1:1, snap) [wymaga D-2]
- **Przyczyny:**
  - `const dragOffset=pt=>0;` (`app.js:3511`), choć mechanizm offsetu już istnieje (`app.js:3555, 3565, 3587–3588`).
  - `ghostFollowStep` używa lerp `0.38` (`app.js:3517`, ~80–100 ms poślizgu) i `left/top` (`app.js:3520, style.css:1442`).
  - Podwójna figura przy upuszczeniu (`tryMove` → `animateGhostDrop` → `draw()`, `app.js:3590–3593`, `style.css:1445`, `app.js:3532`).
  - Eksploracja z `view` przenosi DOM planszy (`tab('train')`, `mOpenScreen('play')`, `app.js:3488–3490`) przed odczytem `getBoundingClientRect`.
  - Promocja przeciąganiem (`app.js:3477, 3592`) cofa pionka na pole startowe podczas wyboru figury.
  - Start przeciągania woła pełne `draw()` (`app.js:3558`).
  - Zdublowane reguły `.ghost` (`style.css:69–70` i `1442–1445`); skala efektywna ~98% pola (`84% × 1.17`, `app.js:3559`).
- **Zakres:**
  - `transform: translate3d()` raz na `rAF` (bez lerpu wg D-2).
  - `dragOffset` tylko dla `touch`: ok. `0.6–0.8` wysokości pola **w górę w koordynatach ekranu** (niezależnie od `flip` szachownicy; stała konfiguracyjna). Skala ghosta: `touch` ~`1.3–1.5×`, `mouse` `1.0×` bez skoku przy podniesieniu. Skonsolidować `.ghost` w `style.css`.
  - Upuszczenie legalnego ruchu = natychmiastowe przyklejenie (bez lotu ghosta). Lot tylko przy cofnięciu nielegalnego/anulowanego ruchu.
  - Promocja: ghost znika, pionek stoi na polu promocji do wyboru figury.
  - Start dragu: aktualizacja wyłącznie klas pól (bez `draw()`). Przy `view` → `explore`: animacje/pomiary po przeniesieniu DOM (następny `rAF`).
  - Edge case'y: `pointercancel`, utrata pointer capture, drugi palec (nie blokować/nie zawieszać ghosta), krawędź ekranu, blokada zoomu.

### [x] PR-9 — F-2: warstwa animacji ruchów (FLIP) we wszystkich trybach
- **Przyczyna:** `draw()` podmienia `innerHTML` pól (`app.js:3029–3031`). Ruch kliknięciem, `playEngineReply` (`app.js:4746`), `openingsEngineReply` (`app.js:5646`), `studyAutoOpponent` (`app.js:5312`), `retryEngineReply` (`app.js:4077`), `go()` (`app.js:3170`) i warianty w powtórkach (`setInterval` `app.js:4374`) przeskakują bez animacji.
- **Zakres:**
  - Wspólna warstwa FLIP w `.bwrap`: porównanie poprzedniego `V.fen` + `V.last` z nowym. Dla różnicy 1 półruchu: animacja `transform` 120–180 ms (z obsługą roszady — obie figury, bicia w przelocie i promocji).
  - Pominąć przy `fromDrag`, skoku >1 półruchu, przerwaniu kolejnym ruchem oraz `prefers-reduced-motion`.
  - Respektować cache `SC[sq]` oraz animacje wariantów powtórek (`r.anim`/`r.badAnim`) — zero duchów i podwójnych figur.

### [x] PR-10 — F-5 (A+B): moduł faktów i głębsze opisy ruchów („Lampka” 💡)
- **Zrzut:** `plan-screenshots/phone-review-360x640.png` (dowód: sam `info().t`).
- **Przyczyny:**
  - `mobileReviewOverlayHtml` (`app.js:6554–6565`) i `renderMobileReview` (`app.js:6997–7002`) pokazują wyłącznie `info(fen,mv).t` i SAN najlepszego ruchu.
  - `info()` (`app.js:1875–1969`) nie zna PV, oceny ani refutacji; „bezpieczne pole” sprawdza tylko `hit.has(to)` (`app.js:1898`) bez `seeCapture` (`app.js:1439`).
  - `reach`/`hangingSquares` (`app.js:1843–1872`) ignorują związania, bicie w przelocie i x-ray.
  - Logika refutacji jest zduplikowana w `retryExplain`/`replyInfo` (`app.js:3807–3860, 3801`).
- **Zakres (`explainMove(i)` → `{facts[], sections{}}`, cache `fen|uci|ANALYSIS_VER` przez `capCache`):**
  - **Nie podbijać `ANALYSIS_VER`** (zachować istniejące rekordy IDB; dla `status:'partial'` lub braku PV fallback do `info()`).
  - **Warstwa A — fakty deterministyczne (bez dodatkowego `run()`):**
    1. *Odpowiedź przeciwnika*: `info()` dla `pvRefute[0]` (`S.ana[i+1].lines[0].pv`) + bilans materiału po 2–6 półruchach PV.
    2. *Co tracisz*: bilans PV refutacji minus PV najlepszego ruchu (`S.ana[i].lines[0].pv`); przy równym materiale: tempo, struktura pionów (diff plików), osłona króla, mobilność.
    3. *Porzucone obowiązki*: pola wcześniej bronione, teraz nieobronione + nowe `seeCapture<0` (diff `hangingSquares` przed/po).
    4. *Przegapiona okazja*: fakty `info(fenBefore,best)` minus `info(fenBefore,played)` (bicie SEE>0, szach, `c.missed`, obrona).
    5. *Na co uważać*: `threatSummary` po refutacji, szachy przeciwnika, groźba mata przy `|cp|≥9000`.
  - **Warstwa B — szablony PL:** ranking `mat > materiał > figura wisząca > tempo > król > struktura` → 4 sekcje („Co może zrobić przeciwnik”, „Co tracisz”, „Na co uważać”, „Dlaczego gorsze od X”). Skrót w `#mRvExpl` = 1 najważniejszy fakt, pełny opis w 💡. Wspólny moduł dla przeglądu, `retryExplain`, `openLessonHtml` (przygotowanie pod PR-11).
  - Poprawić `info()`: „bezpieczne pole” wymaga `seeCapture(fenAfter,to)≥0`; uwzględnić związania (`findPins`) i bicie w przelocie w `reach`/`hangingSquares`.
  - Wydajność: leniwie dla bieżącego ruchu (~1–3 ms); po `classify()` wstępnie w `requestIdleCallback` dla `inaccuracy/mistake/blunder`. Dodatkowy `run()` wyłącznie gdy PV refutacji <3 półruchy (`lowPriority`, token `S.aid`, depth ≤12).

### [x] PR-11 — Etap 1: wyjaśnianie możliwych błędów przeciwnika w otwarciach (na module z PR-10)
- **Książka (Lichess Explorer + Stockfish):** po poprawnym ruchu gracza sprawdzić Top 3 / ścieżki Lichess + najlepszą linię silnika; jeśli popularna odpowiedź jest wyraźnie słabsza (np. strata ≥5% wg `mw`/`classifyLoss`), pokazać „Przeciwnik może popełnić błąd: **X** — wtedy zagraj **Y**” z uzasadnieniem z `explainMove`/PV. Dymek/panel po prawej (desktop) i `#mCoachBubble` (telefon, po PR-2), bez blokowania gry; strzałka na planszy dopiero po rozwinięciu szczegółów.
- **Kursy / studia (Lichess + PGN):** komentarz autora o błędzie przeciwnika widoczny w dymku w trakcie ćwiczenia; przy braku komentarza opcjonalna podpowiedź silnika z limitem czasu.
- **Zasady:** rozwijana sekcja „Możliwe błędy przeciwnika”; **w Teście Wiedzy nie zdradzać odpowiedzi ani błędów przeciwnika**; cache per FEN; unieważnianie przez `token`.

### [ ] PR-12 — F-5 (C) [OPCJONALNIE, wymaga D-6]: „Wyjaśnij szerzej (AI)”
- Przycisk na żądanie → istniejące `callLLM` (`app.js:6336`) z faktami A (JSON) + SAN PV jako jedynym źródłem (zakaz wymyślania wariantów). Wyłącznie plany strategiczne; cache w rekordzie IDB; zweryfikować CSP (`connect-src`).

### [x] PR-13 — Wydajność i drobny cleanup
- Cache historii w `PL` (push przy ruchu zamiast 2× `P.history({verbose:true})` w każdym `draw()`, `app.js:2387, 4475, 2812`).
- Wersjonowany klucz `tl` zamiast `JSON.stringify(tl)`.
- `go()` (`app.js:3170–3173`): wołać `cancelPlay` / `engineStopAll('training')` wyłącznie przy wyjściu z trybu treningu (nie przy każdym kroku nawigacji — przy pustej puli analiza idzie na MAIN, `app.js:741–742, 1408–1413`).
- Usunąć martwe gałęzie `only` (`app.js:67, 3135, 6953`).

### [ ] PR-14 — Weryfikacja końcowa funkcji (dawny Etap 4 + 5)
- Spójność desktop/mobile w Analizie (notacja, oceny, wykres, eksport PGN, „Graj od tej pozycji”, klasyfikacje i statystyki faz, świeża analiza vs odczyt z IDB).
- Sprawdzić nawigację klawiaturą, ARIA i focus na planszy oraz przyciskach.
- Testy na: `1440×900`, `1024×768`, `820×1180`, `390×844`, `360×640` oraz landscape telefonu (wszystkie tryby od startu do końca, zero błędów w konsoli).
- `node --check app.js`, `node --check pwa.js`, test offline/service workera, aktualizacja `README.md` jeśli zmieniło się zachowanie użytkownika, `bump-version.sh`, commit.
- Następnie przejść do `aktualizacje-stylistyczne-plan.md` (etapy 1–5).

## Dług techniczny (poza tym planem — nie robić przy okazji PR-ów)
1. Rozbicie `draw()` (`app.js:2953–3074`) na `renderBoard()` + niezależne renderery paneli.
2. Podział `app.js` na osobne `<script>` (engine / heurystyki / tryby / mobile UI) bez bundlera.
3. Pełna konsolidacja `style.css` (14× `!important`, warstwy nadpisań) w ramach etapów stylistycznych.