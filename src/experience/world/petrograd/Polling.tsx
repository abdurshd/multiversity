/* Election day in Petrograd, 25 November 1917: a sealed box on a table in the street, a board with the lists, and a queue. In metres. */
import { BoxGeometry, CylinderGeometry, SphereGeometry, type BufferGeometry } from 'three';
import { join, piece } from '../../battle/machines';
import { Crowd, type Member } from '../../people/Crowd';
import { Model } from '../Model';
import { TextPlate } from '../modern/kit';

function buildPolling() {
    const wood = '#6b4a30', red = '#8f2c28', out: BufferGeometry[] = [piece(new BoxGeometry(3, .06, .95), '#8a6242', [0, .78, 0]), piece(new BoxGeometry(3.06, .5, .02), red, [0, .54, .49]), piece(new BoxGeometry(3.06, .02, 1), red, [0, .82, 0])];
    for (const x of [-1.38, 1.38]) for (const z of [-.38, .38]) out.push(piece(new BoxGeometry(.08, .78, .08), wood, [x, .39, z]));
    // the box with its slot, its lock and the seals of red wax
    out.push(piece(new BoxGeometry(.62, .52, .46), '#7a5538', [.1, 1.09, .06]), piece(new BoxGeometry(.68, .05, .52), '#8f6645', [.1, 1.37, .06]), piece(new BoxGeometry(.3, .012, .035), '#17120f', [.1, 1.4, .06]), piece(new BoxGeometry(.08, .1, .03), '#b48a42', [.1, 1.24, .305]));
    for (const x of [-.12, .32]) out.push(piece(new CylinderGeometry(.032, .032, .012, 16), '#a5201d', [x, 1.3, .3], [Math.PI / 2, 0, 0]), piece(new BoxGeometry(.012, .2, .006), '#d8cfb8', [x, 1.22, .296]));
    for (let i = 0; i < 5; i++) out.push(piece(new BoxGeometry(.2, .03 + i % 3 * .02, .28), '#efe8d4', [-1.2 + i * .24, .85, .12 + (i % 2) * .05], [0, (i - 2) * .06, 0]));
    out.push(piece(new BoxGeometry(.34, .03, .42), '#3c4a55', [.95, .85, -.02], [0, -.15, 0]), piece(new BoxGeometry(.31, .01, .39), '#f2ecda', [.95, .87, -.02], [0, -.15, 0]), piece(new CylinderGeometry(.03, .036, .05, 12), '#25323a', [1.25, .855, .2]));
    // a board with nineteen sheets
    out.push(piece(new BoxGeometry(3.7, 2, .07), '#5b4030', [-4.1, 1.62, -.3])); for (const x of [-5.7, -2.5]) out.push(piece(new BoxGeometry(.1, 2.7, .1), wood, [x, 1.35, -.36]));
    for (let i = 0; i < 19; i++) {
        const x = -5.68 + (i % 10) * .352, y = 2.1 - Math.floor(i / 10) * .94;
        out.push(piece(new BoxGeometry(.31, .82, .012), i % 3 ? '#efe7d1' : '#e6dbbd', [x, y, -.255], [0, 0, (i % 5 - 2) * .008]), piece(new BoxGeometry(.13, .1, .004), i % 4 ? '#3a332c' : '#8f2c28', [x, y + .32, -.247]));
        for (let k = 0; k < 9; k++) out.push(piece(new BoxGeometry(.2 + (k * 7 + i) % 4 * .02, .012, .003), '#7a7060', [x, y + .2 - k * .06, -.247]));
    }
    // poles for the banner, and a brazier for those who wait
    for (const x of [-1.9, 1.9]) out.push(piece(new CylinderGeometry(.045, .055, 3.6, 9), wood, [x, 1.8, -.55])); out.push(piece(new BoxGeometry(3.9, .66, .02), red, [0, 3.14, -.52]));
    out.push(piece(new CylinderGeometry(.26, .2, .62, 16, 1, true), '#3b3835', [2.9, .42, 1.2]), piece(new CylinderGeometry(.23, .23, .05, 16), '#d9602b', [2.9, .66, 1.2])); for (let i = 0; i < 6; i++) out.push(piece(new SphereGeometry(.05, 7, 5), '#f08a3c', [2.9 + Math.sin(i) * .13, .7, 1.2 + Math.cos(i) * .13]));
    return join(out);
}

const CLOTH = ['#5a4a3c', '#6b5a48', '#4b4a48', '#6d5560', '#4f5a52', '#57503f'];
const WAITING = ['headscarf-woman', 'worker', 'headscarf-woman', 'cap-worker', 'victorian-woman-3', 'headscarf-woman', 'greatcoat-1917', 'headscarf-woman', 'coat-man', 'headscarf-woman', 'cap-man'];
const PEOPLE: Member[] = [
    { kind: 'suit-man', position: [.2, 0, -.95], facing: 0, clip: 'listen', tint: '#3f4650' }, { kind: 'victorian-elder', position: [1.1, 0, -.95], facing: -.2, clip: 'think', tint: '#4b4a48', phase: 2 }, { kind: 'worker', position: [-.9, 0, -1], facing: .2, clip: 'look', tint: '#5a4a3c', phase: 4 },
    { kind: 'greatcoat-1917', position: [-4.5, 0, 1.1], facing: 2.9, clip: 'think', tint: '#6d6656', phase: 1 },
    ...WAITING.map((kind, i): Member => ({ kind, position: [1.7 + i * .74, 0, 2.7 + Math.sin(i * 1.3) * .22 + i * .12], facing: -Math.PI / 2 - .15 + (i % 3 - 1) * .2, clip: (['wait', 'talk', 'listen', 'look', 'wait'] as const)[i % 5], phase: i * 1.7, tint: CLOTH[i % 6] })),
];

export function PollingPlace() {
    return <group position={[-1.6, .14, -21.4]}>
        <Model build={buildPolling} roughness={.8} metalness={0} grain="none" />
        <TextPlate text="УЧРЕДИТЕЛЬНОЕ СОБРАНІЕ" at={[0, 3.14, -.5]} width={3.7} height={.52} color="#f3ead2" font="bold 62px Georgia, serif" />
        <Crowd members={PEOPLE} metre={1} />
        <pointLight position={[2.9, 1.2, 1.2]} color="#ff9a55" intensity={16} distance={8} decay={2} />
    </group>;
}
