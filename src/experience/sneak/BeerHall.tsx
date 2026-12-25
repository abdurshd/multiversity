/* The hall of the Bürgerbräukeller after midnight, chairs on the tables, with two men on their rounds. */
import { BoxGeometry, type BufferGeometry } from 'three';
import { join, piece, type Triple } from '../battle/machines';
import { Hall } from '../world/weimar/Keller';
import { Model } from '../world/Model';

/** The end of the hall that no film has shown: wainscot, a double door to the garden and pegs for the hats. */
function buildEnd() {
    const out: BufferGeometry[] = [], box = (size: Triple, at: Triple, colour: string) => out.push(piece(new BoxGeometry(...size), colour, at)), z = 17;
    box([24.8, 7.8, .4], [0, 3.8, z + .2], '#c9b48c'); box([24, 2.2, .1], [0, 1.1, z - .05], '#5a3a22'); box([24, .09, .2], [0, 2.24, z - .1], '#3d2616'); box([24, .24, .2], [0, .12, z - .1], '#3d2616');
    for (let i = 0; i < 16; i++) if (Math.abs(i - 7.5) > 1) box([.1, 1.6, .06], [-11.4 + i * 1.52, 1.12, z - .13], '#3d2616');
    for (const s of [-1, 1]) { box([1.1, 2.7, .12], [s * .57, 1.35, z - .14], '#4a2f1b'); box([.7, .9, .05], [s * .57, 1.9, z - .21], '#3a2415'); box([.7, .8, .05], [s * .57, .75, z - .21], '#3a2415'); box([.05, .2, .08], [s * .12, 1.2, z - .24], '#b08d4a'); }
    box([2.6, .18, .24], [0, 2.8, z - .16], '#3d2616');
    for (let i = 0; i < 12; i++) box([.05, .05, .16], [-9 + i * .4, 1.95, z - .2], '#b08d4a');
    return join(out);
}

export const BeerHall = () => <>
    <Hall hour="night" id="elser-hide" early={false} />
    <group scale={4.5}><Model build={buildEnd} roughness={.7} metalness={0} grain="none" /></group>
</>;
