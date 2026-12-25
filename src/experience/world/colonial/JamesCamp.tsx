/* Virginia, 1781: Lafayette's camp and Cornwallis's at Yorktown, and the man who was at home in neither and trusted in both. */
import type { ReactNode } from 'react';
import { buildBarrel, buildCarriage } from '../../battle/machines';
import type { Vec3 } from '../../types';
import { useExperience } from '../../store';
import { Taker, Thing } from '../../walk/DeedScene';
import { useSettled } from '../../walk/deeds';
import { Column } from '../../people/Column';
import { Crowd, type Member } from '../../people/Crowd';
import { Notable } from '../../people/Figures';
import { Camp } from '../Camp';
import { Model } from '../Model';
import { Fire } from '../parts';
import { Fleet, GroundPatch, Grove, River, Standard } from './field';
import { buildBank, buildCampStool, buildDiggings, buildForage, buildKettles, buildMarquee, buildStaffTable } from './jamesKit';
import { buildWagon } from './market';

const M = 2.28, RED = '#a62a33', BLUE = '#46628a';
const rough = { roughness: .92, metalness: 0, grain: 'none' } as const;
const marquees = { british: () => buildMarquee('#a8463f'), continental: () => buildMarquee('#53688c') };
const redStool = () => buildCampStool(), blueStool = () => buildCampStool('#3f5377'), longBank = () => buildBank(17), shortBank = () => buildBank(9);

const who = (kind: string, x: number, z: number, facing: number, clip: Member['clip'], tint?: string, size = 1): Member => ({ kind, position: [x, 0, z], facing, clip, tint, size, phase: Math.abs(x * 3.7 + z * 1.9) % 9 });

/** The marquee, seven metres from where the walk begins, with the table and the men round it. Sizes in metres. */
function Headquarters({ side, children }: { side: 'british' | 'continental'; children?: ReactNode }) {
    return <group position={[0, 0, -7.4]}>
        <Model build={marquees[side]} {...rough} both />
        <Model build={buildStaffTable} position={[0, .05, -.35]} {...rough} />
        {[[-1.7, -.5, 1.4], [1.75, -.2, -1.5], [.5, -1.3, .1], [-.7, -1.3, -.1]].map(([x, z, t]) => <Model key={x} build={side === 'british' ? redStool : blueStool} position={[x, .05, z]} rotation={[0, t, 0]} {...rough} />)}
        {children}
    </group>;
}

function Guns({ at, turn }: { at: Vec3; turn: number }) {
    return <group position={at} rotation-y={turn}>{[-3.6, 0, 3.6].map(x => <group key={x} position={[x, 0, 0]}>
        <Model build={buildCarriage} {...rough} /><Model build={buildBarrel} position={[0, 1.02, .1]} paint="#9a7a45" roughness={.4} metalness={.75} grain="none" />
    </group>)}</group>;
}

const RIVER: Vec3 = [0, .53, -119];
const LINES: Vec3 = [15.5, 0, -7];
const REDCOATS: Member[] = [
    // sentries by the marquee, gunners, men at the kettles and off duty
    who('musketeer', -4.4, -4.7, .1, 'breathe', RED), who('musketeer', 4.5, -4.7, -.1, 'breathe', RED), who('musketeer', 9.2, -14.2, 2.9, 'look', RED), who('musketeer', 12.6, -14.4, 3.2, 'talk', RED), who('musketeer', 13.5, -13.7, -1.7, 'listen', RED),
    who('musketeer', -11.6, .7, 1.3, 'sit', RED), who('musketeer', -11.1, 2.6, 2, 'sit', RED, .98), who('musketeer', -8.2, -1.5, -.6, 'talk2', RED), who('musketeer', -9.2, -2.2, .7, 'nod', RED), who('colonial-gent', 9.6, -4.4, 1.4, 'urge', RED), who('musketeer', 7.8, 8.6, -2.4, 'wait', RED),
];
const WORKERS: Member[] = [
    // people who had crossed the lines because the British promised them their freedom, put to digging in the heat
    who('colonial-free', 12.2, -3.2, 1.3, 'crouch', '#8d7a5c'), who('colonial-free', 12.4, -5.4, 1.7, 'crouch', '#6d6a55', .97), who('colonial-free', 12, -8, 1.4, 'crouch', '#9a8560', 1.02), who('colonial-free', 11.2, -6.6, 2.1, 'wait', '#7a6a50'),
    who('colonial-free-woman', 10.6, -1.3, .9, 'wait', '#a59a86'), who('colonial-free', 10.4, .6, 2.6, 'sit', '#6b5f4b', .96), who('colonial-free-woman', 9.6, .9, 1.9, 'crouch', '#8f7f86', .98),
    who('colonial-free', -8.4, 1.6, -1.5, 'crouch', '#7f7156'), who('colonial-free-woman', -7.9, 5.6, 2.3, 'talk', '#8a6a5a'),
];
const STAFF: Member[] = [who('colonial-gent', 1.35, -8.5, -.5, 'listen', RED), who('colonial-gent', -1.55, -8.7, .5, 'argue', RED), who('colonial-gent', -.2, -8.95, .05, 'think', '#6d3036')];
const HORSES: Member[] = [{ kind: 'horse-dark', position: [-6.4, 0, -10.2], facing: .7, clip: 'idle' }, { kind: 'horse', position: [-8, 0, -10.8], facing: .5, clip: 'idle', phase: 3 }, { kind: 'draught', position: [-9.8, 0, 7.6], facing: 1.9, clip: 'idle', phase: 2 }];

const forage: Vec3 = [-5.6, 0, 3.4];

function BritishCamp({ deciding }: { deciding: boolean }) {
    const served = useSettled('basket', 'served-the-table');
    return <>
        <group scale={M}>
            <Headquarters side="british">{served && <group position={[1.02, .81, -.42]} scale={.72}><Thing id="basket" /></group>}</Headquarters>
            <Crowd members={REDCOATS} /><Crowd members={WORKERS} /><Crowd members={STAFF} /><Crowd members={HORSES} />
            <Column kind="musketeer" from={[-26, 11.5]} to={[26, 9.4]} files={2} ranks={7} tint={RED} />
            <Model build={longBank} position={LINES} rotation={[0, -Math.PI / 2, 0]} {...rough} />
            <Model build={shortBank} position={[10.6, 0, -17.4]} rotation={[0, Math.PI - .12, 0]} {...rough} />
            <Model build={buildDiggings} position={[12.9, 0, -5.4]} rotation={[0, -1.4, 0]} {...rough} />
            <Guns at={[10.6, 0, -15]} turn={Math.PI - .12} />
            <Model build={buildForage} position={forage} rotation={[0, .5, 0]} {...rough} />
            <Model build={buildWagon} position={[-9.6, 0, 5.4]} rotation={[0, .35, 0]} {...rough} both />
            <Model build={buildKettles} position={[-10, 0, 1.4]} rotation={[0, 1.2, 0]} {...rough} />
            {deciding && <>
                <Notable model="cornwallis" at={[.75, .05, -5.6]} facing={-.55} clip="present" talking watch={false} />
                <Notable model="james" at={[-.85, .05, -5.3]} facing={.75} clip="listen" watch={false} />
            </>}
        </group>
        {!deciding && <>
            <Taker deed="basket" flag="served-the-table" thing="basket" model="c-colonial-man" at={[-3.4, .1, -11.6]} facing={.1} metre={M} before="wait" after="listen" />
            <Notable model="cornwallis" at={[1.9, .1, -12.6]} facing={-.15} metre={M} clip="think" />
        </>}
        <Fire position={[-22.8, 0, 3.2]} scale={.8} />
        <Standard side="british" at={[11, 0, -19.5]} height={11} />
        <Camp at={[-50, 0, -30]} turn={.6} long={5} rows={2} scale={2.1} bells={false} /><Camp at={[48, 0, 16]} turn={-1.5} long={4} rows={2} scale={2.1} bells={false} seed={9} />
        <Fleet mode="defeat" />
    </>;
}

const LIGHT_INFANTRY: Member[] = [
    who('musketeer', -4.4, -4.8, .15, 'breathe', BLUE), who('musketeer', 4.6, -4.8, -.15, 'breathe', BLUE), who('musketeer', -8.4, -2.3, .9, 'sit', '#6a5238'), who('musketeer', -7.7, -.5, 1.8, 'sit', BLUE), who('musketeer', -9.7, -.9, .9, 'talk', '#7a6a50'), who('musketeer', 7.4, -1.4, -1.1, 'talk2', BLUE),
    who('musketeer', 6.3, -.7, .5, 'listen', '#6a5238'), who('colonial-gent', 1.5, -8.8, -.4, 'nod', BLUE), who('colonial-gent', -1.7, -8.6, .7, 'think', '#5c7060'), who('musketeer', 8.8, 5.2, -2.2, 'look', BLUE),
];

function LafayetteCamp({ line, reporting }: { line: number; reporting: boolean }) {
    return <>
        <group scale={M}>
            <Headquarters side="continental" />
            <Crowd members={LIGHT_INFANTRY} /><Crowd members={HORSES} />
            <Column kind="musketeer" from={[-26, -14.6]} to={[26, -15.6]} files={2} ranks={8} tint={BLUE} />
            <Notable model="lafayette" at={[.95, .05, -5.5]} facing={-.75} clip={line === 2 && !reporting ? 'present' : 'listen'} talking={line === 2 && !reporting} watch={false} />
            <Notable model="james" at={[-.75, .05, -5.1]} facing={.95} clip={line === 1 && reporting ? 'talk' : 'listen'} talking={line === 1 && reporting} watch={false} />
            <Model build={buildWagon} position={[7.6, 0, -9.4]} rotation={[0, -.9, 0]} {...rough} both />
            <Model build={buildForage} position={[8.2, 0, -3.6]} rotation={[0, -.7, 0]} {...rough} />
            <Model build={buildKettles} position={[-7.2, 0, -1.8]} rotation={[0, .5, 0]} {...rough} />
        </group>
        <Fire position={[-16.4, 0, -4.1]} scale={.8} />
        <Standard side="continental" at={[-10.4, 0, -20]} height={11} />
        <Camp at={[-48, 0, -26]} turn={.5} long={4} rows={2} scale={2.1} bells={false} /><Camp at={[50, 0, -26]} turn={-.6} long={4} rows={2} scale={2.1} bells={false} seed={9} />
        <Grove at={[6, 0, -52]} count={22} span={[120, 18]} seed={64} />
    </>;
}

export function JamesCamp({ beat }: { beat: string }) {
    const line = useExperience(s => s.narrationIndex);
    const british = beat === 'james-camp' || beat === 'james-choice';
    return <group>
        <GroundPatch at={[0, .03, 2]} size={[74, 66]} color="#94835c" seed={71} />
        <GroundPatch at={[0, .05, 6]} size={[13, 74]} color="#a38d63" seed={23} />
        {british && <GroundPatch at={[30, .06, -16]} size={[24, 46]} color="#7f6646" seed={8} />}
        <River at={RIVER} width={540} depth={49} />
        <Grove at={[-74, 0, -40]} count={20} span={[28, 90]} seed={19} /><Grove at={[74, 0, -44]} count={22} span={[30, 90]} seed={41} /><Grove at={[0, 4.5, -158]} count={26} span={[205, 8]} seed={21} />
        {british ? <BritishCamp deciding={beat === 'james-choice'} /> : <LafayetteCamp line={line} reporting={beat !== 'james-lafayette'} />}
    </group>;
}

/** After the surrender Cornwallis pays a call, and finds out who used to stand behind his chair. */
export function TheCall() {
    return <>
        <Notable model="lafayette" at={[1.3, 0, -5.6]} facing={-1.1} metre={M} clip="present" />
        <Notable model="james" at={[-.3, 0, -6.4]} facing={-.75} metre={M} clip="breathe" />
        <Notable model="cornwallis" at={[-2.7, 0, -4.7]} facing={1.85} metre={M} clip="listen" />
    </>;
}
