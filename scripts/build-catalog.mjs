import fs from 'fs';
import path from 'path';

const gamesDir = path.resolve('public/games');
const outDir = path.resolve('public/data');
const outFile = path.join(outDir, 'games.json');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

function decodeHtml(str) {
  return (str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

let existingById = new Map();
let existingVersion = '1.0';
if (fs.existsSync(outFile)) {
  try {
    const existing = JSON.parse(fs.readFileSync(outFile, 'utf8'));
    if (existing.version) existingVersion = existing.version;
    if (Array.isArray(existing.games)) {
      for (const entry of existing.games) {
        if (entry && entry.id) {
          existingById.set(entry.id, entry);
        }
      }
    }
  } catch {
    // Ignore malformed existing catalog and rebuild from launchers
  }
}

const files = fs.existsSync(gamesDir) ? fs.readdirSync(gamesDir) : [];

const games = files
  .filter((f) => f.endsWith('.html') && f !== 'index.html' && !f.endsWith('-embed.html'))
  .sort()
  .map((file) => {
    const fullPath = path.join(gamesDir, file);
    let html = fs.readFileSync(fullPath, 'utf8');

    // Keep relative ./ paths inside launcher HTML so static sub-path hosts resolve cleanly
    const fixedHtml = html
      .replace(/(["'])\/games\//gi, '$1./')
      .replace(/\/games\/launcher\.css/gi, './launcher.css')
      .replace(/\/games\/launcher\.js/gi, './launcher.js');

    if (fixedHtml !== html) {
      fs.writeFileSync(fullPath, fixedHtml, 'utf8');
      html = fixedHtml;
    }

    // Skip helper HTML files that are not game launchers
    if (!html.includes('initGameLauncher')) {
      return null;
    }

    const id = file.replace(/\.html$/i, '');
    const existingEntry = existingById.get(id);
    if (existingEntry) {
      return existingEntry;
    }

    const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const fallbackTitle = id
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    const title = decodeHtml(h1Match?.at(1) || titleMatch?.at(1)) || fallbackTitle;

    const iconImgMatch = html.match(/<div class=["']icon["']>[\s\S]*?<img[^>]+(?:src|data-src)=["']([^"']+)["']/i);
    const anyImgMatch = html.match(/<img[^>]+(?:src|data-src)=["'](https?:\/\/[^"']+)["']/i);
    const localJpg = path.resolve(`public/images/${id}.jpg`);
    const localPng = path.resolve(`public/images/${id}.png`);
    const thumbnail =
      iconImgMatch?.at(1) ||
      anyImgMatch?.at(1) ||
      (fs.existsSync(localJpg)
        ? `./images/${id}.jpg`
        : fs.existsSync(localPng)
        ? `./images/${id}.png`
        : '');

    const kickerMatch = html.match(/<div class=["']title-kicker["']>([\s\S]*?)<\/div>/i);
    const kickerParts = decodeHtml(kickerMatch?.at(1) || '')
      .split('·')
      .map((s) => s.trim())
      .filter(Boolean);
    const category = kickerParts[0] || 'Arcade';
    const players = kickerParts[1] || '1 Player';
    const difficulty = kickerParts[2] || 'Arcade';

    const descMatch = html.match(/<p class=["']desc["']>([\s\S]*?)<\/p>/i);
    const description =
      decodeHtml(descMatch?.at(1)) || `Play ${title} directly in your browser.`;

    const miniParagraphs = [...html.matchAll(/<div class=["']card-mini["']>[\s\S]*?<p>([\s\S]*?)<\/p>/gi)];
    const tip =
      decodeHtml(miniParagraphs.at(0)?.at(1)) ||
      'Click inside the game once it opens to focus keyboard and mouse input.';
    const note =
      decodeHtml(miniParagraphs.at(1)?.at(1)) ||
      'First load can take a few moments on lower-end devices.';

    const launchPath = `./games/${file}`;

    return {
      id,
      title,
      category,
      players,
      difficulty,
      featured: false,
      imageFit: 'contain',
      description,
      tip,
      note,
      controls: [
        { key: 'WASD / Arrows', action: 'Move' },
        { key: 'Mouse / Space', action: 'Interact / Action' },
      ],
      thumbnail,
      iframeHtml: `<iframe src="${launchPath}" title="${title}" allow="fullscreen; autoplay; encrypted-media; pointer-lock; gamepad" loading="eager"></iframe>`,
      iframe: {
        src: launchPath,
        title,
        allow: 'fullscreen; autoplay; encrypted-media; pointer-lock; gamepad',
      },
    };
  })
  .filter(Boolean)
  .sort((a, b) => a.title.localeCompare(b.title));

const payload = JSON.stringify({ version: existingVersion, games }, null, 2) + '\n';
fs.writeFileSync(outFile, payload, 'utf8');
const srcCatalogDir = path.resolve('src/catalog');
if (!fs.existsSync(srcCatalogDir)) {
  fs.mkdirSync(srcCatalogDir, { recursive: true });
}
fs.writeFileSync(
  path.join(srcCatalogDir, 'gamesCatalog.js'),
  `const gamesCatalog = ${payload.trim()};\n\nexport default gamesCatalog;\n`,
  'utf8'
);
console.log(`Synced ${games.length} games cleanly.`);
