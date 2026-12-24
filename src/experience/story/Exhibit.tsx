import { useCallback } from 'react';
import { SetPieces, SetMesh, Inscription } from '../world/places/Street';
import type { Site } from './sites';

type Display = { site: Site; closed: boolean; open: boolean; route: string; result: boolean };
const wood = '#60412e',
    iron = '#363941',
    paper = '#e9d8b6',
    brass = '#bd8c49',
    slate = '#264047';
function exhibit({ site, open, closed, route, result }: Display) {
    const s = new SetPieces(),
        world = site.world;
    const lit = closed ? '#bd543b' : open ? '#51cac2' : '#cf9e49';
    const stacks = closed ? 1 : open ? 6 : 3;
    const stand = (color: string, h = 1.99) => {
        s.box(color, [3.47, 0.177, 1.98], [0, h - 0.09, 0]);
        for (const x of [-1.46, 1.46]) for (const z of [-0.78, 0.78]) s.box(color, [0.148, h, 0.148], [x, h / 2, z]);
    };
    const sheet = (x: number, y: number, z: number) => {
        s.box(paper, [1.22, 0.066, 1.46], [x, y, z]);
        for (let i = 0; i < 6; i++)
            s.box(
                '#664c32',
                [i === 0 ? 0.97 : 0.81, 0.018, i === 0 ? 0.119 : 0.04],
                [x, y + 0.042, z - 0.49 + i * 0.18],
            );
    };
    if (world === 'covid-hospital') {
        stand('#7ba3a4');
        for (const x of [-1.48, 1.48]) for (const z of [-0.78, 0.78]) s.orb(iron, [0.15, 0.152, 0.08], [x, 0.15, z]);
        s.box('#d0dede', [3.13, 1.33, 1.67], [0, 1.06, 0]);
        for (let i = 0; i < 3; i++) s.box('#35686c', [2.89, 0.081, 0.13], [0, 0.66 + i * 0.43, 0.87]);
        for (let i = 0; i < stacks; i++) {
            const x = i * 0.42 - 1.13;
            s.cylinder('#d3e2e8', 0.146, 0.146, 0.66, [x, 2.32, 0]);
            s.cylinder(lit, 0.155, 0.155, 0.152, [x, 2.72, 0]);
        }
        s.box('#1e434c', [2.92, 0.1, 1.45], [0, 2.04, 0]);
        for (const dx of [-1, 1]) s.rod('#9ea3a4', [dx * 1.6, 1.91, -0.94], [dx * 1.6, 2.42, -0.94], 0.056);
        s.box('#9ea3a4', [3.24, 0.088, 0.09], [0, 2.42, -0.94]);
    } else if (world === 'ai-campus') {
        s.box('#182334', [2.61, 4.62, 1.47], [0, 2.31, 0]);
        for (let i = 0; i < 11; i++) {
            const y = 0.31 + i * 0.397;
            s.box('#415366', [2.35, 0.312, 0.13], [0, y, 0.76]);
            for (let j = 0; j < 8; j++)
                s.box(j < stacks ? lit : '#1b2528', [0.13, 0.098, 0.064], [j * 0.25 - 0.93, y, 0.86]);
        }
        for (const x of [-1, 1]) s.box(lit, [0.077, 4.31, 0.088], [x * 1.24, 2.31, 0.738]);
    } else if (world === 'earth-2100') {
        for (const x of [-1, 0, 1]) {
            s.cylinder('#36616a', 0.437, 0.431, 3.54, [x, 1.85, 0]);
            for (const y of [0.23, 0.52, 3.28, 3.58]) s.cylinder('#a8b7b6', 0.476, 0.473, 0.123, [x, y, 0]);
            s.box('#0f2e39', [0.24, 2.46, 0.06], [x, 1.87, 0.431]);
            for (let i = 0; i < stacks; i++) s.box('#50cbd6', [0.162, 0.281, 0.04], [x, 0.91 + i * 0.365, 0.481]);
            s.rod('#b4c8cb', [x, 3.68, 0], [x, 4.01, 0], 0.133);
        }
        s.rod('#91a6a4', [-1.28, 4, 0], [1.28, 4, 0], 0.138);
    } else if (world === 'munich-1923' || world === 'philadelphia' || world === 'springfield') {
        const news = world === 'munich-1923';
        for (const x of [-1.6, 1.6]) s.box(wood, [0.2, 4.43, 0.2], [x, 2.215, 0]);
        s.box(news ? '#5c3229' : slate, [3.1, 3.29, 0.21], [0, 2.621, 0]);
        if (news) s.box('#67372b', [3.74, 0.19, 1.7], [0, 4.42, 0], [0.17, 0, 0]);
        const posted = !result ? 2 : route === 'hold-firm' || route === 'declare' ? 6 : route === 'hold' ? 1 : stacks;
        for (let i = 0; i < posted; i++) {
            const x = (i % 3) * 0.91 - 0.91,
                y = 2.93 - Math.floor(i / 3) * 1.23;
            s.box(paper, [0.821, 1.09, 0.035], [x, y, 0.134]);
            for (let j = 0; j < 6; j++)
                s.box(j === 0 ? wood : iron, [0.681, j === 0 ? 0.107 : 0.03, 0.026], [x, y + 0.37 - j * 0.13, 0.158]);
        }
        if (news && result && route === 'hold')
            for (const x of [-1, 1]) s.box('#352923', [0.71, 2.9, 0.13], [x, 2.63, 0.19], [0, 0, x * 0.112]);
    } else if (world === 'london-1940' || world === 'seoul-1945' || world === 'sarajevo-1914') {
        const london = world === 'london-1940';
        const split = world === 'seoul-1945' && !open;
        const frames = london ? 1 : 2;
        for (let j = 0; j < frames; j++) {
            const x = london ? 0 : (j ? 1 : -1) * (split ? 1.16 : 0.796);
            s.box(london ? '#234b55' : '#7b573b', [london ? 3.26 : 1.55, 2.45, 1.56], [x, 1.252, 0]);
            s.box(iron, [london ? 3.48 : 1.62, 0.24, 1.74], [x, 2.55, 0]);
            s.box(paper, [1.1, 0.86, 0.036], [x, 1.59, 0.806]);
            s.box(iron, [0.89, 0.11, 0.08], [x, 2.184, 0.81]);
            if (!closed) s.box(paper, [0.621, 0.037, 0.433], [x, 2.73, 0.02], [0, 0.41, 0]);
        }
        if (london) {
            for (let i = 0; i < (route === 'appease' ? 1 : stacks); i++) {
                s.box('#b58a54', [0.89, 0.781, 0.902], [(i % 3) - 1, 3.066 + Math.floor(i / 3) * 0.794, 0.23]);
                s.box('#544631', [0.098, 0.81, 0.94], [(i % 3) - 1, 3.066 + Math.floor(i / 3) * 0.794, 0.23]);
            }
            s.box('#254248', [0.184, 4.32, 0.19], [1.51, 2.16, -0.87]);
            s.box('#254248', [3.61, 0.91, 0.19], [0, 4.46, -0.87]);
        }
        if (split) s.box('#9e4133', [0.18, 3, 0.18], [0, 1.5, 0.57]);
    } else if (site.trade === 'bread') {
        for (let i = 0; i < stacks; i++) {
            const x = (i % 3) - 1,
                y = 0.672 + Math.floor(i / 3) * 1.21;
            s.orb('#cfb78b', [0.596, 0.693, 0.571], [x, y, 0]);
            s.cylinder('#8e7040', 0.182, 0.101, 0.214, [x, y + 0.653, 0]);
            s.cylinder('#775d37', 0.107, 0.11, 0.081, [x, y + 0.574, 0]);
        }
        s.box(wood, [3.72, 0.24, 1.96], [0, 0.12, 0]);
    } else if (site.trade === 'rail') {
        for (const x of [-1.25, 1.25])
            for (const z of [-0.53, 0.53]) s.orb(iron, [0.414, 0.412, 0.153], [x, 0.412, z]);
        s.box(wood, [3.72, 0.24, 1.96], [0, 0.84, 0]);
        for (let i = 0; i < stacks; i++) {
            const x = (i % 3) * 1.14 - 1.14,
                y = 1.46 + Math.floor(i / 3) * 1.04;
            s.box(i % 2 ? wood : '#98603f', [1.1, 0.99, 1.45], [x, y, 0]);
            s.box(paper, [0.68, 0.37, 0.036], [x, y, 0.741]);
            for (const dx of [-0.43, 0.43]) s.box(iron, [0.08, 1.023, 1.492], [x + dx, y, 0]);
        }
    } else {
        stand(wood);
        for (const x of [-0.76, 0.76]) {
            sheet(x, 2.07, 0);
            if (result) s.cylinder(closed ? '#89281f' : brass, 0.151, 0.156, 0.06, [x, 2.135, 0.46]);
        }
    }
    return s.finish();
}
export function Exhibit({ site, closed, open, route, result }: Display) {
    const build = useCallback(
        () => exhibit({ site, closed, open, route, result }),
        [site, closed, open, route, result],
    );
    const title =
        site.world === 'munich-1923'
            ? 'MÜNCHEN'
            : site.world === 'springfield'
              ? 'TELEGRAPH'
              : site.world === 'philadelphia'
                ? 'GAZETTE'
                : null;
    return (
        <group position={[-4.2, 0, 0.32]} rotation-y={0.29}>
            <SetMesh build={build} shadows />
            {title && <Inscription lines={[title]} size={[3, 0.54]} at={[0, 3.851, 0.152]} />}
            {site.world === 'london-1940' && <Inscription lines={['GAS MASKS']} size={[3.46, 0.78]} at={[0, 4.46, -0.74]} />}
        </group>
    );
}
