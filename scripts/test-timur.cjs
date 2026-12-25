/* Deterministic source-level regression checks. Browser/GPU checks are separate. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => {
    const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
        fileName: filename,
    });
    module._compile(outputText, filename);
};
const { timurScript: script } = require('../src/experience/scripts/timur.ts');
const { useExperience } = require('../src/experience/store.ts');
const { streets } = require('../src/experience/walk/streets.ts');
const { useTimurNavigation } = require('../src/experience/ui/timurNavigation.ts');
const state = () => useExperience.getState();
let assertions = 0;
function check(condition, message) { assert.ok(condition, message); assertions++; }
const visited = new Set();
function walk(id) {
    check(!!script.beats[id], `Missing beat: ${id}`);
    if (visited.has(id)) return;
    visited.add(id);
    const b = script.beats[id];
    check(b.id === id, `Beat key mismatch: ${id}`);
    if (b.kind === 'cinematic') {
        check(b.narration.length > 0 && b.shots.length > 0, `Empty cinematic: ${id}`);
        b.shots.forEach(s => check(s.duration > 0 && s.path.length > 0 && s.lookPath.length > 0, `Invalid shot: ${id}`));
        walk(b.next);
    }
    if (b.kind === 'explore') b.hotspots.forEach(h => { if (h.advancesTo) walk(h.advancesTo); });
    if (b.kind === 'choice') b.options.forEach(o => walk(o.next));
    if (b.kind === 'battle') { walk(b.battle.onVictory); walk(b.battle.onDefeat); }
    if (b.kind === 'ride') walk(b.next);
}
walk(script.startBeat);
check(visited.size === Object.keys(script.beats).length, 'All beats reachable from title');
const exploration = script.beats['explore-city'];
exploration.hotspots.forEach(h => check(!!h.closeUp?.path.length && !!h.closeUp?.lookPath.length, `Landmark has focus framing: ${h.id}`));
function start() { state().loadScript(script); state().begin(); state().skipCinematic(); }
function choice(id) {
    const beat = script.beats[state().beatId];
    const option = beat.options.find(o => o.id === id);
    check(!!option, `Available choice ${id} in ${beat.id}`);
    state().choose(option.effects, option.flags, option.next);
}
function council() { state().choose(undefined, undefined, 'council-choice'); }
/** Leaves a walk through the marker that leads on. */
function leave(id) {
    const beat = script.beats[state().beatId], exits = beat.kind === 'explore' ? beat.hotspots.filter(h => h.advancesTo) : [];
    check(beat.id === id && state().phase === 'explore', `Reached on foot: ${id}`);
    check(exits.length === 1, `One way on from ${id}`);
    state().choose(undefined, undefined, exits[0].advancesTo);
}
/** The road east begins on the ice, the letter west in a camp above the straits and goes on to the harbour, and the succession on a roof at night and the boy’s hill. */
const east = () => { choice('east'); leave('ice-crossing'); state().skipCinematic(); };
const west = (letter = 'ask-ships', ships = 'hire') => { choice('west'); state().skipCinematic(); check(state().beatId === 'straits-camp', 'The army comes to the straits'); state().skipCinematic(); choice(letter); state().skipCinematic(); leave('harbour-walk'); choice(ships); state().skipCinematic(); };
const home = (answer = 'measure', use = 'arc') => { choice('consolidate'); state().skipCinematic(); leave('stars-night'); choice(answer); state().skipCinematic(); leave('hill-walk'); choice(use); state().skipCinematic(); };
start();
check(state().phase === 'explore', 'Intro reaches exploration');
state().visitHotspot('mosque'); state().openHotspot('mosque'); state().visitHotspot('mosque');
check(state().visitedHotspots.length === 1, 'Repeated discovery is idempotent');
const before = JSON.stringify({stats:state().stats, beatId:state().beatId, visited:state().visitedHotspots});
for (const command of ['in','out','overview','overview']) useTimurNavigation.getState().request(command);
check(before === JSON.stringify({stats:state().stats, beatId:state().beatId, visited:state().visitedHotspots}), 'Camera controls preserve story progress');
state().openHotspot(null); check(state().activeHotspotId === null, 'Dismiss returns to map');
council(); east(); check(state().phase === 'ride', 'The road east is ridden'); state().skipRide(); choice('wait'); state().skipCinematic();
check(state().ending.id === 'historical-fragmentation', 'East / winter produces historical ending');
start(); council(); home(); choice('shahrukh'); choice('negotiate'); state().skipCinematic();
check(state().ending.id === 'unified-succession', 'Diplomatic succession ending');
for (const [branch, battleId, expected] of [['east','china-campaign','immortal-emir'],['west','gates-of-europe','western-campaign']]) {
    start(); council(); if (branch === 'east') { east(); state().skipRide(); choice('press-on'); } else west();
    const beat = script.beats[state().beatId];
    check(beat.kind === 'battle', `${branch} reaches battle`);
    // Test graph outcome wiring, not real-time combat or balance.
    state().addFlags([`${battleId}:victory`, `${battleId}:won`]); state().finishBattle('victory', beat.battle.onVictory); state().skipCinematic();
    check(state().ending.id === expected, `${branch} victory ending`);
    start(); council(); if (branch === 'east') { east(); state().skipRide(); choice('press-on'); } else west();
    const defeatBeat = script.beats[state().beatId];
    state().addFlags([`${battleId}:defeat`]); state().finishBattle('defeat', defeatBeat.battle.onDefeat); state().skipCinematic();
    check(state().ending.id === 'historical-fragmentation', `${branch} defeat ending`);
}
for (const time of ['early', 'late']) {
    start(); council(); east(); state().arrive(time);
    const { flag, narration } = script.beats['ride-otrar'].arrivals[time];
    check(state().flags.includes(flag) && state().phase === 'ride', `Arriving ${time} is remembered and told`);
    narration.forEach(() => state().advanceNarration());
    check(state().beatId === 'otrar-choice' && state().rideTime === null, `Arriving ${time} leads on to the decision`);
}
// The autumn before the council: every answer about the craftsmen and the marriage leads on to the square, and is remembered at the end.
for (const craft of ['free-crafts', 'pay-crafts', 'keep-crafts']) for (const page of ['read-page', 'queen-speaks', 'tear-page']) {
    start(); leave('mosque-site'); choice(craft); state().skipCinematic(); check(state().beatId === 'feast', `${craft} leads to the feast`);
    state().skipCinematic(); choice(page); leave('explore-city'); check(state().beatId === 'council-choice', 'The square leads to the council');
    west(); const fight = script.beats[state().beatId]; state().addFlags(['gates-of-europe:defeat']); state().finishBattle('defeat', fight.battle.onDefeat); state().skipCinematic();
    const told = state().ending.epilogue.map(line => line.text), kept = script.memories.filter(m => state().flags.includes(m.when));
    check(kept.length === 4 && kept.every(m => told.includes(m.text)), `${craft} and ${page} are told in the epilogue`);
}
for (const [letter, flag] of [['ask-ships', 'ships-asked'], ['demand-ships', 'ships-forced'], ['write-kings', 'kings-told']]) { start(); council(); west(letter); check(state().flags.includes(flag) && state().beatId === 'gates-battle', `${letter} leads to the gates`); }
for (const [answer, flag] of [['flatter', 'boy-flattery'], ['measure', 'boy-measure'], ['ask-boy', 'boy-asked']]) { start(); council(); home(answer); check(state().flags.includes(flag) && state().beatId === 'heir-choice', `${answer} leads to the question of the heir`); }

for (const [use, flag] of [['arc', 'hill-arc'], ['school', 'hill-school'], ['wall', 'hill-wall']]) { start(); council(); home('measure', use); check(state().flags.includes(flag) && state().beatId === 'heir-choice', `${use} on the hill leads to the succession`); }
for (const [ships, flag] of [['hire', 'ships-hired'], ['build', 'ships-built'], ['bridge', 'ships-bridged']]) { start(); council(); west('ask-ships', ships); check(state().flags.includes(flag) && state().beatId === 'gates-battle', `${ships} in the harbour leads to the battle`); }

// No road through the episode is shorter than seven played parts.
let shortest = Infinity;
(function road(id, played) {
    const b = script.beats[id], n = played + (['explore', 'choice', 'battle', 'ride'].includes(b.kind) ? 1 : 0);
    if (b.kind === 'ending') { shortest = Math.min(shortest, n); return; }
    const on = b.kind === 'explore' ? b.hotspots.flatMap(h => h.advancesTo ?? []) : b.kind === 'choice' ? b.options.map(o => o.next) : b.kind === 'battle' ? [b.battle.onVictory, b.battle.onDefeat] : [b.next, ...(b.byFlag ?? []).map(([, next]) => next)];
    on.forEach(next => road(next, n));
})(script.startBeat, 0);
check(shortest >= 7, `Every road has at least seven played parts, the shortest has ${shortest}`);

// Every walk frames its places, by a shot of their own or by a stop from which one looks at them, keeps them and its work inside the ground one may walk on, and says everything in three languages.
const remembered = new Set(script.memories.map(m => m.when)), texts = ['en', 'uz', 'ko'].map(lang => JSON.parse(fs.readFileSync(`${__dirname}/../src/locales/${lang}/experience/timur.json`, 'utf8')));
const keysOf = (value, at = '') => typeof value === 'object' ? Object.entries(value).flatMap(([k, v]) => keysOf(v, `${at}.${k}`)) : [at];
texts.slice(1).forEach((text, i) => check(keysOf(text).sort().join() === keysOf(texts[0]).sort().join(), `Key parity: ${['uz', 'ko'][i]}`));
for (const b of Object.values(script.beats)) {
    if (b.kind === 'choice') b.options.forEach(o => texts.forEach((text, i) => {
        check(!!text.beats[b.id].options[o.id]?.label && !!text.beats[b.id].options[o.id]?.description, `Option told: ${b.id}/${o.id} ${i}`);
        check(!!text.street.notes[o.id] && (b.id === 'council-choice' || !!text.street.news[o.id]), `Note and news: ${o.id} ${i}`);
    }));
    if (b.kind !== 'explore') continue;
    b.hotspots.forEach(h => { check(h.closeUp ? !!h.closeUp.path.length && !!h.closeUp.lookPath.length : !!streets[b.environment]?.stops[h.id], `Framed: ${h.id}`); texts.forEach(text => check(!!text.beats[b.id].hotspots[h.id]?.description, `Place told: ${h.id}`)); });
    (b.deeds ?? []).forEach(d => { check(remembered.has(d.flag), `Remembered: ${d.flag}`); texts.forEach(text => check(!!text.beats[b.id].deeds[d.id]?.reply, `Deed told: ${d.id}`)); });
    if (!b.walk) continue;
    const [x0, x1, z0, z1] = b.walk.bounds, free = ([x, , z], room = 0) => x >= x0 && x <= x1 && z >= z0 && z <= z1 && b.walk.blocks.every(([u, v, r]) => Math.hypot(x - u, z - v) >= r + room);
    check(free(b.walk.start, .3), `Free to start: ${b.id}`);
    b.hotspots.forEach(h => check(free(h.position), `Free to stand: ${h.id}`));
}
state().reset();
check(state().phase === 'loading' && !state().ending && state().flags.length === 0 && state().visitedHotspots.length === 0, 'Replay resets run');
console.log(`Timur regression checks passed: ${assertions} assertions, ${visited.size} reachable beats. No browser or combat simulation claimed.`);
