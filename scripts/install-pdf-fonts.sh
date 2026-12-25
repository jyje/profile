#!/usr/bin/env bash
# Install the Pretendard fonts used for PDF generation.
#
# Only the TrueType builds are installed. The release archive also ships OTF
# (CFF) builds under the same PostScript names; when fontconfig picks those,
# Chromium embeds every glyph as a Type 3 font, which bloats the PDFs and
# degrades text rendering and extraction.
#
# Usage: scripts/install-pdf-fonts.sh [font-dir]

set -euo pipefail

VERSION="1.3.9"
FONT_DIR="${1:-/usr/share/fonts/truetype/pretendard}"
WORK_DIR="$(mktemp -d)"
trap 'rm -rf "$WORK_DIR"' EXIT

SUDO=""
if [[ "$(id -u)" != 0 ]]; then SUDO="sudo"; fi

curl -fsSL --retry 3 -o "$WORK_DIR/pretendard.zip" \
  "https://github.com/orioncactus/pretendard/releases/download/v${VERSION}/Pretendard-${VERSION}.zip"
unzip -q "$WORK_DIR/pretendard.zip" 'public/static/alternative/*.ttf' -d "$WORK_DIR"

$SUDO mkdir -p "$FONT_DIR"
$SUDO cp "$WORK_DIR"/public/static/alternative/*.ttf "$FONT_DIR/"
$SUDO fc-cache -f

matched="$(fc-match -f '%{file}' 'Pretendard')"
if [[ "$matched" != *.ttf ]]; then
  echo "::warning::Pretendard should resolve to a TrueType file, got: $matched"
fi
echo "Installed Pretendard ${VERSION}: $matched"
