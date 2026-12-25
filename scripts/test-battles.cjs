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
// ─── The gun he serves himself ─────────────────────────────────────────────
const guns = require('../src/experience/battle/gunnery.ts');
const strength = side => battle => battle.units.filter(u => u.side === side).reduce((n, u) => n + Math.max(0, u.hp), 0);
/** The battle some seconds after its start, with him behind the gun on the flank. */
const atGun = (id, wait = 1) => {
    const b = beats.get(id), battle = sims.createBattle(b.battle, battleDeployment(b));
    for (let i = 0; i < wait * 30; i++) sims.tick(battle, 1 / 30);
    assert.equal(guns.serveGun(battle, 0), false, `${id}: nobody serves a gun from the hill`);
    sims.joinField(battle, battle.guns[0].x, battle.guns[0].z, 0, true);
    assert.ok(guns.serveGun(battle, 0), `${id}: he takes over the gun`);
    return battle;
};
/** Everybody but one enemy leaves; he stands `far` before the muzzle, and the gun is laid at him. */
const duel = (id, far, laid) => {
    const battle = atGun(id), gun = guns.gunOf(battle), foe = battle.units.find(u => u.side === 'enemy' && u.type === 'infantry');
    battle.units = [foe, ...battle.units.filter(u => u.side === 'player').slice(0, 1)];
    gun.turn = gun.aim.turn = 0;
    gun.lift = gun.aim.lift = laid;
    const at = far ? { x: gun.x + Math.sin(gun.heading) * far, z: gun.z + Math.cos(gun.heading) * far } : guns.foresee(battle, gun);
    Object.assign(foe, { x: at.x, z: at.z, state: 'hold', hp: 1000 });
    Object.assign(battle.units[1], { x: gun.x - 60, z: gun.z, state: 'hold' });
    return { battle, gun, foe };
};
let armed = 0;
for (const [id, b] of beats) {
    const battle = sims.createBattle(b.battle, battleDeployment(b)), piece = guns.pieceOf(b.battle);
    assert.equal(battle.guns.length > 0, piece !== null, `${id}: guns wherever there is artillery, none in the streets`);
    if (!piece) continue;
    armed++;
    // the shot clears the ground before the muzzle and reaches the enemy
    battle.gunner = 0;
    const gun = battle.guns[0], { low, high } = guns.PIECES[piece], foe = battle.deployment.enemy.at, gap = Math.hypot(foe[0] - gun.x, foe[1] - gun.z);
    const reach = Math.max(...[0, .25, .5, .75, 1].map(f => guns.foresee(battle, { ...gun, lift: low + (high - low) * f }).far));
    assert.ok(reach > gap - 14, `${id}: the ${piece} reaches the enemy (${reach.toFixed(0)} of ${gap.toFixed(0)})`);
}
assert.ok(armed > 10, 'most battles have guns');
for (const [id, laid] of [['yorktown-allied', .02], ['alamein-battle', .02], ['omaha-go', 1.1], ['gates-battle', .5]]) {
    const { battle, gun, foe } = duel(id, 0, laid), before = foe.hp;
    assert.ok(guns.fireGun(battle), `${id}: the first round is in the barrel`);
    assert.equal(guns.fireGun(battle), false, `${id}: the crew must load first`);
    const { load } = guns.PIECES[gun.piece];
    for (let i = 0; i < 30 * 8 && foe.hp === before; i++) { Object.assign(foe, { speed: 0 }); guns.gunsTick(battle, 1 / 30); battle.time += 1 / 30; }
    assert.ok(foe.hp < before - 30, `${id}: a shot that is laid on a man hits him (${(before - foe.hp).toFixed(0)})`);
    battle.time = Math.max(battle.time, gun.fired + load);
    assert.ok(guns.fireGun(battle), `${id}: loaded again`);
}
{
    // canister close by, and none far off
    const near = duel('marengo-battle', 20, 0);
    near.gun.canister = true;
    guns.fireGun(near.battle);
    assert.ok(near.foe.hp < 950 && !near.battle.shots.length, 'canister sweeps the ground before the muzzle');
    const far = duel('marengo-battle', 70, 0);
    far.gun.canister = true;
    guns.fireGun(far.battle);
    assert.equal(far.foe.hp, 1000, 'and does not carry far');
}
{
    // round shot skips on over dry ground and is lost in the mud
    const skips = bounce => {
        const { battle, gun, foe } = duel('marengo-battle', 0, .02);
        foe.x = 500;
        battle.air = { ...battle.air, bounce };
        guns.fireGun(battle);
        let last = 0;
        for (let i = 0; i < 240 && battle.shots.length; i++) { const s = battle.shots[0]; last = Math.hypot(s.x - gun.x, s.z - gun.z); guns.gunsTick(battle, 1 / 30); }
        return last;
    };
    const dry = skips(1), mud = skips(.1);
    assert.ok(dry > mud + 12, `the ball runs farther on dry ground (${dry.toFixed(0)} against ${mud.toFixed(0)})`);
}
{
    // the same shots give the same day
    const day = () => {
        const battle = atGun('gettysburg-attack', 4);
        for (let i = 0; i < 30 * 20; i++) { guns.layGun(battle, Math.sin(i / 50) * .3, -.3); guns.fireGun(battle); sims.tick(battle, 1 / 30); }
        return [strength('enemy')(battle), strength('player')(battle), battle.guns[0].rounds];
    };
    const once = day();
    assert.deepEqual(day(), once, 'the same laying gives the same day');
    assert.ok(once[2] >= 3, 'and the crew keeps up its fire');
}
console.log(`Battle checks passed (${HARD.length} hard battles, ${hits} times carried back).`);
