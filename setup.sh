#!/usr/bin/env bash
# Everything Code v4.4.0 - Setup (macOS / Linux) - Free, sponsored by www.Duplsmp.com
set -e
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "[!] Node.js 22.5+ is required: https://nodejs.org"; exit 1
fi
node install.mjs
echo
echo "Which AI tool do you use?  1) Claude  2) Antigravity  3) VS Code  4) All"
read -r -p "Your choice [1-4]: " CHOICE
case "$CHOICE" in 2) T=antigravity;; 3) T=vscode;; 4) T=all;; *) T=claude;; esac
while :; do
  read -r -p "Your project folder path: " WS
  WS="${WS/#\~/$HOME}"
  [ -n "$WS" ] && [ -d "$WS" ] && break
  echo "[!] Folder not found: $WS"
done
node install.mjs "$T" "$WS"
node --no-warnings dist/cli.js index "$WS"
echo
echo "Done! Restart Claude / Antigravity. Dashboard: npm run ui -> http://localhost:4577"
echo "Note: ec works only while its signature line stays enabled (see README)."
