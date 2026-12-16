# Trener partii Chess.com

Aplikacja webowa (PWA) do analizy partii Chess.com, treningu otwarć i powtórek błędów ze Stockfishem.
Działa w przeglądarce, **bez serwera i bez instalacji** — wystarczy hosting plików statycznych.

## Funkcje
- **Partie** – pobieranie ostatnich partii z Chess.com (lista zapisuje się i jest dostępna offline) lub wklejenie PGN.
- **Analiza** – Stockfish 19 (lokalnie, offline), klasyfikacja ruchów, celność, wykres oceny, eksport PGN. Analizy zapisują się w IndexedDB.
- **Powtórz błędy** – ćwiczenie własnych pomyłek z bieżącej partii lub z historii.
- **Ćwicz otwarcia** – wbudowane kursy (działają offline), kursy Lichess (link/ID studium), własny PGN. Wskazówka trenera działa stopniowo: figura → pole → ruch.
- **Wolny trening** – gra z silnikiem na wybranym poziomie Elo.
- **Trener AI** – opcjonalnie z kluczem OpenAI / Anthropic / Gemini; bez klucza działa lokalny asystent oparty na silniku.

## Offline i online
| Działa offline | Wymaga internetu |
| --- | --- |
| interfejs, silnik Stockfish, analiza, zapisane analizy, wbudowane kursy, trening, ostatnio pobrane partie | pobieranie partii z Chess.com, kursy z Lichess, eksplorator Lichess (wymaga tokenu), Trener AI z kluczem, tłumaczenia |

Wskaźnik **Online/Offline** jest w lewym górnym rogu.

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

Po zmianie plików aplikacji podbij `VERSION` w `sw.js`, żeby użytkownicy dostali świeży cache.

## Dodanie do ekranu głównego (telefon)
- **iPhone (Safari):** Udostępnij → *Dodaj do ekranu początkowego*.
- **Android (Chrome):** przycisk **⬇ Zainstaluj** w aplikacji lub menu ⋮ → *Zainstaluj aplikację*.

## Klucze i prywatność
Klucze API (AI, token Lichess) każda osoba wpisuje u siebie. Domyślnie trzymane są tylko do końca sesji
(`sessionStorage`); zapis na stałe włącza opcja „Zapamiętaj klucze” w Ustawieniach. Nic nie trafia na żaden serwer poza wybranym dostawcą API.

## Struktura
- `index.html`, `style.css`, `app.js`, `openings-db.js` – aplikacja
- `pwa.js`, `sw.js`, `manifest.json`, `icons/` – PWA (offline, instalacja)
- `vendor/` – chess.js oraz Stockfish 19 Lite (WASM, licencja GPL-3.0 – patrz `STOCKFISH-LICENSE-GPL3.txt`)

## Uwagi
- Dźwięki ruchów i zdarzeń są syntezowane w przeglądarce (Web Audio API) — własne, bez plików zewnętrznych, działają offline. W Ustawieniach do wyboru są trzy zestawy (Drewno, Marimba, Kryształ) i przyciski odsłuchu.
- Eksplorator Lichess wymaga darmowego tokenu (lichess.org/account/oauth/token, bez uprawnień) wpisanego w Ustawieniach.
