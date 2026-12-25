/* The lamp a cameraman holds beside the lens: a soft light on the face the picture is about, and a thin edge of light from behind. */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, Object3D, Vector3, type SpotLight } from 'three';
import { useExperience } from '../store';
import { daylight, portrait, refocus, subjects } from './subjects';
import { useSkyMood } from './skyMood';

const HEAD = 3.28, spot = new Vector3(), aim = new Vector3(), side = new Vector3(), to = new Vector3(), size = new Vector3(), WARM = new Color('#ffd9ae'), COOL = new Color('#dbe6ff'), DAY = new Color('#fff0dc');

export function FaceLight() {
    const key = useRef<SpotLight>(null), rim = useRef<SpotLight>(null);
    const target = useMemo(() => new Object3D(), []);
    const state = useRef({ power: 0, left: 1, who: null as Object3D | null });
    const night = useSkyMood(s => !!s.mood?.night);
    useFrame(({ camera }, delta) => {
        const lamp = key.current, edge = rim.current, now = state.current, { phase } = useExperience.getState();
        if (!lamp || !edge) return;
        let best = .62, found: Object3D | null = null, away = 0;
        if (phase === 'cinematic' || phase === 'choice' || portrait.on) for (const person of subjects) {
            person.localToWorld(spot.set(0, HEAD, 0));
            const far = spot.distanceTo(camera.position) / Math.max(.3, person.getWorldScale(size).y);
            // only where a face fills some of the picture
            if (far > 15) continue;
            aim.copy(spot).project(camera);
            const off = Math.hypot(aim.x, aim.y * .6);
            if (aim.z < 1 && off < best) { best = off; found = person; away = far; }
        }
        const wanted = found ? 1 - Math.max(0, away - 7) / 8 : 0, ease = 1 - Math.exp(-Math.min(delta, .1) * 5);
        if (found && found !== now.who && now.power > .05) now.power += (0 - now.power) * ease * 1.6;
        else {
            now.who = found ?? now.who;
            now.power += (wanted - now.power) * ease;
        }
        if (!now.who || now.power < .004) { lamp.intensity = edge.intensity = 0; return; }
        const scale = now.who.getWorldScale(size).y;
        now.who.localToWorld(spot.set(0, HEAD, 0));
        target.position.copy(spot);
        target.updateMatrixWorld();
        to.copy(camera.position).sub(spot).setY(0).normalize();
        side.set(to.z, 0, -to.x);
        // the lamp takes the side the sun is on, so that it never argues with the daylight
        if (daylight.open) now.left = side.dot(daylight.from) >= 0 ? 1 : -1;
        const reach = 5.2 * scale;
        lamp.position.copy(spot).addScaledVector(to, reach * .74).addScaledVector(side, reach * .62 * now.left).setY(spot.y + reach * .36);
        edge.position.copy(spot).addScaledVector(to, -reach * .8).addScaledVector(side, -reach * .5 * now.left).setY(spot.y + reach * .5);
        lamp.distance = edge.distance = reach * 1.5;
        lamp.intensity = now.power * refocus.lamp * (daylight.open ? 1.15 : night ? 1.7 : 1.5);
        edge.intensity = now.power * refocus.lamp * (daylight.open ? .7 : 1.5);
        lamp.color.copy(daylight.open ? DAY : WARM);
        edge.color.copy(COOL);
    });
    return <>
        <spotLight ref={key} target={target} angle={.34} penumbra={1} decay={0} intensity={0} />
        <spotLight ref={rim} target={target} angle={.3} penumbra={1} decay={0} intensity={0} />
        <primitive object={target} />
    </>;
}
