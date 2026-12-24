/* The master switch in the control room: a steel pillar, a caged red lever and heavy cable. In metres. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry } from 'three';
import { join, piece, pipe } from '../../battle/machines';

function build(down: boolean) {
    const steel = '#4a535e', dark = '#20252b', bright = '#aab4bf', warn = '#d2a51f', red = '#c81e16';
    const parts: BufferGeometry[] = [
        piece(new BoxGeometry(.62, .08, .62), dark, [0, .04, 0]), piece(new BoxGeometry(.44, .98, .36), steel, [0, .57, 0]), piece(new BoxGeometry(.4, .3, .02), dark, [0, .42, .185]),
        piece(new BoxGeometry(.56, .1, .5), dark, [0, 1.1, 0], [.18, 0, 0]), piece(new BoxGeometry(.48, .03, .42), warn, [0, 1.165, .01], [.18, 0, 0]), piece(new BoxGeometry(.38, .035, .32), dark, [0, 1.18, .01], [.18, 0, 0]),
    ];
    for (let i = 0; i < 6; i++) parts.push(piece(new BoxGeometry(.3, .012, .015), bright, [0, .32 + i * .035, .2]));
    for (const x of [-.17, .17]) for (const z of [-.14, .16]) parts.push(piece(new CylinderGeometry(.016, .016, .02, 8), bright, [x, 1.195 - z * .18, z], [.18, 0, 0]));
    // the lever swings in a slot between two brass cheeks
    const lean = down ? 1.18 : -.32, y = Math.cos(lean), z = Math.sin(lean);
    for (const x of [-.055, .055]) parts.push(piece(pipe(.075, .02, .075, 22), '#b08d3c', [x, 1.21, 0], [0, 0, Math.PI / 2]));
    parts.push(piece(pipe(.022, .3, .018, 12), bright, [0, 1.21 + y * .15, z * .15], [lean, 0, 0]));
    parts.push(piece(pipe(.036, .15, .036, 16), red, [0, 1.21 + y * .34, z * .34], [lean, 0, 0]), piece(new SphereGeometry(.037, 16, 12), red, [0, 1.21 + y * .415, z * .415]));
    // guard hoop, thrown back once the lever is used
    parts.push(piece(new TorusGeometry(.2, .012, 8, 30, Math.PI), warn, [0, 1.2, down ? -.16 : .16], [down ? -.9 : .1, 0, 0]));
    for (const x of [-.12, 0, .12]) {
        const cable = new CatmullRomCurve3([new Vector3(x, .3, -.18), new Vector3(x * 1.2, .16, -.32), new Vector3(x * 1.6, .03, -.5), new Vector3(x * 2.4, .03, -1.1)]);
        parts.push(piece(new TubeGeometry(cable, 20, .026, 8), dark));
    }
    return join(parts);
}

export const buildSwitch = () => build(false);
export const buildSwitchDown = () => build(true);
