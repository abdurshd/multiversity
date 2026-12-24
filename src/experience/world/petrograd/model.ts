import type { Member } from '../../people/Crowd';
import type { Vec3 } from '../../types';

export type Shape = 'box' | 'taper' | 'pole' | 'head' | 'rim' | 'light';

export interface Part {
    position: Vec3;
    size: Vec3;
    color: string;
    rotation: Vec3;
}

export type Model = Record<Shape, Part[]> & { people: Member[] };

export function makeModel(): Model {
    return { box: [], taper: [], pole: [], head: [], rim: [], light: [], people: [] };
}

export function build(model: Model) {
    const add = (shape: Shape, position: Vec3, size: Vec3, color: string, rotation: Vec3 = [0, 0, 0]) =>
        model[shape].push({ position, size, color, rotation });
    return {
        box: (position: Vec3, size: Vec3, color: string, rotation?: Vec3) => add('box', position, size, color, rotation),
        taper: (position: Vec3, size: Vec3, color: string, rotation?: Vec3) => add('taper', position, size, color, rotation),
        pole: (position: Vec3, size: Vec3, color: string, rotation?: Vec3) => add('pole', position, size, color, rotation),
        head: (position: Vec3, size: Vec3, color: string, rotation?: Vec3) => add('head', position, size, color, rotation),
        rim: (position: Vec3, size: Vec3, color: string, rotation?: Vec3) => add('rim', position, size, color, rotation),
        light: (position: Vec3, size: Vec3, color: string) => add('light', position, size, color),
        person: (member: Member) => { model.people.push(member); },
    };
}

export type Builder = ReturnType<typeof build>;

export function seeded(seed: number) {
    return () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
    };
}
