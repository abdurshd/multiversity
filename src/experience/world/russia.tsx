import { Accord } from './places/Accord';
import { WinterWatch } from './places/WinterWatch';
import { CourierTrack } from './Dispatches';
import { useFrame } from '@react-three/fiber';
import { MathUtils, PerspectiveCamera, Vector3 } from 'three';
import { useExperience } from '../store';
import { Person, Regiments } from './russia/people';
import { MediationRoom } from './russia/room';
import { SquareSet } from './russia/square';

const closingFrames = {
    charter: { position: [3.6,5.8,7.4], target: [.29,3.05,-.1], fov: 46 },
    truce: { position: [3.5,13.5,37], target: [-3,4,-13], fov: 51 },
    suppression: { position: [-7.1,6.67,14], target: [-15.5,5.6,-9], fov: 47 },
};
const closingPosition = new Vector3();
const closingTarget = new Vector3();

// The shared director retains the preceding shot on an ending. Give each
// result its own framing, including on a direct link to the ending.
function ClosingFrame({ outcome }: { outcome: keyof typeof closingFrames }) {
    useFrame(({ camera, size }) => {
        if (!(camera instanceof PerspectiveCamera)) return;
        const mobile = size.width < 768;
        const frame = closingFrames[outcome];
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

export function SenateSquare1825({ dusk = false }: { dusk?: boolean }) {
    const beatId = useExperience(s => s.beatId);
    const outcome = useExperience(s => s.ending?.id);
    const truce = beatId === 'truce' || (beatId === 'ending' && outcome === 'truce');
    const deserted = beatId === 'suppression' || (beatId === 'ending' && outcome === 'suppression');
    const finished = beatId === 'ending';
    return <>
        {!deserted && <CourierTrack />}
        <SquareSet dusk={dusk || deserted || truce} deserted={deserted} />
            {!deserted && <WinterWatch/>}
        {!deserted && <Regiments action={truce ? 'truce' : 'gathered'} beatId={beatId} key={truce ? 'truce' : 'gathered'} />}
        {!dusk && !finished && <Person position={[-10.7,.23,16.5]} costume="courier" variant={1} angle={1.95} moving={beatId==='intro'} key={beatId} />}
        {!dusk && !finished && <Person position={[-18.2,.23,23.1]} costume="courier" variant={2} angle={-.21} />}
        {finished && <ClosingFrame outcome={truce ? 'truce' : 'suppression'} />}
    </>;
}

export function Assembly1825() {
    const beatId = useExperience(s => s.beatId);
    const ending = beatId === 'ending';
    return <>
        <MediationRoom signing={beatId === 'charter' || ending} ending={ending} />
            <Accord/>
        {ending && <ClosingFrame outcome="charter" />}
    </>;
}
