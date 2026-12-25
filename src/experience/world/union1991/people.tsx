import type { Vec3 } from '../../types';
import type { ClipName } from '../../people/clips';
import { Crowd } from '../../people/Crowd';

type Pose = 'listen' | 'talk' | 'queue' | 'serve' | 'read' | 'write';
export type Citizen = { position: Vec3; facing: number; variant: number; pose: Pose; seated?: boolean };

const coats = ['#506a80', '#96604c', '#4a7768', '#94785a', '#5a5f78', '#7d6a64', '#94806f', '#5b7160'];
const kinds = ['modern-man-2', 'headscarf-woman', 'modern-man-6', 'modern-woman-1', 'modern-man-1', 'cap-man', 'modern-woman-2', 'modern-man-7', 'modern-woman-6', 'modern-man-8', 'skirt-woman'];
const wrapped = ['winter-man', 'winter-woman', 'winter-man-2', 'headscarf-woman', 'coat-man'];
const motions: Record<Pose, ClipName> = { listen: 'listen', talk: 'talk', queue: 'wait', serve: 'present', read: 'think', write: 'desk' };

export function Citizens({ people, winter = false }: { people: Citizen[]; winter?: boolean }) {
    return <Crowd metre={.96} members={people.map(({ position, facing, variant, pose, seated }) => ({
        kind: seated ? ['suit-elder', 'suit-broad', 'suit-woman', 'suit-man'][variant % 4] : winter ? wrapped[variant % wrapped.length] : kinds[variant % kinds.length], position, facing,
        size: .96 + variant % 5 * .018, tint: coats[variant % coats.length], clip: seated ? pose === 'write' ? 'desk' : 'sit' : motions[pose], phase: variant * 1.83 % 9,
    }))} />;
}
