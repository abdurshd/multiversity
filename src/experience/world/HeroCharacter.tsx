import { useEffect, useMemo, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { PerspectiveCamera, Vector3, type Group } from 'three';
import type { CastPlacement, CharacterDef } from '../types';
import type { ClipName } from '../people/clips';
import { Person } from '../people/Person';
import type { Grip } from '../people/arms';
import { useExperience } from '../store';
import { portrait, subjects } from '../look/subjects';
import { softSprite } from './textures';

export interface FigureMotion {
    speed: number;
}

/** Scene units in one metre, for a character drawn at scale 1. */
const METRE = 1.83;

/** They go from door to door in a town with a new illness, and cover their mouths. By the spring they may smile again. */
const CAREFUL = new Set(['linmei-coat', 'chen', 'wu', 'luo']);

/** What they put on where it snows. */
const COATS: Record<string, string> = { maya: 'maya-coat', rosa: 'rosa-coat' }, SNOWED_IN = new Set(['ai-border', 'ai-cellar']);

const QUIET: ClipName[] = ['idle', 'wait', 'look', 'breathe'];
const SPEECH: ClipName[] = ['talk', 'talk2', 'present'];

const eye = new Vector3();

/** The name over a figure. It goes when the figure is a small one in a wide picture. */
function Nameplate({ name, accent }: { name: string; accent: string }) {
    const plate = useRef<HTMLDivElement>(null), foot = useRef<Group>(null);
    useFrame(({ camera }) => {
        if (!plate.current || !foot.current || !(camera instanceof PerspectiveCamera)) return;
        const tall = 3.3 / (2 * foot.current.getWorldPosition(eye).distanceTo(camera.position) * Math.tan(camera.fov * Math.PI / 360));
        // nor in a talk, where it stands under the picture
        plate.current.style.opacity = tall > .15 && !portrait.on ? '1' : '0';
    });
    return <group ref={foot} position={[0, 4.02, 0]}>
        <Html center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
            <div ref={plate} className="mv-character-name" style={{ '--mv-character-accent': accent } as CSSProperties}>{name}</div>
        </Html>
    </group>;
}

export function HeroCharacter({
    def,
    model: other,
    placement,
    scale = 1,
    motion,
    rootRef,
    nameplate = true,
    clip: given,
    grip,
    load,
}: {
    def: CharacterDef;
    /** Which body to draw, when it is not the character's own. */
    model?: string;
    placement: CastPlacement;
    scale?: number;
    motion?: RefObject<FigureMotion>;
    /** Lets a controller move the figure every frame without re-rendering it. */
    rootRef?: RefObject<Group | null>;
    nameplate?: boolean;
    /** A motion of the scene's own choosing. */
    clip?: ClipName;
    /** What the figure has in its hands. */
    grip?: RefObject<Grip | null>;
    load?: ReactNode;
}) {
    const ownRoot = useRef<Group>(null);
    const warm = useExperience(({ script, beatId }) => {
        const beat = script?.beats[beatId];
        return def.id in COATS && !!beat && 'environment' in beat && SNOWED_IN.has(beat.environment);
    });
    const masked = useExperience(({ script, beatId }) => {
        const beat = script?.beats[beatId];
        return CAREFUL.has(def.id) && !!beat && beat.id !== 'spring-lane' && 'environment' in beat && beat.environment === 'covid-lane';
    });
    const model = other ?? (masked ? `${def.id}-mask` : warm ? COATS[def.id] : def.id);
    const focused = useExperience((state) => state.focusId === def.id);
    const seed = useMemo(() => [...def.id].reduce((sum, letter) => (sum * 7 + letter.charCodeAt(0)) % 997, 0), [def.id]);
    const speaking = focused || placement.pose === 'command';
    const clip = given ? given : placement.pose === 'sit' ? 'sit' : speaking ? SPEECH[seed % SPEECH.length] : placement.pose === 'think' ? 'think' : QUIET[seed % QUIET.length];

    const body = rootRef ?? ownRoot;
    useEffect(() => {
        const group = body.current;
        if (!group) return;
        subjects.add(group);
        return () => { subjects.delete(group); };
    }, [body]);

    return (
        <group ref={body} name={def.id} position={placement.position} rotation={[0, placement.facing ?? 0, 0]} scale={scale}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]} renderOrder={1}>
                <planeGeometry args={[2.5, 2.1]} />
                <meshBasicMaterial map={softSprite()} color="#161521" transparent opacity={0.55} depthWrite={false} />
            </mesh>
            <Person model={model} who={def.id} metre={METRE} clip={clip} phase={seed % 9} gait={motion} size={scale} talking={focused} watch={!motion} grip={grip} load={load} />
            {nameplate && <Nameplate name={def.name} accent={def.accent} />}
        </group>
    );
}

/** Renders every cast member of a beat that has a character definition. */
export function Cast({
    cast,
    characters,
    scale,
}: {
    cast: CastPlacement[] | undefined;
    characters: Record<string, CharacterDef> | undefined;
    scale?: number;
}) {
    const line = useExperience((state) => state.narrationIndex);
    if (!cast?.length || !characters) return null;
    return (
        <group>
            {cast.map((p) => {
                const def = characters[p.id];
                return def ? <HeroCharacter key={p.id} def={def} placement={p.then && line >= p.then.line ? { ...p, ...p.then } : p} scale={scale !== undefined ? scale * 0.83 : undefined} /> : null;
            })}
        </group>
    );
}
