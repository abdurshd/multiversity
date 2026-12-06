import type { Vec3 } from '../../types';
import type { Builder } from './model';

const gold = '#aa8255';
const iron = '#363a38';

export function lantern(b: Builder, position: Vec3, height: number, post = true) {
    const [x, y, z] = position;
    const top = y + height;
    if (post) {
        b.pole([x, y + .14, z], [.43, .25, .43], '#626a63');
        b.taper([x, y + height * .47, z], [.17, height * .94, .17], iron);
        b.pole([x, y + .54, z], [.23, .57, .23], '#4f5450');
        b.pole([x, top - .68, z], [.24, .12, .24], gold);
    } else {
        b.box([x, top - .59, z - .21], [.11, .44, .11], iron);
        b.box([x, top - .41, z - .11], [.10, .41, .10], iron, [.62, 0, 0]);
    }
    b.box([x, top - .34, z], [.47, .11, .47], iron);
    b.light([x, top - .07, z], [.33, .45, .33], '#e9b677');
    for (const dx of [-.17, .17]) for (const dz of [-.17, .17]) b.pole([x + dx, top - .055, z + dz], [.047, .5, .047], iron);
    b.taper([x, top + .235, z], [.61, .21, .61], iron, [0, Math.PI / 8, 0]);
    b.head([x, top + .38, z], [.15, .18, .15], gold);
}

export function document(b: Builder, position: Vec3, width: number, height: number, angle = 0, broadsheet = false) {
    const [x, y, z] = position;
    const turn = (u: number, h: number, v: number): Vec3 => [x + u * Math.cos(angle) + v * Math.sin(angle), y + h, z - u * Math.sin(angle) + v * Math.cos(angle)];
    const rotation: Vec3 = [0, angle, 0];
    b.box(position, [width, .025, height], '#dbcbab', rotation);
    b.box(turn(0, .019, -height * .318), [width * .75, .012, height * .086], '#57483e', rotation);
    const columns = broadsheet ? [-.197, .197] : [0];
    for (const u of columns) {
        for (let i = 0; i < 5; i++) b.box(turn(width * u, .016, height * (-.16 + i * .11)), [width * (broadsheet ? .29 : .65) * (i % 4 === 1 ? .78 : 1), .008, .012], '#78675a', rotation);
    }
}

export function ballotBox(b: Builder, x: number, y: number, z: number) {
    const wooden = '#705344';
    b.box([x, y + .29, z], [1.06, .58, .83], wooden);
    b.box([x, y + .57, z], [1.15, .082, .9], '#89684a');
    b.box([x, y + .081, z], [1.13, .07, .88], '#593f33');
    b.box([x, y + .615, z], [.67, .022, .09], '#292523');
    for (const dx of [-.45, .45]) {
        b.box([x + dx, y + .32, z + .416], [.082, .49, .03], '#977451');
        b.head([x + dx, y + .16, z + .45], [.042, .044, .018], gold);
    }
    b.box([x, y + .42, z + .443], [.145, .13, .044], '#a18254');
    b.rim([x, y + .31, z + .469], [.126, .132, .081], '#a18254');
    b.box([x + .079, y + .721, z], [.27, .24, .025], '#dec9a2', [-.29, .035, -.13]);
}
