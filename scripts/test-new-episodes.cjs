/* Regression checks for the US Independence, Hitler, Cold War, Future Earth, AI, COVID, Lenin, USSR and World War episodes:
   node scripts/test-new-episodes.cjs
   - every beat link points at a real beat, and every beat is reachable from the start
   - every ending can be reached by some path (battles can be won or lost)
   - en / uz / ko translation files have exactly the same keys */
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText, filename);

const episodes = [['us-independence', 'usIndependence'], ['hitler-rise', 'hitlerRise'], ['cold-war', 'coldWar'], ['future-earth', 'futureEarth'], ['ai-revolution', 'aiRevolution'], ['covid-pandemic', 'covidPandemic'], ['lenin-revolution', 'leninRevolution'], ['ussr-collapse', 'ussrCollapse'], ['world-war-1', 'worldWar1'], ['world-war-2', 'worldWar2']];
let failures = 0;
const fail = (message) => { failures += 1; console.error('  ✗', message); };

function keys(node, prefix = '') {
    return Object.entries(node).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]));
}

for (const [chapterId, file] of episodes) {
    console.log(chapterId);
    const mod = require(path.resolve(__dirname, `../src/experience/scripts/${file}.ts`));
    const script = Object.values(mod).find((value) => value && value.chapterId === chapterId);
    const beats = script.beats;

    // walk every path, collecting the flag sets that reach the ending
    const finals = [];
    const seen = new Set();
    const visited = new Set();
    const walk = (id, flags, depth) => {
        if (depth > 60) return fail(`loop at ${id}`);
        const beat = beats[id];
        if (!beat) return fail(`missing beat ${id}`);
        visited.add(id);
        const key = `${id}|${[...flags].sort().join(',')}`;
        if (seen.has(key)) return;
        seen.add(key);
        if (beat.kind === 'ending') { finals.push(flags); return; }
        if (beat.kind === 'cinematic') return walk(beat.byFlag?.find(([flag]) => flags.has(flag))?.[1] ?? beat.next, flags, depth + 1);
        if (beat.kind === 'ride') {
            // skipped, early or late: all three lead on
            for (const { flag } of [{}, beat.arrivals.early, beat.arrivals.late]) walk(beat.next, new Set(flag ? [...flags, flag] : flags), depth + 1);
            return;
        }
        if (beat.kind === 'sneak') {
            // unseen, stopped with any of the answers, or the long way round: the story goes on from all of them
            for (const extra of [[beat.unseen], [beat.around], ...beat.answers.map((a) => a.flags ?? [])]) {
                const now = new Set([...flags, ...extra]);
                walk(beat.byFlag?.find(([flag]) => now.has(flag))?.[1] ?? beat.next, now, depth + 1);
            }
            return;
        }
        if (beat.kind === 'explore') {
            const exit = beat.hotspots.find((h) => h.advancesTo);
            if (!exit) return fail(`${id} has no exit hotspot`);
            return walk(exit.advancesTo, flags, depth + 1);
        }
        if (beat.kind === 'choice') {
            for (const option of beat.options) walk(option.next, new Set([...flags, ...(option.flags ?? [])]), depth + 1);
            return;
        }
        if (beat.kind === 'battle') {
            const b = beat.battle.id;
            walk(beat.battle.onVictory, new Set([...flags, `${b}:victory`, `${b}:won`, `${b}:commanded`]), depth + 1);
            walk(beat.battle.onDefeat, new Set([...flags, `${b}:defeat`, `${b}:commanded`]), depth + 1);
            return;
        }
        fail(`unknown beat kind at ${id}`);
    };
    walk(script.startBeat, new Set(), 0);
    for (const id of Object.keys(beats)) if (!visited.has(id)) fail(`beat ${id} is unreachable`);

    const resolve = (flags) => script.endings
        .filter((e) => (e.requiresFlags ?? []).every((f) => flags.has(f)) && !(e.forbidsFlags ?? []).some((f) => flags.has(f)))
        .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))[0]?.id ?? script.defaultEnding;
    const reached = new Set(finals.map(resolve));
    for (const ending of script.endings) if (!reached.has(ending.id)) fail(`ending ${ending.id} is never reached`);
    console.log(`  ${Object.keys(beats).length} beats, ${finals.length} paths, ${reached.size}/${script.endings.length} endings reached`);

    const read = (lng) => keys(JSON.parse(fs.readFileSync(path.resolve(__dirname, `../src/locales/${lng}/experience/${chapterId}.json`), 'utf8')));
    const en = new Set(read('en'));
    for (const lng of ['uz', 'ko']) {
        let other;
        try { other = new Set(read(lng)); } catch { fail(`${lng} translation missing`); continue; }
        const missing = [...en].filter((k) => !other.has(k));
        const extra = [...other].filter((k) => !en.has(k));
        if (missing.length || extra.length) fail(`${lng}: ${missing.length} missing, ${extra.length} extra keys (${[...missing, ...extra].slice(0, 3).join(', ')})`);
        else console.log(`  ${lng}: ${other.size} keys, full parity`);
    }

    // The witness comments on every option, and on every outcome but the first, which has its own dispatch.
    const street = JSON.parse(fs.readFileSync(path.resolve(__dirname, `../src/locales/en/experience/${chapterId}.json`), 'utf8')).street;
    const choices = Object.values(beats).filter((beat) => beat.kind === 'choice');
    for (const [i, choice] of choices.entries()) for (const { id } of choice.options) {
        if (!street?.notes?.[id]) fail(`no street note for ${choice.id}/${id}`);
        if (i && !street?.news?.[id]) fail(`no street news for ${choice.id}/${id}`);
    }
}

// Deeds: carry it, hand it over, leave a flag that never decides an ending, and let go of nothing else on the way.
console.log('deeds');
const { openActs, actNear, outcome } = require('../src/experience/walk/deeds.ts');
let deeds = 0;
for (const file of ['timur', ...episodes.map(([, file]) => file)]) {
    const script = Object.values(require(path.resolve(__dirname, `../src/experience/scripts/${file}.ts`))).find((value) => value && value.beats && value.endings);
    const gates = new Set(script.endings.flatMap((e) => [...(e.requiresFlags ?? []), ...(e.forbidsFlags ?? [])]));
    const recalled = new Set([...(script.memories ?? []), ...script.endings.flatMap((e) => e.epilogue)].map((line) => line.when).filter(Boolean));
    for (const beat of Object.values(script.beats)) for (const deed of beat.deeds ?? []) {
        deeds += 1;
        const name = `${file}/${beat.id}/${deed.id}`, near = ([x, , z]) => [x + 1, z];
        if (gates.has(deed.flag)) fail(`${name} decides an ending`);
        if (!recalled.has(deed.flag)) fail(`${name} is never remembered`);
        const zone = beat.walk;
        for (const at of [deed.at, deed.carry?.to]) if (at && zone && (at[0] < zone.bounds[0] || at[0] > zone.bounds[1] || at[2] < zone.bounds[2] - 3 || at[2] > zone.bounds[3])) fail(`${name} lies outside the walk`);
        let act = actNear(openActs(beat.deeds, [], null), near(deed.at), 3);
        if (act?.deed !== deed || act.step !== 'start') { fail(`${name} cannot be begun`); continue; }
        let after = outcome(act);
        if (deed.carry) {
            if (after.carrying !== deed.id || after.flag) fail(`${name} is not picked up`);
            const open = openActs(beat.deeds, [], after.carrying);
            if (open.length !== 1 || actNear(open, near(deed.at), 3)) fail(`${name}: full hands can only hand over`);
            act = actNear(open, near(deed.carry.to), 3);
            after = act ? outcome(act) : after;
        }
        if (after.carrying || after.flag !== deed.flag) fail(`${name} does not end`);
        if (openActs(beat.deeds, [deed.flag], null).some((a) => a.deed === deed)) fail(`${name} comes back in a saved game`);
    }
}
console.log(`  ${deeds} deeds can be begun, finished and remembered`);
if (deeds < 3) fail('deeds are missing');

// Rides: nobody fails one, a good rider comes early and an idle one late, and the time of arrival is remembered but never decides an ending.
console.log('rides');
const { COURSES, arrivesWell } = require('../src/experience/ride/courses.ts');
const { layTrack } = require('../src/experience/ride/track.ts');
const { drive, place, setOff } = require('../src/experience/ride/drive.ts');
const DRIVERS = {
    idle: () => ({ steer: 0, gas: 0 }),
    wild: (go) => ({ steer: Math.sin(go.time * .9) > 0 ? 1 : -1, gas: 1 }),
    lost: () => ({ steer: 1, gas: 1 }),
    // looks ahead, picks the freest lane and steers for it
    good: (go, track, mount, things) => {
        let lane = 0, best = -Infinity;
        for (let l = -track.half + mount.half + .2; l <= track.half - mount.half - .2; l += .4) {
            let worth = -Math.abs(l - go.off) * .35 - Math.abs(l) * .05;
            for (const thing of things) {
                const [x, z] = place(thing, go.time, track), away = z - go.z, closing = go.speed - (thing.pace ?? 0);
                if (away < -3 || away - (thing.long ?? 0) > closing * 2.6 + 8) continue;
                const gap = Math.abs(track.off(x, z) - l) - thing.radius - mount.half;
                if (gap < .3) worth -= (thing.soft ? 6 : 20) * (1 - gap) * (1 - Math.max(0, away) / 90);
            }
            if (worth > best) { best = worth; lane = l; }
        }
        const z = go.z + Math.max(9, go.speed * 1.25), turn = Math.atan2(track.x(z) + lane - go.x, z - go.z) - go.head;
        return { steer: Math.max(-1, Math.min(1, turn * 3.2)), gas: Math.abs(turn) > .5 ? -.3 : 1 };
    },
};
/** Flies down the glide path and pulls up over the runway. */
const pilot = (go, track) => {
    const turn = (Math.atan(track.turn(go.z + 40)) - go.head - go.off * .004) * 4, high = go.y + go.rise * 1.2 - track.y(go.z + 60);
    return { steer: Math.max(-1, Math.min(1, turn)), gas: go.z > 3015 ? (go.y < 9 ? -1 : 0) : Math.max(-1, Math.min(1, high * .12)) };
};
for (const file of ['timur', 'worldWar1', 'worldWar2', 'coldWar', 'futureEarth', 'frenchRevolution', 'usIndependence', 'ussrCollapse']) {
    const script = Object.values(require(path.resolve(__dirname, `../src/experience/scripts/${file}.ts`))).find((value) => value && value.beats && value.endings);
    const gates = new Set(script.endings.flatMap((e) => [...(e.requiresFlags ?? []), ...(e.forbidsFlags ?? [])]));
    const recalled = new Set([...(script.memories ?? []), ...script.endings.flatMap((e) => e.epilogue)].map((line) => line.when).filter(Boolean));
    const rides = Object.values(script.beats).filter((beat) => beat.kind === 'ride');
    if (!rides.length) fail(`${file} has no ride`);
    for (const beat of rides) {
        const name = `${file}/${beat.id}`;
        for (const { flag, narration } of Object.values(beat.arrivals)) {
            if (gates.has(flag)) fail(`${name}: ${flag} decides an ending`);
            if (!recalled.has(flag)) fail(`${name}: ${flag} is never remembered`);
            if (!narration.length) fail(`${name}: nothing is said on arrival`);
        }
        if (beat.calls.some(({ at }, i) => at <= (beat.calls[i - 1]?.at ?? .05) || at > .95)) fail(`${name}: calls are out of order`);
        const localeFile = file === 'timur' ? 'timur' : script.chapterId;
        for (const lng of ['en', 'uz', 'ko']) {
            const text = JSON.parse(fs.readFileSync(path.resolve(__dirname, `../src/locales/${lng}/experience/${localeFile}.json`), 'utf8')), told = text.beats[beat.id];
            const whole = told?.prompt && told.place?.title && beat.calls.every((_, i) => told.calls?.[i]?.text) && ['early', 'late'].every((time) => beat.arrivals[time].narration.every((_, i) => told[time]?.[i]?.text));
            if (!whole) fail(`${name}: ${lng} text is incomplete`);
            for (const [i, line] of (script.memories ?? []).entries()) if (!text.memories?.[i]?.text) fail(`${file}: ${lng} memory ${line.when} is missing`);
        }
        const course = COURSES[beat.course], track = layTrack(course.lay), times = {}, well = {}, flies = course.mount.craft === 'plane';
        for (const [driver, hands] of Object.entries(flies ? { ...DRIVERS, good: pilot } : DRIVERS)) {
            const go = setOff(track, course.mount);
            while (!go.over && go.time < 240) drive(go, hands(go, track, course.mount, course.things), 1 / 60, track, course.mount, course.things);
            times[driver] = Math.round(go.time);
            well[driver] = arrivesWell(course, go);
            if (!go.over) fail(`${name}: the ${driver} driver never arrives`);
        }
        if (!well.good || times.good < 50) fail(`${name}: a good driver needs ${times.good} s, early is ${course.par} s`);
        if (well.idle || times.idle > 135) fail(`${name}: without a hand on the reins it takes ${times.idle} s`);
        console.log(`  ${name}: ${Object.entries(times).map(([driver, time]) => `${driver} ${time} s`).join(', ')}; early within ${course.par} s`);
    }
}

if (failures) { console.error(`\n${failures} problem(s)`); process.exit(1); }
console.log('\nall checks passed');
