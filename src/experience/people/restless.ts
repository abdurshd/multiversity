import { GUST } from '../look/gust';
import type { ClipName } from './clips';

/** Quiet ways to stand. Someone who stands long changes from one to another. */
const STANDING: readonly ClipName[] = ['idle', 'breathe', 'look', 'wait'];

/** Scatters small whole numbers over 0 to 1. */
export const scatter = (n: number) => { const s = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); };

/** The other pose that bystander n falls into from time to time; undefined for anyone who is busy. */
export function secondPose(clip: ClipName, n: number): ClipName | undefined {
    if (!STANDING.includes(clip)) return undefined;
    if (clip === 'look') return 'wait';
    if (clip === 'wait') return 'look';
    return scatter(n * 3.1) < .5 ? 'look' : 'wait';
}

const ROWS = 8192;
/** First row and length of the second pose in one number, because a crowd has no room for another attribute. Zero: stands still or moves by himself. */
export const packPose = (row: readonly [number, number, number] | undefined) => row && row[0] < ROWS && row[1] < 1024 ? row[0] + row[1] * ROWS : 0;

/** What a named person does while his script only says "idle": he shifts, breathes, waits. */
export function idling(clip: ClipName, seconds: number, phase: number): ClipName {
    if (clip !== 'idle') return clip;
    const turn = Math.floor((seconds + phase * 5.3) / 9.5);
    return (['idle', 'breathe', 'idle', 'wait'] as const)[((turn % 4) + 4) % 4];
}

/**
 * Small shifts of weight, turns of the shoulders and breath on top of the recorded pose, all from the member's own number.
 * crowdClip.w carries the second pose (see packPose).
 */
export const RESTLESS = /* glsl */`
${GUST}
    float crowdSecond() {
        float s = crowdTime.z;
        // whoever has just stopped stands for a moment before he shifts
        return smoothstep(.45, .8, sin(crowdClock * (.15 + .1 * fract(s * 3.7)) + s * 91.)) * smoothstep(1., 2.4, crowdClock - crowdTime.x);
    }
    vec3 crowdSway(vec3 p) {
        if (crowdClip.w <= 0.) return p;
        float s = crowdTime.z * 57.;
        float lean = smoothstep(0., 1.6, crowdClock - crowdTime.x) * clamp(sin(crowdClock * (.3 + .2 * fract(s)) + s * 6.3) * 1.7, -1., 1.);
        p.x += lean * (.021 * smoothstep(.08, .95, p.y) - .014 * smoothstep(1., 1.65, p.y));
        float breath = sin(crowdClock * (1.2 + .5 * fract(s * 3.1)) + s);
        p.z += .004 * breath * smoothstep(1., 1.25, p.y) * (1. - smoothstep(1.36, 1.5, p.y));
        p.y += .003 * breath * smoothstep(1.05, 1.4, p.y);
        float yaw = .055 * sin(crowdClock * .21 + s * 2.) * smoothstep(.85, 1.4, p.y);
        p.xz += vec2(p.z, -p.x) * yaw;
        return p;
    }
    /** Air in a hem that hangs free. */
    vec3 crowdWave(vec3 p) {
        float k = crowdHem();
        if (k <= 0.) return p;
        float t = crowdClock * 1.9 + crowdTime.z * 40., a = p.x * 9. + p.z * 7.;
        p.xz += k * k * .011 * vec2(sin(t + a), sin(t * .83 + a * 1.3 + 1.));
        // a gust takes the tails of a coat with it
        vec2 lee = vec2(dot(instanceMatrix[0].xz, breeze.xy), dot(instanceMatrix[2].xz, breeze.xy));
        p.xz += k * k * normalize(lee + 1e-5) * gustAt(instanceMatrix[3].xz) * (.05 + .035 * sin(t * 2.6 + a * .6));
        return p;
    }
    /** Ducks: knees forward, shoulders and hands up, chin down. */
    vec3 crowdDuck(vec3 p) {
        float k = crowdLook.z;
        if (k <= 0.) return p;
        float up = smoothstep(.95, 1.5, p.y), knee = exp(-pow((p.y - .48) / .2, 2.));
        p.y -= k * (.17 * smoothstep(.12, .95, p.y) + .07 * up);
        p.z += k * (.13 * knee + .17 * up - .05 * exp(-pow((p.y - .95) / .2, 2.)));
        return p;
    }
    /** The head turns on its neck: where crowdLook says, and, for those who stand about, now and then to one side. */
    mat3 crowdNod() {
        float s = crowdTime.z * 31., yaw = crowdLook.x, pitch = crowdLook.y + crowdLook.z * .4;
        if (crowdClip.w > 0.) {
            float now = crowdClock * (.17 + .13 * fract(s * 5.3)) + s * 9.;
            float aside = smoothstep(.35, .62, sin(now)) - smoothstep(.45, .7, sin(now * 1.37 + 2.));
            yaw += aside * .5 * (1. - min(1., abs(crowdLook.x) * 2.5));
            pitch += .1 * smoothstep(.6, .9, sin(now * .71 + 4.));
        }
        yaw *= visage.x; pitch *= visage.x;
        float c = cos(yaw), n = sin(yaw), d = cos(pitch), t = sin(pitch);
        return mat3(c, 0., -n, 0., 1., 0., n, 0., c) * mat3(1., 0., 0., 0., d, t, 0., -t, d);
    }
`;
