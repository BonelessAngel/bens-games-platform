// Spiele, die aus eigenen Repos in die Plattform übernommen werden (scripts/import-game.mjs).

export const GAMES = {
  'nova-bastion': {
    // Ausgabe von Webseite-bauen.ps1 im Nova-Bastion-Repo
    buildDir: 'Webseite',
    // Quelle des Service Workers; der Build schreibt nur den Cache-Zeitstempel hinein
    serviceWorker: 'Webseite/sw.js',
    files: [
      'index.html', 'manifest.webmanifest', 'sw.js', 'icon-180.png', 'icon-192.png', 'icon-512.png',
      // Selbst gehostete Schriften (SIL OFL 1.1) samt Lizenztexten
      'PressStart2P-Regular-latin.woff2', 'VT323-Regular-latin.woff2', 'PressStart2P-OFL.txt', 'VT323-OFL.txt',
      // Namen und Symbole der Erfolge für „Mein Konto“ und das Spielerprofil (ab v1.6.0)
      'achievements.json',
    ],
    // Liegt im Build-Ordner, wird aber nicht gebraucht (Netlify-Einstellungen der alten Seite).
    ignore: ['_headers'],
  },
  'royal-blocks': {
    buildDir: 'dist',
    // Der Service Worker wird aus src/sw.js erzeugt und ist deshalb nicht direkt mit dem Tag vergleichbar.
    // Neu bauen: Der reproduzierbare Build ist damit selbst die geprüfte Quelle für den Import.
    buildCommand: ['npm', 'run', 'build'],
    libraryIcon: 'src/icon-512.png',
    files: [
      'index.html', 'style.css', 'main.js', 'game.js', 'poker.js', 'pieces.js', 'audio.js', 'fx.js',
      'storage.js', 'progress.js', 'scratch.js', 'platform.js', 'shop.js', 'casino.js', 'manifest.webmanifest', 'sw.js',
      'icon-180.png', 'icon-192.png', 'icon-512.png',
      // Namen und Symbole der Erfolge (ab v1.6.0)
      'achievements.json',
    ],
  },
  'drei-fronten': {
    buildDir: 'dist',
    // Reproduzierbarer Build wie bei Royal Blocks.
    buildCommand: ['npm', 'run', 'build'],
    files: [
      'index.html', 'style.css', 'main.js', 'platform.js', 'engine.js', 'bot.js', 'cards.js', 'decks.js', 'collection.js',
      'opponents.js', 'campaign.js', 'achievements.js', 'audio.js', 'fx.js', 'tutorial.js', 'online.js',
      'manifest.webmanifest', 'sw.js', 'icon.svg',
      'rueckseite.webp',
      // Namen und Symbole der Erfolge für „Mein Konto“ und das Spielerprofil
      'achievements.json',
    ],
    // Ganze Bild-Ordner: alle Dateien darin werden übernommen (Kartenbilder, Fronten, Gegner, Umgebung, Symbole).
    directories: ['karten', 'fronten', 'gegner', 'umgebung', 'symbole'],
  },
  schach: {
    buildDir: 'dist',
    // Reproduzierbarer Build; das Spiel hat keine Bibliotheken und keine Bilddateien.
    buildCommand: ['npm', 'run', 'build'],
    files: [
      'index.html', 'engine.js', 'coach.js', 'net.js', 'puzzles.js', 'app.js',
      'manifest.webmanifest', 'sw.js', 'icon.svg',
    ],
  },
};

/**
 * Alle Dateien eines Spiels: die feste Liste (files) plus alles in den ganzen Ordnern (directories).
 * @param {(directory: string) => string[]} listDirectory Dateinamen in einem Ordner des Builds
 */
export function gameFiles(game, listDirectory) {
  const nested = (game.directories ?? []).flatMap((directory) => listDirectory(directory).map((name) => `${directory}/${name}`));
  return [...game.files, ...nested.sort()];
}

/**
 * Dateien im Build-Ordner, die weder übernommen noch ausdrücklich ignoriert werden.
 * Solche Dateien sind fast immer neu im Spiel und würden auf der Webseite fehlen – der Import bricht dann ab.
 * @param {string[]} buildFiles Dateinamen im Build-Ordner
 */
export function unlistedFiles(game, buildFiles) {
  const known = new Set([...game.files, ...(game.ignore ?? [])]);
  const inDirectory = (file) => (game.directories ?? []).some((directory) => file.startsWith(`${directory}/`));
  return buildFiles.filter((file) => !known.has(file) && !inDirectory(file)).sort();
}

// Externe Quellen, die IP-Adressen der Besucher an Dritte weitergeben (z. B. Google Fonts), sind in Spielen nicht erlaubt.
export const FORBIDDEN_HOSTS = /https?:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|www\.google-analytics\.com|www\.googletagmanager\.com)/;

// Entfernt den Build-Zeitstempel, damit gebauter und getaggter Service Worker vergleichbar sind.
export function normalizeServiceWorker(source) {
  return source.replace(/var CACHE='nova-bastion-[^']*';/, "var CACHE='nova-bastion-';").replace(/\r\n/g, '\n').trim();
}
