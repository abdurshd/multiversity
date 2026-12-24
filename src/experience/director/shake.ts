import type { Camera } from 'three';

/* Blows felt through the ground: whoever makes the noise adds to it, the camera shakes it off. */
let strength = 0;
let clock = 0;

/** 1 is a shell bursting beside the viewer. */
export function jolt(amount: number) {
    strength = Math.min(1, strength + amount);
}

/** Turn the settled camera a little; call after it has been aimed for this frame. */
export function shake(camera: Camera, dt: number) {
    if (strength < .004) { strength = 0; return; }
    clock += dt;
    const k = strength * strength * .022 + strength * .005;
    camera.rotateX((Math.sin(clock * 47) + Math.sin(clock * 31.7 + 1)) * k * .6);
    camera.rotateY(Math.sin(clock * 38.3 + 2) * k * .5);
    camera.rotateZ(Math.sin(clock * 29.1 + 4) * k * .7);
    strength *= Math.exp(-dt * 3.4);
}

export const calm = () => { strength = 0; };
