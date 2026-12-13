// Lanternfall boot: start the UI, or stage a deterministic mid-run scene when
// the URL asks for one (?shot=combat|map|reward|boss&seed=N) so the entry's
// screenshots are real renders of the game's own state and code.

import { app, initUI, render } from './ui.js';
import { newRun, startCombat, spawnEnemy, makeCard, gainRelic, shopStock } from './engine.js';
import { EVENTS } from './data.js';

function stagedRun(seed) {
  const run = newRun(seed);
  run.hp = 54; run.gold = 132; run.floor = 6;
  run.deck.push(makeCard('pyrebrand'), makeCard('chimney'), makeCard('sweep'), makeCard('stoke'));
  run.deck[0].up = true; run.deck[5].up = true;
  gainRelic(run, 'brasswick'); gainRelic(run, 'ironbell'); gainRelic(run, 'glasslens');
  run.stats.kills = 11;
  return run;
}

function stageCombat(seed) {
  const run = stagedRun(seed);
  app.run = run;
  const combat = startCombat(run, 'battle');
  combat.enemies = [spawnEnemy(run, 'acolyte'), spawnEnemy(run, 'moth')];
  combat.enemies[0].hp = 29; combat.enemies[0].vuln = 2; combat.enemies[0].burn = 3;
  combat.enemies[0].intent = { kind: 'attack', dmg: 9 };
  combat.enemies[1].hp = 17; combat.enemies[1].block = 7;
  combat.enemies[1].intent = { kind: 'attack', dmg: 4, hits: 2 };
  combat.turn = 3; combat.energy = 3; combat.block = 9; combat.str = 1;
  combat.hand = [makeCard('dawnbreak'), makeCard('pyrebrand'), makeCard('chimney'),
                 makeCard('jab', true), makeCard('sootveil')];
  combat.discard = run.deck.slice(0, 4).map(c => ({ ...c }));
  combat.drawPile = run.deck.slice(4, 11).map(c => ({ ...c }));
  app.combat = combat;
  app.screen = 'combat';
  app.hint = 'Your turn — the Acolyte burns. Finish it.';
}

function stageMap(seed) {
  const run = stagedRun(seed);
  let node = run.map.rows[0][1] || run.map.rows[0][0];
  run.visited.add(node.id);
  while (node.row < 5) {
    node = run.map.byId.get(node.next[0]);
    run.visited.add(node.id);
  }
  run.posId = node.id;
  run.floor = node.row + 1;
  app.run = run;
  app.screen = 'map';
}

function stageReward(seed) {
  const run = stagedRun(seed);
  gainRelic(run, 'wardrum');
  app.run = run;
  app.reward = { kind: 'elite', gold: 34, relic: 'wardrum', offers: ['eternal', 'conflag', 'ricochet'] };
  app.screen = 'reward';
}

function stageBoss(seed) {
  const run = stagedRun(seed);
  run.floor = 12; run.hp = 38;
  gainRelic(run, 'wardrum'); gainRelic(run, 'mothjar');
  app.run = run;
  const combat = startCombat(run, 'boss');
  combat.enemies.push(spawnEnemy(run, 'moth'));
  const bell = combat.enemies[0];
  bell.hp = 96; bell.burn = 4; bell.vuln = 1; bell.str = 2;
  bell.intent = { kind: 'attack', dmg: 9, hits: 2 };
  combat.enemies[1].hp = 12;
  combat.enemies[1].intent = { kind: 'attack', dmg: 6 };
  combat.turn = 6; combat.energy = 4; combat.maxEnergy = 3; combat.block = 13; combat.str = 3;
  combat.powers.add('eternal');
  combat.hand = [makeCard('conflag'), makeCard('thicksmoke'), makeCard('twins', true),
                 makeCard('crack'), makeCard('adrenal'), makeCard('guard', true)];
  combat.discard = run.deck.slice(0, 6).map(c => ({ ...c }));
  combat.drawPile = run.deck.slice(6, 12).map(c => ({ ...c }));
  app.combat = combat;
  app.screen = 'combat';
  app.hint = 'The Bell tolls twice — 22 damage incoming. Burn it down.';
}

function stagePanel(seed, screen) {
  const run = stagedRun(seed);
  app.run = run;
  if (screen === 'shop') app.shop = shopStock(run);
  if (screen === 'event') { app.event = EVENTS[0]; app.eventResult = null; }
  app.screen = screen;
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);
initUI();
if (shot === 'combat') stageCombat(seed);
else if (shot === 'map') stageMap(seed);
else if (shot === 'reward') stageReward(seed);
else if (shot === 'boss') stageBoss(seed);
else if (shot === 'shop' || shot === 'rest' || shot === 'event') stagePanel(seed, shot);
if (shot) render();
