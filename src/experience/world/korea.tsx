import { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import type { PerspectiveCamera } from 'three';
import { useExperience } from '../store';
import { LiberationStreet } from './korea/civic';
import { DivisionCrossing, Evacuation, Reservoir, RiverFront } from './korea/fields';
import { IncheonPort } from './korea/harbor';
import { Truce } from './korea/Truce';
import { KremlinStudy, Washington } from './korea/Rooms1950';
import { Yeouido } from './korea/Yeouido';
import type { Point } from './korea/scenery';
import { Aftermath } from './aftermath/Aftermath';

const finaleViews = {
    'neutral-korea': { at: [1, 6, 13], target: [0, 1.05, -13] },
    'red-korea': { at: [9, 10.2, 1], target: [-0.85, 0.1, -31] },
    'narrow-neck': { at: [0.6, 6.4, 41], target: [0.2, 0.4, 24.2] },
    'blue-korea': { at: [7, 10, -58], target: [0, 2, -81] },
    'atomic-war': { at: [2.4, 11.6, 21], target: [0, 6, -12] },
    armistice: { at: [-6, 9.4, -30], target: [-40, 6.4, -84] },
} satisfies Record<string, { at: Point; target: Point }>;

function EndingView() {
    const view = useExperience(s => {
        const id = s.ending?.id;
        return s.phase === 'ending' && id && id in finaleViews ? finaleViews[id as keyof typeof finaleViews] : undefined;
    });
    const camera = useThree(s => s.camera) as PerspectiveCamera;
    const portrait = useThree(s => s.size.width < 768 && s.size.width < s.size.height);
    useLayoutEffect(() => {
        if (!view) return;
        camera.clearViewOffset();
        camera.position.set(...view.at);
        camera.lookAt(...view.target);
        camera.fov = portrait ? 63 : 50;
        camera.updateProjectionMatrix();
    }, [camera, portrait, view]);
    return null;
}

function useStagingBeat() {
    return useExperience(s => {
        if (s.beatId !== 'ending') return s.beatId;
        switch (s.ending?.id) {
            case 'neutral-korea': return 'one-korea';
            case 'red-korea': return 'pusan-falls';
            case 'narrow-neck': return 'narrow-neck';
            case 'blue-korea': return 'christmas';
            case 'atomic-war': return 'atomic';
            default: return 'armistice';
        }
    });
}

export function Seoul1945({visiting=false}:{visiting?:boolean}) {
    const beat = useStagingBeat();
    if(visiting)return <LiberationStreet beat="explore-seoul"/>;
    if (beat === 'crossing') return <DivisionCrossing />;
    return <>
        <LiberationStreet beat={beat || 'intro'} />
        <EndingView />
    </>;
}

export { KremlinStudy as Moscow1950 };

export function Washington1950() {
    return <><Washington /><EndingView /></>;
}

export function Seoul1983() {
    return <><Yeouido /><EndingView /></>;
}

export function Busan1950() {
    const beat = useStagingBeat();
    return <>
        {beat === 'pusan-falls' ? <Evacuation /> : <RiverFront beat={beat || 'pusan-battle'} />}
        <Aftermath />
        <EndingView />
    </>;
}

export function Incheon1950() {
    const beat = useStagingBeat();
    return <IncheonPort beat={beat || 'explore-incheon'} />;
}

export function Chosin1950() {
    const beat = useStagingBeat();
    return <>
        {beat === 'retreat' ? <Evacuation winter /> : <Reservoir beat={beat || 'chosin-battle'} />}
        <EndingView />
    </>;
}

export function Panmunjom1953() {
    const signing = useExperience(s => s.beatId === 'armistice'), interior = useExperience(s => s.beatId === 'armistice' && s.narrationIndex > 0);
    return <>
        <Truce interior={interior} signing={signing} />
        <EndingView />
    </>;
}
