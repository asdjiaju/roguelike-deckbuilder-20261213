// Lanternfall UI: screen rendering (title, map, combat, reward, shop, rest,
// event, endings), mouse + keyboard input, and the animated combat sequence
// that drives the engine one readable step at a time.

import {
  newRun, startCombat, startPlayerTurn, playCard, actEnemy, endRoundStatuses,
  discardHand, canPlay, isTargeted, cardDef, cardName, makeCard, reachableNodes,
  rollCardRewards, rollRelic, gainRelic, goldReward, shopStock, healPlayer, hasRelic,
} from './engine.js';
import { CARDS, RELICS, EVENTS } from './data.js';
import { sceneCombat, sceneTitle, scenePanel, actorArt, cardArt, icon, iconPaths } from './art.js';
import { playSound, toggleMute, isMuted, startDrone } from './audio.js';

export const app = {
  screen: 'title', run: null, combat: null,
  selected: null, targetIdx: 0, busy: false, hint: '',
  reward: null, shop: null, event: null, eventResult: null,
  pickMode: null, returnScreen: 'map', mapSel: 0, seenEvents: new Set(),
};

const PLAYER_X = 215;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const $ = sel => document.querySelector(sel);
const enemyXs = combat => {
  const n = combat.enemies.length;
  if (n === 1) return [combat.enemies[0].boss ? 925 : 920];
  if (n === 2) return [795, 1065];
  return [700, 920, 1140];
};

// ---------- floating combat text & engine hooks ----------
function floatAt(x, y, text, color, size = 34) {
  const el = document.createElement('div');
  el.className = 'floatnum';
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  el.style.color = color;
  el.style.fontSize = size + 'px';
  $('#fx').appendChild(el);
  setTimeout(() => el.remove(), 1100);
}
const enemyPos = enemy => {
  const i = app.combat.enemies.indexOf(enemy);
  return { x: enemyXs(app.combat)[i] ?? 920, y: enemy.boss ? 300 : 330 };
};

const hooks = {
  sound: name => playSound(name),
  hitEnemy(enemy, dealt, blocked) {
    const p = enemyPos(enemy);
    if (dealt > 0) floatAt(p.x, p.y, '-' + dealt, '#ffd2c4', dealt >= 15 ? 46 : 36);
    else if (blocked > 0) floatAt(p.x, p.y, 'Blocked', '#bfe6f2', 26);
    playSound(dealt > 0 ? 'hit' : 'block');
    flashActor(enemy);
  },
  burnEnemy(enemy, amount) {
    const p = enemyPos(enemy);
    floatAt(p.x, p.y - 30, 'Burn -' + amount, '#ffc46b', 30);
    flashActor(enemy);
  },
  killEnemy(enemy) {
    const p = enemyPos(enemy);
    floatAt(p.x, p.y - 60, 'Slain!', '#ffe9bd', 34);
    playSound('death');
  },
  statusEnemy(enemy, label) {
    const p = enemyPos(enemy);
    floatAt(p.x, p.y - 64, label, label === 'Burn' ? '#ffc46b' : '#d8a8ff', 25);
  },
  hitPlayer(dealt, blocked) {
    if (dealt > 0) {
      floatAt(PLAYER_X, 320, '-' + dealt, '#ffb1a1', dealt >= 15 ? 46 : 36);
      playSound('hurt');
      const stage = $('#stage');
      stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
    } else if (blocked > 0) {
      floatAt(PLAYER_X, 320, 'Blocked', '#bfe6f2', 26);
      playSound('block');
    }
    flashActor(null);
  },
  blockPlayer(amount) {
    if (amount > 0) floatAt(PLAYER_X, 380, '+' + amount + ' Block', '#bfe6f2', 27);
    playSound('block');
  },
  floatPlayer(text, color, size) { floatAt(PLAYER_X, 300, text, color, size); },
  statusPlayer(label) { floatAt(PLAYER_X, 262, label, '#d8a8ff', 26); },
  enemyAct() {},
  summon() { playSound('bell'); },
  revive() {
    floatAt(PLAYER_X, 280, 'Phoenix Ash!', '#ffd98c', 40);
    playSound('power');
  },
};

function flashActor(enemy) {
  const sel = enemy ? `[data-enemy="${app.combat.enemies.indexOf(enemy)}"]` : '[data-player]';
  const el = $(sel);
  if (el) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
}

function banner(text) {
  const el = $('#banner');
  el.textContent = text;
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
}

// ---------- shared pieces ----------
function topBar() {
  const run = app.run;
  if (!run) return '';
  const hpPct = Math.max(0, Math.round(run.hp / run.maxHp * 100));
  return `<div class="topbar">
    <div class="tb-item">${icon('heart', 24)}
      <div class="hpbar"><i style="width:${hpPct}%"></i><b>${run.hp} / ${run.maxHp}</b></div>
    </div>
    <div class="tb-item">${icon('coin', 24)} ${run.gold}</div>
    <div class="tb-item">${icon('bell', 24)} Floor ${Math.max(1, run.floor)} / 12</div>
    <div class="relicrow">${run.relics.map(id =>
      `<div class="relic" data-tip="<h4>${RELICS[id].name}</h4>${RELICS[id].text}">${icon(RELICS[id].art)}</div>`).join('')}
    </div>
    <div class="spacer"></div>
    <button class="iconbtn" data-action="view-deck">${icon('deck', 18)} Deck ${run.deck.length}</button>
    <button class="iconbtn" data-action="mute">${icon(isMuted() ? 'mute' : 'sound', 18)}</button>
  </div>`;
}

function cardHtml(inst, { big = false, index = -1, playable = true, fan = '' } = {}) {
  const def = cardDef(inst);
  const rarity = CARDS[inst.id].rarity;
  return `<div class="card ${rarity === 'starter' ? 'common' : rarity} ${big ? 'big' : ''} ${inst.up ? 'upgraded' : ''} ${playable ? '' : 'unplayable'} ${app.selected === index && index >= 0 ? 'selected' : ''}"
      ${index >= 0 ? `data-card="${index}"` : ''} style="${fan}">
    <div class="cost">${def.cost}</div>
    <div class="cname">${cardName(inst)}</div>
    <div class="cart">${cardArt(def.art, def.type)}</div>
    <div class="ctype">${def.type}</div>
    <div class="ctext">${def.text}</div>
    ${index >= 0 && index < 10 ? `<div class="keyhint">${(index + 1) % 10}</div>` : ''}
  </div>`;
}

function statusPills(e) {
  const pills = [];
  if (e.str) pills.push(`<span class="status buff">${icon('up')}${e.str} Str</span>`);
  if (e.vuln) pills.push(`<span class="status debuff">${icon('eye')}${e.vuln} Vuln</span>`);
  if (e.weak) pills.push(`<span class="status debuff">${icon('spiral')}${e.weak} Weak</span>`);
  if (e.burn) pills.push(`<span class="status burn">${icon('flame')}${e.burn} Burn</span>`);
  return pills.join('');
}

function intentHtml(enemy) {
  const m = enemy.intent;
  let inner = '', cls = '';
  if (m.kind === 'attack' || m.dmg) {
    const total = (m.dmg + enemy.str) * (m.hits || 1);
    inner = `${icon('sword')} ${m.dmg + enemy.str}${m.hits > 1 ? ' × ' + m.hits : ''}`;
    if (total >= 15) cls = 'danger';
    if (m.vuln) inner += ` ${icon('spiral')}`;
    if (m.weak) inner += ` ${icon('spiral')}`;
  } else if (m.kind === 'defend') inner = `${icon('shield')} ${m.block}${m.str ? ' ' + icon('up') : ''}`;
  else if (m.kind === 'buff') inner = `${icon('up')} +${m.str} Str`;
  else if (m.kind === 'summon') inner = `${icon('bell')} Summon`;
  else inner = `${icon('spiral')}`;
  const tip = {
    attack: 'Intends to attack', defend: 'Intends to defend', buff: 'Intends to grow stronger',
    debuff: 'Intends to curse you', summon: 'Intends to summon a Drowned Moth',
  }[m.kind] || '';
  return `<div class="intent ${cls}" data-tip="<h4>${enemy.name}</h4>${tip}">${inner}</div>`;
}

// ---------- screens ----------
function titleScreen() {
  return `<div class="title-scene">${sceneTitle()}</div>
  <div class="title-box">
    <div class="game-title">LANTERNFALL</div>
    <div class="game-sub">CLIMB THE DROWNED SPIRE · KEEP THE LIGHT</div>
  </div>
  <div class="title-menu"><button class="btn" data-action="start">Begin the Climb</button></div>
  <div class="howto">You are the last <b>lamplighter</b>. Draft cards, read enemy <b>intents</b>, and climb
    <b>12 floors</b> of a flooded tower to silence <b>The Drowned Bell</b>.<br>
    <b>Mouse</b> or keys <b>1–0</b> play cards · <b>← →</b> choose a target · <b>E</b> ends your turn · <b>M</b> mutes</div>`;
}

const NODE_ICON = { battle: 'swords', elite: 'skull', rest: 'campfire', shop: 'bag', event: 'question', boss: 'bell' };
const NODE_NAME = { battle: 'Battle', elite: 'Elite', rest: 'Rest', shop: 'Shop', event: 'Mystery', boss: 'The Drowned Bell' };

function mapScreen() {
  const run = app.run;
  const reach = reachableNodes(run);
  const reachIds = new Set(reach.map(n => n.id));
  let edges = '', nodes = '';
  const all = [...run.map.rows.flat(), run.map.boss];
  for (const n of all) {
    for (const nextId of n.next) {
      const t = run.map.byId.get(nextId);
      const taken = run.visited.has(n.id) && run.visited.has(t.id);
      const live = run.posId === n.id && reachIds.has(t.id);
      edges += `<line x1="${n.x}" y1="${n.y}" x2="${t.x}" y2="${t.y}"
        stroke="${taken ? '#ffd98c' : live ? '#ffbe62' : '#5e93a8'}"
        stroke-width="${taken || live ? 4 : 2.5}" stroke-dasharray="${taken || live ? '' : '5 7'}"
        opacity="${taken || live ? 0.95 : 0.55}"/>`;
    }
  }
  for (const n of all) {
    const isBoss = n.type === 'boss';
    const r = isBoss ? 34 : 23;
    const visited = run.visited.has(n.id);
    const current = run.posId === n.id;
    const reachable = reachIds.has(n.id);
    const fill = current ? '#f5a83c' : visited ? '#3d5a6b' : reachable ? '#1d4a5c' : '#12293c';
    const stroke = reachable || current ? '#ffd98c' : 'rgba(191,230,242,.55)';
    nodes += `<g class="node ${reachable ? 'reachable' : ''}" ${reachable ? `data-node="${n.id}"` : ''}
        data-tip="<h4>${NODE_NAME[n.type]}</h4>Floor ${n.row + 1}${reachable ? ' — click to travel' : ''}">
      ${reachable ? `<circle class="halo" cx="${n.x}" cy="${n.y}" r="${r + 11}" fill="none" stroke="#ffbe62" stroke-width="3"/>` : ''}
      <circle cx="${n.x}" cy="${n.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${current ? 4 : 2.5}"/>
      <g transform="translate(${n.x - (isBoss ? 19 : 14)},${n.y - (isBoss ? 19 : 14)}) scale(${isBoss ? 1.58 : 1.17})">${iconPaths(NODE_ICON[n.type])}</g>
      ${current ? `<circle cx="${n.x}" cy="${n.y - r - 13}" r="6" fill="#ffe9bd"/>` : ''}
    </g>`;
  }
  return `<div class="map-wrap">${scenePanel('map')}
    <div class="map-title">THE DROWNED SPIRE</div>
    <svg viewBox="0 0 1280 720" style="position:absolute;inset:0;width:100%;height:100%">${edges}${nodes}</svg>
    <div class="map-legend"><h3>THE ROAD UP</h3>
      ${Object.keys(NODE_NAME).map(t => `<div class="li">${icon(NODE_ICON[t])} ${NODE_NAME[t]}</div>`).join('')}
    </div>
    <div class="turnhint" style="bottom:26px">Choose your next room — the Bell waits at the top</div>
  </div>${topBar()}`;
}

function combatScreen() {
  const run = app.run, combat = app.combat;
  const xs = enemyXs(combat);
  const enemies = combat.enemies.map((e, i) => {
    const hpPct = Math.max(0, Math.round(e.hp / e.maxHp * 100));
    const targetable = app.selected !== null && e.alive;
    return `<div class="actor ${e.boss ? 'boss' : ''} ${e.alive ? '' : 'dead'} ${targetable ? 'targetable' : ''}"
        data-enemy="${i}" style="left:${xs[i]}px">
      ${e.alive ? intentHtml(e) : ''}
      <div class="body">${actorArt(e.art)}</div>
      <div class="name">${e.name}</div>
      <div class="hpbar ehp"><i style="width:${hpPct}%"></i><b>${Math.max(0, e.hp)} / ${e.maxHp}</b></div>
      ${e.block > 0 ? `<div class="blockbadge">${e.block}</div>` : ''}
      <div class="statusrow">${statusPills(e)}</div>
    </div>`;
  }).join('');
  const pStatus = statusPills({ str: combat.str, vuln: combat.vuln, weak: combat.weak, burn: 0 })
    + [...combat.powers].map(p => `<span class="status buff">${icon('flame')}${p === 'eternal' ? 'Eternal Flame' : 'Phoenix Heart'}</span>`).join('');
  const n = combat.hand.length;
  const hand = combat.hand.map((inst, i) => {
    const off = i - (n - 1) / 2;
    const fan = `transform: rotate(${(off * 4).toFixed(1)}deg) translateY(${Math.round(Math.abs(off) ** 1.6 * 5)}px); z-index:${20 + i}`;
    return cardHtml(inst, { index: i, playable: canPlay(combat, inst), fan });
  }).join('');
  return `<div class="combat-scene">${sceneCombat(run.floor)}
    <div class="actor" data-player style="left:${PLAYER_X}px">
      <div class="body">${actorArt('player')}</div>
      <div class="name">The Lamplighter</div>
      ${combat.block > 0 ? `<div class="blockbadge">${combat.block}</div>` : ''}
      <div class="statusrow">${pStatus}</div>
    </div>
    ${enemies}
    <div class="turnhint">${app.hint || (app.selected !== null ? 'Choose a target — or press Esc' : '')}</div>
    <div class="energy-orb"><div><div class="num">${combat.energy}<span style="font-size:22px">/${combat.maxEnergy}</span></div><div class="lbl">ENERGY</div></div></div>
    <div class="pile draw" data-action="view-draw" data-tip="<h4>Draw pile</h4>${combat.drawPile.length} cards — click to view">
      <div class="stack">${icon('deck')}<div class="count">${combat.drawPile.length}</div></div>
      <div class="plabel">DRAW</div>
    </div>
    <div class="pile discard" data-action="view-discard" data-tip="<h4>Discard pile</h4>${combat.discard.length} cards — click to view">
      <div class="stack">${icon('deck')}<div class="count">${combat.discard.length}</div></div>
      <div class="plabel">DISCARD</div>
    </div>
    <div class="endturn"><button class="btn" data-action="end-turn" ${app.busy ? 'disabled' : ''}>End Turn</button></div>
    <div class="hand">${hand}</div>
  </div>${topBar()}`;
}

function rewardScreen() {
  const r = app.reward;
  return `<div class="panel-scene">${scenePanel('reward')}
    <div class="panel-title">${r.kind === 'elite' ? 'ELITE SLAIN' : 'VICTORY'}</div>
    <div class="lootline">${icon('coin', 22)} +${r.gold} Gold${r.relic ? ` &nbsp;·&nbsp; Relic: <b>${RELICS[r.relic].name}</b> — ${RELICS[r.relic].text.replace(/<[^>]+>/g, '')}` : ''}</div>
    <div class="panel-sub" style="top:222px">Choose a card for your deck</div>
    <div class="cardrow" style="top:268px">${r.offers.map((id, i) =>
      `<div data-reward="${i}">${cardHtml(makeCard(id), { big: true })}</div>`).join('')}
    </div>
    <div class="panel-actions"><button class="btn ghost" data-action="skip-reward">Skip</button></div>
  </div>${topBar()}`;
}

function shopScreen() {
  const run = app.run, shop = app.shop;
  const item = (it, i, kind) => `
    <div class="shop-item ${it.sold ? 'sold' : ''}" data-shop="${kind}:${i}">
      ${kind === 'card'
        ? cardHtml(makeCard(it.id), { big: false })
        : `<div class="relic" style="width:118px;height:118px;margin:22px auto 0" data-tip="<h4>${RELICS[it.id].name}</h4>${RELICS[it.id].text}">${icon(RELICS[it.id].art, 64)}</div>
           <div style="font-family:Georgia,serif;font-size:19px;color:#ffe9bd;margin-top:10px">${RELICS[it.id].name}</div>`}
      <div class="price">${icon('coin')} ${it.sold ? 'Sold' : it.price}</div>
    </div>`;
  return `<div class="panel-scene">${scenePanel('shop')}
    <div class="panel-title">THE TIDE MARKET</div>
    <div class="panel-sub">"Everything the water took, priced to move."</div>
    <div class="shop-grid" style="left:44%">
      ${shop.cards.map((it, i) => item(it, i, 'card')).join('')}
      ${shop.relics.map((it, i) => item(it, i, 'relic')).join('')}
    </div>
    <div class="shop-side">
      <h3>Card Removal</h3>
      <p>The merchant will burn one card from your deck, no questions asked.</p>
      <button class="btn ghost" data-action="shop-remove" ${shop.removed || run.gold < shop.removePrice ? 'disabled' : ''}>
        ${shop.removed ? 'Done' : `Remove — ${shop.removePrice} Gold`}</button>
    </div>
    <div class="panel-actions"><button class="btn" data-action="leave-shop">Leave</button></div>
  </div>${topBar()}`;
}

function restScreen() {
  const run = app.run;
  const heal = Math.round(run.maxHp * 0.3);
  return `<div class="panel-scene">${scenePanel('rest')}
    <div class="panel-title">A QUIET LANDING</div>
    <div class="panel-sub">The water is calm here. Your lantern burns steady.</div>
    <div class="choice-row">
      <div class="choice" data-action="rest-heal">${icon('campfire', 84)}
        <h3>Rest</h3><p>Heal <b>${heal} HP</b> by the firelight.</p></div>
      <div class="choice" data-action="rest-upgrade">${icon('flame', 84)}
        <h3>Smith</h3><p>Upgrade a card in your deck, making it stronger forever.</p></div>
    </div>
  </div>${topBar()}`;
}

function eventScreen() {
  const ev = app.event;
  if (app.eventResult) {
    return `<div class="panel-scene">${scenePanel('event')}
      <div class="panel-title">${ev.title.toUpperCase()}</div>
      <div class="event-box"><p>${app.eventResult}</p>
        <div class="event-choices"><button class="btn" data-action="event-done">Climb on</button></div>
      </div>
    </div>${topBar()}`;
  }
  return `<div class="panel-scene">${scenePanel('event')}
    <div class="panel-title">${ev.title.toUpperCase()}</div>
    <div class="event-box"><p>${ev.text}</p>
      <div class="event-choices">
        ${ev.choices.map((c, i) => `<button class="btn ${i ? 'ghost' : ''}" data-event="${i}"
          ${c.needGold && app.run.gold < c.needGold ? 'disabled' : ''}>${c.label} — ${c.sub}</button>`).join('')}
      </div>
    </div>
  </div>${topBar()}`;
}

function deckGridScreen(title, cards, action) {
  return `<div class="panel-scene">${scenePanel('map')}
    <div class="panel-title" style="font-size:44px">${title}</div>
    <div class="deckgrid">${cards.map((inst, i) =>
      `<div ${action ? `data-pick="${i}"` : ''}>${cardHtml(inst)}</div>`).join('') || '<p style="font-size:20px">No cards here.</p>'}
    </div>
    <div class="panel-actions"><button class="btn ghost" data-action="back">Back</button></div>
  </div>${topBar()}`;
}

function endScreen(won) {
  const run = app.run;
  return `<div class="panel-scene">${scenePanel(won ? 'victory' : 'death')}
    <div class="panel-title">${won ? 'THE BELL IS SILENT' : 'THE LIGHT GOES OUT'}</div>
    <div class="panel-sub">${won
      ? 'Dawn breaks over the water. The spire keeps its silence, and so do you.'
      : `The tide takes another lamplighter on floor ${run.floor}.`}</div>
    <div class="end-stats">
      <div class="row"><span>Floors climbed</span><b>${won ? 12 : run.floor} / 12</b></div>
      <div class="row"><span>Enemies slain</span><b>${run.stats.kills}</b></div>
      <div class="row"><span>Cards in deck</span><b>${run.deck.length}</b></div>
      <div class="row"><span>Relics carried</span><b>${run.relics.length}</b></div>
      <div class="row"><span>Gold gathered</span><b>${run.stats.goldEarned}</b></div>
    </div>
    <div class="panel-actions"><button class="btn" data-action="start">Climb Again</button></div>
  </div>${topBar()}`;
}

export function render() {
  const root = $('#screen');
  switch (app.screen) {
    case 'title': root.innerHTML = titleScreen(); break;
    case 'map': root.innerHTML = mapScreen(); break;
    case 'combat': root.innerHTML = combatScreen(); break;
    case 'reward': root.innerHTML = rewardScreen(); break;
    case 'shop': root.innerHTML = shopScreen(); break;
    case 'rest': root.innerHTML = restScreen(); break;
    case 'event': root.innerHTML = eventScreen(); break;
    case 'victory': root.innerHTML = endScreen(true); break;
    case 'death': root.innerHTML = endScreen(false); break;
    case 'deck': root.innerHTML = deckGridScreen('YOUR DECK', sortedDeck(), null); break;
    case 'pile': root.innerHTML = deckGridScreen(app.pileTitle, app.pileCards, null); break;
    case 'pick': root.innerHTML = deckGridScreen(app.pickTitle, app.pickCards, 'pick'); break;
  }
}
const sortedDeck = () => [...app.run.deck].sort((a, b) =>
  CARDS[a.id].name.localeCompare(CARDS[b.id].name));

// ---------- run flow ----------
export function startRun(seed = (Math.random() * 2 ** 31) | 0) {
  app.run = newRun(seed);
  app.combat = null;
  app.seenEvents = new Set();
  app.screen = 'map';
  app.hint = '';
  render();
}

function travelTo(node) {
  const run = app.run;
  run.posId = node.id;
  run.floor = node.row + 1;
  run.visited.add(node.id);
  playSound('click');
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    enterCombat(node.type);
  } else if (node.type === 'rest') { app.screen = 'rest'; render(); }
  else if (node.type === 'shop') { app.shop = shopStock(run); app.screen = 'shop'; render(); }
  else if (node.type === 'event') {
    const fresh = EVENTS.filter(e => !app.seenEvents.has(e.id));
    const pool = fresh.length ? fresh : EVENTS;
    app.event = pool[Math.floor(run.rng() * pool.length)];
    app.seenEvents.add(app.event.id);
    app.eventResult = null;
    app.screen = 'event';
    render();
  }
}

async function enterCombat(kind) {
  const run = app.run;
  app.combat = startCombat(run, kind);
  app.selected = null;
  app.screen = 'combat';
  app.hint = '';
  render();
  banner(kind === 'boss' ? 'THE DROWNED BELL' : kind === 'elite' ? 'ELITE' : `FLOOR ${run.floor}`);
  if (kind === 'boss') playSound('bell');
  await sleep(620);
  startPlayerTurn(run, app.combat, hooks);
  render();
}

async function combatWon() {
  const run = app.run, combat = app.combat;
  banner('VICTORY');
  playSound('victory');
  await sleep(950);
  if (combat.kind === 'boss') {
    run.won = true;
    app.screen = 'victory';
    render();
    return;
  }
  const gold = goldReward(run, combat.kind);
  run.gold += gold;
  run.stats.goldEarned += gold;
  let relic = null;
  if (combat.kind === 'elite') {
    relic = rollRelic(run);
    if (relic) gainRelic(run, relic);
  }
  app.reward = { kind: combat.kind, gold, relic, offers: rollCardRewards(run, combat.kind) };
  app.combat = null;
  app.screen = 'reward';
  render();
}

async function combatLost() {
  banner('YOU DIED');
  playSound('death');
  await sleep(1100);
  app.screen = 'death';
  render();
}

function backToMap() {
  app.combat = null;
  app.selected = null;
  app.hint = '';
  app.screen = 'map';
  render();
}

// ---------- combat actions ----------
async function playSelected(target) {
  const run = app.run, combat = app.combat;
  const index = app.selected;
  app.selected = null;
  app.busy = true;
  // fly a clone of the card toward its target for feel
  const cardEl = $(`[data-card="${index}"]`);
  if (cardEl) {
    const stage = $('#stage').getBoundingClientRect();
    const scale = stage.width / 1280;
    const r = cardEl.getBoundingClientRect();
    const clone = cardEl.cloneNode(true);
    clone.className = 'flycard card';
    clone.style.cssText = `left:${(r.left - stage.left) / scale}px;top:${(r.top - stage.top) / scale}px;` +
      `width:${r.width / scale}px;height:${r.height / scale}px;margin:0;`;
    $('#fx').appendChild(clone);
    const dest = target ? enemyPos(target) : { x: PLAYER_X, y: 360 };
    requestAnimationFrame(() => {
      clone.style.left = (dest.x - 55) + 'px';
      clone.style.top = (dest.y - 80) + 'px';
      clone.style.transform = 'scale(.55) rotate(6deg)';
      clone.style.opacity = '0.25';
    });
    setTimeout(() => clone.remove(), 380);
  }
  await sleep(150);
  playCard(run, combat, index, target, hooks);
  render();
  await sleep(330);
  app.busy = false;
  if (combat.over) {
    if (combat.won) await combatWon(); else await combatLost();
  } else render();
}

function clickCard(index) {
  const combat = app.combat;
  if (!combat || app.busy || combat.over) return;
  const inst = combat.hand[index];
  if (!inst) return;
  if (!canPlay(combat, inst)) {
    playSound('error');
    app.hint = 'Not enough energy';
    render();
    return;
  }
  app.hint = '';
  const alive = combat.enemies.filter(e => e.alive);
  if (isTargeted(inst) && alive.length > 1) {
    app.selected = app.selected === index ? null : index;
    app.targetIdx = combat.enemies.indexOf(alive[0]);
    playSound('click');
    render();
  } else {
    app.selected = index;
    playSelected(isTargeted(inst) ? alive[0] : null);
  }
}

async function endTurn() {
  const run = app.run, combat = app.combat;
  if (!combat || app.busy || combat.over) return;
  app.busy = true;
  app.selected = null;
  app.hint = '';
  discardHand(combat);
  render();
  await sleep(340);
  for (const enemy of [...combat.enemies]) {
    if (combat.over) break;
    if (!enemy.alive) continue;
    const el = $(`[data-enemy="${combat.enemies.indexOf(enemy)}"]`);
    if (el && (enemy.intent.kind === 'attack' || enemy.intent.dmg)) {
      el.classList.add('lunge');
      await sleep(190);
      el.classList.remove('lunge');
    }
    actEnemy(run, combat, enemy, hooks);
    render();
    await sleep(430);
  }
  endRoundStatuses(combat);
  app.busy = false;
  if (combat.over) {
    if (combat.won) await combatWon(); else await combatLost();
    return;
  }
  startPlayerTurn(run, combat, hooks);
  render();
}

// ---------- picks (upgrade / remove / duplicate) ----------
function openPick(title, cards, mode, returnScreen) {
  app.pickTitle = title;
  app.pickCards = cards;
  app.pickMode = mode;
  app.returnScreen = returnScreen;
  app.screen = 'pick';
  render();
}

function resolvePick(index) {
  const run = app.run;
  const inst = app.pickCards[index];
  if (!inst) return;
  playSound('power');
  if (app.pickMode === 'upgrade') {
    inst.up = true;
    backToMap();
  } else if (app.pickMode === 'remove') {
    run.deck = run.deck.filter(c => c.uid !== inst.uid);
    if (app.returnScreen === 'shop') { app.shop.removed = true; app.screen = 'shop'; render(); }
    else { app.eventResult = `The Tollkeeper burns your ${cardName(inst)} and rows into the dark.`; app.screen = 'event'; render(); }
  } else if (app.pickMode === 'duplicate') {
    run.deck.push(makeCard(inst.id, inst.up));
    app.eventResult = `Your reflection hands you a second ${cardName(inst)}. It is warm to the touch.`;
    app.screen = 'event';
    render();
  }
}

// ---------- events ----------
async function chooseEvent(index) {
  const run = app.run;
  const choice = app.event.choices[index];
  if (!choice) return;
  const fx = choice.fx;
  const notes = [];
  if (fx.gold) {
    run.gold = Math.max(0, run.gold + fx.gold);
    if (fx.gold > 0) { run.stats.goldEarned += fx.gold; notes.push(`You gain ${fx.gold} Gold.`); playSound('coin'); }
  }
  if (fx.heal) { const h = healPlayer(run, fx.heal); notes.push(`You heal ${h} HP.`); playSound('heal'); }
  if (fx.hpLoss) {
    run.hp -= fx.hpLoss;
    notes.push(`You lose ${fx.hpLoss} HP.`);
    if (run.hp <= 0) {
      if (hasRelic(run, 'phoenixash') && !run.ashUsed) {
        run.ashUsed = true; run.hp = Math.ceil(run.maxHp / 2);
        notes.push('Phoenix Ash flares — you live!');
      } else { run.hp = 0; run.over = true; app.screen = 'death'; render(); return; }
    }
  }
  if (fx.relic) {
    const relic = rollRelic(run);
    if (relic && gainRelic(run, relic)) notes.push(`You gain the relic <b>${RELICS[relic].name}</b>.`);
  }
  if (fx.removeCard) { openPick('REMOVE A CARD', sortedDeck(), 'remove', 'event'); return; }
  if (fx.duplicateCard) { openPick('DUPLICATE A CARD', sortedDeck(), 'duplicate', 'event'); return; }
  if (fx.fightElite) { await enterCombat('elite'); return; }
  if (fx.wakeChance && run.rng() < fx.wakeChance) {
    app.eventResult = notes.join(' ') + ' The golem\'s eyes kindle. It rises!';
    app.screen = 'event';
    render();
    await sleep(1300);
    await enterCombat('battle');
    return;
  }
  app.eventResult = notes.length ? notes.join(' ') : 'You climb on, lantern high.';
  app.screen = 'event';
  render();
}

// ---------- input ----------
function handleAction(action) {
  startDrone();
  const run = app.run;
  switch (action) {
    case 'start': playSound('click'); startRun(); break;
    case 'mute': toggleMute(); render(); break;
    case 'end-turn': endTurn(); break;
    case 'view-deck':
      if (app.screen !== 'deck') { app.returnScreen = app.screen; app.screen = 'deck'; render(); }
      break;
    case 'view-draw':
      app.returnScreen = 'combat'; app.pileTitle = 'DRAW PILE';
      app.pileCards = [...app.combat.drawPile]; app.screen = 'pile'; render();
      break;
    case 'view-discard':
      app.returnScreen = 'combat'; app.pileTitle = 'DISCARD PILE';
      app.pileCards = [...app.combat.discard]; app.screen = 'pile'; render();
      break;
    case 'back': app.screen = app.returnScreen || 'map'; render(); break;
    case 'skip-reward': playSound('click'); backToMap(); break;
    case 'leave-shop': playSound('click'); backToMap(); break;
    case 'shop-remove':
      if (run.gold >= app.shop.removePrice && !app.shop.removed) {
        run.gold -= app.shop.removePrice;
        openPick('REMOVE A CARD', sortedDeck(), 'remove', 'shop');
      }
      break;
    case 'rest-heal': {
      const healed = healPlayer(run, Math.round(run.maxHp * 0.3));
      playSound('heal');
      banner('+' + healed + ' HP');
      setTimeout(backToMap, 650);
      break;
    }
    case 'rest-upgrade': {
      const upgradable = sortedDeck().filter(c => !c.up);
      if (upgradable.length) openPick('UPGRADE A CARD', upgradable, 'upgrade', 'rest');
      else { app.hint = 'Every card is already upgraded'; }
      break;
    }
    case 'event-done': playSound('click'); backToMap(); break;
  }
}

function buyShopItem(kind, index) {
  const run = app.run, shop = app.shop;
  const item = kind === 'card' ? shop.cards[index] : shop.relics[index];
  if (!item || item.sold) return;
  if (run.gold < item.price) { playSound('error'); return; }
  run.gold -= item.price;
  item.sold = true;
  if (kind === 'card') run.deck.push(makeCard(item.id));
  else gainRelic(run, item.id);
  playSound('coin');
  render();
}

export function initUI() {
  const fit = () => {
    const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    $('#stage').style.transform = `scale(${scale})`;
  };
  window.addEventListener('resize', fit);
  fit();

  document.addEventListener('click', ev => {
    startDrone();
    const tip = $('.tooltip'); if (tip) tip.remove();
    const cardEl = ev.target.closest('[data-card]');
    if (cardEl && app.screen === 'combat') { clickCard(Number(cardEl.dataset.card)); return; }
    const enemyEl = ev.target.closest('[data-enemy]');
    if (enemyEl && app.screen === 'combat' && app.selected !== null) {
      const enemy = app.combat.enemies[Number(enemyEl.dataset.enemy)];
      if (enemy?.alive) { playSelected(enemy); return; }
    }
    const nodeEl = ev.target.closest('[data-node]');
    if (nodeEl && app.screen === 'map') { travelTo(app.run.map.byId.get(Number(nodeEl.dataset.node))); return; }
    const rewardEl = ev.target.closest('[data-reward]');
    if (rewardEl && app.screen === 'reward') {
      const id = app.reward.offers[Number(rewardEl.dataset.reward)];
      app.run.deck.push(makeCard(id));
      playSound('power');
      backToMap();
      return;
    }
    const shopEl = ev.target.closest('[data-shop]');
    if (shopEl && app.screen === 'shop') {
      const [kind, i] = shopEl.dataset.shop.split(':');
      buyShopItem(kind, Number(i));
      return;
    }
    const eventEl = ev.target.closest('[data-event]');
    if (eventEl && app.screen === 'event') { chooseEvent(Number(eventEl.dataset.event)); return; }
    const pickEl = ev.target.closest('[data-pick]');
    if (pickEl && app.screen === 'pick') { resolvePick(Number(pickEl.dataset.pick)); return; }
    const actionEl = ev.target.closest('[data-action]');
    if (actionEl) handleAction(actionEl.dataset.action);
  });

  document.addEventListener('mouseover', ev => {
    const host = ev.target.closest('[data-tip]');
    const old = $('.tooltip'); if (old) old.remove();
    if (!host) return;
    const stage = $('#stage').getBoundingClientRect();
    const scale = stage.width / 1280;
    const r = host.getBoundingClientRect();
    const tip = document.createElement('div');
    tip.className = 'tooltip';
    tip.innerHTML = host.dataset.tip;
    tip.style.left = Math.min(950, Math.max(12, (r.left - stage.left) / scale - 90)) + 'px';
    tip.style.top = ((r.bottom - stage.top) / scale + 10) + 'px';
    $('#stage').appendChild(tip);
  });

  document.addEventListener('keydown', ev => {
    startDrone();
    const key = ev.key.toLowerCase();
    if (key === 'm') { toggleMute(); render(); return; }
    if (app.screen === 'title' && (key === 'enter' || key === ' ')) { startRun(); return; }
    if ((app.screen === 'victory' || app.screen === 'death') && (key === 'r' || key === 'enter')) { startRun(); return; }
    if (app.screen === 'map' && app.run) {
      const reach = reachableNodes(app.run);
      if (key === 'arrowleft' || key === 'arrowright') {
        app.mapSel = (app.mapSel + (key === 'arrowright' ? 1 : -1) + reach.length) % reach.length;
        render();
      } else if (key === 'enter' && reach[app.mapSel]) travelTo(reach[app.mapSel]);
      return;
    }
    if (app.screen !== 'combat' || !app.combat || app.busy) return;
    if (key === 'e' || key === ' ') { ev.preventDefault(); endTurn(); return; }
    if (key === 'escape') { app.selected = null; render(); return; }
    if (app.selected !== null && (key === 'arrowleft' || key === 'arrowright' || key === 'tab')) {
      ev.preventDefault();
      const alive = app.combat.enemies.map((e, i) => e.alive ? i : -1).filter(i => i >= 0);
      const pos = alive.indexOf(app.targetIdx);
      const step = key === 'arrowleft' ? -1 : 1;
      app.targetIdx = alive[(pos + step + alive.length) % alive.length];
      render();
      return;
    }
    if (app.selected !== null && key === 'enter') {
      const enemy = app.combat.enemies[app.targetIdx];
      if (enemy?.alive) playSelected(enemy);
      return;
    }
    const num = key === '0' ? 9 : Number(key) - 1;
    if (Number.isInteger(num) && num >= 0 && num < app.combat.hand.length) clickCard(num);
  });

  render();
}
