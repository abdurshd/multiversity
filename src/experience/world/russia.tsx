import { Accord } from './places/Accord';
import { WinterWatch } from './places/WinterWatch';
import { CourierTrack } from './Dispatches';
import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils, PerspectiveCamera, Vector3 } from 'three';
import type { Vec3 } from '../types';
import { Mood } from '../look/Mood';
import { useExperience } from '../store';
import { Breath, SquareAction } from './russia/action';
import { battalions, hollowSquare } from './russia/drill';
import { FortressCell, WinterPalace } from './russia/palace';
import { Siberia1828 } from './russia/siberia';
import { Person, Regiments } from './russia/people';
import { MediationRoom } from './russia/room';
import { SquareSet } from './russia/square';

interface Frame { position: Vec3; target: Vec3; fov: number }
const closingFrames: Record<string, Frame> = {
    charter: { position: [3.6,5.9,8.4], target: [.29,3.05,-.7], fov: 46 },
    truce: { position: [3.5,13.5,37], target: [-3,4,-13], fov: 51 },
    suppression: { position: [-7.1,6.67,14], target: [-15.5,5.6,-9], fov: 47 },
    mercy: { position: [-3.6,5.2,8.6], target: [-15.5,5.4,-9], fov: 48 },
    swords: { position: [-7.1,6.67,14], target: [-15.5,5.6,-9], fov: 47 },
    morning: { position: [2.6,5.4,19.4], target: [-6,3,4], fov: 50 },
    'long-night': { position: [3.5,12.5,34], target: [-3,4,-10], fov: 51 },
    letters: { position: [-10.5,6.6,21], target: [2.4,4.2,-3], fov: 48 },
    school: { position: [13.2,5,14], target: [6.4,3,2.6], fov: 44 },
};
const closingPosition = new Vector3();
const closingTarget = new Vector3();

// The shared director retains the preceding shot on an ending. Give each
// result its own framing, including on a direct link to the ending.
function ClosingFrame({ outcome }: { outcome: string }) {
    useFrame(({ camera, size }) => {
        if (!(camera instanceof PerspectiveCamera)) return;
        const mobile = size.width < 768;
        const frame = closingFrames[outcome] ?? closingFrames.suppression;
        const [x,y,z] = frame.position;
        closingPosition.set(x,y,mobile ? z * 1.09 : z);
        closingTarget.set(frame.target[0] + (mobile ? 0 : -1.25),frame.target[1],frame.target[2]);
        camera.position.copy(closingPosition);
        camera.lookAt(closingTarget);
        const fov = mobile ? Math.max(60,frame.fov) : frame.fov;
        const offsetX = mobile ? 0 : size.width * .15;
        const offsetY = mobile ? size.height * .22 : 0;
        if (Math.abs(camera.fov - fov) > .01 || camera.view?.offsetX !== offsetX || camera.view?.offsetY !== offsetY) {
            camera.fov = MathUtils.clamp(fov,40,72);
            camera.setViewOffset(size.width,size.height,offsetX,offsetY,size.width,size.height);
        }
    });
    return null;
}

/** Months and years after the day itself, when Pavel is met on an ordinary square. */
const AFTER = new Set(['last-evening', 'papers-choice', 'prince', 'ride-south', 'vasilkov', 'vasilkov-square', 'south-choice', 'field', 'kiev-road', 'quarters', 'january', 'sheet-choice', 'cell', 'irkutsk', 'irkutsk-room', 'irkutsk-choice', 'signs', 'thaw', 'road', 'purse', 'letters-choice', 'post', 'lesson', 'kept-word', 'ride-south-kept', 'vasilkov-kept', 'vasilkov-square-kept', 'south-choice-kept', 'field-kept', 'kiev-road-kept', 'quarters-kept', 'promise', 'promise-choice', 'aloud', 'drawer']);
/** The regiments have gone home or been carried away: only the snow is left. */
const EMPTY = new Set(['suppression', 'long-night', 'swords', 'homeward']);

export function SenateSquare1825({ dusk = false, visiting = false }: { dusk?: boolean; visiting?: boolean }) {
    const beatId = useExperience(s => s.beatId);
    const outcome = useExperience(s => s.ending?.id) ?? '';
    const finished = beatId === 'ending';
    const night = useExperience(s => s.beatId === 'dark' && s.narrationIndex > 0 || s.beatId === 'breaks') || (finished && outcome === 'long-night');
    const truce = beatId === 'truce' || beatId === 'march-back' || (finished && (outcome === 'truce' || outcome === 'mercy'));
    const deserted = beatId === 'suppression' || beatId === 'homeward' || (finished && EMPTY.has(outcome));
    const stage = (finished && outcome === 'morning') || beatId === 'dawn' || beatId === 'breaks' ? 'dark' : beatId ?? '';
    const ranks = useMemo(() => [...hollowSquare(11), ...battalions(12)], []);
    const early = beatId === 'intro' || beatId === 'square';
    if (AFTER.has(beatId ?? '')) return <SquareSet dusk={false} deserted={false} />;
    return <>
        {night && <Mood top="#0f1a30" horizon="#34405a" sun="#9fb4dc" cover={.4} night />}
        {!deserted && <CourierTrack />}
        <SquareSet dusk={dusk || deserted || truce} deserted={deserted} broken={beatId === 'guns' || (deserted && beatId !== 'homeward')} />
        {!deserted && <WinterWatch/>}
        {!deserted && <Regiments action={truce ? 'truce' : 'gathered'} beatId={beatId} key={truce ? 'truce' : 'gathered'} />}
        {!deserted && !truce && <Breath from={ranks} />}
        <SquareAction stage={stage} dusk={dusk || truce} deserted={deserted} leaving={truce} />
        {early && <Person position={[-10.7,.23,16.5]} costume="courier" variant={1} angle={1.95} moving={beatId==='intro'} key={beatId} />}
        {!dusk && !finished && <Person position={[-18.2,.23,23.1]} costume="courier" variant={2} angle={-.21} />}
        {finished && !visiting && <ClosingFrame outcome={outcome} />}
    </>;
}

export function Assembly1825() {
    const beatId = useExperience(s => s.beatId);
    const ending = beatId === 'ending', late = beatId === 'last-evening' || beatId === 'papers-choice' || beatId === 'kept-word', eve = beatId === 'eve' || beatId === 'note-choice' || late;
    return <>
        <MediationRoom signing={beatId === 'charter' || ending} ending={ending} eve={eve} late={late ? beatId === 'kept-word' ? 'kept' : 'lost' : undefined} />
        {!eve && <Accord/>}
        {ending && <ClosingFrame outcome="charter" />}
    </>;
}

/** The Winter Palace, the fortress cell, and the settlement beyond Baikal. */
export function Exile1826({ place }: { place: 'palace' | 'cell' | 'siberia' }) {
    const outcome = useExperience(s => s.beatId === 'ending' ? s.ending?.id : undefined);
    return <>
        {place === 'palace' ? <WinterPalace /> : place === 'cell' ? <FortressCell /> : <Siberia1828 />}
        {outcome && <ClosingFrame outcome={outcome} />}
    </>;
}
