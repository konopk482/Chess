# Test harness na iPhonie przez Wi-Fi

Lokalny serwer + strona testowa otwierana w Safari na iPhonie. Testy działają w prawdziwej
przeglądarce iPhone'a (dotyk, viewport telefonu, WebAssembly/Stockfish), a wyniki wracają na Maca.

Adres Maca w tej sieci: **192.168.0.59**, port: **8000**.

---

## Krok po kroku

### 1. Sprawdź, że iPhone i Mac są w tej samej sieci Wi-Fi

Na Macu:

```bash
ipconfig getifaddr en0
# powinno wypisać: 192.168.0.59
```

Na iPhonie: **Ustawienia → Wi-Fi** — połącz się z tą samą siecią co MacBook
(oraz wyłącz „Prywatny adres Wi-Fi” tylko jeśli sieć blokuje urządzenia między sobą).

### 2. Uruchom serwer testowy na Macu

W katalogu repozytorium:

```bash
node tools/iphone-harness/server.mjs
```

Albo w tle (żeby terminal został wolny):

```bash
nohup node tools/iphone-harness/server.mjs > tools/iphone-harness/results/server.log 2>&1 &
tail -f tools/iphone-harness/results/server.log
```

Serwer wypisze adresy, m.in.:

```
Test harness (iPhone): http://192.168.0.59:8000/__harness__/
```

Jeżeli port 8000 jest zajęty, użyj innego:

```bash
PORT=8080 node tools/iphone-harness/server.mjs
# wtedy na iPhonie otwórz: http://192.168.0.59:8080/__harness__/
```

### 3. Otwórz test harness na iPhonie

W Safari na iPhonie wpisz:

```
http://192.168.0.59:8000/__harness__/
```

- Jeśli iOS zapyta o dostęp do sieci lokalnej — wybierz **Zezwól**.
- Jeśli macOS zapyta, czy `node` może przyjmować połączenia — wybierz **Zezwól**
  (System Settings → Network → Firewall → Options → zezwól dla `node`).
- Na stronie zobaczysz model urządzenia, rozmiar widoku, informację o dotyku i kontekście HTTP.

### 4. Uruchom testy

Kliknij **▶ Uruchom wszystkie testy**. Testy dzieją się w ukrytej ramce z aplikacją
(na tym samym originie), a na ekranie widzisz na żywo wyniki każdego sprawdzenia.

Wyniki są jednocześnie wysyłane na Maca:

- w terminalu (lub `tools/iphone-harness/results/server.log`) pojawi się podsumowanie z ✅/❌,
- pełny JSON zapisuje się w `tools/iphone-harness/results/last-run.json`,
- historia dopisuje się do `tools/iphone-harness/results/history.jsonl`.

### 5. Podejrzyj aplikację na iPhonie (opcjonalnie)

- Przycisk **👁 Podgląd aplikacji** pokazuje normalnie działającą aplikację w ramce
  (przycisk **← Wróć do testów** wraca do wyników).
- Możesz też otworzyć aplikację bezpośrednio: `http://192.168.0.59:8000/`.

---

## Co sprawdza rozszerzony zestaw testów (15)

| # | Test | Co weryfikuje |
|---|------|---------------|
| 1 | Start aplikacji (widok telefonu) | widok mobilny ≤ 760 px, górny pasek, 5 zakładek, 64 pola planszy, wersja zgodna z `sw.js`, stan pusty, wskaźnik sieci, brak poziomego scrolla, brak błędów JS |
| 2 | Nawigacja po zakładkach | Analiza (Game Review), Powtórki, Otwarcia, Wolny trening, ukrycie paska na ekranach, powrót przyciskiem ←, brak poziomego scrolla na każdym ekranie |
| 3 | Wczytanie partii z PGN | odrzucenie błędnego PGN z komunikatem, wczytanie poprawnego PGN (7 półruchów), przejście do Analizy, eksport PGN i „Graj od tej pozycji” w menu Opcje |
| 4 | Wolny trening — dotyk i drag & drop | kliknięcie e2→e4 zdarzeniami `pointer*`, notacja, cofnięcie, przeciągnięcie z ghostem (skala ≥ 1.3× na dotyku), zniknięcie ghosta po upuszczeniu |
| 5 | Otwarcia | katalog offline (17 kursów), filtr wyszukiwarki, podgląd + „Cel otwarcia”, start kursu, zły ruch = lekcja trenera, cofnięcie, poprawny ruch przyciskiem „Zagraj ruch” |
| 6 | Silnik Stockfish (WASM) | ustawienie przeciwnika na silnik (800 Elo) w menu, ruch gracza, odpowiedź Stockfisha (WASM) i czas odpowiedzi |
| 7 | Czysta gra | klasa `pure-game`, ukrycie termometru i 💡, akcje pod planszą, „Przegląd do tej chwili” + powrót do partii, mat (baner, zaznaczony król, przycisk „Przegląd partii”), Reset, poddanie z potwierdzeniem |
| 8 | Analiza Stockfishem + Game Review | pełna analiza partii (depth 12), podsumowanie z celnością i oceną gry, 8 wierszy klasyfikacji, wykres, zapis do IndexedDB, przegląd: notacja, stała wysokość opisu, nakładka szczegółów, blokady Wstecz/Dalej na krańcach, mat na planszy |
| 9 | Ustawienia | wszystkie 6 kategorii, zmiana motywu planszy i figur, termometr, dźwięk (ikona), zestaw dźwięków, zapis w `localStorage` i przywrócenie po odświeżeniu |
| 10 | Stany aplikacji | wskaźnik online/offline, przełącznik termometru w pasku (bez żółtego tła), zapis opcji |
| 11 | Styl telefonu — menu | X menu ≥ 48×48 px i sticky po przewinięciu, brak poziomego scrolla, 6 zakładek ustawień w siatce, Trener AI (zwinięte API + czat na pełny ekran), menu startowe Otwarcia/Powtórki: jeden nagłówek, opis, ten sam główny przycisk na górze, zwinięty panel bez przewijania |
| 12 | Styl telefonu — szkielet gry | notacja tuż pod nagłówkiem, dymek trenera pod notacją (stała wysokość 84 px, czcionka ≥ 14 px), termometr nad planszą, plansza, akcje pod planszą, dolny pasek bez poziomego scrolla, przyciski ≥ 44 px; to samo dla czystej gry |
| 13 | Styl telefonu — Game Review | notacja pod nagłówkiem, stały panel opisu (bez skoków między ruchami), plansza z termometrem, nawigacja bezpośrednio nad paskiem Opcje (bez pustej luki), przyciski ≥ 44 px, nakładka szczegółów w ekranie |
| 14 | Styl — telefon w poziomie | iframe 695×393: dymek trenera obok planszy, plansza mieści się nad paskiem, brak poziomego scrolla |
| 15 | Styl desktop | iframe 1440×900, 1024×768, 1024×700: prawa kolumna przewijalna, podsumowanie partii czytelne (bez mikro-przewijania), stała wysokość notacji po zwinięciu podsumowania, karta popularnych ruchów nieucięta, panel Otwarcia osiągalny, brak dublowania nazwy kursu w banerze |

Test 8 zapisuje analizę w IndexedDB; testy 13 i 15 odczytują ją z bazy (sprawdzając też działanie
odczytu zapisanej analizy). Na starcie całej serii baza analiz jest czyszczona.

Testy czyszczą `localStorage`/`sessionStorage` na tym originie przed każdym testem
(poza testem 9, który celowo sprawdza trwałość po odświeżeniu), więc nie używaj tego
adresu jako miejsca na stałe dane aplikacji.

## Rozwiązywanie problemów

- **iPhone nie łączy się z `192.168.0.59`**
  - Sprawdź, czy Mac i iPhone są w tej samej sieci (nie w sieci gościnnej / „Guest”).
  - Wyłącz na chwilę firewall macOS lub zezwól `node` na połączenia przychodzące.
  - Niektóre routery mają włączoną izolację klientów (AP isolation) — wtedy urządzenia
    nie widzą się nawzajem; połącz oba z inną siecią lub użyj hotspotu z iPhone'a
    (wtedy sprawdź nowy adres Maca w hotspotcie przez `ipconfig getifaddr en0`).
- **Port 8000 zajęty**
  - `lsof -nP -iTCP:8000 -sTCP:LISTEN` pokaże proces; zamknij go lub użyj `PORT=8080`.
- **Wyniki nie pojawiają się na Macu**
  - Strona harness musi być otwarta z serwera `server.mjs` (a nie z `python -m http.server`),
    bo tylko `server.mjs` obsługuje `POST /__harness__/results`.
- **Service worker / offline / „Dodaj do ekranu początkowego”**
  - Safari na iOS nie rejestruje service workera dla zwykłego `http://192.168.0.59:8000`
    (to nie jest kontekst bezpieczny). Aplikacja, Stockfish WASM i testy działają,
    ale pełne PWA/offline wymaga HTTPS (np. zaufany certyfikat lokalny lub tunel HTTPS).
  - Harness pokazuje „HTTP (brak service workera / PWA)” w ramce informacji o urządzeniu.

## Pliki

- `server.mjs` — serwer statyczny + endpoint wyników (tylko wbudowane moduły Node).
- `harness.html`, `harness.css`, `harness.js` — strona i logika testów (testy w tablicy `TESTS`).
- `results/` — generowane wyniki (`last-run.json`, `history.jsonl`, `server.log`).
