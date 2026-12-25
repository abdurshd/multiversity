/* The square before the Bastille while it is stormed, 14 July 1789: barricades down both sides, carts of burning straw
   rolled up to blind the garrison, and the faubourg looking on from the edges. */
import { Crowd, type Member } from '../../people/Crowd';
import { buildCart } from '../greatwar/motors';
import { SmokeColumn } from '../Flames';
import { Fire, mulberry32 } from '../parts';
import { Many, type Placed } from '../ww2/Many';
import { barrel, buildBarricade } from './bastille';
import { join } from '../../battle/machines';

const heapLeft = () => buildBarricade(-1), heapRight = () => buildBarricade(1);
const straw = () => buildCart(1), goods = () => buildCart(0), cask = () => join(barrel());
const put = (x: number, z: number, turn: number, size = 1.9): Placed => ({ at: [x, .06, z], turn, size });
const HEAPS = [put(-31, -20, 1.25, 1), put(-34, -50, 1.5, 1)], HEAPS_RIGHT = [put(31, -22, -1.25, 1), put(34, -54, -1.5, 1)];
const STRAW = [put(-22, -72, .5), put(21, -70, -.6), put(-37, -36, 1.2)], GOODS = [put(37, -38, -1.1), put(-36, -8, 1.9), put(35, -6, -2)];
const CASKS = Array.from({ length: 16 }, (_, i): Placed => put((i % 2 ? 1 : -1) * (29 + i * 1.7 % 6), -12 - i * 3.3, i, 1.7));

const FOLK = ['colonial-woman', 'sansculotte', 'colonial-worker', 'colonial-woman-2', 'sansculotte-2', 'colonial-man', 'colonial-woman-3', 'colonial-man-2'];
/** Those who came without a weapon: they cheer, load, carry and shrink from the noise. */
const LOOKERS: Member[] = (() => {
    const random = mulberry32(1789);
    return Array.from({ length: 64 }, (_, i): Member => {
        const side = i % 2 ? 1 : -1, x = side * (37 + random() * 11), z = 4 - random() * 74;
        return { kind: FOLK[i % FOLK.length], position: [x, .1, z], facing: -side * (1.5 + z * .004) + (random() - .5) * .7, clip: (['cheer', 'look', 'urge', 'talk', 'cheer', 'crouch', 'listen', 'argue'] as const)[Math.floor(random() * 8)], phase: random() * 7, size: .95 + random() * .1 };
    });
})();

export function BastilleFight() {
    return <>
        <Many build={heapLeft} items={HEAPS} roughness={.85} /><Many build={heapRight} items={HEAPS_RIGHT} roughness={.85} />
        <Many build={straw} items={STRAW} /><Many build={goods} items={GOODS} /><Many build={cask} items={CASKS} />
        <Crowd members={LOOKERS} metre={1.85} />
        <Fire position={[-22, 2, -72]} scale={1.9} /><Fire position={[21, 2, -70]} scale={1.7} />
        <SmokeColumn at={[-22, 2, -73]} height={30} color="#a49c8e" spread={2.6} count={14} /><SmokeColumn at={[21, 2, -71]} height={27} color="#958d80" spread={2.4} count={14} />
        <SmokeColumn at={[-64, 6, -96]} height={42} color="#5d5650" spread={2} count={12} />
    </>;
}
