#!/usr/bin/env bash
# Podbija wersję aplikacji w sw.js (VERSION) i index.html (?v= w 5 miejscach)
# Użycie: bash tools/bump-version.sh v54
set -euo pipefail

V="${1:-}"
if [ -z "$V" ]; then
  echo "Użycie: bash tools/bump-version.sh <nowa-wersja> (np. v54)" >&2
  exit 1
fi
case "$V" in
  v*) ;;
  *) V="v$V" ;;
esac

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SW="$ROOT/sw.js"
HTML="$ROOT/index.html"

if [ ! -f "$SW" ] || [ ! -f "$HTML" ]; then
  echo "Błąd: nie znaleziono sw.js lub index.html w $ROOT" >&2
  exit 1
fi

# VERSION w sw.js
sed -i '' "s/const VERSION='v[0-9][0-9A-Za-z._-]*';/const VERSION='$V';/" "$SW"

# ?v=... przy plikach aplikacji w index.html (5 miejsc; w index.html bez prefiksu „v”)
NUM="${V#v}"
sed -i '' "s/?v=[A-Za-z0-9._-]*/?v=$NUM/g" "$HTML"

# Weryfikacja: wszystkie numery muszą być równe (sw.js: vNN, index.html: NN)
SWV="$(sed -n "s/^const VERSION='\([^']*\)';$/\1/p" "$SW" | head -n 1)"
COUNT="$(grep -Eo '\?v=[^"'"'"']+' "$HTML" | wc -l | tr -d ' ')"
UNIQ="$(grep -Eo '\?v=[^"'"'"']+' "$HTML" | sed 's/^?v=//' | sort -u)"

if [ "$SWV" = "$V" ] && [ "$COUNT" = "5" ] && [ "$UNIQ" = "$NUM" ]; then
  echo "OK: wersja $V ustawiona w sw.js i index.html ($COUNT miejsc ?v=)."
  exit 0
else
  echo "BŁĄD: wersje się nie zgadzają — sw.js: '$SWV', index.html: '$UNIQ' (miejsc ?v=: $COUNT, oczekiwano 5, wartość: '$V')." >&2
  exit 1
fi
