// Lanternfall engine: seeded RNG, run state, tower map generation and the
// turn-based card combat rules. Pure logic — the UI drives animation through
// the hooks object (damage numbers, sounds) passed into each action.

import { CARDS, ENEMIES, RELICS, STARTER_DECK, REWARD_POOL, encounterFor } from './data.js';

// ---------- seeded random ----------
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const randInt = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
export function shuffle(rng, arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];

// ---------- cards ----------
let uidSeq = 1;
export const makeCard = (id, up = false) => ({ uid: uidSeq++, id, up });
export function cardDef(inst) {
  const base = CARDS[inst.id];
  if (!inst.up || !base.up) return base;
  return { ...base, cost: base.up.cost ?? base.cost, fx: base.up.fx, text: base.up.text };
}
export const cardName = inst => CARDS[inst.id].name + (inst.up ? '+' : '');
export function isTargeted(inst) {
  const fx = cardDef(inst).fx;
  return !!fx.dmg && !fx.all && !fx.random;
}

// ---------- run state ----------
export function newRun(seed) {
  const rng = makeRng(seed);
  const run = {
    seed, rng,
    hp: 80, maxHp: 80, gold: 99,
    deck: STARTER_DECK.map(id => makeCard(id)),
    relics: [],
    floor: 0, posId: null, visited: new Set(),
    map: null, over: false, won: false,
    stats: { kills: 0, cardsPlayed: 0, turns: 0, goldEarned: 0 },
    ashUsed: false,
  };
  run.map = genMap(rng);
  return run;
}
export const hasRelic = (run, id) => run.relics.includes(id);
export function gainRelic(run, id) {
  if (!id || hasRelic(run, id)) return false;
  run.relics.push(id);
  if (id === 'emberheart') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
  return true;
}
export function rollRelic(run) {
  const pool = Object.keys(RELICS).filter(id => !hasRelic(run, id));
  return pool.length ? pick(run.rng, pool) : null;
}
export function healPlayer(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

// ---------- tower map: 11 floors of rooms, then the boss ----------
const MAP_COLS = 7;
export const nodeX = col => 170 + col * 128;
export const rowY = row => 638 - row * 44;

export function genMap(rng) {
  const rows = [];
  let idSeq = 0;
  let center = 3;
  for (let row = 0; row < 11; row++) {
    center = Math.max(2, Math.min(4, center + randInt(rng, -1, 1)));
    const count = row === 0 ? 3 : randInt(rng, 2, 4);
    const windowCols = [center - 2, center - 1, center, center + 1, center + 2]
      .filter(c => c >= 0 && c < MAP_COLS);
    const cols = shuffle(rng, windowCols).slice(0, count).sort((a, b) => a - b);
    const nodes = cols.map(col => ({
      id: idSeq++, row, col,
      x: nodeX(col) + randInt(rng, -24, 24),
      y: rowY(row) + randInt(rng, -7, 7),
      type: roomType(rng, row), next: [],
    }));
    // at most one elite and one shop per floor
    for (const special of ['elite', 'shop']) {
      let seen = false;
      for (const n of nodes) {
        if (n.type !== special) continue;
        if (seen) n.type = 'battle'; else seen = true;
      }
    }
    rows.push(nodes);
  }
  const boss = { id: idSeq++, row: 11, col: 3, x: nodeX(3), y: 146, type: 'boss', next: [] };
  for (let row = 0; row < 11; row++) {
    const above = row === 10 ? [boss] : rows[row + 1];
    for (const node of rows[row]) {
      const sorted = [...above].sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      const near = sorted.filter(n => Math.abs(n.col - node.col) <= 2);
      const targets = near.length ? near.slice(0, rng() < 0.55 ? 2 : 1) : [sorted[0]];
      node.next = [...new Set(targets.map(n => n.id))];
    }
    for (const up of above) { // every room above must be reachable
      if (!rows[row].some(n => n.next.includes(up.id))) {
        const nearest = [...rows[row]].sort((a, b) => Math.abs(a.col - up.col) - Math.abs(b.col - up.col))[0];
        nearest.next.push(up.id);
      }
    }
  }
  const byId = new Map();
  for (const nodes of rows) for (const n of nodes) byId.set(n.id, n);
  byId.set(boss.id, boss);
  return { rows, boss, byId };
}

function roomType(rng, row) {
  if (row === 0) return 'battle';
  if (row === 10) return rng() < 0.72 ? 'rest' : 'battle';
  const table = [['battle', 52], ['event', 18]];
  if (row >= 3) table.push(['elite', 13]);
  if (row >= 4) table.push(['rest', 10]);
  if (row >= 2) table.push(['shop', 8]);
  let roll = rng() * table.reduce((s, [, w]) => s + w, 0);
  for (const [type, w] of table) { if ((roll -= w) < 0) return type; }
  return 'battle';
}

export function reachableNodes(run) {
  if (run.posId === null) return run.map.rows[0];
  const pos = run.map.byId.get(run.posId);
  return pos.next.map(id => run.map.byId.get(id));
}

// ---------- combat ----------
export function startCombat(run, kind) {
  const floor = run.floor;
  const ids = kind === 'boss' ? ['bell']
    : kind === 'elite' ? [pick(run.rng, ['knight', 'sister'])]
    : encounterFor(floor, run.rng);
  const combat = {
    kind, turn: 0, over: false, won: false,
    enemies: ids.map(id => spawnEnemy(run, id)),
    drawPile: shuffle(run.rng, run.deck.map(c => ({ ...c }))),
    hand: [], discard: [], exhausted: [],
    energy: 0, maxEnergy: 3,
    block: 0, str: hasRelic(run, 'wardrum') ? 1 : 0,
    weak: 0, vuln: 0, powers: new Set(),
    firstAttackDone: false, cloakUsed: false,
  };
  if (hasRelic(run, 'glasslens')) for (const e of combat.enemies) e.vuln += 1;
  return combat;
}

export function spawnEnemy(run, defId) {
  const def = ENEMIES[defId];
  const hp = randInt(run.rng, def.hp[0], def.hp[1]);
  const enemy = {
    defId, name: def.name, art: def.art, elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, str: 0, vuln: 0, weak: 0, burn: 0,
    moveIdx: randInt(run.rng, 0, def.moves.length - 1), alive: true,
  };
  enemy.intent = def.moves[enemy.moveIdx];
  return enemy;
}

export function drawCards(run, combat, n, hooks) {
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= 10) break;
    if (!combat.drawPile.length) {
      if (!combat.discard.length) break;
      combat.drawPile = shuffle(run.rng, combat.discard);
      combat.discard = [];
      hooks?.sound?.('shuffle');
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function startPlayerTurn(run, combat, hooks) {
  combat.turn++;
  run.stats.turns++;
  combat.block = 0;
  combat.cloakUsed = false;
  combat.energy = combat.maxEnergy
    + (combat.turn === 1 && hasRelic(run, 'brasswick') ? 1 : 0)
    + (combat.powers.has('eternal') ? 1 : 0);
  if (combat.powers.has('phoenix')) {
    const healed = healPlayer(run, 3);
    if (healed) hooks?.floatPlayer?.('+' + healed, '#a8e6a1', 30);
    combat.str += 1;
  }
  if (hasRelic(run, 'ironbell')) combat.block += 3;
  const draws = 5 + (hasRelic(run, 'mothjar') ? 1 : 0) + (combat.powers.has('eternal') ? 1 : 0);
  drawCards(run, combat, draws, hooks);
}

export function canPlay(combat, inst) {
  return !combat.over && cardDef(inst).cost <= combat.energy;
}

// Damage the player deals to one enemy, after Strength / Weak / Vulnerable / Block.
export function damageEnemy(run, combat, enemy, base, hooks, { flask = false } = {}) {
  if (!enemy.alive) return 0;
  let amount = base + combat.str + (flask ? 5 : 0);
  if (combat.weak > 0) amount = Math.floor(amount * 0.75);
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  hooks?.hitEnemy?.(enemy, dealt, blocked);
  if (enemy.hp <= 0 && enemy.alive) {
    enemy.alive = false;
    run.stats.kills++;
    hooks?.killEnemy?.(enemy);
  }
  if (combat.enemies.every(e => !e.alive)) { combat.over = true; combat.won = true; }
  return dealt;
}

// Damage an enemy deals to the player, after its Strength / Weak, your
// Vulnerable, the Soot Cloak and your Block. Phoenix Ash can save the run.
export function damagePlayer(run, combat, enemy, base, hooks) {
  let amount = base + (enemy ? enemy.str : 0);
  if (enemy && enemy.weak > 0) amount = Math.floor(amount * 0.75);
  if (combat.vuln > 0) amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);
  if (amount > 0 && hasRelic(run, 'sootcloak') && !combat.cloakUsed) {
    combat.cloakUsed = true;
    amount = Math.max(0, amount - 4);
  }
  const blocked = Math.min(combat.block, amount);
  combat.block -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  hooks?.hitPlayer?.(dealt, blocked);
  if (run.hp <= 0) {
    if (hasRelic(run, 'phoenixash') && !run.ashUsed) {
      run.ashUsed = true;
      run.hp = Math.ceil(run.maxHp / 2);
      hooks?.revive?.();
    } else {
      run.hp = 0;
      combat.over = true;
      combat.won = false;
      run.over = true;
    }
  }
  return dealt;
}

export function playCard(run, combat, handIndex, target, hooks) {
  const inst = combat.hand[handIndex];
  if (!inst || !canPlay(combat, inst)) return false;
  const def = cardDef(inst);
  const fx = def.fx;
  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);
  run.stats.cardsPlayed++;
  hooks?.sound?.(def.type === 'attack' ? 'swing' : def.type === 'power' ? 'power' : 'card');

  const flask = def.type === 'attack' && !combat.firstAttackDone && hasRelic(run, 'oilflask');
  if (def.type === 'attack') combat.firstAttackDone = true;

  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      if (fx.all) {
        for (const e of [...combat.enemies]) {
          damageEnemy(run, combat, e, fx.dmg + (fx.dmgPerBurn ? fx.dmgPerBurn * e.burn : 0), hooks, { flask: flask && h === 0 });
        }
      } else if (fx.random) {
        const alive = combat.enemies.filter(e => e.alive);
        if (alive.length) damageEnemy(run, combat, pick(run.rng, alive), fx.dmg, hooks, { flask: flask && h === 0 });
      } else if (target && target.alive) {
        const bonus = fx.dmgPerBurn ? fx.dmgPerBurn * target.burn : 0;
        damageEnemy(run, combat, target, fx.dmg + bonus, hooks, { flask: flask && h === 0 });
      }
    }
  }
  if (fx.vuln && target?.alive) { target.vuln += fx.vuln; hooks?.statusEnemy?.(target, 'Vulnerable'); }
  if (fx.burn && target?.alive) { target.burn += fx.burn; hooks?.statusEnemy?.(target, 'Burn'); }
  if (fx.weakAll) for (const e of combat.enemies) if (e.alive) { e.weak += fx.weakAll; hooks?.statusEnemy?.(e, 'Weak'); }
  if (fx.energyIfBurn && target?.burn > 0) combat.energy += fx.energyIfBurn;
  if (fx.block) { combat.block += fx.block; hooks?.blockPlayer?.(fx.block); }
  if (fx.doubleBlock) { combat.block *= 2; hooks?.blockPlayer?.(0); }
  if (fx.str) { combat.str += fx.str; hooks?.floatPlayer?.('+' + fx.str + ' Strength', '#a8e6a1', 26); }
  if (fx.power) { combat.powers.add(fx.power); hooks?.floatPlayer?.(def.name, '#ffd98c', 26); }
  if (fx.heal) { const healed = healPlayer(run, fx.heal); if (healed) hooks?.floatPlayer?.('+' + healed, '#a8e6a1', 32); }
  if (fx.energy) combat.energy += fx.energy;
  if (fx.shuffleDraw) {
    combat.drawPile = shuffle(run.rng, [...combat.drawPile, ...combat.discard]);
    combat.discard = [];
  }
  if (fx.draw || fx.shuffleDraw) drawCards(run, combat, fx.draw || fx.shuffleDraw, hooks);

  (fx.exhaust ? combat.exhausted : combat.discard).push(inst);
  return true;
}

// One enemy's action: Burn ticks first, its old Block falls away, then the
// intent it telegraphed last turn resolves and the next intent is chosen.
export function actEnemy(run, combat, enemy, hooks) {
  if (!enemy.alive || combat.over) return;
  if (enemy.burn > 0) {
    enemy.hp -= enemy.burn;
    hooks?.burnEnemy?.(enemy, enemy.burn);
    if (enemy.hp <= 0) {
      enemy.alive = false;
      run.stats.kills++;
      hooks?.killEnemy?.(enemy);
      if (combat.enemies.every(e => !e.alive)) { combat.over = true; combat.won = true; }
      return;
    }
  }
  enemy.block = 0;
  const move = enemy.intent;
  hooks?.enemyAct?.(enemy, move);
  if (move.kind === 'attack' || move.dmg) {
    const hits = move.hits || 1;
    for (let h = 0; h < hits && !combat.over; h++) damagePlayer(run, combat, enemy, move.dmg, hooks);
  }
  if (move.kind === 'defend') { enemy.block += move.block || 0; if (move.str) enemy.str += move.str; }
  if (move.kind === 'buff') enemy.str += move.str || 0;
  if (move.kind === 'debuff') {
    if (move.vuln) { combat.vuln += move.vuln; hooks?.statusPlayer?.('Vulnerable'); }
    if (move.weak) { combat.weak += move.weak; hooks?.statusPlayer?.('Weak'); }
  }
  if (move.kind === 'summon' && combat.enemies.filter(e => e.alive).length < 3) {
    const moth = spawnEnemy(run, 'moth');
    combat.enemies.push(moth);
    hooks?.summon?.(moth);
  }
  const moves = ENEMIES[enemy.defId].moves;
  enemy.moveIdx = (enemy.moveIdx + 1) % moves.length;
  enemy.intent = moves[enemy.moveIdx];
}

export function endRoundStatuses(combat) {
  for (const e of combat.enemies) {
    if (e.vuln > 0) e.vuln--;
    if (e.weak > 0) e.weak--;
    if (e.burn > 0) e.burn--;
  }
  if (combat.vuln > 0) combat.vuln--;
  if (combat.weak > 0) combat.weak--;
}

export function discardHand(combat) {
  combat.discard.push(...combat.hand);
  combat.hand = [];
}

// ---------- rewards and shop ----------
export function rollCardRewards(run, kind) {
  const weights = kind === 'elite' || kind === 'boss'
    ? [['common', 34], ['uncommon', 41], ['rare', 25]]
    : [['common', 58], ['uncommon', 32], ['rare', 10]];
  const offers = [];
  let guard = 0;
  while (offers.length < 3 && guard++ < 60) {
    let roll = run.rng() * 100, rarity = 'common';
    for (const [r, w] of weights) { if ((roll -= w) < 0) { rarity = r; break; } }
    const pool = REWARD_POOL.filter(id => CARDS[id].rarity === rarity && !offers.includes(id));
    if (pool.length) offers.push(pick(run.rng, pool));
  }
  return offers;
}

export function goldReward(run, kind) {
  const base = kind === 'boss' ? 0 : kind === 'elite' ? randInt(run.rng, 28, 40) : randInt(run.rng, 14, 26);
  return base + (base && hasRelic(run, 'luckyflint') ? 8 : 0);
}

export function shopStock(run) {
  const discount = hasRelic(run, 'luckyflint') ? 0.75 : 1;
  const price = base => Math.round(base * discount);
  const cards = rollCardRewards(run, 'elite').concat(rollCardRewards(run, 'battle')).slice(0, 4)
    .map(id => ({ kind: 'card', id, price: price({ common: 48, uncommon: 72, rare: 145 }[CARDS[id].rarity]), sold: false }));
  const relics = [];
  const pool = shuffle(run.rng, Object.keys(RELICS).filter(id => !hasRelic(run, id)));
  for (const id of pool.slice(0, 2)) relics.push({ kind: 'relic', id, price: price(155), sold: false });
  return { cards, relics, removePrice: price(75), removed: false };
}
