#!/bin/bash
# Compares every pre-rendered page in a build against a baseline build.
#   scripts/compare.sh <baseline-docs-dir> [<new-docs-dir>]
# Ignores the theme-color tag (now taken from the dashboard theme).
BASE="$(cd "$1" && pwd)" || exit 2; NEW="$(cd "${2:-docs}" && pwd)" || exit 2; fail=0; n=0
list() { (cd "$1" && find . \( -name index.html -o -name 404.html \) -not -path './admin/*' | sort); }
for f in $(list "$BASE"); do
  n=$((n+1))
  if [ ! -f "$NEW/$f" ]; then echo "MISSING $f"; fail=1; continue; fi
  if ! diff -q <(grep -v 'name="theme-color"' "$BASE/$f") <(grep -v 'name="theme-color"' "$NEW/$f") >/dev/null; then echo "DIFF $f"; fail=1; fi
done
[ $n = 0 ] && { echo "No pages in baseline"; exit 2; }
extra=$(comm -13 <(list "$BASE") <(list "$NEW")); [ -n "$extra" ] && echo "NEW PAGES: $extra"
[ $fail = 0 ] && echo "All $n pages identical."
exit $fail
