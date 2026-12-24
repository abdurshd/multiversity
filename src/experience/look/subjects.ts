import { Vector3, type Object3D } from 'three';

/** The people a scene is about. The lens focuses on whoever stands nearest the middle of the picture. */
export const subjects = new Set<Object3D>();

/** Where daylight comes from, for the shafts it throws past roofs and trees. */
export const daylight = { from: new Vector3(0, 1, 0), colour: '#fff1d6', open: false };
