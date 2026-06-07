# Kaizen Kana - Japanese Vocabulary Trainer

A lightweight local web app for memorizing Japanese words with spaced repetition.

## Features

- Import cards from CSV file or paste CSV text.
- Import printed-card photos via OCR (Japanese + English detection).
- Review modes:
  - Japanese to English
  - English to Japanese
  - Mixed direction
- Session filters:
  - Due cards
  - New cards
  - All cards
- Difficulty filters:
  - Easy (single characters)
  - Medium (short words)
  - Hard (longer words)
- Spaced repetition grading:
  - Again, Hard, Good, Easy
- Typing Quiz mode with instant auto-check and skip.
- Meaning hints for longer hard-level words.
- Daily tracking:
  - Reviewed count
  - Accuracy
  - Due and new counts
- Local persistence in browser storage.
- Progress export/import as JSON backup.
- Background audio mode to read Japanese words on a timed loop while you work.

## Quick Start

1. Open index.html in any modern browser.
2. Import your CSV.
3. Pick Flashcard or Typing Quiz practice style.
4. In Flashcard mode, click card to reveal answer, then grade recall.
5. In Typing Quiz mode, type answer and press Enter (or wait for auto-check).

## Printed Cards Workflow

1. Take clear phone photos of your printed cards (good light, high contrast, minimal tilt).
2. In the app, click "Scan Printed Cards (OCR)" and select one or more images.
3. Wait for extraction to complete.
4. Review extracted lines in the text box and correct any OCR mistakes.
5. Click "Import Pasted CSV".

Supported OCR parsing patterns:
- Single line: japanese,english
- Single line: japanese - english
- Two-line pair: japanese on one line, english on next line

## Background Audio Mode

1. Set Audio Interval (seconds).
2. Click "Start Background Audio".
3. The app reads Japanese words in a shuffled loop.
4. Use "Play Next Now" anytime.
5. Click "Stop Background Audio" to end playback.

## CSV Format

Header is optional.

japanese,english
猫,cat
犬,dog
勉強する,to study

## Files

- index.html: app UI
- styles.css: styling
- app.js: review logic and spaced repetition
- sample-cards.csv: sample deck
- google-apps-script.js: backend code for Google Sheets (deploy to Apps Script)

## Google Sheets Backend Setup (Free - ₹0)

This app can use a Google Sheet as a free cloud database for user accounts, progress sync, and OTP email login.

### Step 1: Create the Google Sheet

1. Go to [Google Sheets](https://sheets.google.com) and create a new spreadsheet.
2. Rename it to "Kaizen Kana DB" (optional).
3. Create **3 tabs** (sheets) with these exact names and column headers in row 1:

| Tab Name   | Column A | Column B     | Column C     | Column D  | Column E     | Column F    |
|------------|----------|--------------|--------------|-----------|--------------|-------------|
| Users      | email    | name         | passwordHash | createdAt | subscription | subStartDate|
| Progress   | email    | mastery      | records      | cards     | settings     | updatedAt   |
| OTP        | email    | code         | expiresAt    |           |              |             |

4. Copy the **Sheet ID** from the URL:
   ```
   https://docs.google.com/spreadsheets/d/THIS_IS_YOUR_SHEET_ID/edit
   ```

### Step 2: Deploy the Apps Script

1. Go to [Google Apps Script](https://script.google.com) → New Project.
2. Delete the default code and paste the entire contents of `google-apps-script.js`.
3. Replace `YOUR_GOOGLE_SHEET_ID_HERE` with your actual Sheet ID.
4. Click **Deploy** → **New Deployment**.
5. Choose type: **Web app**.
6. Set "Execute as": **Me**.
7. Set "Who has access": **Anyone**.
8. Click **Deploy** and authorize when prompted.
9. Copy the **Web app URL** (looks like `https://script.google.com/macros/s/.../exec`).

### Step 3: Connect the App

1. Open `app.js` and find the line:
   ```js
   const BACKEND_URL = "";
   ```
2. Paste your Web app URL between the quotes:
   ```js
   const BACKEND_URL = "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec";
   ```
3. Save and refresh the app. Done!

### How It Works

- **Signup/Login**: User accounts are stored in the "Users" sheet.
- **OTP**: A real 6-digit code is emailed via Gmail (the Google account that deployed the script).
- **Progress Sync**: Every time you practice, your mastery data syncs to the "Progress" sheet.
- **Offline Fallback**: If the backend is unreachable (or `BACKEND_URL` is empty), everything still works locally with localStorage.
- **Subscription**: Pro status is stored in the sheet and synced across devices.
