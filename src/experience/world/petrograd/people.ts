import type { Vec3 } from '../../types';
import type { ClipName } from '../../people/clips';
import type { Builder } from './model';

export type Role = 'worker' | 'civilian' | 'guard' | 'delegate';
const coats = ['#4d7280', '#86685a', '#8a7364', '#5f6666', '#868a6e', '#6d626a'];
const kinds: Record<Role, string[]> = {
    worker: ['worker', 'cap-worker', 'headscarf-woman', 'cap-man'],
    civilian: ['headscarf-woman', 'coat-man', 'victorian-woman-3', 'worker', 'elder-coat', 'cap-man'],
    guard: ['greatcoat-1917'],
    delegate: ['suit-elder', 'worker', 'suit-broad', 'coat-man'],
};

export function bystander(position: Vec3, facing: number, role: Role, variation: number, clip: ClipName) {
    const seated = clip === 'sit' || clip === 'desk';
    const kind = seated ? ['worker', 'suit-broad', 'suit-elder', 'suit-man'][variation % 4] : kinds[role][variation % kinds[role].length];
    return { kind, position, facing, clip, tint: role === 'guard' ? '#7d8665' : coats[variation % coats.length], size: .96 + variation % 4 * .02, phase: variation * 1.7 % 9 };
}

const quiet: ClipName[] = ['wait', 'listen', 'idle', 'talk', 'look'];

/** Adds one person to the set under construction. */
export function figure(b: Builder, position: Vec3, facing: number, role: Role, variation: number, seated = false) {
    b.person(bystander(position, facing, role, variation, seated ? variation % 2 ? 'sit' : 'desk' : role === 'guard' ? 'breathe' : quiet[variation % quiet.length]));
}
