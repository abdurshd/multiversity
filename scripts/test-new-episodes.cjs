/* Regression checks for the US Independence, Hitler, Cold War, Future Earth, AI, COVID, Lenin and USSR episodes:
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

const episodes = [['us-independence', 'usIndependence'], ['hitler-rise', 'hitlerRise'], ['cold-war', 'coldWar'], ['future-earth', 'futureEarth'], ['ai-revolution', 'aiRevolution'], ['covid-pandemic', 'covidPandemic'], ['lenin-revolution', 'leninRevolution'], ['ussr-collapse', 'ussrCollapse']];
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

if (failures) { console.error(`\n${failures} problem(s)`); process.exit(1); }
console.log('\nall checks passed');
