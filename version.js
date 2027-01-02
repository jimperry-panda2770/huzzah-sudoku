// The ONE file to change for every update: raise "version" and add a note at the TOP of the list. "main" is the one line people see first.
// Players see the newest notes when an update is ready, and the whole list under Help.
self.APP = {
  id: 'huzzah-sudoku',
  name: 'Huzzah Sudoku',
  version: '1.10.0',
  url: 'https://jimperry-panda2770.github.io/huzzah-sudoku/',
  // The address of the App Feedback script. It adds feedback and votes, and gives back only the ideas chosen for the voting list.
  inbox: 'https://script.google.com/macros/s/AKfycbxWFeZYZ_jLXmRfDBljal0DpfrA0Yle0DkfC4VlBH9cVe7kCep90bylw1IdiAhgvQhCvg/exec',
  // The address of the script that runs the optional rooms.
  rooms: 'https://script.google.com/macros/s/AKfycbxooPNQAr-S6WaeXrYqQezRkjRx44gpg6K7YKqqFYE4wNmQlAvtsazmpmdoW8B1iGic/exec',
  // The page that lists all the apps. The menu and About this app link to it.
  more: 'https://jimperry-panda2770.github.io/app-list/',
  // The words beside the box for app details in Feedback.
  contextLabel: 'Include what I was playing',
  qr: 'qr.svg',
  // The picture for feedback leaves the pause screen out, so it shows the game behind it.
  leaveOut: '#menu',
  // Short messages stay above these buttons.
  above: '#ctl',
  notes: [
    { version: '1.10.0', date: 'January 1, 2027', main: 'How to play is clearer, and short messages no longer cover buttons.', items: [
      'How to play works the same way as in our other apps. Back and Next always stay in the same place, and an X closes it.',
      'Each step can be read aloud, and you can send feedback from any step.',
      'Your phone’s Back button closes How to play. Use its own Back to go back a step.',
      'Tap a short message to close it, or have it read aloud.'
    ] },
    { version: '1.9.1', date: 'December 31, 2026', main: 'From Pause, the picture in Feedback shows your game.', items: [
      'When you send feedback from Pause and add a picture, it shows your puzzle instead of the Pause screen.',
      'Names and room codes are still covered, and it still goes only if you tick its box.'
    ] },
    { version: '1.9.0', date: 'December 30, 2026', main: 'Your phone’s Back button works, and Feedback can include a picture.', items: [
      'Your phone’s Back button pauses the game, or closes what’s open. From the pause screen, press it twice to leave.',
      'Feedback is on every screen, even the walkthrough. You can send another without starting over.',
      'Feedback can include a picture of the screen you were on. It goes only if you tick its box, and tapping it shows all of it first. Names and room codes are covered.',
      'Feedback can say which screen, level and settings you were using. You see it first, and can untick it.',
      'Auto is now called System, under Colors and text. It still matches your phone.',
      'Reading aloud uses only voices stored on your phone. If it has none, the button is hidden.'
    ] },
    { version: '1.8.2', date: 'December 30, 2026', main: 'Sharing the game sends its link again.', items: [
      'Send the link and Share my result include the link to the game again. Before, only the words were sent.'
    ] },
    { version: '1.8.1', date: 'December 30, 2026', main: 'Vote on ideas now matches our other apps.', items: [
      'Vote on ideas uses the same screen as our other apps. Votes you already sent are kept.'
    ] },
    { version: '1.8.0', date: 'December 30, 2026', main: 'Vote on what comes next.', items: [
      'Vote on ideas, under Pause: give a thumbs up or a thumbs down to ideas for the game. You have only a few thumbs up, so pick the ones you want most.',
      'The same screen shows what’s planned and what’s already here. The list can change every Sunday.',
      'Votes send your thumbs and a random number for your phone, so each phone counts once. No name or email.'
    ] },
    { version: '1.7.0', date: 'December 29, 2026', main: 'Feedback has a plain Comment choice.', items: [
      'Under Feedback, choose Comment when it isn’t an idea, a problem or a question.'
    ] },
    { version: '1.6.1', date: 'December 29, 2026', main: 'A warning if your phone can’t save.', items: [
      'A warning shows if your phone can’t save. Before, you weren’t told.',
      'If a save is ever damaged, a copy is put aside and a message tells you.',
      'The feedback screen and Help now say that feedback includes a random number for your phone. It always did, and it isn’t your name or email.'
    ] },
    { version: '1.6.0', date: 'December 26, 2026', main: 'A clear message shows while a room connects.', items: [
      'Starting or joining a room, sending feedback and checking for updates show a message until they’re finished.',
      'A message covers the screen until it’s finished, so an extra tap can’t do anything by mistake. Then it tells you what happened.'
    ] },
    { version: '1.5.2', date: 'December 26, 2026', main: 'Our other apps are easier to find.', items: [
      'More of our apps is now its own choice in the menu. It opens the list of all our apps.',
      'Credits is now called About this app. It still shows who made it.'
    ] },
    { version: '1.5.1', date: 'December 26, 2026', main: 'A clearer read aloud button.', items: [
      'The read aloud button is now a letter A with sound waves, so it doesn\u2019t look like a volume switch.'
    ] },
    { version: '1.5.0', date: 'December 26, 2026', main: 'Play with friends, if you like, with a room code.', items: [
      'Play with friends: share a short code and everyone gets the same puzzle on their own device. It’s optional, and it’s under Pause.',
      'Everyone picks their own level, so a beginner on Mini can play alongside an expert on Hard.',
      'Together shows only who has finished. Friendly race also shows how far along everyone is, and anyone can keep theirs private.',
      'Your own puzzles stay just as you left them.'
    ] },
    { version: '1.4.0', date: 'December 26, 2026', main: 'A Fantastic theme, sharing, backups and star ratings.', items: [
      'Fantastic, a new color theme with rainbow bunting.',
      'Send feedback or a star rating from the speech bubble at the top. No name or email needed.',
      'Share the game with a link or a code to scan, and share your result when you finish a puzzle.',
      'Save a backup of your puzzles, times and settings, and bring it back on any phone. It’s in Settings, under Pause.',
      'Help has a search box and fits on one screen.',
      'Any screen can read itself aloud, and Settings can speak each square and number as you play.',
      'Credits, with a link to all of our apps.',
      'The update message now shows which version you have and which one is ready.'
    ] },
    { version: '1.3.0', date: 'December 25, 2026', items: [
      'Moving in: if you played the older version on Claude, its new “We’ve moved” button brings your puzzles, best times and settings here.'
    ] },
    { version: '1.2.0', date: 'December 25, 2026', items: [
      'Install setup: step-by-step help for putting the game on your Android phone, iPhone, iPad or computer. Find it under Pause or Help.',
      'On phones that allow it, one tap installs the game.',
      'Help now explains how updates work.'
    ] },
    { version: '1.1.0', date: 'December 25, 2026', items: [
      'New Mini level: a quick 6 by 6 puzzle that uses only the numbers 1 to 6, with big, easy-to-tap squares.',
      'Mini keeps its own puzzle, best time and solved count, just like the other levels.'
    ] },
    { version: '1.0.0', date: 'December 25, 2026', items: [
      'Huzzah Sudoku has its own home on the web. Install it on your phone and play without a signal.',
      'As many puzzles as you like in Easy, Medium and Hard, with notes, hints and undo.',
      'Six color themes, light or dark, four number sizes and five fonts.',
      'Trumpets and a cheering crowd when you finish a puzzle.'
    ] }
  ]
};
