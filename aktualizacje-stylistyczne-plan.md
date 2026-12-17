# Aktualizacje stylistyczne — plan i prompt wdrożeniowy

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

### Etap 1 — Telefon: menu, nagłówki, zwijane elementy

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
- [ ] **S-2 [telefon, Game Review] Pusty pas między nawigacją a paskiem Opcje** — na wysokich ekranach przyciski ◀ Wstecz / ▶ Dalej są pod planszą, ale nad dolnym paskiem „Opcje” zostaje duża pusta luka; samotny przycisk Opcje na dole wygląda nieproporcjonalnie. [priorytet: niski/średni]
  Zrzut: `plan-screenshots/phone-review.png`
- [ ] **S-3 [telefon, nagłówek] Przekreślona żarówka nieczytelna** — ikona 💡 z przekreśleniem (`.m-info-btn:not(.on)::after`) wygląda jak przypadkowy biały znak; poprawić czytelność stanu wyłączonego lub użyć innej ikony. [priorytet: średni]
  Zrzuty: `plan-screenshots/phone-openings.png`, `plan-screenshots/phone-review.png`
- [ ] **S-4 [desktop ≥1280, analiza] Ucięta karta „Najpopularniejsze ruchy”** — przy 1440×900 karta na dole prawej kolumny jest przycięta przez `#rightCol{overflow:hidden}` (widać tylko początek nagłówka); pomóc może przewijanie prawej kolumny lub elastyczny układ. [priorytet: wysoki]
  Zrzut: `plan-screenshots/desktop-analysis.png`
- [ ] **S-5 [laptop 1024–1279, analiza 1024×768] „Podsumowanie partii” ściśnięte do ~110 px** — widać tylko nagłówki kolumn, reszta jest w mikro-przewijaniu; karta „Najpopularniejsze ruchy” ucięta na dole. Prawa kolumna nie mieści action + summary + stałej notacji. [priorytet: wysoki]
  Zrzut: `plan-screenshots/laptop-1024x768-analysis.png`
- [ ] **S-6 [laptop 1024×700, otwarcia] Panel „Otwarcia” ucięty pod tabelą „Ruchy sesji”** — prawa kolumna jest przeładowana: dymek trenera 170 px + Ostatnia wymiana 200 px + stała notacja 150 px zostawiają bardzo mało miejsca na kontrolki kursu. [priorytet: wysoki/średni]
  Zrzut: `plan-screenshots/laptop-1024x700-openings.png`
- [ ] **S-7 [desktop, otwarcia] Zdublowana nazwa kursu w banerze** — „Kurs: Gambit Królewski — Gambit Królewski”, gdy nazwa kursu i rozdziału są takie same (STUDY.name == chapter.name). [priorytet: średni]
  Zrzut: `plan-screenshots/desktop-openings.png`
- [ ] **S-8 [iPhone, dźwięk] Brak dźwięku w trybie wyciszonym (wibracje)** — mimo włączonej opcji dźwięku na iPhonie z przełącznikiem wibracji dźwięk nie odtwarza się; obecne `navigator.audioSession.type='playback'` w `SFX` nie wystarcza na zgłaszanym urządzeniu. Sprawdzić realny iPhone i dodać pewne odblokowanie audio (np. element audio / sesja audio / test na Safari PWA). [priorytet: wysoki]
- [ ] **S-9 [dźwięk/ikona] Automatyczna synchronizacja ikony z głośnością** — przy podgłośnieniu ikona dźwięku ma się automatycznie włączać, a przy ściszeniu do 0 wyłączać (powiązać stan ikony z poziomem głośności, jeśli dostępny jest suwak/system). [priorytet: średni]

### Miejsce na kolejne zgłoszenia

- [ ] (dopisywać tutaj nowe uwagi użytkownika)

## Czego nie robić

- Nie realizować funkcji z `aktualizacje-plan.md` w ramach poprawek stylistycznych.
- Nie zmieniać klasyfikacji ruchów, silnika, zapisu analiz ani logiki kursów bez wyraźnego powodu.
- Nie dodawać nowych frameworków, bibliotek ani zewnętrznych fontów/ikon.
- Nie usuwać istniejących zabezpieczeń PWA, CSP, offline ani blokady zoomu.
- Nie robić kilku etapów w jednym commicie.
