import { useEffect, useMemo, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { Html } from '@react-three/drei';
import type { Group } from 'three';
import type { CastPlacement, CharacterDef } from '../types';
import type { ClipName } from '../people/clips';
import { Person } from '../people/Person';
import type { Grip } from '../people/arms';
import { useExperience } from '../store';
import { subjects } from '../look/subjects';
import { softSprite } from './textures';

export interface FigureMotion {
    speed: number;
}

/** Scene units in one metre, for a character drawn at scale 1. */
const METRE = 1.83;

/** They go from door to door in a town with a new illness, and cover their mouths. By the spring they may smile again. */
const CAREFUL = new Set(['linmei-coat', 'chen', 'wu', 'luo']);

const QUIET: ClipName[] = ['idle', 'wait', 'look', 'breathe'];
const SPEECH: ClipName[] = ['talk', 'talk2', 'present'];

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
    const masked = useExperience(({ script, beatId }) => {
        const beat = script?.beats[beatId];
        return CAREFUL.has(def.id) && !!beat && beat.id !== 'spring-lane' && 'environment' in beat && beat.environment === 'covid-lane';
    });
    const model = other ?? (masked ? `${def.id}-mask` : def.id);
    const focused = useExperience((state) => state.focusId === def.id);
    const seed = useMemo(() => [...def.id].reduce((sum, letter) => (sum * 7 + letter.charCodeAt(0)) % 997, 0), [def.id]);
    const speaking = focused || placement.pose === 'command';
    const clip = given ? given : speaking ? SPEECH[seed % SPEECH.length] : placement.pose === 'think' ? 'think' : QUIET[seed % QUIET.length];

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
            {nameplate && <Html position={[0, 4.02, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
                <div className="mv-character-name" style={{ '--mv-character-accent': def.accent } as CSSProperties}>
                    {def.name}
                </div>
            </Html>}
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
    if (!cast?.length || !characters) return null;
    return (
        <group>
            {cast.map((p) => {
                const def = characters[p.id];
                return def ? <HeroCharacter key={p.id} def={def} placement={p} scale={scale !== undefined ? scale * 0.83 : undefined} /> : null;
            })}
        </group>
    );
}
