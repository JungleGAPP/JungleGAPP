/**
 * Shared Constants
 * CDN URLs and configuration values used across the application
 */

// Current League of Legends patch version
export const PATCH_VERSION = '14.2.1';

/**
 * Image CDN URLs
 * Using CommunityDragon for reliability (no 403 errors)
 * Fallback to DDragon where appropriate
 */
export const CDN_URLS = {
  // CommunityDragon (Primary - More reliable, always up to date)
  communityDragon: {
    base: 'https://raw.communitydragon.org/latest',
    champion: (championName: string) =>
      `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/champion-icons/${getChampionId(championName)}.png`,
    championSquare: (championName: string) =>
      `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/champion-tiles/${getChampionId(championName)}/${getChampionId(championName)}000.jpg`,
    item: (itemId: number) =>
      `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/assets/items/icons2d/gp_ui_item_${itemId.toString().padStart(4, '0')}.png`,
    summonerSpell: (spellId: number) =>
      `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/data/spells/icons2d/summoner${getSpellName(spellId)}.png`,
    rankedCrest: (tier: string) =>
      `https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-static-assets/global/default/images/ranked-mini-crests/${tier.toLowerCase()}.svg`,
    profileIcon: (iconId: number) =>
      `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/profile-icons/${iconId}.jpg`,
  },

  // DDragon (Fallback - Simpler URLs but sometimes has 403 issues)
  ddragon: {
    base: `https://ddragon.leagueoflegends.com/cdn/${PATCH_VERSION}`,
    champion: (championName: string) =>
      `https://ddragon.leagueoflegends.com/cdn/${PATCH_VERSION}/img/champion/${championName}.png`,
    item: (itemId: number) =>
      `https://ddragon.leagueoflegends.com/cdn/${PATCH_VERSION}/img/item/${itemId}.png`,
    summonerSpell: (spellId: number) =>
      `https://ddragon.leagueoflegends.com/cdn/${PATCH_VERSION}/img/spell/${getSpellName(spellId)}.png`,
    profileIcon: (iconId: number) =>
      `https://ddragon.leagueoflegends.com/cdn/${PATCH_VERSION}/img/profileicon/${iconId}.png`,
  },
};

/**
 * Get champion ID from name for CommunityDragon URLs
 * CommunityDragon uses numeric IDs
 */
function getChampionId(championName: string): number {
  const championIds: Record<string, number> = {
    // A
    'Aatrox': 266, 'Ahri': 103, 'Akali': 84, 'Akshan': 166, 'Alistar': 12,
    'Amumu': 32, 'Anivia': 34, 'Annie': 1, 'Aphelios': 523, 'Ashe': 22,
    'AurelionSol': 136, 'Azir': 268,
    // B
    'Bard': 432, 'Belveth': 200, 'Blitzcrank': 53, 'Brand': 63, 'Braum': 201,
    'Briar': 233,
    // C
    'Caitlyn': 51, 'Camille': 164, 'Cassiopeia': 69, 'Chogath': 31, 'Corki': 42,
    // D
    'Darius': 122, 'Diana': 131, 'Draven': 119, 'DrMundo': 36,
    // E
    'Ekko': 245, 'Elise': 60, 'Evelynn': 28, 'Ezreal': 81,
    // F
    'Fiddlesticks': 9, 'Fiora': 114, 'Fizz': 105,
    // G
    'Galio': 3, 'Gangplank': 41, 'Garen': 86, 'Gnar': 150, 'Gragas': 79, 'Graves': 104, 'Gwen': 887,
    // H
    'Hecarim': 120, 'Heimerdinger': 74, 'Hwei': 910,
    // I
    'Illaoi': 420, 'Irelia': 39, 'Ivern': 427,
    // J
    'Janna': 40, 'JarvanIV': 59, 'Jax': 24, 'Jayce': 126, 'Jhin': 202, 'Jinx': 222,
    // K
    'Kaisa': 145, 'Kalista': 429, 'Karma': 43, 'Karthus': 30, 'Kassadin': 38,
    'Katarina': 55, 'Kayle': 10, 'Kayn': 141, 'Kennen': 85, 'Khazix': 121,
    'Kindred': 203, 'Kled': 240, 'KogMaw': 96, 'KSante': 897,
    // L
    'Leblanc': 7, 'LeeSin': 64, 'Leona': 89, 'Lillia': 876, 'Lissandra': 127,
    'Lucian': 236, 'Lulu': 117, 'Lux': 99,
    // M
    'Malphite': 54, 'Malzahar': 90, 'Maokai': 57, 'MasterYi': 11, 'Milio': 902,
    'MissFortune': 21, 'Mordekaiser': 82, 'Morgana': 25,
    // N
    'Naafiri': 950, 'Nami': 267, 'Nasus': 75, 'Nautilus': 111, 'Neeko': 518,
    'Nidalee': 76, 'Nilah': 895, 'Nocturne': 56, 'Nunu': 20,
    // O
    'Olaf': 2, 'Orianna': 61, 'Ornn': 516,
    // P
    'Pantheon': 80, 'Poppy': 78, 'Pyke': 555,
    // Q
    'Qiyana': 246, 'Quinn': 133,
    // R
    'Rakan': 497, 'Rammus': 33, 'RekSai': 421, 'Rell': 526, 'Renata': 888,
    'Renekton': 58, 'Rengar': 107, 'Riven': 92, 'Rumble': 68, 'Ryze': 13,
    // S
    'Samira': 360, 'Sejuani': 113, 'Senna': 235, 'Seraphine': 147, 'Sett': 875,
    'Shaco': 35, 'Shen': 98, 'Shyvana': 102, 'Singed': 27, 'Sion': 14,
    'Sivir': 15, 'Skarner': 72, 'Smolder': 901, 'Sona': 37, 'Soraka': 16,
    'Swain': 50, 'Sylas': 517, 'Syndra': 134,
    // T
    'TahmKench': 223, 'Taliyah': 163, 'Talon': 91, 'Taric': 44, 'Teemo': 17,
    'Thresh': 412, 'Tristana': 18, 'Trundle': 48, 'Tryndamere': 23,
    'TwistedFate': 4, 'Twitch': 29,
    // U
    'Udyr': 77, 'Urgot': 6,
    // V
    'Varus': 110, 'Vayne': 67, 'Veigar': 45, 'Velkoz': 161, 'Vex': 711,
    'Vi': 254, 'Viego': 234, 'Viktor': 112, 'Vladimir': 8, 'Volibear': 106,
    // W
    'Warwick': 19, 'Wukong': 62,
    // X
    'Xayah': 498, 'Xerath': 101, 'XinZhao': 5,
    // Y
    'Yasuo': 157, 'Yone': 777, 'Yorick': 83, 'Yuumi': 350,
    // Z
    'Zac': 154, 'Zed': 238, 'Zeri': 221, 'Ziggs': 115, 'Zilean': 26,
    'Zoe': 142, 'Zyra': 143,
  };

  return championIds[championName] || 1; // Default to Annie if not found
}

/**
 * Get summoner spell name from ID
 */
function getSpellName(spellId: number): string {
  const spellNames: Record<number, string> = {
    1: 'boost', // Cleanse
    3: 'exhaust',
    4: 'flash',
    6: 'haste', // Ghost
    7: 'heal',
    11: 'smite',
    12: 'teleport',
    13: 'mana', // Clarity
    14: 'dot', // Ignite
    21: 'barrier',
    30: 'poroRecall', // ARAM only
    31: 'poroThrow', // ARAM only
    32: 'mark', // Snowball (ARAM)
    39: 'ultra_rapid_fire_cannon', // URF
    54: 'placeholder', // Placeholder
    55: 'placeholder_and_attack_smite', // Placeholder
  };

  return spellNames[spellId] || 'flash';
}

/**
 * Primary image getters (using CommunityDragon for reliability)
 */
export function getChampionImage(championName: string): string {
  return CDN_URLS.communityDragon.champion(championName);
}

export function getChampionSquareImage(championName: string): string {
  return CDN_URLS.communityDragon.championSquare(championName);
}

export function getItemImage(itemId: number): string {
  // Use DDragon for items as it's simpler and more reliable for items
  return CDN_URLS.ddragon.item(itemId);
}

export function getSummonerSpellImage(spellId: number): string {
  return CDN_URLS.ddragon.summonerSpell(spellId);
}

export function getRankedCrestImage(tier: string): string {
  return CDN_URLS.communityDragon.rankedCrest(tier);
}

export function getProfileIconImage(iconId: number): string {
  return CDN_URLS.communityDragon.profileIcon(iconId);
}

/**
 * API Rate Limits (from CLAUDE.md)
 */
export const RATE_LIMITS = {
  development: {
    perSecond: 20,
    per2Minutes: 100,
  },
  production: {
    per10Seconds: 3000,
    per2Minutes: 180000,
  },
};

/**
 * Region mappings
 */
export const REGIONS = {
  NA1: 'North America',
  EUW1: 'Europe West',
  EUN1: 'Europe Nordic & East',
  KR: 'Korea',
  BR1: 'Brazil',
  LA1: 'Latin America North',
  LA2: 'Latin America South',
  OC1: 'Oceania',
  RU: 'Russia',
  TR1: 'Turkey',
  JP1: 'Japan',
};

/**
 * Queue IDs
 */
export const QUEUE_IDS = {
  420: 'Ranked Solo/Duo',
  440: 'Ranked Flex',
  450: 'ARAM',
  400: 'Normal Draft',
  430: 'Normal Blind',
  900: 'URF',
};
