# Spaced Cards

<!-- badges:start -->
[![CI](https://github.com/AWeebTaku/Spaced-Cards/actions/workflows/ci.yml/badge.svg)](https://github.com/AWeebTaku/Spaced-Cards/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-MIT-green)](https://github.com/AWeebTaku/Spaced-Cards/blob/main/LICENSE) ![React Native](https://img.shields.io/badge/React%20Native-20232A?logo=react&logoColor=white) ![Expo](https://img.shields.io/badge/Expo-000020?logo=expo&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![Platform](https://img.shields.io/badge/platform-Android%20%7C%20Web-lightgrey) [![Release](https://img.shields.io/github/v/release/AWeebTaku/Spaced-Cards)](https://github.com/AWeebTaku/Spaced-Cards/releases/latest) [![Live demo](https://img.shields.io/badge/demo-live-5B4636)](https://aweebtaku.github.io/Spaced-Cards/)
<!-- badges:end -->

A small, local-first flashcard app for Android and the web, built with React Native (Expo) and TypeScript. It schedules reviews with **FSRS**, the modern open spaced-repetition algorithm, and keeps all data on the device in SQLite.

**[Try the live demo](https://aweebtaku.github.io/Spaced-Cards/)** or **[download the Android APK](https://github.com/AWeebTaku/Spaced-Cards/releases/latest)**.

| Home | Review | Stats |
|---|---|---|
| ![Home](docs/home.png) | ![Review](docs/review.png) | ![Stats](docs/stats.png) |

A 60-second walkthrough is in [`docs/demo.mp4`](docs/demo.mp4).

## Features

- Decks and cards with Markdown (bold, italic, code, lists, images).
- Review screen with Again / Hard / Good / Easy, the next interval shown on every button, and **undo of the last rating**.
- Keyboard shortcuts on web and hardware keyboards: `Space` flip, `1`-`4` rate, `Z` undo.
- Fixed-size card area: flipping a card never moves the layout.
- FSRS-5 scheduler with a configurable desired retention (70-99%).
- Daily limits for new cards and reviews (the study day rolls over at 4 am), a "due today" count per deck, reviews-per-day chart, retention and streak.
- Import from **CSV** and from **Anki "Notes in Plain Text"** exports, with a report of skipped rows and converted content (clozes flattened, audio dropped) before anything is written.
- Export to CSV or JSON (JSON includes the full review history).
- Crash-safe: a rating and its history row are written in one SQLite transaction.

## Project layout

```
packages/fsrs   FSRS-5 scheduler, pure TypeScript, no dependencies
packages/core   import/export, daily queue, stats, storage interface + SQLite and in-memory repos
app             Expo app (expo-router screens, expo-sqlite on devices, localStorage on web)
scripts         headless-Chrome smoke test, screenshot/demo recorder, GitHub Pages site build
site            landing page (the web demo is embedded from /app)
branding        icon sources (SVG)
```

All logic lives in the two packages and is tested without a device. The app is a thin UI over `StudyService`.

## The scheduler

`packages/fsrs` implements FSRS-5 from the published formulas: forgetting curve `R(t,S) = (1 + (19/81)·t/S)^-0.5`, difficulty with linear damping and mean reversion, separate stability updates for recall, lapse and same-day steps, and interval = the time for retrievability to fall to the desired retention. Learning steps are 1/5/10 minutes. Fuzzing is left out so scheduling is deterministic.

Tests (`npm test`):

- formula-level checks (R = 0.9 when t = S, bounds on difficulty, Hard < Good < Easy, early reviews grow stability less);
- the full state machine (New, Learning, Review, Relearning);
- an **oracle comparison**: stability, difficulty, state, due time, reps and lapses are checked step by step against the independent [`ts-fsrs`](https://github.com/open-spaced-repetition/ts-fsrs) 4.7.1 implementation over hand-written, late/early and 25 randomised review histories.

The storage layer is tested with one contract suite run against both repos. The SQLite repo runs against a real database through `node:sqlite`.

## Set up

You can develop on Linux, macOS or Windows. The app targets Android and the web.

### Requirements

| Tool | Version | Needed for |
|---|---|---|
| Node.js | 22.5 or newer (CI uses 24) | everything; the SQLite tests use the built-in `node:sqlite` |
| npm | 10 or newer (ships with Node) | installing the workspaces |
| Git | any recent | cloning |
| Chrome or Chromium | any recent | only `npm run e2e:web` and the demo recorder |
| ffmpeg | any recent | only `scripts/record-demo.mjs` |
| Android Studio (SDK + emulator) or the Expo Go app | current | only to run on Android; Expo Go on a phone is the simplest route |
| JDK 17 | 17 | only for a local Gradle build (`expo prebuild`); EAS builds need none |

### Linux

```bash
# Node: use your package manager, or nvm / fnm
sudo apt install git            # Debian/Ubuntu; on Arch: sudo pacman -S git nodejs npm
curl -fsSL https://fnm.vercel.app/install | bash && fnm install 24

git clone https://github.com/AWeebTaku/Spaced-Cards.git
cd Spaced-Cards && npm install
```

For the browser scripts the Chrome path defaults to `/usr/bin/google-chrome-stable`. Point `CHROME` at another binary if yours differs, for example `CHROME=/usr/bin/chromium npm run e2e:web`.

### macOS

```bash
brew install git node@24        # or use nvm / fnm
git clone https://github.com/AWeebTaku/Spaced-Cards.git
cd Spaced-Cards && npm install

# Chrome path for the browser scripts
export CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
```

### Windows

Use PowerShell, or WSL 2 for a Linux-like setup (recommended if you want the shell scripts and Gradle to behave exactly as in CI).

```powershell
winget install OpenJS.NodeJS.LTS Git.Git     # make sure Node is 22.5 or newer
git clone https://github.com/AWeebTaku/Spaced-Cards.git
cd Spaced-Cards; npm install

# Chrome path for the browser scripts
$env:CHROME = "C:\Program Files\Google\Chrome\Application\chrome.exe"
```

Notes for Windows: keep the clone on a short path (for example `C:\dev`) to avoid Metro and Gradle path-length errors, and run the Android emulator from Android Studio. If Expo Go on a phone cannot reach the dev server, run `npx expo start --tunnel`.

### Android on any system

- **Phone:** install Expo Go, run `npx expo start` in `app/`, and scan the QR code. The phone and computer must be on the same network (or use `--tunnel`).
- **Emulator:** install Android Studio, create a virtual device, set `ANDROID_HOME` to the SDK folder, start the emulator, then press `a` in the Expo terminal.
- **Plain APK:** download it from the [latest release](https://github.com/AWeebTaku/Spaced-Cards/releases/latest) and allow installs from unknown sources.

## Run it

```bash
npm install
npm test                  # scheduler, core and storage tests
npm run typecheck

cd app
npx expo start            # scan the QR code with Expo Go, or press a for Android, w for web
```

## How development works

### Monorepo

The repo is an npm workspace with three packages: `@spaced/fsrs`, `@spaced/core` and `@spaced/app`. A single `npm install` at the root links them. The two packages export their TypeScript source directly (`"main": "src/index.ts"`), so there is no build step between them: Metro and Vitest compile the source on the fly, and an edit in `packages/` shows up in the app straight away.

### Where code goes

- **Scheduling or scoring maths** goes in `packages/fsrs`. It has no dependencies and no platform code.
- **Anything that decides behaviour** (queues, daily limits, import and export, stats, SQL) goes in `packages/core`, behind the `Repo` interface. It must run in plain Node so it can be tested without a device.
- **UI only** goes in `app/src`. Screens are `expo-router` files under `app/src/app`, shared pieces are in `app/src/components`, and the app talks to the data through `StudyService`.

### One storage interface, two backends

`createRepo.ts` (Android) opens a SQLite file with `expo-sqlite` and wraps it in `SqlRepo`. `createRepo.web.ts` is picked automatically by Metro on web and keeps data in `localStorage`. Both implement `Repo`, and one contract test suite runs against `SqlRepo` (on `node:sqlite`) and the in-memory repo. When you add a column or a query, change `sqlRepo.ts` and `memoryRepo.ts` together and extend `repo.test.ts`.

### Everyday loop

```bash
npm test -w @spaced/core -- --watch    # re-run core tests on save
npm test -w @spaced/fsrs               # scheduler tests
npm run typecheck                      # all workspaces
cd app && npx expo start               # run the UI with fast refresh
```

Write or update a test in `packages/*/test` first for any change to logic, then wire it into the UI. The app has no UI tests of its own; instead `npm run e2e:web` exports the web build and drives it in headless Chrome (add a sample deck, review cards, undo, then the stats and settings pages), failing on any console error. It also refreshes the screenshots in `docs/`.

### Scripts

| Command | What it does |
|---|---|
| `npm test` | runs every workspace's tests |
| `npm run typecheck` | `tsc --noEmit` in every workspace |
| `npm run build:web` | `expo export --platform web` into `app/dist` |
| `npm run e2e:web` | builds the web export, smoke-tests it in headless Chrome, rewrites `docs/*.png` |
| `npm run build:site` | builds the landing page plus the web demo into `_site/` |
| `node scripts/record-demo.mjs` | records `docs/demo.mp4` (needs Chrome and ffmpeg) |

### Continuous integration and releases

Three GitHub Actions workflows, all on Node 24:

- `ci.yml` runs on every push to `main` and every pull request: `npm ci`, typecheck, tests and a web export. Run the same four commands locally before pushing.
- `deploy-web.yml` runs on every push to `main`, builds the site and publishes it to GitHub Pages. Pages must be set to the "GitHub Actions" source.
- `release-android.yml` runs when a tag starting with `v` is pushed. It builds an APK on EAS and attaches it to a GitHub Release.

To cut a release:

```bash
git tag v0.2.0
git push --tags
```

This needs an `EXPO_TOKEN` repository secret (expo.dev, Account settings, Access tokens). EAS builds are configured in `app/eas.json`: the `preview` profile produces an APK, `production` an app bundle.

### Web demo

The web build stores data in `localStorage` (the SQLite module is native-only here), so it is a demo, not the primary target. `npm run build:site` builds the landing page with the demo embedded into `_site/`.

### Building the APK locally

You normally do not need this, because CI builds on EAS. To build on your own machine (needs JDK 17 and the Android SDK):

```bash
cd app && npx expo prebuild --platform android && cd android && ./gradlew assembleRelease
```

On Windows use `gradlew.bat assembleRelease`. A locally built APK is signed with a different key from the release APK, so Android will not install one over the other.

### Troubleshooting

- **`Cannot find module 'node:sqlite'`**: your Node is older than 22.5. Upgrade it.
- **Metro serves stale code after changing a workspace package**: run `npx expo start --clear`.
- **`e2e:web` cannot find Chrome**: set `CHROME` to the browser binary, as shown above.
- **Expo Go shows a version mismatch**: update Expo Go from the store; the app targets the current Expo SDK.

## Import formats

- **CSV**: columns `front,back[,tags]`, with or without a header row (`front/question/term`, `back/answer/definition`, `tags`). `,` `;` and tab delimiters are detected.
- **Anki**: File → Export → "Notes in Plain Text". Header lines `#separator`, `#html` and `#tags column` are honoured. Only the first two fields of a note are used.

## Not in v1

Cloud sync, shared decks, accounts, handwriting, optimising FSRS weights from your own history, and media files bundled inside Anki `.apkg` packages.

## Licence

MIT. No code or assets from Anki are used.
