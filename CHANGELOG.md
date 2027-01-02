# Changelog

What changed in each version, for developers. People playing the game see the notes in `version.js` instead.
The newest version is first, and must match `version` in `version.js`. The checks fail if it doesn't.

Use these headings when they apply: Added, Changed, Fixed, Removed, Security, **Saved data** (any change to what is stored, and how it is upgraded).

Versions up to 1.8.1 were copied from `version.js` when this file was started.

## [1.10.0] - 2027-01-01

### Added
- `npm run check:standards`, with this game's answers in `scripts/standards-here.json`. It only warns. The workflow and skills use it.

### Changed
- Shared kit **2.3.1**, from 2.2.1. The walkthrough uses `Kit.walk()`, with the same moving pictures. The sound question is now a button on its last step, and **Finish** leaves the sound as it is.
- The phone's Back button closes the walkthrough, as in Jam Jar Tumble. Before, it went back a step.

### Fixed
- Short messages and "Press back again to leave" covered number buttons and buttons on Pause. Over the board they now stay above the buttons (`above` in `version.js`), or over the board when the buttons are beside it. On Pause and the other full screens they cover the title.
- On the smallest phones, the last moving picture of the walkthrough was wider than the screen. Its known limit is out of `layout.spec.js`.
- A test for the picture from Pause now waits until the squares of the board have arrived.

### Saved data
- No change.

## [1.9.1] - 2026-12-31

### Changed
- A picture for feedback that is taken from Pause leaves the Pause screen out, and shows the game behind it. Names and room codes stay covered. The details still say that the person was on Pause.

### Saved data
- No change.

## [1.9.0] - 2026-12-30

### Added
- The phone's Back button pauses the game, or closes what's open. From the pause screen, a second press leaves.
- Feedback on every screen, even the walkthrough, and Send another.
- Feedback can include a picture of the screen, only if its box is ticked. Everything is covered unless it's marked `data-safe`: a room's code, the names in it and boxes people type in never show.
- Feedback can say which screen, level and settings were in use. People see it first, and can untick it. In a room, no time or progress.

### Changed
- The game uses the shared kit 2.2.1 from PWA-Template. `kit.js` and `kit.css` are no longer the game's own, and `olderKit` is gone from `scripts/app-facts.js`. The game's colors for it are in `menus.css`, and the names it uses in `names.js`.
- `rooms.js` and `rooms.css` are now the same files as in Stardust 2048.
- Auto is called System, under Colors and text.
- Reading aloud uses only voices stored on the phone. Without one, the button is hidden.

### Saved data
- No change.

## [1.8.2] - 2026-12-30

### Fixed
- Send the link and Share my result include the game's link again. `rooms.js` replaces the kit's `shareText()` with its own, which has to be given a link. `kit.js` and `game.js` now give it one, so `rooms.js` stays the same as in Stardust 2048.

### Saved data
- No change.

## [1.8.1] - 2026-12-30

### Changed
- Vote on ideas uses the same screen as our other apps. Votes you already sent are kept.
- For developers: rules, automatic checks and tests. No file that people download changed for this.

## [1.8.0] - 2026-12-30

### Changed
- Vote on ideas, under Pause: give a thumbs up or a thumbs down to ideas for the game. You have only a few thumbs up, so pick the ones you want most.
- The same screen shows what’s planned and what’s already here. The list can change every Sunday.
- Votes send your thumbs and a random number for your phone, so each phone counts once. No name or email.

## [1.7.0] - 2026-12-29

### Changed
- Under Feedback, choose Comment when it isn’t an idea, a problem or a question.

## [1.6.1] - 2026-12-29

### Changed
- A warning shows if your phone can’t save. Before, you weren’t told.
- If a save is ever damaged, a copy is put aside and a message tells you.
- The feedback screen and Help now say that feedback includes a random number for your phone. It always did, and it isn’t your name or email.

## [1.6.0] - 2026-12-26

### Changed
- Starting or joining a room, sending feedback and checking for updates show a message until they’re finished.
- A message covers the screen until it’s finished, so an extra tap can’t do anything by mistake. Then it tells you what happened.

## [1.5.2] - 2026-12-26

### Changed
- More of our apps is now its own choice in the menu. It opens the list of all our apps.
- Credits is now called About this app. It still shows who made it.

## [1.5.1] - 2026-12-26

### Changed
- The read aloud button is now a letter A with sound waves, so it doesn’t look like a volume switch.

## [1.5.0] - 2026-12-26

### Changed
- Play with friends: share a short code and everyone gets the same puzzle on their own device. It’s optional, and it’s under Pause.
- Everyone picks their own level, so a beginner on Mini can play alongside an expert on Hard.
- Together shows only who has finished. Friendly race also shows how far along everyone is, and anyone can keep theirs private.
- Your own puzzles stay just as you left them.

## [1.4.0] - 2026-12-26

### Changed
- Fantastic, a new color theme with rainbow bunting.
- Send feedback or a star rating from the speech bubble at the top. No name or email needed.
- Share the game with a link or a code to scan, and share your result when you finish a puzzle.
- Save a backup of your puzzles, times and settings, and bring it back on any phone. It’s in Settings, under Pause.
- Help has a search box and fits on one screen.
- Any screen can read itself aloud, and Settings can speak each square and number as you play.
- Credits, with a link to all of our apps.
- The update message now shows which version you have and which one is ready.

## [1.3.0] - 2026-12-25

### Changed
- Moving in: if you played the older version on Claude, its new “We’ve moved” button brings your puzzles, best times and settings here.

## [1.2.0] - 2026-12-25

### Changed
- Install setup: step-by-step help for putting the game on your Android phone, iPhone, iPad or computer. Find it under Pause or Help.
- On phones that allow it, one tap installs the game.
- Help now explains how updates work.

## [1.1.0] - 2026-12-25

### Changed
- New Mini level: a quick 6 by 6 puzzle that uses only the numbers 1 to 6, with big, easy-to-tap squares.
- Mini keeps its own puzzle, best time and solved count, just like the other levels.

## [1.0.0] - 2026-12-25

### Added
- Huzzah Sudoku has its own home on the web. Install it on your phone and play without a signal.
- As many puzzles as you like in Easy, Medium and Hard, with notes, hints and undo.
- Six color themes, light or dark, four number sizes and five fonts.
- Trumpets and a cheering crowd when you finish a puzzle.
