import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { EnvironmentId } from '../types';
import { b, InstancedBoxes, Crowd, type CrowdSpot } from './modern/kit';
import { softSprite } from './textures';
import { mulberry32 } from './parts';

type Piece = ReturnType<typeof b>;
const oak = '#795034', edge = '#ae7947', iron = '#323738', cream = '#e2cfa5';

// Market, station and relief supplies, all in one opaque batch.
function crate(x: number, y: number, z: number, paint = oak): Piece[] {
    return [
        b(x, y + .81, z, 2.45, 1.62, 1.7, paint),
        ...[-1, 1].flatMap(side => [
            b(x + side, y + .82, z, .18, 1.7, 1.82, edge),
            b(x, y + .81, z + side * .87, 2.95, .15, .08, edge, [0, 0, .54]),
        ]),
    ];
}

function fittings(place: EnvironmentId): Piece[] {
    const pieces: Piece[] = [];
    const random = mulberry32(1914);
    if (place === 'samarkand-day') {
        // Raised carpet stalls, alternating silk stripes and brass-edged hems.
        for (let j = 0; j < 3; j++) {
            const z = 13 + j * 7;
            pieces.push(b(21, .94, z, 3.8, .24, 6, oak));
            for (const x of [19.3, 22.7]) for (const dz of [-2.8, 2.8])
                pieces.push(b(x, 2.7, z + dz, .17, 5.4, .17, oak));
            for (let i = 0; i < 10; i++) {
                const dye = i % 2 ? ['#a73b37', '#207071', '#384e85'][j] : cream;
                pieces.push(b(21, 5.4, z - 2.7 + i * .6, 5.6, .13, .61, dye, [0, 0, .17]),
                    b(18.25, 4.65, z - 2.7 + i * .6, .1, .6, .61, dye));
            }
            for (let i = 0; i < 12; i++) pieces.push(b(20.3, 1.18 + .23 * (i % 4), z - 1.8 + Math.floor(i / 4) * 1.8,
                2.4, .22, 1.46, ['#ab4940', '#e6b851', '#238184', '#674561'][i % 4]));
        }
    } else if (place === 'philadelphia' || place === 'paris-1789') {
        const press = place === 'philadelphia';
        const x = press ? -29 : -12, z = press ? 24 : 9;
        pieces.push(...crate(x, 0, z - 3), ...crate(x - 2, 0, z - 5), b(x, 2, z, 4.9, .22, 2.8, oak));
        for (const dx of [-2, 2]) for (const dz of [-1, 1]) pieces.push(b(x + dx, 1, z + dz, .24, 2, .24, oak));
        for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) {
            const px = x - 1.72 + j * 1.13;
            if (press) {
                pieces.push(b(px, 2.15 + i * .065, z, 1, .06, 1.6, i % 2 ? cream : '#f6e8c5', [0, random() * .14, 0]));
                if (i === 4) for (let k = 0; k < 7; k++) pieces.push(b(px, 2.45, z - .48 + k * .14, .75, .02, k ? .04 : .12, iron));
            } else pieces.push(b(px, 2.25 + .22 * (i % 3), z - .81 + Math.floor(i / 3), .87, .28, .52, i % 2 ? '#c28a49' : '#dcaa64', [0, random() * .24, 0]));
        }
    } else if (place === 'springfield') {
        for (let i = 0; i < 12; i++) {
            const x = -24 + (i % 6) * 4;
            pieces.push(...crate(x, 0, 49 + Math.floor(i / 6) * 2.1, i % 3 ? oak : '#655943'));
            if (i % 3 === 0) pieces.push(...crate(x, 1.7, 49, edge));
        }
    } else if (place === 'sarajevo-1914' || place === 'london-1940') {
        const london = place === 'london-1940';
        for (let i = 0; i < 8; i++) {
            const x = london ? -36 + i * 13 : -53 + i * 12, z = london ? 30 : -30;
            if (london ? x > -14 && x < 36 : x > -37 && x < 12) continue;
            pieces.push(b(x, 3.7, z, .22, 7.4, .22, iron), b(x, 1, z, .52, 2, .52, iron),
                b(x, 7.44, z, 1, .2, 1, iron), b(x, 8, z, .78, 1, .78, '#f4e3bf'),
                b(x, 8.55, z, 1.17, .18, 1.17, iron), b(x, 8.8, z, .46, .38, .46, iron));
            if (london) pieces.push(b(x, 8.3, z, .95, .65, .95, '#212b33'));
        }
    } else if (place === 'seoul-1945') {
        for (const x of [-15, 15]) {
            for (let i = 0; i < 6; i++) {
                const z = i * 12 - 15;
                pieces.push(b(x, 6, z, .26, 12, .26, oak), b(x, 11, z, 3, .25, .26, oak));
                for (const dx of [-1.12, 1.12]) for (const side of [-1, 1]) pieces.push(
                    b(x + dx, 11.02, z + 6 + side * 3, .064, .064, 6.1, iron, [-.1 * side, 0, 0]),
                    b(x + dx, 11.31, z, .22, .42, .22, cream));
            }
        }
    } else if (place === 'berlin-1948') {
        for (let i = 0; i < 40; i++) {
            const x = 14 + (i % 8) * 2.75, z = -7 - Math.floor(i / 8) * 2;
            pieces.push(...crate(x, 0, z, '#716946'));
            if (random() < .5) pieces.push(...crate(x, 1.7, z, '#897350'));
        }
    }
    return pieces;
}

// Keep through traffic away from the guide's initial path and each point of interest.
function pedestrians(place: EnvironmentId): CrowdSpot[] {
    const lane = (x:number,z:number,facing:number,count=4):CrowdSpot =>
        ({ at:[x,.14,z],count,facing,spread:4.7 });
    switch (place) {
        case 'philadelphia': return [lane(13,16,1.57),lane(-22,19,1.57),lane(30,26,1.57)];
        case 'paris-1789': return [lane(-7,1,0),lane(7,-14,0),lane(-7,-22,0)];
        case 'springfield': return [lane(-7,31,0),lane(9,-21,0),lane(-8,-33,0)];
        case 'sarajevo-1914': return [lane(-28,-20,1.57,3),lane(1,-21,1.57,3)];
        case 'london-1940': return [lane(-11,11,0,3),lane(24,7,1.57,3)];
        case 'seoul-1945': return [lane(-8,-5,0),lane(9,-27,0),lane(-6,23,0)];
        case 'berlin-1948': return [lane(11,10,0,3),lane(-26,-6,0,3)];
        default: return [];
    }
}

export function StreetDetails({ place }: { place: EnvironmentId }) {
    const lanes = useMemo(() => pedestrians(place), [place]);
    const props = useMemo(() => fittings(place), [place]);
    const cloud = useRef<Group>(null);
    const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    useFrame(({ clock }) => {
        if (cloud.current && !reduced) cloud.current.position.x = Math.sin(clock.elapsedTime * .17) * 4;
    });
    if (!props.length) return null;
    return <>
        <InstancedBoxes items={props} shadow />
        {!!lanes.length && <Crowd spots={lanes} scale={4.55} stroll={10} seed={place.length * 7}
            palette={place==='berlin-1948' ? ['#555e45','#6f7054','#7d8058'] :
                ['#784133','#344e60','#957055','#304340','#595057','#b99a66']} />}
        <group ref={cloud}>
            {[-1, 1].map(side => <sprite key={side} position={[side * 32, 1.4, -26]} scale={[46, 8, 1]}>
                <spriteMaterial map={softSprite()} color="#ffe1ae" transparent opacity={.13} depthWrite={false} />
            </sprite>)}
        </group>
    </>;
}
