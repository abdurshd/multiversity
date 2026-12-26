// Slipping past patrols, without a picture: what a guard can see, that every course can be crossed unseen, and that being stopped never ends it.
const fs = require('fs'), path = require('path'), ts = require('typescript');
require.extensions['.ts'] = (module, file) => module._compile(ts.transpileModule(fs.readFileSync(file, 'utf8').replace(/import\.meta\.env\.DEV/g, 'false'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }, fileName: file,
}).outputText, file);
const from = (file) => require(path.join(__dirname, '../src/experience', file));
const { sight, muster, solid } = from('sneak/watch.ts'), { nightfall, pass, fallBack, letGo } = from('sneak/night.ts'), { COURSES } = from('sneak/courses.ts'), { walkAround } = from('walk/route.ts');

let failed = 0;
const check = (ok, what) => { if (ok) console.log('  ok', what); else { failed++; console.error('  FAIL', what); } };

console.log('what a guard sees');
{
    const wall = (h) => ({ blocks: [{ x: 0, z: 2, w: 3, d: .6, h }], pools: [], bounds: [-20, 20, -20, 20] }), open = { blocks: [], pools: [], bounds: [-20, 20, -20, 20] };
    const [guard] = muster([{ id: 'a', light: 'lantern', pace: 1, stops: [{ at: [0, 0], face: 0, wait: 9 }] }]), at = (x, z, low = false) => ({ x, z, low, noise: 0 });
    check(sight(open, guard, at(0, 3)) > .4 && sight(open, guard, at(0, -3)) === 0, 'what is before him, and nothing behind his back');
    check(sight(wall(3), guard, at(0, 3.4)) === 0 && sight(wall(1.2), guard, at(0, 3.4)) > 0 && sight(wall(1.2), guard, at(0, 3.4, true)) === 0, 'nobody behind a wall, and behind a woodpile only those who stand up');
    check(sight(open, guard, at(0, 11)) === 0 && sight({ ...open, pools: [{ x: 0, z: 11, r: 2 }] }, guard, at(0, 11)) > 0, 'a man far off only when he stands under a lamp');
    check(sight(open, guard, at(0, 3), 2) <= sight(open, guard, at(0, 3)) && sight(open, guard, at(0, 6.5), 2) === 0 && sight(open, guard, at(0, 6.5)) > 0, 'less of it after failures');
}

const DT = .05;
const copy = (night) => ({ ...night, me: { ...night.me }, guards: night.guards.map((g) => ({ ...g, spot: [...g.spot], path: g.path.map((p) => [...p]) })) });
/** Walks to a hiding place, and does what there is to do there. Returns why it failed. */
function leg(night, [tx, tz, gait, goal]) {
    const way = walkAround({ player: '', start: [0, 0, 0], bounds: night.course.ground.bounds }, [night.me.x, night.me.z], [tx, tz], .05, (x, z) => solid(night.course.ground, x, z, .4)) ?? [[tx, tz]];
    for (let i = 0; i < 60 / DT; i++) {
        while (way.length > 1 && Math.hypot(way[0][0] - night.me.x, way[0][1] - night.me.z) < .25) way.shift();
        const dx = way[0][0] - night.me.x, dz = way[0][1] - night.me.z, gap = Math.hypot(dx, dz), there = way.length === 1 && gap < .25;
        const seen = pass(night, { x: there ? 0 : dx / gap, z: there ? 0 : dz / gap, hush: gait === 'hush', low: gait === 'low', work: !!goal && there }, DT).find((e) => e.what === 'stir' || e.what === 'caught');
        if (seen) return `${seen.what} by ${seen.guard.round.id}`;
        if (night.over || there && (!goal || night.goal >= goal)) return null;
    }
    return 'too long';
}
/** Hiding places in their order: where, how he goes there, and the goal that is reached by then. */
const ROUTES = {
    smolny: [[3.6, -9, 'hush'], [-.2, -13, 'hush'], [-.2, -19.2, 'hush'], [-5.8, -24.4, 'hush'], [-3.8, -27.4, 'low'], [3.9, -30.9, 'low'], [-5.6, -41.5, 'low'], [-5, -46.5, 'low'], [-7.7, -59.1, 'hush'], [-3.6, -64.5, 'low'], [7.6, -71.1, 'hush'], [-7.7, -84.9, 'hush'], [-3.4, -91, 'low'], [-1, -99.5, 'hush']],
    marquee: [[-11, 9, 'hush'], [-10.6, 5.5, 'hush', 1], [-10.4, -1, 'hush'], [-8.6, -11.1, 'hush'], [-6.2, -15, 'low'], [0, -10.6, 'hush', 2], [0, -8.6, 'low', 3], [0, -10.9, 'low'], [-1.4, -17.4, 'hush'], [-5.6, -16, 'low'], [-5.4, -26, 'hush']],
    keller: [[10.8, 11, 'hush'], [6, 10.8, 'low'], [-3.6, 10.8, 'low'], [-6, 10.8, 'low'], [-10.6, 7.6, 'low', 1], [-10.6, 1.2, 'hush'], [-6, 1.2, 'low'], [-10.7, -5.4, 'low'], [-10.8, -9.4, 'low', 2], [-6.6, -8, 'low'], [-1, -7.7, 'low', 3]],
};
for (const [id, course] of Object.entries(COURSES)) {
    console.log(id);
    const { ground, goals, corners, start } = course;
    check([start, ...goals.map((g) => g.at), ...corners].every(([x, z]) => !solid(ground, x, z, .3)), 'every place that matters can be stood on');
    let night = nightfall(course), why = '';
    for (const stop of ROUTES[id]) {
        const waiting = copy(night); let gone = null;
        for (let wait = 0; wait < 90 && !gone; wait++) {
            const now = copy(waiting);
            why = leg(now, stop);
            if (!why) gone = now;
            for (let t = 0; t < 1 && !gone; t += DT) if (pass(waiting, { x: 0, z: 0, hush: true, low: true, work: false }, DT).some((e) => e.guard)) wait = 99;
        }
        if (!gone) { why = `${why} on the way to ${stop.slice(0, 2)}`; break; }
        night = gone;
    }
    check(!why && night.over, `can be crossed without a sound${why ? `: ${why}` : `, in ${Math.round(night.clock)} s by somebody who knows every round`}`);
    // straight at every goal, upright, in the middle of the way
    night = nightfall(course);
    for (let t = 0; t < 180; t += .05) pass(night, { x: 0, z: 0, hush: false, low: false, work: false }, .05);
    check(!night.times, 'whoever is still reading at the start is left alone');
    night = nightfall(course);
    for (let t = 0; t < 240 && !night.over && !night.caught; t += DT) {
        const [x, z] = goals[night.goal].at, dx = x - night.me.x, dz = z - night.me.z, gap = Math.hypot(dx, dz);
        pass(night, { x: gap < .2 ? 0 : dx / gap, z: gap < .2 ? 0 : dz / gap, hush: false, low: false, work: gap < .6 }, DT);
    }
    check(!!night.caught, 'whoever just walks through is stopped');
    const guard = night.caught;
    fallBack(night);
    check(!night.caught && night.ease === 0 && corners.some(([x, z]) => x === night.me.x && z === night.me.z), 'after running he is back at a safe corner, and the night goes on');
    night.caught = guard; night.times = 2; letGo(night);
    const eased = night.ease; night.caught = guard; night.times = 9; letGo(night);
    check(eased > 0 && night.ease <= 2 && night.free > 5, 'after two failures the patrols are slacker, and whoever talked his way past is left alone for a while');
}

console.log('in the stories');
for (const file of ['leninRevolution', 'usIndependence', 'hitlerRise']) {
    const script = Object.values(from(`scripts/${file}.ts`)).find((v) => v && v.beats), beats = Object.values(script.beats).filter((b) => b.kind === 'sneak');
    check(beats.length === 1, `${file} has one crossing`);
    for (const beat of beats) {
        check(COURSES[beat.course].goals.map((g) => g.id).join() === beat.goals.map((g) => g.id).join() && COURSES[beat.course].goals.every((g, i) => !g.work || beat.goals[i].verb), `${beat.id} names every goal of its course`);
        check(beat.answers.some((a) => a.to === 'back') && beat.answers.filter((a) => a.to === 'on').length >= 2, `${beat.id} always leaves a way out`);
        check([beat.next, ...(beat.byFlag ?? []).map(([, to]) => to)].every((to) => script.beats[to]), `${beat.id} leads on`);
    }
}
if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log('all good');
