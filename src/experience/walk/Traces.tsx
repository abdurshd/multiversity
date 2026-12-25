/* What the walker leaves behind: prints in snow and mud, a puff of dust or powder from the heel, and his breath in the cold. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, MeshBasicMaterial, Object3D, PlaneGeometry, type PerspectiveCamera } from 'three';
import type { EnvironmentId } from '../types';
import { canvasTexture } from '../world/textures';
import { Puffs } from '../world/traffic/puffs';
import type { Ground } from '../audio/sound';
import { walker } from './walkState';

const PRINTS = 70;
/** Seconds after which a print has gone. */
const LAST = 75;
/** Streets in frost, where every breath is seen. */
const COLD = /senate|winter-march|petrograd|siberia|valley-forge|chosin|reykjavik|tauride|philadelphia-winter|delaware|trenton|munich|konopiste-1916|konstanz|hungnam|covid-lane|ai-border|bornholmer/;
const isCold = (place: EnvironmentId) => COLD.test(place);

/** The hollow of one shoe: sole and heel, soft at the rim. */
const sole = () => canvasTexture('footprint', 128, (c, s) => {
    c.clearRect(0, 0, s, s);
    c.filter = 'blur(3px)';
    c.fillStyle = '#fff';
    c.beginPath(); c.ellipse(s * .5, s * .36, s * .17, s * .25, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(s * .5, s * .78, s * .125, s * .125, 0, 0, 7); c.fill();
    c.globalAlpha = .7;
    c.fillRect(s * .42, s * .5, s * .16, s * .22);
});

const PAINT: Partial<Record<Ground, { print?: [string, number]; dust?: [string, number] }>> = {
    snow: { print: ['#64748f', .5], dust: ['#eef2f8', .34] },
    earth: { print: ['#2a211a', .2], dust: ['#a8977c', .2] },
    gravel: { dust: ['#b7ad9b', .12] },
};

/** Called by the walker at every footfall; `side` is -1 or 1, `effort` from 0 to 1. */
export type Tread = (x: number, y: number, z: number, heading: number, side: number, effort: number, ground: Ground) => void;

export function Traces({ place, metre, tread }: { place: EnvironmentId; metre: number; tread: { current: Tread | null } }) {
    const stage = useMemo(() => {
        const shape = new PlaneGeometry(.3, .34).rotateX(-Math.PI / 2), fade = new InstancedBufferAttribute(new Float32Array(PRINTS), 1).setUsage(DynamicDrawUsage);
        shape.setAttribute('fade', fade);
        const material = new MeshBasicMaterial({ map: sole(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
        material.onBeforeCompile = shader => {
            shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float fade; varying float vFade;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFade = fade;');
            shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFade;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= vFade;');
        };
        const prints = new InstancedMesh(shape, material, PRINTS);
        prints.instanceMatrix.setUsage(DynamicDrawUsage);
        prints.frustumCulled = false;
        prints.count = 0;
        prints.renderOrder = 1;
        prints.userData.passable = true;
        return { prints, fade, puffs: new Puffs(), born: new Float32Array(PRINTS).fill(-LAST), strong: new Float32Array(PRINTS), next: 0, doll: new Object3D(), breath: 1.5 };
    }, []);
    useEffect(() => () => { stage.prints.geometry.dispose(); (stage.prints.material as MeshBasicMaterial).dispose(); stage.prints.dispose(); stage.puffs.dispose(); }, [stage]);
    const now = useRef(0);
    useEffect(() => {
        const cold = isCold(place);
        tread.current = (x, y, z, heading, side, effort, ground) => {
            const paint = PAINT[ground];
            if (!paint) return;
            const ax = Math.cos(heading), az = -Math.sin(heading), px = x + ax * side * .1 * metre, pz = z + az * side * .1 * metre;
            if (paint.print && (ground !== 'earth' || !cold)) {
                const i = stage.next++ % PRINTS;
                stage.doll.position.set(px, y + .012 * metre, pz);
                stage.doll.rotation.set(0, heading + Math.PI - side * .12, 0);
                stage.doll.scale.setScalar(metre);
                stage.doll.updateMatrix();
                stage.prints.setMatrixAt(i, stage.doll.matrix);
                stage.prints.instanceMatrix.needsUpdate = true;
                stage.prints.count = Math.min(PRINTS, stage.next);
                (stage.prints.material as MeshBasicMaterial).color.set(paint.print[0]);
                stage.born[i] = now.current; stage.strong[i] = paint.print[1];
            }
            if (paint.dust && effort > .38) for (let i = 0; i < 3; i++) stage.puffs.puff(px, y + .05 * metre, pz, (-Math.sin(heading) * .5 + (i - 1) * .3) * metre, (.35 + effort * .5) * metre, (-Math.cos(heading) * .5 + (1 - i) * .3) * metre,
                .08 * metre, (.3 + effort * .35) * metre, .75, paint.dust[1] * effort, paint.dust[0], ground === 'snow' ? 2.2 * metre : .3 * metre);
        };
        return () => { tread.current = null; };
    }, [place, metre, stage, tread]);
    useFrame(({ clock, camera, size }, delta) => {
        const dt = Math.min(delta, .1), lens = camera as PerspectiveCamera;
        now.current = clock.elapsedTime;
        stage.puffs.run(dt, size.height / (2 * Math.tan((lens.fov ?? 50) * Math.PI / 360)));
        if (stage.prints.count) {
            for (let i = 0; i < stage.prints.count; i++) stage.fade.setX(i, stage.strong[i] * Math.max(0, Math.min(1, (LAST - now.current + stage.born[i]) / 12)));
            stage.fade.needsUpdate = true;
        }
        if (!isCold(place) || !walker.active) return;
        // breath comes faster behind a run
        stage.breath -= dt * (1 + walker.pace * 1.5);
        if (stage.breath > 0) return;
        stage.breath = 3.1;
        const { x, y, z } = walker.position, s = Math.sin(walker.heading), c = Math.cos(walker.heading), go = walker.pace * 2.4;
        for (let i = 0; i < 4; i++) stage.puffs.puff(x + s * (.2 + i * .05) * metre, y + 1.6 * metre, z + c * (.2 + i * .05) * metre, s * (.55 + go * .7 + i * .12) * metre, (.1 + i * .03) * metre, c * (.55 + go * .7 + i * .12) * metre,
            .06 * metre, (.34 + i * .09) * metre, 1.5 + i * .15, .2, '#eef1f6', -.05 * metre);
    });
    return <><primitive object={stage.prints} dispose={null} /><primitive object={stage.puffs.points} dispose={null} /></>;
}
