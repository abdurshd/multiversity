import { PressLine } from './places/PressLine';
import { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import type { PerspectiveCamera } from 'three';
import { useExperience } from '../store';
import { Briefing, LiberationStreet, SigningGround } from './korea/civic';
import { DivisionCrossing, Evacuation, Reservoir, RiverFront } from './korea/fields';
import { IncheonPort } from './korea/harbor';
import type { Point } from './korea/scenery';

const finaleViews = {
    'neutral-korea': { at: [1, 6, 13], target: [0, 1.05, -13] },
    'red-korea': { at: [9, 10.2, 1], target: [-0.85, 0.1, -31] },
    'narrow-neck': { at: [0.6, 6.4, 41], target: [0.2, 0.4, 24.2] },
    'blue-korea': { at: [7, 10, -58], target: [0, 2, -81] },
    'atomic-war': { at: [0.5, 7.25, 17.5], target: [0, 2, -7.06] },
    armistice: { at: [1.6, 10.7, 22], target: [0, 1, -20] },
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
    const briefing = ['division', 'truman', 'nuke-choice', 'atomic', 'macarthur-fired'].includes(beat);
    const crossing = useExperience(s => s.beatId === 'division' && s.narrationIndex === 2);
    if(visiting)return <LiberationStreet beat="explore-seoul"/>;
    if (crossing) return <DivisionCrossing />;
    return <>
        {briefing ? <Briefing beat={beat} /> : <LiberationStreet beat={beat || 'intro'} />}
        <EndingView />
    </>;
}

export function Busan1950() {
    const beat = useStagingBeat();
    return <>
        {beat === 'pusan-falls' ? <Evacuation /> : <RiverFront beat={beat || 'pusan-battle'} />}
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
    const interior = useExperience(s => s.beatId === 'armistice' && s.narrationIndex > 0);
    return <>
        <SigningGround interior={interior} />
            {!interior && <PressLine/>}
        <EndingView />
    </>;
}
