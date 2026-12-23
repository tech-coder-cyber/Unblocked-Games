const SEARCH_ALIASES = [
  ['gta', 'grand theft auto'],
  ['gta 3', 'gta iii', 'grand theft auto 3', 'grand theft auto iii'],
  ['gta 4', 'gta iv', 'grand theft auto 4', 'grand theft auto iv'],
  ['gta 5', 'gta v', 'grand theft auto 5', 'grand theft auto v'],
  ['gta sa', 'gta san andreas', 'san andreas', 'grand theft auto san andreas'],
  ['iii', '3'],
  ['pvz', 'plants vs zombies', 'plants vs. zombies'],
  ['fnaf', "five nights at freddy's", 'five nights at freddys'],
  ['mc', 'minecraft', 'eaglercraft'],
  ['sm64', 'super mario 64'],
  ['sm63', 'super mario 63'],
  ['wbwwb', 'we become what we behold'],
  ['cs', 'counter strike', 'counter-strike'],
  ['cod', 'call of duty'],
  ['mw', 'modern warfare'],
  ['mw2', 'modern warfare 2'],
  ['mw3', 'modern warfare 3'],
];

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchesGameSearch(game, rawQuery) {
  const q = normalizeText(rawQuery);
  if (!q) return true;

  const haystack = normalizeText(
    `${game.title || ''} ${game.category || ''} ${game.description || ''} ${game.id || ''}`
  );

  if (haystack.includes(q)) return true;

  const rawLower = String(rawQuery || '').trim().toLowerCase();
  if (
    (game.title || '').toLowerCase().includes(rawLower) ||
    (game.category || '').toLowerCase().includes(rawLower) ||
    (game.description || '').toLowerCase().includes(rawLower)
  ) {
    return true;
  }

  for (const group of SEARCH_ALIASES) {
    const queryHitsGroup = group.some((alias) => q === alias || q.includes(alias));
    if (queryHitsGroup && group.some((alias) => haystack.includes(alias))) {
      return true;
    }
  }

  return false;
}
