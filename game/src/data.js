// Lanternfall content definitions: cards, enemies, relics and events.
// Effects are small data objects interpreted by engine.js (dmg, block, draw,
// energy, vuln, weak, burn, str, heal, exhaust, power). `up` overrides a card
// when it is upgraded at a rest site.

export const CARDS = {
  // ---- starter deck ----
  jab:      { name: 'Ember Jab', cost: 1, type: 'attack', rarity: 'starter', art: 'flame',
              text: 'Deal <b>7</b> damage.', fx: { dmg: 7 },
              up: { fx: { dmg: 10 }, text: 'Deal <b>10</b> damage.' } },
  guard:    { name: 'Cinder Guard', cost: 1, type: 'skill', rarity: 'starter', art: 'shield',
              text: 'Gain <b>6</b> Block.', fx: { block: 6 },
              up: { fx: { block: 9 }, text: 'Gain <b>9</b> Block.' } },
  swing:    { name: 'Lantern Swing', cost: 2, type: 'attack', rarity: 'starter', art: 'lantern',
              text: 'Deal <b>11</b> damage. Draw <b>1</b> card.', fx: { dmg: 11, draw: 1 },
              up: { fx: { dmg: 15, draw: 1 }, text: 'Deal <b>15</b> damage. Draw <b>1</b> card.' } },

  // ---- common ----
  twins:    { name: 'Twin Sparks', cost: 1, type: 'attack', rarity: 'common', art: 'sparks',
              text: 'Deal <b>4</b> damage <b>twice</b>.', fx: { dmg: 4, hits: 2 },
              up: { fx: { dmg: 6, hits: 2 }, text: 'Deal <b>6</b> damage <b>twice</b>.' } },
  heavywick:{ name: 'Heavy Wick', cost: 2, type: 'attack', rarity: 'common', art: 'hammer',
              text: 'Deal <b>15</b> damage.', fx: { dmg: 15 },
              up: { fx: { dmg: 20 }, text: 'Deal <b>20</b> damage.' } },
  sweep:    { name: 'Sweeping Flame', cost: 1, type: 'attack', rarity: 'common', art: 'wave',
              text: 'Deal <b>7</b> damage to <b>ALL</b> enemies.', fx: { dmg: 7, all: true },
              up: { fx: { dmg: 10, all: true }, text: 'Deal <b>10</b> damage to <b>ALL</b> enemies.' } },
  kindling: { name: 'Kindling Strike', cost: 0, type: 'attack', rarity: 'common', art: 'twig',
              text: 'Deal <b>4</b> damage.', fx: { dmg: 4 },
              up: { fx: { dmg: 7 }, text: 'Deal <b>7</b> damage.' } },
  bellows:  { name: 'Bellows', cost: 1, type: 'skill', rarity: 'common', art: 'bellows',
              text: 'Draw <b>2</b> cards.', fx: { draw: 2 },
              up: { fx: { draw: 3 }, text: 'Draw <b>3</b> cards.' } },
  sootveil: { name: 'Soot Veil', cost: 1, type: 'skill', rarity: 'common', art: 'veil',
              text: 'Gain <b>7</b> Block. Apply <b>1 Weak</b> to ALL enemies.',
              fx: { block: 7, weakAll: 1 },
              up: { fx: { block: 10, weakAll: 1 }, text: 'Gain <b>10</b> Block. Apply <b>1 Weak</b> to ALL enemies.' } },
  steady:   { name: 'Steady Hand', cost: 0, type: 'skill', rarity: 'common', art: 'hand',
              text: 'Gain <b>1</b> Energy. Draw <b>1</b> card. Exhaust.', fx: { energy: 1, draw: 1, exhaust: true },
              up: { fx: { energy: 1, draw: 2, exhaust: true }, text: 'Gain <b>1</b> Energy. Draw <b>2</b> cards. Exhaust.' } },
  crack:    { name: 'Crack the Shell', cost: 1, type: 'attack', rarity: 'common', art: 'crack',
              text: 'Deal <b>5</b> damage. Apply <b>2 Vulnerable</b>.', fx: { dmg: 5, vuln: 2 },
              up: { fx: { dmg: 8, vuln: 3 }, text: 'Deal <b>8</b> damage. Apply <b>3 Vulnerable</b>.' } },

  // ---- uncommon ----
  pyrebrand:{ name: 'Pyre Brand', cost: 1, type: 'attack', rarity: 'uncommon', art: 'brand',
              text: 'Deal <b>8</b> damage. Apply <b>3 Burn</b>.', fx: { dmg: 8, burn: 3 },
              up: { fx: { dmg: 11, burn: 4 }, text: 'Deal <b>11</b> damage. Apply <b>4 Burn</b>.' } },
  chimney:  { name: 'Glass Chimney', cost: 1, type: 'skill', rarity: 'uncommon', art: 'chimney',
              text: 'Gain <b>9</b> Block. Draw <b>1</b> card.', fx: { block: 9, draw: 1 },
              up: { fx: { block: 13, draw: 1 }, text: 'Gain <b>13</b> Block. Draw <b>1</b> card.' } },
  stoke:    { name: 'Stoke the Fire', cost: 1, type: 'power', rarity: 'uncommon', art: 'stoke',
              text: 'Gain <b>2 Strength</b>.', fx: { str: 2 },
              up: { fx: { str: 3 }, text: 'Gain <b>3 Strength</b>.' } },
  adrenal:  { name: 'Adrenal Wick', cost: 0, type: 'skill', rarity: 'uncommon', art: 'bolt',
              text: 'Gain <b>2</b> Energy. Exhaust.', fx: { energy: 2, exhaust: true },
              up: { fx: { energy: 3, exhaust: true }, text: 'Gain <b>3</b> Energy. Exhaust.' } },
  cauterize:{ name: 'Cauterize', cost: 1, type: 'skill', rarity: 'uncommon', art: 'cross',
              text: 'Heal <b>6</b> HP. Exhaust.', fx: { heal: 6, exhaust: true },
              up: { fx: { heal: 10, exhaust: true }, text: 'Heal <b>10</b> HP. Exhaust.' } },
  mirror:   { name: 'Mirror Polish', cost: 1, type: 'skill', rarity: 'uncommon', art: 'mirror',
              text: '<b>Double</b> your Block.', fx: { doubleBlock: true },
              up: { cost: 0, fx: { doubleBlock: true }, text: '<b>Double</b> your Block.' } },
  ricochet: { name: 'Ricochet Ember', cost: 1, type: 'attack', rarity: 'uncommon', art: 'ricochet',
              text: 'Deal <b>5</b> damage to a <b>random</b> enemy <b>3</b> times.',
              fx: { dmg: 5, hits: 3, random: true },
              up: { fx: { dmg: 7, hits: 3, random: true }, text: 'Deal <b>7</b> damage to a <b>random</b> enemy <b>3</b> times.' } },
  thicksmoke:{ name: 'Thick Smoke', cost: 2, type: 'skill', rarity: 'uncommon', art: 'smoke',
              text: 'Gain <b>13</b> Block. Apply <b>1 Weak</b> to ALL enemies.',
              fx: { block: 13, weakAll: 1 },
              up: { fx: { block: 17, weakAll: 2 }, text: 'Gain <b>17</b> Block. Apply <b>2 Weak</b> to ALL enemies.' } },
  oilfire:  { name: 'Oil and Fire', cost: 1, type: 'attack', rarity: 'uncommon', art: 'oil',
              text: 'Deal <b>6</b> damage. Gain <b>1</b> Energy if the enemy is Burning.',
              fx: { dmg: 6, energyIfBurn: 1 },
              up: { fx: { dmg: 9, energyIfBurn: 1 }, text: 'Deal <b>9</b> damage. Gain <b>1</b> Energy if the enemy is Burning.' } },

  // ---- rare ----
  dawnbreak:{ name: 'Dawnbreak', cost: 3, type: 'attack', rarity: 'rare', art: 'sun',
              text: 'Deal <b>26</b> damage to <b>ALL</b> enemies. Exhaust.',
              fx: { dmg: 26, all: true, exhaust: true },
              up: { fx: { dmg: 34, all: true, exhaust: true }, text: 'Deal <b>34</b> damage to <b>ALL</b> enemies. Exhaust.' } },
  eternal:  { name: 'Eternal Flame', cost: 2, type: 'power', rarity: 'rare', art: 'eternal',
              text: 'At the start of your turn, gain <b>1</b> Energy and draw <b>1</b> card.',
              fx: { power: 'eternal' },
              up: { cost: 1, fx: { power: 'eternal' }, text: 'At the start of your turn, gain <b>1</b> Energy and draw <b>1</b> card.' } },
  phoenix:  { name: 'Phoenix Heart', cost: 2, type: 'power', rarity: 'rare', art: 'phoenix',
              text: 'At the start of your turn, heal <b>3</b> HP and gain <b>1 Strength</b>.',
              fx: { power: 'phoenix' },
              up: { cost: 1, fx: { power: 'phoenix' }, text: 'At the start of your turn, heal <b>3</b> HP and gain <b>1 Strength</b>.' } },
  conflag:  { name: 'Grand Conflagration', cost: 2, type: 'attack', rarity: 'rare', art: 'conflag',
              text: 'Deal <b>10</b> damage, plus <b>3</b> for each Burn on the enemy.',
              fx: { dmg: 10, dmgPerBurn: 3 },
              up: { fx: { dmg: 14, dmgPerBurn: 4 }, text: 'Deal <b>14</b> damage, plus <b>4</b> for each Burn on the enemy.' } },
  sunrise:  { name: 'Second Sunrise', cost: 1, type: 'skill', rarity: 'rare', art: 'sunrise',
              text: 'Shuffle your discard pile into your deck. Draw <b>3</b> cards. Exhaust.',
              fx: { shuffleDraw: 3, exhaust: true },
              up: { fx: { shuffleDraw: 4, exhaust: true }, text: 'Shuffle your discard pile into your deck. Draw <b>4</b> cards. Exhaust.' } },
};

export const STARTER_DECK = ['jab','jab','jab','jab','jab','guard','guard','guard','guard','swing'];
export const REWARD_POOL = Object.keys(CARDS).filter(id => CARDS[id].rarity !== 'starter');

// Enemy intent moves: attack (dmg x hits), defend (block), buff (str),
// debuff (vuln/weak, optional dmg), summon (adds a moth).
export const ENEMIES = {
  moth:   { name: 'Drowned Moth', hp: [21, 26], art: 'moth',
            moves: [ { kind: 'attack', dmg: 5 }, { kind: 'defend', block: 7 },
                     { kind: 'attack', dmg: 3, hits: 2 } ] },
  husk:   { name: 'Rust Husk', hp: [30, 35], art: 'husk',
            moves: [ { kind: 'attack', dmg: 8 }, { kind: 'buff', str: 2 },
                     { kind: 'attack', dmg: 10 } ] },
  wraith: { name: 'Tide Wraith', hp: [27, 32], art: 'wraith',
            moves: [ { kind: 'debuff', dmg: 4, weak: 1 }, { kind: 'attack', dmg: 7 },
                     { kind: 'attack', dmg: 11 } ] },
  acolyte:{ name: 'Bell Acolyte', hp: [32, 38], art: 'acolyte',
            moves: [ { kind: 'debuff', dmg: 4, vuln: 1 }, { kind: 'attack', dmg: 8 },
                     { kind: 'defend', block: 10 } ] },
  golem:  { name: 'Candle Golem', hp: [44, 50], art: 'golem',
            moves: [ { kind: 'attack', dmg: 11 }, { kind: 'defend', block: 12, str: 1 },
                     { kind: 'attack', dmg: 6, hits: 2 } ] },
  knight: { name: 'The Gloam Knight', hp: [80, 80], art: 'knight', elite: true,
            moves: [ { kind: 'attack', dmg: 14 }, { kind: 'defend', block: 14, str: 2 },
                     { kind: 'attack', dmg: 8, hits: 2 }, { kind: 'debuff', dmg: 6, vuln: 1 } ] },
  sister: { name: 'Sister of Soot', hp: [70, 70], art: 'sister', elite: true,
            moves: [ { kind: 'debuff', dmg: 5, weak: 1, vuln: 1 }, { kind: 'attack', dmg: 3, hits: 3 },
                     { kind: 'buff', str: 3 }, { kind: 'attack', dmg: 13 } ] },
  bell:   { name: 'The Drowned Bell', hp: [140, 140], art: 'bell', boss: true,
            moves: [ { kind: 'debuff', dmg: 10, vuln: 1 }, { kind: 'summon' },
                     { kind: 'attack', dmg: 8, hits: 2 }, { kind: 'defend', block: 16, str: 2 },
                     { kind: 'attack', dmg: 17 } ] },
};

// Encounter tables by act depth (floor 1..11); boss is floor 12.
export function encounterFor(floor, rng) {
  const pick = arr => arr[Math.floor(rng() * arr.length)];
  if (floor <= 2) return pick([['moth'], ['moth', 'moth'], ['husk'], ['wraith']]);
  if (floor <= 5) return pick([['husk', 'moth'], ['acolyte'], ['wraith', 'moth'], ['golem'], ['husk', 'wraith']]);
  if (floor <= 8) return pick([['acolyte', 'moth'], ['golem', 'moth'], ['wraith', 'wraith'], ['acolyte', 'husk'], ['golem']]);
  return pick([['golem', 'acolyte'], ['husk', 'husk', 'moth'], ['acolyte', 'wraith'], ['golem', 'wraith']]);
}

export const RELICS = {
  brasswick: { name: 'Brass Wick', art: 'wick', text: 'Start each combat with <b>+1 Energy</b> on your first turn.' },
  mothjar:   { name: 'Moth Jar', art: 'jar', text: 'Draw <b>1</b> extra card each turn.' },
  ironbell:  { name: 'Iron Bell', art: 'bell', text: 'Gain <b>3 Block</b> at the start of your turn.' },
  emberheart:{ name: 'Ember Heart', art: 'heart', text: 'Gain <b>+12 Max HP</b> and heal 12.' },
  oilflask:  { name: 'Oil Flask', art: 'flask', text: 'Your first Attack each combat deals <b>+5</b> damage.' },
  glasslens: { name: 'Glass Lens', art: 'lens', text: 'Enemies start combat with <b>1 Vulnerable</b>.' },
  sootcloak: { name: 'Soot Cloak', art: 'cloak', text: 'The first time you are hit each turn, take <b>4 less</b> damage.' },
  luckyflint:{ name: 'Lucky Flint', art: 'flint', text: 'Shop prices are <b>25% lower</b>. Gain <b>+8 Gold</b> after each battle.' },
  wardrum:   { name: 'War Drum', art: 'drum', text: 'Start each combat with <b>1 Strength</b>.' },
  phoenixash:{ name: 'Phoenix Ash', art: 'ash', text: 'The first time you would die, revive at <b>half HP</b> instead.' },
};

export const EVENTS = [
  { id: 'shrine', title: 'The Flooded Shrine', art: 'shrine',
    text: 'Waist-deep in black water stands a shrine to a saint of lost sailors. '
        + 'Its offering bowl still glitters, untouched by the tide.',
    choices: [
      { label: 'Pray at the shrine', sub: 'Heal 14 HP', fx: { heal: 14 } },
      { label: 'Take the offering', sub: 'Gain a relic, lose 8 HP', fx: { relic: true, hpLoss: 8 } },
      { label: 'Wade on', sub: 'Nothing happens', fx: {} },
    ] },
  { id: 'tollkeeper', title: 'The Tollkeeper', art: 'toll',
    text: 'A hooded figure rows out of the dark and holds out a brass scale. '
        + '"Every climb pays its toll, lamplighter. Coin, card, or courage."',
    choices: [
      { label: 'Pay 40 Gold', sub: 'Remove a card from your deck', fx: { gold: -40, removeCard: true }, needGold: 40 },
      { label: 'Refuse the toll', sub: 'Fight the Tollkeeper (elite)', fx: { fightElite: true } },
      { label: 'Row past in silence', sub: 'Lose 5 HP to the cold', fx: { hpLoss: 5 } },
    ] },
  { id: 'mirrorpool', title: 'The Mirror Pool', art: 'pool',
    text: 'The water here is perfectly still, and your reflection is holding '
        + 'a card you do not remember owning. It smiles and offers a trade.',
    choices: [
      { label: 'Accept the reflection', sub: 'Duplicate a card in your deck', fx: { duplicateCard: true } },
      { label: 'Shatter the surface', sub: 'Gain 70 Gold, lose 6 HP', fx: { gold: 70, hpLoss: 6 } },
      { label: 'Look away', sub: 'Nothing happens', fx: {} },
    ] },
  { id: 'golem', title: 'The Sleeping Golem', art: 'sleepgolem',
    text: 'A candle golem sleeps across the stair, its wick long cold. '
        + 'Something bright is clutched in its stone fingers.',
    choices: [
      { label: 'Pry it loose', sub: 'Gain a relic — it may wake', fx: { relic: true, wakeChance: 0.5 } },
      { label: 'Slip past quietly', sub: 'Heal 6 HP', fx: { heal: 6 } },
    ] },
];
