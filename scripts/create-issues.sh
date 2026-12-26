#!/usr/bin/env bash
# Run once from the project folder after pushing. Needs the GitHub CLI: gh auth login
set -euo pipefail
cd "$(dirname "$0")/.."
gh issue create --title 'Catch up on payments missed while offline' --body-file issues/01.md
gh issue create --title 'Detect USDC and XLM sent through smart contracts' --body-file issues/02.md
gh issue create --title 'Request payment with a QR code' --body-file issues/03.md
gh issue create --title 'Make the app installable and keep the screen awake' --body-file issues/04.md
gh issue create --title 'Show an approximate naira value' --body-file issues/05.md
gh issue create --title 'Daily sales summary and CSV export' --body-file issues/06.md
gh issue create --title 'Add Yoruba announcements' --body-file issues/07.md
gh issue create --title 'Add Hausa announcements' --body-file issues/08.md
gh issue create --title 'Add Igbo announcements' --body-file issues/09.md
gh issue create --title 'Remember settings between visits' --body-file issues/10.md
