// PROTOTYPE — the game's facts, shared by the variants. Wording comes from
// the trailer's on-screen captions (art/trailer/edit.py in the DungeonGate repo).

export const IMG = (name: string) => `/images/dungeongate/${name}.jpg`;
export const LOOP = "/images/dungeongate/domains-loop.mp4";

export const display = { fontFamily: "'Cinzel Decorative', serif" } as const;
export const serif = { fontFamily: "'Cinzel', serif" } as const;

export const TAGLINE = "A roguelite extraction ARPG";
export const SUBLINE = "Swords and sorcery · shared dungeons · five domains";

export type Domain = {
  key: string;
  name: string;
  blurb: string;
  boss: string;
  elite: string;
  minion: string;
  img: string;
  color: string;
};

export const DOMAINS: Domain[] = [
  { key: "fire", name: "Fire", blurb: "Rivers of lava", boss: "Infernal Lord", elite: "Cinder Knight", minion: "Ember Wraith", img: "fire-pack", color: "#f97316" },
  { key: "ice", name: "Ice", blurb: "Freezing pools and slick ground", boss: "Abyssal Leviathan", elite: "Frost Revenant", minion: "Tide Lurker", img: "ice", color: "#38bdf8" },
  { key: "lightning", name: "Lightning", blurb: "Canyons lit only by the storm", boss: "Storm Colossus", elite: "Arc Stalker", minion: "Spark Fiend", img: "lightning-naga", color: "#a78bfa" },
  { key: "earth", name: "Earth", blurb: "Hills, valleys and crevices", boss: "Deep Titan", elite: "Granite Brute", minion: "Stone Shambler", img: "earth", color: "#eab308" },
  { key: "life", name: "Life", blurb: "Roots, brooks and glowing spores", boss: "Verdant Horror", elite: "Plague Tender", minion: "Rot Sprite", img: "life", color: "#22c55e" },
];

export const LOOP_STEPS = [
  { title: "Town", line: "Every adventure begins in town", detail: "Trade with other players, forge at the Rune Forge, settle scores in the duel ring.", img: "town" },
  { title: "The Dungeon", line: "Steel, shield and sorcery", detail: "Four teams share every floor. Mine crystals for rune fragments, imbue them at the mana fonts, then unleash them.", img: "combat" },
  { title: "Extract", line: "Extract with your loot. Or descend deeper, for more", detail: "Fall, and what you carried is theirs to take. Only the safe pocket survives.", img: "descend" },
];
