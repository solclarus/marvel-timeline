#!/bin/sh
# Stops a Bash call that would run the whole e2e suite: per change, run only
# the spec for the screen touched. E2E_ALL=1 lets a full run through when the
# user asked for one. Only a command counts (at a line's start or after ; & |),
# not the words in a commit message or a PR body.
command=$(jq -r '.tool_input.command // ""')
case "$command" in
  *E2E_ALL=1*) exit 0 ;;
esac
runs=$(printf '%s\n' "$command" |
  grep -E '(^|[;&|(])[[:space:]]*([A-Z_]+=[^[:space:]]*[[:space:]]+)*(pnpm (run )?test:e2e|(pnpm exec|npx) playwright test)')
if [ -n "$runs" ] && ! printf '%s' "$runs" | grep -qE '\.e2e\.ts|e2e/|--grep|-g '; then
  echo "Full e2e suite blocked: name the spec(s) for what changed, e.g. pnpm test:e2e e2e/home.e2e.ts. CI runs the full suite. Only if the user asked for a full run, prefix E2E_ALL=1." >&2
  exit 2
fi
exit 0
