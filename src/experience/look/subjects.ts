import { Vector3, type Object3D } from 'three';

/** The people a scene is about. The lens focuses on whoever stands nearest the middle of the picture. */
export const subjects = new Set<Object3D>();
/** For a shot of one face: `now` makes the lens sharp on it at once instead of finding it slowly, `lamp` is the share of the cameraman's light. */
export const refocus = { now: false, lamp: 1 };

/** Where daylight comes from, for the shafts it throws past roofs and trees. */
export const daylight = { from: new Vector3(0, 1, 0), colour: '#fff1d6', open: false };

/** Somebody is spoken to face to face, whatever the story is doing meanwhile. */
export const portrait = { on: false };
