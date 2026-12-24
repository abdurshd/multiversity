/* The battles without a picture: the same orders give the same day, the hard ones are lost without them,
   and a commander among his men steadies them, can be carried off, and never wins the day by standing there. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => {
    const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8').replace(/import\.meta\.env\.DEV/g, 'false'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
        fileName: filename,
    });
    module._compile(outputText, filename);
};
const sims = require('../src/experience/battle/battleSim.ts');
const { battleDeployment } = require('../src/experience/battle/deployment.ts');

const HARD = ['valmy-republic', 'marengo-battle', 'odeon-battle', 'sa-battle', 'pusan-battle', 'chosin-battle', 'gettysburg-hold', 'sudeten-battle'];
const beats = new Map();
const folder = path.join(__dirname, '../src/experience/scripts');
for (const file of fs.readdirSync(folder)) for (const script of Object.values(require(path.join(folder, file)))) {
    for (const beat of Object.values(script?.beats ?? {})) if (beat.kind === 'battle') beats.set(beat.id, beat);
}

/** Plays one battle to its end, taking the first answer whenever it asks. */
function play(beat, { orders = false, present = false } = {}) {
    const sim = sims.createBattle(beat.battle, battleDeployment(beat));
    let carried = 0, last = sim.carriedAt;
    while (!sim.outcome && sim.time < 200) {
        const event = sims.dueEvent(sim);
        if (event) {
            sim.firedEvents.push(event.id);
            sim.lastEventTime = sim.time;
            sims.applyModifier(sim, event.options[0].mod);
        }
        if (orders) {
            const foes = sim.units.filter(u => u.side === 'enemy' && u.state !== 'dead' && u.state !== 'rout');
            const crowd = u => foes.filter(v => (v.x - u.x) ** 2 + (v.z - u.z) ** 2 < 36).length;
            if (sim.abilities.strike.cooldown <= 0 && foes.length && sim.time > 3) {
                const at = foes.reduce((best, u) => crowd(u) > crowd(best) ? u : best);
                sims.triggerAbility(sim, 'strike', { x: at.x, z: at.z });
            }
            if (sim.abilities.rally.cooldown <= 0 && sims.morale(sim, 'player') < .8) sims.triggerAbility(sim, 'rally');
            if (sim.abilities.charge.cooldown <= 0 && sim.units.some(u => u.side === 'player' && u.state === 'fight')) sims.triggerAbility(sim, 'charge');
        }
        const own = present && sim.units.filter(u => u.side === 'player' && u.company >= 0 && u.state !== 'dead' && u.state !== 'rout');
        if (own && own.length) {
            const x = own.reduce((n, u) => n + u.x, 0) / own.length, z = own.reduce((n, u) => n + u.z, 0) / own.length;
            if (!sim.leader && sim.time > 2) sims.joinField(sim, x, z, 0, true);
            if (sim.leader) { sim.leader.x = x; sim.leader.z = z; }
        }
        sims.tick(sim, 1 / 30);
        if (sim.carriedAt !== last) {
            last = sim.carriedAt;
            carried++;
            assert.equal(sim.leader, null, `${beat.id}: he is off the field once he is carried back`);
        }
    }
    assert.ok(sim.outcome, `${beat.id} comes to an end`);
    return { outcome: sim.outcome, time: sim.time, player: sims.morale(sim, 'player'), enemy: sims.morale(sim, 'enemy'), carried };
}

let hits = 0;
for (const id of HARD) {
    const beat = beats.get(id);
    assert.ok(beat, `${id} exists`);
    const idle = play(beat);
    assert.deepEqual(play(beat), idle, `${id}: the same day twice`);
    assert.equal(idle.outcome, 'defeat', `${id} is lost without orders`);
    const led = play(beat, { present: true });
    assert.equal(led.outcome, 'defeat', `${id} is not won by standing among the men`);
    hits += led.carried;
    assert.notEqual(play(beat, { orders: true }).outcome, 'defeat', `${id} can be won with orders`);
}
assert.ok(hits > 0, 'a commander in the thick of it can be hit');

// "follow me" brings the nearest company to him, and it stays when he lets it go
const beat = beats.get('gettysburg-hold');
const sim = sims.createBattle(beat.battle, battleDeployment(beat));
sims.joinField(sim, 0, 60, 0, true);
const company = sims.companyAtHand(sim);
assert.ok(company >= 0 && sims.callCompany(sim, company) !== false && sim.leader.follow === company, 'the nearest company answers');
const away = () => { const c = sims.companies(sim, [])[company]; return Math.hypot(c.x - sim.leader.x, c.z - sim.leader.z); };
sim.leader.z = 72;
for (let i = 0; i < 150; i++) sims.tick(sim, 1 / 30);
const near = away();
assert.ok(near < 16, `the company closes up behind him (${near.toFixed(1)})`);
sims.leaveField(sim);
assert.equal(sim.leader, null, 'and he can go back to the hill');
console.log(`Battle checks passed (${HARD.length} hard battles, ${hits} times carried back).`);
