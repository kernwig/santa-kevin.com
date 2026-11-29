#!/bin/sh
# Verify index.html contains both GigSalad snippets from docs/gigsalad-snippets.md unchanged.
cd "$(dirname "$0")/.." || exit 1
status=0
# Snippets are the lines inside ```html fences.
awk '/^```html/{f=1;next} /^```/{f=0} f' docs/gigsalad-snippets.md | while IFS= read -r line; do
  if grep -qF -- "$line" index.html; then
    echo "OK:   $(echo "$line" | cut -c1-60)..."
  else
    echo "MISSING: $(echo "$line" | cut -c1-60)..."
    exit 1
  fi
done || status=1
exit $status
