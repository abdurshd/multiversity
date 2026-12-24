import type { Camera } from 'three';

/* Blows felt through the ground: whoever makes the noise adds to it, the camera shakes it off. */
let strength = 0;
let clock = 0;
/** The last loud blow, for people who start at it. `at` counts in seconds of performance.now(). */
export const blow = { at: -99, force: 0 };

/** 1 is a shell bursting beside the viewer. */
export function jolt(amount: number) {
    strength = Math.min(1, strength + amount);
    if (amount >= .28 && performance.now() / 1000 - blow.at > 1.6) { blow.at = performance.now() / 1000; blow.force = Math.min(1, amount * 1.3); }
}

let stunned = 0;
/** A burst close by: for some seconds the world sways. 1 is right beside him. */
export function daze(amount: number) { stunned = Math.min(1, Math.max(stunned, amount)); }

/** Turn the settled camera a little; call after it has been aimed for this frame. */
export function shake(camera: Camera, dt: number) {
    if (strength < .004 && stunned < .01) { strength = stunned = 0; return; }
    clock += dt;
    camera.rotateZ(Math.sin(clock * 2.3) * stunned * .045);
    camera.rotateX(Math.sin(clock * 1.7 + 1) * stunned * .022);
    stunned *= Math.exp(-dt * .75);
    const k = strength * strength * .022 + strength * .005;
    camera.rotateX((Math.sin(clock * 47) + Math.sin(clock * 31.7 + 1)) * k * .6);
    camera.rotateY(Math.sin(clock * 38.3 + 2) * k * .5);
    camera.rotateZ(Math.sin(clock * 29.1 + 4) * k * .7);
    strength *= Math.exp(-dt * 3.4);
}

export const calm = () => { strength = stunned = 0; };
