import { Table } from '../Furniture';
import { Batch, type Placement } from './scenery';
import type { ClipName } from '../../people/clips';
import { usePeriod } from '../../people/casting';
import { Extra, Notable } from '../../people/Figures';
import type { Vec3 } from '../../types';

type Wardrobe = 'civilian' | 'driver' | 'officer' | 'archduke' | 'sophie' | 'kaiser' | 'diplomat' | 'soldier';
type Pose = 'stand' | 'seated' | 'reach' | 'recoil' | 'lean';

const motions: Record<Pose, ClipName> = { stand: 'wait', seated: 'sit', reach: 'present', recoil: 'argue', lean: 'think' };
const INDOORS: Partial<Record<Wardrobe, string[]>> = { civilian: ['suit-man', 'suit-elder', 'suit-broad'], diplomat: ['victorian-gent', 'suit-elder', 'suit-broad'], driver: ['worker', 'worker', 'worker'] };
const kinds = { civilian: 'coat-man', driver: 'coat-man', officer: 'officer-1914', sophie: 'victorian-woman', diplomat: 'victorian-man', soldier: 'soldier-1914' };

export function PeriodFigure({ at, wardrobe = 'civilian', coat = '#54504b', facing = 0, scale = 1, pose = 'stand', kind: chosen }: {
    at: Vec3;
    wardrobe?: Wardrobe;
    coat?: string;
    facing?: number;
    scale?: number;
    pose?: Pose;
    /** A figure from the crowd wardrobe, in place of the one the wardrobe would pick. */
    kind?: string;
}) {
    const period = usePeriod();
    const metre = 1.07 * scale;
    const seated = pose === 'seated' || wardrobe === 'archduke' || wardrobe === 'sophie' || wardrobe === 'driver';
    const clip = seated ? 'sit' : motions[pose];
    if (wardrobe === 'archduke' || wardrobe === 'kaiser') {
        return <Notable model={wardrobe === 'kaiser' ? 'kaiser' : 'franz-ferdinand'} at={at} facing={facing} metre={metre} clip={clip} talking={pose === 'reach'} />;
    }
    const kind = chosen ?? (wardrobe === 'soldier' && period === 'interwar' ? 'police' : seated && INDOORS[wardrobe]?.[Math.abs(Math.round(at[0] * 3 + at[2])) % 3] || kinds[wardrobe]);
    return <Extra kind={kind} at={at} facing={facing} metre={metre} clip={clip} tint={wardrobe === 'sophie' ? '#e3d2c0' : coat} />;
}

export function DispatchTable({ at, papers = 5, width = 5, rotation = 0 }: { at: Vec3; papers?: number; width?: number; rotation?: number }) {
    const documents: Placement[] = Array.from({ length: papers }, (_, i) => ({
        at: [Math.cos(i * 2.4) * (width * 0.33), 1.65 + i * 0.01, Math.sin(i * 2.4) * 0.55],
        size: [0.77, 0.035, 0.52], color: i % 3 ? '#e6d4aa' : '#c2a874', rotation: [0, i * 0.38, 0],
    }));
    documents.push(
        { at: [-0.27, 1.67, 0.14], size: [0.78, 0.045, 0.64], color: '#e7d5ac', rotation: [0, -0.13, 0] },
        { at: [-0.38, 1.70, 0.11], size: [0.35, 0.01, 0.025], color: '#9a795b' },
        { at: [-0.5, 1.70, 0.24], size: [0.19, 0.024, 0.095], color: '#933f31' },
        { at: [0.83, 1.68, 0.36], size: [0.44, 0.035, 0.04], color: '#292b29', rotation: [0, 0.44, 0] },
        { at: [1.14, 1.71, 0.53], size: [0.15, 0.15, 0.15], color: '#343937' },
    );
    return <group position={at} rotation={[0, rotation, 0]}><Table at={[0, 0, 0]} long={width} deep={2.2} high={1.6} scale={1.95} wood="#5a3d2c" inset="#4f6354" /><Batch items={documents} /></group>;
}
