/* World renderer: composes the stylized environments used by experience beats. */
import { lazy, useCallback, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Html, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Beat, EnvironmentId, Hotspot, Vec3 } from '../types';
import { StreetDetails } from './StreetDetails';
import { streets, useStreetBeat } from '../walk/streets';
import { useExperience } from '../store';
import { battleDeployment, formationHeading } from '../battle/deployment';
import {
    Banner, Bazaar, Citizens, CityWalls, Fire, GreatMosque,
    Madrasah, Mausoleum, Minaret, PALETTE, Particles, Tents, Trees, mulberry32,
} from './parts';
import { groundNoise, pavingTexture, softSprite } from './textures';
import { BasinRim, OtrarShelter, SamarkandDetails, SamarkandLandmarks, SetPieces, TimurCourt, TimurFigure, TimurSet } from './samarkandDetails';
import { buildMarcher, figureMaterial } from './figures';
import { Cast } from './HeroCharacter';
import { PlayerWalker } from '../walk/PlayerWalker';
import { useWalkHud, walkTo } from '../walk/walkState';

import { Petrograd1917 } from './petrograd';

// Only load the sets needed by the current episode. Shared props stay in
// Vite's common chunks when two periods use the same architecture.
const russia = () => import('./russia');
const SenateSquare1825 = lazy(() => russia().then(m => ({ default: m.SenateSquare1825 })));
const Assembly1825 = lazy(() => russia().then(m => ({ default: m.Assembly1825 })));

const revolution = () => import('./revolution');
const MarengoField = lazy(() => revolution().then(m => ({ default: m.MarengoField })));
const ParisBastille = lazy(() => revolution().then(m => ({ default: m.ParisBastille })));
const ParisTerror = lazy(() => revolution().then(m => ({ default: m.ParisTerror })));
const ValmyField = lazy(() => revolution().then(m => ({ default: m.ValmyField })));
const Varennes = lazy(() => revolution().then(m => ({ default: m.Varennes })));

const civilwar = () => import('./civilwar');
const AntietamField = lazy(() => civilwar().then(m => ({ default: m.AntietamField })));
const CharlestonHarbor = lazy(() => civilwar().then(m => ({ default: m.CharlestonHarbor })));
const FordsTheatre = lazy(() => civilwar().then(m => ({ default: m.FordsTheatre })));
const GettysburgField = lazy(() => civilwar().then(m => ({ default: m.GettysburgField })));
const Springfield = lazy(() => civilwar().then(m => ({ default: m.Springfield })));
const Washington1861 = lazy(() => civilwar().then(m => ({ default: m.Washington1861 })));

const greatwar = () => import('./greatwar');
const Berlin1914 = lazy(() => greatwar().then(m => ({ default: m.Berlin1914 })));
const Compiegne = lazy(() => greatwar().then(m => ({ default: m.Compiegne })));
const Marne1914 = lazy(() => greatwar().then(m => ({ default: m.Marne1914 })));
const Sarajevo1914 = lazy(() => greatwar().then(m => ({ default: m.Sarajevo1914 })));
const WesternFront = lazy(() => greatwar().then(m => ({ default: m.WesternFront })));

const ww2 = () => import('./ww2');
const ElAlamein = lazy(() => ww2().then(m => ({ default: m.ElAlamein })));
const London1940 = lazy(() => ww2().then(m => ({ default: m.London1940 })));
const Midway1942 = lazy(() => ww2().then(m => ({ default: m.Midway1942 })));
const Normandy1944 = lazy(() => ww2().then(m => ({ default: m.Normandy1944 })));
const Southwick1944 = lazy(() => ww2().then(m => ({ default: m.Southwick1944 })));
const Sudeten1938 = lazy(() => ww2().then(m => ({ default: m.Sudeten1938 })));

const korea = () => import('./korea');
const Busan1950 = lazy(() => korea().then(m => ({ default: m.Busan1950 })));
const Chosin1950 = lazy(() => korea().then(m => ({ default: m.Chosin1950 })));
const Incheon1950 = lazy(() => korea().then(m => ({ default: m.Incheon1950 })));
const Panmunjom1953 = lazy(() => korea().then(m => ({ default: m.Panmunjom1953 })));
const Seoul1945 = lazy(() => korea().then(m => ({ default: m.Seoul1945 })));

const colonial = () => import('./colonial');
const London = lazy(() => colonial().then(m => ({ default: m.London })));
const Philadelphia = lazy(() => colonial().then(m => ({ default: m.Philadelphia })));
const PhiladelphiaWinter = lazy(() => colonial().then(m => ({ default: m.PhiladelphiaWinter })));
const ValleyForge = lazy(() => colonial().then(m => ({ default: m.ValleyForge })));
const Versailles = lazy(() => colonial().then(m => ({ default: m.Versailles })));
const YorktownField = lazy(() => colonial().then(m => ({ default: m.YorktownField })));

const union1991 = () => import('./union1991');
const Union1991 = lazy(() => union1991().then(m => ({ default: m.Union1991 })));

const weimar = () => import('./weimar');
const Berlin = lazy(() => weimar().then(m => ({ default: m.Berlin })));
const Munich1923 = lazy(() => weimar().then(m => ({ default: m.Munich1923 })));
const WeimarRoom = lazy(() => weimar().then(m => ({ default: m.WeimarRoom })));

const future = () => import('./future');
const Council3000 = lazy(() => future().then(m => ({ default: m.Council3000 })));
const Earth2100 = lazy(() => future().then(m => ({ default: m.Earth2100 })));
const Mars2150 = lazy(() => future().then(m => ({ default: m.Mars2150 })));
const Space2200 = lazy(() => future().then(m => ({ default: m.Space2200 })));

const helix = () => import('./helix');
const Capital = lazy(() => helix().then(m => ({ default: m.Capital })));
const ControlRoom = lazy(() => helix().then(m => ({ default: m.ControlRoom })));
const DataHall = lazy(() => helix().then(m => ({ default: m.DataHall })));
const HelixCampus = lazy(() => helix().then(m => ({ default: m.HelixCampus })));

const pandemic = () => import('./pandemic');
const CovidCity = lazy(() => pandemic().then(m => ({ default: m.CovidCity })));
const VaccinePlant = lazy(() => pandemic().then(m => ({ default: m.VaccinePlant })));
const WuhanHospital = lazy(() => pandemic().then(m => ({ default: m.WuhanHospital })));

const coldwar = () => import('./coldwar');
const Berlin1948 = lazy(() => coldwar().then(m => ({ default: m.Berlin1948 })));
const Caribbean1962 = lazy(() => coldwar().then(m => ({ default: m.Caribbean1962 })));
const Cuba1962 = lazy(() => coldwar().then(m => ({ default: m.Cuba1962 })));
const Reykjavik1986 = lazy(() => coldwar().then(m => ({ default: m.Reykjavik1986 })));
const WhiteHouse1962 = lazy(() => coldwar().then(m => ({ default: m.WhiteHouse1962 })));

// ─── Environment settings ──────────────────────────────────────────────────
interface EnvDef {
    skyTop: string;
    skyHorizon: string;
    fog: string;
    sun: string;
    sunPos: [number, number, number];
    ambient: number;
    ground: string;
    groundVar: string;
    /** celestial body: sun disc or moon */
    disc: { pos: [number, number, number]; color: string; size: number };
    clouds: boolean;
}

const ENV: Record<EnvironmentId, EnvDef> = {
    'senate-1825': {
        skyTop:'#5e7894', skyHorizon:'#d9dfe4', fog:'#c8d2da', sun:'#fff0d6', sunPos:[-60,60,40], ambient:.6, ground:'#dce4e9', groundVar:'#c8d3dd', disc:{pos:[-250,210,170],color:'#fff2dd',size:22}, clouds:true,
    },
    'senate-1825-dusk': {
        skyTop:'#243047', skyHorizon:'#b8978c', fog:'#768293', sun:'#e7b88a', sunPos:[-60,28,40], ambient:.45, ground:'#c4cfdb', groundVar:'#adbccb', disc:{pos:[-250,90,170],color:'#ffd1a0',size:22}, clouds:false,
    },
    'assembly-1825': {
        skyTop:'#26394a', skyHorizon:'#9baebc', fog:'#6c7e8b', sun:'#ffe0b1', sunPos:[0,55,-70], ambient:.7, ground:'#394b56', groundVar:'#2e414d', disc:{pos:[0,250,-300],color:'#ffe3bb',size:18}, clouds:false,
    },
    'petrograd-1917': { skyTop: '#263e51', skyHorizon: '#aab5b3', fog: '#82939a', sun: '#ffd3a0', sunPos: [-60, 35, 45], ambient: .55, ground: '#535b59', groundVar: '#646d69', disc: { pos: [-300, 170, 220], color: '#ffe1b3', size: 22 }, clouds: true },
    'smolny-1917': { skyTop: '#1b2a3b', skyHorizon: '#72838b', fog: '#5f6c71', sun: '#f8d6a0', sunPos: [20, 60, 30], ambient: .65, ground: '#474b48', groundVar: '#535952', disc: { pos: [170, 300, 170], color: '#c4d8e1', size: 14 }, clouds: false },
    'union-square-1991': {
        skyTop: '#344f69', skyHorizon: '#c8b99d', fog: '#9da9ac', sun: '#ffe4b4',
        sunPos: [-40, 45, 35], ambient: 0.65, ground: '#6e797b', groundVar: '#747e80',
        disc: { pos: [-260, 180, 210], color: '#ffe2ae', size: 16 }, clouds: true,
    },
    'union-hall-1991': {
        skyTop: '#3b4d5b', skyHorizon: '#9baeb3', fog: '#849496', sun: '#f3dec0',
        sunPos: [10, 60, 15], ambient: 0.8, ground: '#555e65', groundVar: '#555e65',
        disc: { pos: [250, 230, 100], color: '#fff0d7', size: 15 }, clouds: false,
    },
    'samarkand-day': {
        skyTop: '#5d96c9', skyHorizon: '#d9e6e2', fog: '#cfd9d2', sun: '#fff2d4',
        sunPos: [80, 110, 40], ambient: 0.5, ground: '#c4a87e', groundVar: '#a98f66',
        disc: { pos: [260, 340, 130], color: '#fff7e0', size: 28 }, clouds: true,
    },
    'samarkand-dusk': {
        skyTop: '#241b3e', skyHorizon: '#b3542e', fog: '#4a3a55', sun: '#ff9a52',
        sunPos: [-90, 30, 60], ambient: 0.26, ground: '#8a7458', groundVar: '#6e5c46',
        disc: { pos: [-420, 90, 280], color: '#ffb066', size: 42 }, clouds: false,
    },
    'winter-march': {
        skyTop: '#1c2738', skyHorizon: '#8fa5b8', fog: '#a8bac8', sun: '#dfe9f2',
        sunPos: [40, 60, -60], ambient: 0.42, ground: '#e6edf1', groundVar: '#c6d4dd',
        disc: { pos: [180, 300, -340], color: '#f2f6fa', size: 24 }, clouds: false,
    },
    'great-wall': {
        skyTop: '#7d9bb4', skyHorizon: '#dcc8a2', fog: '#cbb795', sun: '#ffe2b0',
        sunPos: [-70, 90, -50], ambient: 0.46, ground: '#ad9c78', groundVar: '#90805f',
        disc: { pos: [-300, 320, -200], color: '#fff0cf', size: 26 }, clouds: true,
    },
    'anatolia': {
        skyTop: '#6e94b8', skyHorizon: '#e4cfa4', fog: '#d2bb92', sun: '#ffd9a0',
        sunPos: [70, 70, -80], ambient: 0.46, ground: '#b5a077', groundVar: '#998357',
        disc: { pos: [300, 280, -300], color: '#ffeccb', size: 26 }, clouds: true,
    },
    'philadelphia': {
        skyTop: '#5a8fc4', skyHorizon: '#e2e6dc', fog: '#d4dccf', sun: '#fff0d0',
        sunPos: [70, 100, 60], ambient: 0.5, ground: '#7f9a5a', groundVar: '#68824a',
        disc: { pos: [250, 330, 200], color: '#fff6dc', size: 26 }, clouds: true,
    },
    'valley-forge': {
        skyTop: '#3a4a5e', skyHorizon: '#b6c2cc', fog: '#bcc8d2', sun: '#e8eef4',
        sunPos: [-50, 55, -70], ambient: 0.44, ground: '#e6edf1', groundVar: '#c6d4dd',
        disc: { pos: [-220, 260, -320], color: '#f0f4f8', size: 22 }, clouds: false,
    },
    'yorktown': {
        skyTop: '#6d8fb2', skyHorizon: '#e6d5b0', fog: '#d6c7a4', sun: '#ffd89c',
        sunPos: [-80, 70, 70], ambient: 0.46, ground: '#7f9150', groundVar: '#9a8a52',
        disc: { pos: [-320, 260, 280], color: '#ffe9c4', size: 28 }, clouds: true,
    },
    'versailles': {
        skyTop: '#5d8fc6', skyHorizon: '#eadfca', fog: '#ddd4c0', sun: '#fff1d6',
        sunPos: [60, 90, 80], ambient: 0.52, ground: '#86a05c', groundVar: '#6f8a4c',
        disc: { pos: [220, 300, 260], color: '#fff8e2', size: 26 }, clouds: true,
    },
    'london': {
        skyTop: '#66788c', skyHorizon: '#cfd2d0', fog: '#bfc4c4', sun: '#f1ead8',
        sunPos: [-60, 80, 70], ambient: 0.5, ground: '#6f8550', groundVar: '#5c7044',
        disc: { pos: [-260, 280, 260], color: '#f3efe2', size: 22 }, clouds: true,
    },
    'philadelphia-winter': {
        skyTop: '#46566b', skyHorizon: '#c3ccd4', fog: '#c7d0d8', sun: '#eef2f6',
        sunPos: [60, 60, 70], ambient: 0.44, ground: '#e6edf1', groundVar: '#c6d4dd',
        disc: { pos: [240, 240, 300], color: '#f2f5f8', size: 22 }, clouds: false,
    },
    'paris-1789': {
        skyTop: '#5c87b4', skyHorizon: '#e3d7c0', fog: '#d6cbb5', sun: '#ffe2b4',
        sunPos: [70, 80, 60], ambient: 0.5, ground: '#9b9a6c', groundVar: '#86875a',
        disc: { pos: [260, 280, 220], color: '#fff2d8', size: 26 }, clouds: true,
    },
    'paris-terror': {
        skyTop: '#5a6472', skyHorizon: '#c8c2b8', fog: '#bdb7ad', sun: '#efe6d6',
        sunPos: [-60, 70, 60], ambient: 0.5, ground: '#8f9268', groundVar: '#7b7f58',
        disc: { pos: [-240, 260, 240], color: '#efe8da', size: 22 }, clouds: true,
    },
    'varennes': {
        skyTop: '#0d1324', skyHorizon: '#2f3550', fog: '#232a3e', sun: '#9fb4e0',
        sunPos: [-50, 60, -40], ambient: 0.32, ground: '#4c5a3c', groundVar: '#3e4a31',
        disc: { pos: [-200, 260, -300], color: '#eef2ff', size: 16 }, clouds: false,
    },
    'valmy': {
        skyTop: '#7b93ad', skyHorizon: '#d9dcd6', fog: '#cfd3cf', sun: '#fbefd8',
        sunPos: [60, 60, 80], ambient: 0.5, ground: '#7f8a50', groundVar: '#6e7845',
        disc: { pos: [240, 220, 300], color: '#fff6e2', size: 24 }, clouds: true,
    },
    'marengo': {
        skyTop: '#4f86c4', skyHorizon: '#e8dcbc', fog: '#d9cfae', sun: '#ffe6b0',
        sunPos: [80, 100, 40], ambient: 0.5, ground: '#93a055', groundVar: '#a69450',
        disc: { pos: [300, 340, 160], color: '#fff3d4', size: 28 }, clouds: true,
    },
    'springfield': {
        skyTop: '#1c2238', skyHorizon: '#a35a3a', fog: '#4a3e46', sun: '#ffb070',
        sunPos: [-90, 26, 60], ambient: 0.79, ground: '#ae9565', groundVar: '#85744f',
        disc: { pos: [-300, 70, 200], color: '#ffc488', size: 24 }, clouds: true,
    },
    'washington-1861': {
        skyTop: '#5e86b4', skyHorizon: '#e2ddd0', fog: '#d4d2c8', sun: '#fff1d6',
        sunPos: [70, 90, 60], ambient: 0.5, ground: '#86955c', groundVar: '#73824c',
        disc: { pos: [260, 300, 200], color: '#fff6e0', size: 26 }, clouds: true,
    },
    'charleston-harbor': {
        skyTop: '#1d2540', skyHorizon: '#d17a4a', fog: '#6a5560', sun: '#ffab6a',
        sunPos: [40, 22, -110], ambient: 0.36, ground: '#3d5a6a', groundVar: '#365261',
        disc: { pos: [60, 100, -420], color: '#ffc27e', size: 16 }, clouds: true,
    },
    'antietam': {
        skyTop: '#6f8fb3', skyHorizon: '#e3e0d2', fog: '#d6d6cc', sun: '#fff0d4',
        sunPos: [80, 70, -40], ambient: 0.5, ground: '#7a9150', groundVar: '#8f9455',
        disc: { pos: [280, 240, -160], color: '#fff6e2', size: 24 }, clouds: true,
    },
    'gettysburg': {
        skyTop: '#4d82c0', skyHorizon: '#ece2c4', fog: '#ddd6be', sun: '#ffeec8',
        sunPos: [-40, 110, -60], ambient: 0.52, ground: '#7f9a52', groundVar: '#9a9a58',
        disc: { pos: [-160, 380, -240], color: '#fff4d8', size: 28 }, clouds: true,
    },
    'fords-theatre': {
        skyTop: '#0a0d18', skyHorizon: '#1d2236', fog: '#1a1418', sun: '#ffcf8a',
        sunPos: [10, 80, 30], ambient: 0.3, ground: '#3a2c22', groundVar: '#30241c',
        disc: { pos: [-200, 260, -300], color: '#eef2ff', size: 14 }, clouds: false,
    },
    'sarajevo-1914': {
        skyTop: '#5b8cc6', skyHorizon: '#eadfc6', fog: '#d8d0bc', sun: '#fff0d0',
        sunPos: [60, 90, 50], ambient: 0.5, ground: '#8c8a6a', groundVar: '#7d7a5c',
        disc: { pos: [240, 300, 180], color: '#fff6e0', size: 26 }, clouds: true,
    },
    'berlin-1914': {
        skyTop: '#6c7f98', skyHorizon: '#cfcabe', fog: '#bfbbb2', sun: '#f4e6cc',
        sunPos: [-60, 70, 60], ambient: 0.48, ground: '#7a7c6a', groundVar: '#6c6e5e',
        disc: { pos: [-240, 220, 220], color: '#fbf0dc', size: 22 }, clouds: true,
    },
    'marne-1914': {
        skyTop: '#6d8fb8', skyHorizon: '#e4dcc4', fog: '#d4cfbc', sun: '#ffeac0',
        sunPos: [70, 70, 60], ambient: 0.5, ground: '#86964f', groundVar: '#9c9a55',
        disc: { pos: [280, 220, 240], color: '#fff2d2', size: 24 }, clouds: true,
    },
    'western-front': {
        skyTop: '#5a5f68', skyHorizon: '#a8a69c', fog: '#8f8c84', sun: '#d8d2c4',
        sunPos: [40, 70, 60], ambient: 0.46, ground: '#5a4a38', groundVar: '#4a3d2e',
        disc: { pos: [160, 240, 260], color: '#e8e2d4', size: 18 }, clouds: true,
    },
    'compiegne': {
        skyTop: '#4a5468', skyHorizon: '#c9b8a4', fog: '#a9a39a', sun: '#ffd8a8',
        sunPos: [-70, 24, -60], ambient: 0.42, ground: '#5d6a44', groundVar: '#4f5a3a',
        disc: { pos: [-280, 80, -260], color: '#ffe0b8', size: 20 }, clouds: true,
    },
    'washington-1917': {
        skyTop: '#5e86b4', skyHorizon: '#e2ddd0', fog: '#d4d2c8', sun: '#fff1d6',
        sunPos: [70, 90, 60], ambient: 0.5, ground: '#86955c', groundVar: '#73824c',
        disc: { pos: [260, 300, 200], color: '#fff6e0', size: 26 }, clouds: true,
    },
    'london-1940': {
        skyTop: '#7088a3', skyHorizon: '#d5d3cb', fog: '#c4c3bc', sun: '#f6ead2',
        sunPos: [60, 80, 70], ambient: 0.5, ground: '#6c7a52', groundVar: '#5f6a4a',
        disc: { pos: [240, 300, 260], color: '#fbf2de', size: 22 }, clouds: true,
    },
    'sudeten-1938': {
        skyTop: '#5f86b4', skyHorizon: '#e6dcc4', fog: '#d2ccb8', sun: '#ffe2b0',
        sunPos: [-60, 60, 70], ambient: 0.5, ground: '#7d8a4c', groundVar: '#9a8a4a',
        disc: { pos: [-240, 200, 260], color: '#ffeccc', size: 24 }, clouds: true,
    },
    'midway-1942': {
        skyTop: '#3f79c2', skyHorizon: '#d6e6ee', fog: '#bfd3dd', sun: '#fff4dc',
        sunPos: [50, 110, 40], ambient: 0.55, ground: '#25546d', groundVar: '#22506a',
        disc: { pos: [200, 380, 160], color: '#fffbe8', size: 26 }, clouds: true,
    },
    'el-alamein': {
        skyTop: '#4f88c6', skyHorizon: '#f0e2c2', fog: '#e6d6b2', sun: '#fff0cc',
        sunPos: [70, 90, 50], ambient: 0.55, ground: '#d6b97e', groundVar: '#c9a76c',
        disc: { pos: [280, 320, 200], color: '#fff8e0', size: 28 }, clouds: false,
    },
    'southwick-1944': {
        skyTop: '#3e4652', skyHorizon: '#8e939a', fog: '#7d838a', sun: '#c9ccd2',
        sunPos: [-40, 70, 60], ambient: 0.42, ground: '#566b42', groundVar: '#4a5c3a',
        disc: { pos: [-200, 220, 260], color: '#d6d9de', size: 14 }, clouds: true,
    },
    'normandy-1944': {
        skyTop: '#6a7c90', skyHorizon: '#cfd0c8', fog: '#bfc1ba', sun: '#f2e8d4',
        sunPos: [60, 60, 80], ambient: 0.5, ground: '#cdb98c', groundVar: '#c2ad80',
        disc: { pos: [240, 200, 320], color: '#f6eedc', size: 20 }, clouds: true,
    },
    'seoul-1945': {
        skyTop: '#5d8fc4', skyHorizon: '#eadfc8', fog: '#d8cfba', sun: '#ffe6bc',
        sunPos: [-50, 70, 60], ambient: 0.52, ground: '#8a8558', groundVar: '#9c8e5c',
        disc: { pos: [-220, 260, 240], color: '#fff2d8', size: 24 }, clouds: true,
    },
    'busan-1950': {
        skyTop: '#4a86c8', skyHorizon: '#e8e2c8', fog: '#d4d4b8', sun: '#fff0c8',
        sunPos: [60, 90, 50], ambient: 0.55, ground: '#6f8a44', groundVar: '#8a9a4c',
        disc: { pos: [240, 320, 200], color: '#fffae2', size: 28 }, clouds: true,
    },
    'incheon-1950': {
        skyTop: '#6a88a8', skyHorizon: '#d8d4c4', fog: '#c4c4b6', sun: '#f6e6c8',
        sunPos: [-60, 50, 80], ambient: 0.5, ground: '#7a7258', groundVar: '#6c6650',
        disc: { pos: [-260, 160, 300], color: '#fbe8c8', size: 22 }, clouds: true,
    },
    'chosin-1950': {
        skyTop: '#59677a', skyHorizon: '#c8ccd2', fog: '#b8bec6', sun: '#dfe4ea',
        sunPos: [-40, 50, 70], ambient: 0.5, ground: '#e6e9ee', groundVar: '#d4d9e0',
        disc: { pos: [-200, 180, 260], color: '#eef0f4', size: 16 }, clouds: true,
    },
    'munich-1923': {
        skyTop: '#7d8a96', skyHorizon: '#d4d5d0', fog: '#c2c5c2', sun: '#f3ecdc',
        sunPos: [-50, 60, 60], ambient: 0.55, ground: '#7f7a6c', groundVar: '#6f6b5f',
        disc: { pos: [-220, 200, 260], color: '#f2ecdc', size: 16 }, clouds: true,
    },
    'munich-court-1924': {
        skyTop: '#7d8a96', skyHorizon: '#d4d5d0', fog: '#c2c5c2', sun: '#fff1d8',
        sunPos: [20, 70, -40], ambient: 0.6, ground: '#6d5a46', groundVar: '#6d5a46',
        disc: { pos: [100, 260, -300], color: '#f2ecdc', size: 14 }, clouds: false,
    },
    'reich-office-1933': {
        skyTop: '#6f7f90', skyHorizon: '#cfd2cf', fog: '#a9aca8', sun: '#fff0d6',
        sunPos: [10, 60, -50], ambient: 0.6, ground: '#5d4634', groundVar: '#5d4634',
        disc: { pos: [60, 240, -320], color: '#f0ecdf', size: 14 }, clouds: false,
    },
    'wolfsschanze-1944': {
        skyTop: '#4f87c4', skyHorizon: '#dfe6dc', fog: '#c9d6c6', sun: '#fff4d6',
        sunPos: [-70, 90, 30], ambient: 0.55, ground: '#56693f', groundVar: '#4a5c37',
        disc: { pos: [-260, 330, 120], color: '#fff8e2', size: 26 }, clouds: true,
    },
    'berlin-1933': {
        skyTop: '#6f88a4', skyHorizon: '#dcd8cc', fog: '#c9c7bd', sun: '#f6ebd2',
        sunPos: [60, 70, 70], ambient: 0.52, ground: '#6c7a52', groundVar: '#5f6a4a',
        disc: { pos: [240, 260, 260], color: '#fbf2de', size: 22 }, clouds: true,
    },
    'berlin-fire-1933': {
        skyTop: '#0b0e1a', skyHorizon: '#3e2a28', fog: '#2c201f', sun: '#ffb070',
        sunPos: [10, 40, 70], ambient: 0.3, ground: '#3e4634', groundVar: '#353c2d',
        disc: { pos: [-200, 260, -300], color: '#eef2ff', size: 14 }, clouds: false,
    },
    'berlin-1944': {
        skyTop: '#6c7a8a', skyHorizon: '#d6c2a2', fog: '#b9ab96', sun: '#ffdcaa',
        sunPos: [-70, 45, 60], ambient: 0.5, ground: '#7c766a', groundVar: '#6c665b',
        disc: { pos: [-300, 160, 240], color: '#ffe2b8', size: 22 }, clouds: true,
    },
    'berlin-1948': {
        skyTop: '#6b88aa', skyHorizon: '#dcd8cb', fog: '#c8c6bb', sun: '#fbefd4',
        sunPos: [-60, 75, 60], ambient: 0.52, ground: '#7a7a68', groundVar: '#6a6b5a',
        disc: { pos: [-240, 280, 240], color: '#fff6e0', size: 22 }, clouds: true,
    },
    'white-house-1962': {
        skyTop: '#2a3448', skyHorizon: '#7c8898', fog: '#6a7280', sun: '#ffe6c2',
        sunPos: [10, 60, -40], ambient: 0.6, ground: '#3a4a3c', groundVar: '#3a4a3c',
        disc: { pos: [-200, 260, -300], color: '#eef2ff', size: 14 }, clouds: false,
    },
    'caribbean-1962': {
        skyTop: '#3d7cc4', skyHorizon: '#dbe8ee', fog: '#c2d6e0', sun: '#fff4dc',
        sunPos: [60, 100, 40], ambient: 0.55, ground: '#1f5a78', groundVar: '#1d5472',
        disc: { pos: [240, 360, 160], color: '#fffbe8', size: 26 }, clouds: true,
    },
    'cuba-1962': {
        skyTop: '#4a86c8', skyHorizon: '#eee4c6', fog: '#dcd6bc', sun: '#fff0c8',
        sunPos: [70, 90, 50], ambient: 0.55, ground: '#6f8a44', groundVar: '#8a9a4c',
        disc: { pos: [280, 320, 200], color: '#fffae2', size: 28 }, clouds: true,
    },
    'reykjavik-1986': {
        skyTop: '#46566e', skyHorizon: '#c6ccd2', fog: '#aab3bc', sun: '#e8ecf0',
        sunPos: [-40, 30, 70], ambient: 0.55, ground: '#5d6650', groundVar: '#4f5844',
        disc: { pos: [-220, 110, 280], color: '#f2f4f6', size: 18 }, clouds: true,
    },
    'covid-hospital': {
        skyTop: '#9aa9b8', skyHorizon: '#e4e8e6', fog: '#dfe5e4', sun: '#8f8c88',
        sunPos: [10, 70, 40], ambient: 0.42, ground: '#8ea3a5', groundVar: '#8ea3a5',
        disc: { pos: [0, 400, -600], color: '#e4e8e6', size: 4 }, clouds: false,
    },
    'covid-city': {
        skyTop: '#7f97b0', skyHorizon: '#dcdfda', fog: '#c9cfce', sun: '#fff0dc',
        sunPos: [-50, 70, 60], ambient: 0.55, ground: '#8f948c', groundVar: '#858a82',
        disc: { pos: [-240, 260, 240], color: '#fff6e4', size: 20 }, clouds: true,
    },
    'covid-depot': {
        skyTop: '#9aa9b8', skyHorizon: '#e4e8e6', fog: '#dfe5e4', sun: '#8f8c88',
        sunPos: [10, 70, 40], ambient: 0.42, ground: '#7f9199', groundVar: '#7f9199',
        disc: { pos: [0, 400, -600], color: '#e4e8e6', size: 4 }, clouds: false,
    },
    'ai-campus': {
        skyTop: '#0a1222', skyHorizon: '#4a4660', fog: '#232a3c', sun: '#7f93c4',
        sunPos: [-50, 60, 50], ambient: 0.42, ground: '#2a3038', groundVar: '#242a32',
        disc: { pos: [-220, 240, -320], color: '#eef2ff', size: 13 }, clouds: false,
    },
    'ai-control': {
        skyTop: '#0c1118', skyHorizon: '#1c2430', fog: '#141a22', sun: '#66768e',
        sunPos: [10, 60, 40], ambient: 0.5, ground: '#232a34', groundVar: '#232a34',
        disc: { pos: [0, 400, -600], color: '#1c2430', size: 4 }, clouds: false,
    },
    'ai-city': {
        skyTop: '#5a8fc8', skyHorizon: '#dfe4e2', fog: '#c9d2d6', sun: '#fff1d8',
        sunPos: [50, 80, 60], ambient: 0.55, ground: '#8f948c', groundVar: '#858a82',
        disc: { pos: [240, 300, 240], color: '#fff8e6', size: 24 }, clouds: true,
    },
    'ai-datacenter': {
        skyTop: '#0c1118', skyHorizon: '#1c2430', fog: '#141a22', sun: '#66768e',
        sunPos: [10, 60, 40], ambient: 0.5, ground: '#1e242d', groundVar: '#1e242d',
        disc: { pos: [0, 400, -600], color: '#1c2430', size: 4 }, clouds: false,
    },
    'earth-2100': {
        skyTop: '#4c8ccf', skyHorizon: '#e6e2d4', fog: '#cfd6d6', sun: '#fff1d6',
        sunPos: [70, 80, 50], ambient: 0.55, ground: '#4f7d6a', groundVar: '#5f8a5c',
        disc: { pos: [260, 300, 200], color: '#fff8e6', size: 28 }, clouds: true,
    },
    'mars-2150': {
        skyTop: '#9a7a62', skyHorizon: '#e3b48a', fog: '#c99a74', sun: '#fff0dc',
        sunPos: [-60, 60, 50], ambient: 0.5, ground: '#b0643c', groundVar: '#94512f',
        disc: { pos: [-260, 220, 220], color: '#f4f2ff', size: 14 }, clouds: false,
    },
    'space-2200': {
        skyTop: '#03040a', skyHorizon: '#0b0f1e', fog: '#05070f', sun: '#fff4e0',
        sunPos: [0, 30, -100], ambient: 0.35, ground: '#5e5a56', groundVar: '#4b4744',
        disc: { pos: [0, 120, -600], color: '#fff2c8', size: 80 }, clouds: false,
    },
    'council-3000': {
        skyTop: '#05030f', skyHorizon: '#1d1236', fog: '#0c0820', sun: '#cfd8ff',
        sunPos: [0, 60, 40], ambient: 0.45, ground: '#2a2f45', groundVar: '#232740',
        disc: { pos: [300, 200, -500], color: '#b9c8ff', size: 30 }, clouds: false,
    },
    'panmunjom-1953': {
        skyTop: '#4f8acb', skyHorizon: '#e6e2cc', fog: '#d2d2bc', sun: '#fff0cc',
        sunPos: [50, 80, 60], ambient: 0.55, ground: '#7c8a4e', groundVar: '#8e9654',
        disc: { pos: [220, 300, 220], color: '#fff8e0', size: 26 }, clouds: true,
    },
};

/** Scenes with open sea where the distant hills would poke through the water. */
const FLAT = new Set<EnvironmentId>(['covid-hospital', 'covid-city', 'covid-depot', 'ai-campus', 'ai-control', 'ai-city', 'ai-datacenter', 'munich-court-1924', 'reich-office-1933', 'senate-1825', 'senate-1825-dusk', 'assembly-1825', 'midway-1942', 'normandy-1944', 'incheon-1950', 'petrograd-1917', 'smolny-1917', 'union-square-1991', 'union-hall-1991', 'berlin-1948', 'white-house-1962', 'caribbean-1962', 'reykjavik-1986']);

/** Worlds floating in space: no ground at all. */
const VOID = new Set<EnvironmentId>(['space-2200', 'council-3000']);

const WINTER = new Set<EnvironmentId>(['senate-1825', 'senate-1825-dusk', 'winter-march', 'valley-forge', 'philadelphia-winter', 'chosin-1950']);

export function WorldScene({ environment, visiting=false }: { environment: EnvironmentId; visiting?:boolean }) {
    const fighting = useExperience(s => !visiting && s.phase === 'battle');
    const onFoot = useExperience(s => visiting || s.phase === 'explore');
    if (isTimurEnvironment(environment)) return <TimurWorld environment={environment} visiting={visiting} />;
    const env = ENV[environment];
    return (
        <>
            {!VOID.has(environment) && <fog attach="fog" args={[env.fog, fighting ? 198 : WINTER.has(environment) ? 154 : 178, 490]} />}
            <SkyDome top={env.skyTop} horizon={env.skyHorizon} disc={env.disc} haze={env.clouds} />
            {/* sun / moon disc */}
            <mesh position={env.disc.pos}>
                <sphereGeometry args={[env.disc.size, 16, 12]} />
                <meshBasicMaterial color={env.disc.color} fog={false} />
            </mesh>
            {/* image-based light: a tiny procedural sky cube (rendered once, no download)
                gives every PBR material soft sky fill and warm sun-side reflections */}
            <Environment resolution={64} frames={1} environmentIntensity={fighting ? .29 : .45}>
                <color attach="background" args={[env.skyHorizon]} />
                <Lightformer form="rect" intensity={2.2} color={env.skyTop} scale={[40, 40, 1]} position={[0, 18, 0]} rotation={[Math.PI / 2, 0, 0]} />
                <Lightformer form="circle" intensity={5} color={env.sun} scale={6} position={[env.sunPos[0] / 10, env.sunPos[1] / 10, env.sunPos[2] / 10]} target={[0, 0, 0]} />
                <Lightformer form="rect" intensity={0.8} color={env.ground} scale={[40, 40, 1]} position={[0, -8, 0]} rotation={[-Math.PI / 2, 0, 0]} />
            </Environment>
            <ambientLight intensity={env.ambient * (fighting ? .25 : .33)} />
            <directionalLight
                position={fighting ? [-116, 87, -75] : onFoot ? [env.sunPos[0]*1.3,env.sunPos[1],env.sunPos[2]*1.3] : env.sunPos}
                intensity={fighting ? (environment === 'el-alamein' ? 1.65 : 3.45) : onFoot ? (WINTER.has(environment) ? 2.45 : 2.8) : environment === 'varennes' ? 0.7 : environment === 'fords-theatre' ? 0.25 : environment === 'western-front' ? 1.3 : environment === 'compiegne' ? 1.2 : environment === 'southwick-1944' ? 1.0 : environment === 'springfield' || environment === 'charleston-harbor' ? 1.5 : 2.1}
                color={fighting ? (environment === 'el-alamein' ? '#a4b9ff' : WINTER.has(environment) ? '#f3faff' : '#ffe2b2') : env.sun}
                castShadow
                shadow-mapSize={[2048, 2048]}
                shadow-bias={-0.0004}
                shadow-normalBias={0.075}
                shadow-radius={2}
                shadow-camera-far={350}
                shadow-camera-left={-130}
                shadow-camera-right={130}
                shadow-camera-top={130}
                shadow-camera-bottom={-130}
            />
            <hemisphereLight args={[env.skyHorizon, env.ground, 0.54]} />
            {environment === 'springfield' && <>
                <hemisphereLight args={['#bedaff', '#ffc189', 1.65]} />
                <directionalLight color="#ffebce" position={[10, 24, 44]} intensity={1.42} />
                <pointLight position={[-10, 7, 9]} color="#ffbd6a" intensity={140} distance={24} />
            </>}
            <directionalLight position={[-env.sunPos[0], 38, -env.sunPos[2]]} color="#c0ddff" intensity={env.ambient * (fighting ? .45 : .54)} />
            {!VOID.has(environment) && <Terrain base={env.ground} variant={env.groundVar} winter={WINTER.has(environment)} flat={FLAT.has(environment)} detail />}
            {env.clouds && <Clouds dark={false} />}
            {(environment === 'varennes' || environment === 'springfield' || environment === 'berlin-fire-1933' || environment === 'ai-campus' || VOID.has(environment)) && <Stars />}
            {WINTER.has(environment) && <Clouds dark />}
            {environment === 'senate-1825' || environment === 'senate-1825-dusk' ? (
                <SenateSquare1825 dusk={environment === 'senate-1825-dusk'} />
            ) : environment === 'assembly-1825' ? (
                <Assembly1825 />
            ) : environment === 'petrograd-1917' || environment === 'smolny-1917' ? (
                <Petrograd1917 interior={environment === 'smolny-1917'} />
            ) : environment === 'union-square-1991' || environment === 'union-hall-1991' ? (
                <Union1991 hall={environment === 'union-hall-1991'} />
            ) : environment === 'philadelphia' ? (
                <Philadelphia />
            ) : environment === 'valley-forge' ? (
                <ValleyForge />
            ) : environment === 'yorktown' ? (
                <YorktownField />
            ) : environment === 'versailles' ? (
                <Versailles />
            ) : environment === 'london' ? (
                <London />
            ) : environment === 'philadelphia-winter' ? (
                <PhiladelphiaWinter />
            ) : environment === 'paris-1789' ? (
                <ParisBastille visiting={visiting} />
            ) : environment === 'paris-terror' ? (
                <ParisTerror />
            ) : environment === 'varennes' ? (
                <Varennes />
            ) : environment === 'valmy' ? (
                <ValmyField />
            ) : environment === 'marengo' ? (
                <MarengoField />
            ) : environment === 'springfield' ? (
                <Springfield />
            ) : environment === 'washington-1861' ? (
                <Washington1861 />
            ) : environment === 'charleston-harbor' ? (
                <CharlestonHarbor />
            ) : environment === 'antietam' ? (
                <AntietamField />
            ) : environment === 'gettysburg' ? (
                <GettysburgField />
            ) : environment === 'fords-theatre' ? (
                <FordsTheatre />
            ) : environment === 'sarajevo-1914' ? (
                <Sarajevo1914 />
            ) : environment === 'berlin-1914' ? (
                <Berlin1914 />
            ) : environment === 'marne-1914' ? (
                <Marne1914 />
            ) : environment === 'western-front' ? (
                <WesternFront />
            ) : environment === 'compiegne' ? (
                <Compiegne />
            ) : environment === 'washington-1917' ? (
                <Washington1861 year={1917} />
            ) : environment === 'london-1940' ? (
                <London1940 visiting={visiting} />
            ) : environment === 'sudeten-1938' ? (
                <Sudeten1938 />
            ) : environment === 'midway-1942' ? (
                <Midway1942 />
            ) : environment === 'el-alamein' ? (
                <ElAlamein />
            ) : environment === 'southwick-1944' ? (
                <Southwick1944 />
            ) : environment === 'normandy-1944' ? (
                <Normandy1944 />
            ) : environment === 'seoul-1945' ? (
                <Seoul1945 visiting={visiting} />
            ) : environment === 'busan-1950' ? (
                <Busan1950 />
            ) : environment === 'incheon-1950' ? (
                <Incheon1950 />
            ) : environment === 'chosin-1950' ? (
                <Chosin1950 />
            ) : environment === 'panmunjom-1953' ? (
                <Panmunjom1953 />
            ) : environment === 'munich-1923' ? (
                <Munich1923 />
            ) : environment === 'munich-court-1924' ? (
                <WeimarRoom room="court" />
            ) : environment === 'reich-office-1933' ? (
                <WeimarRoom room="study" />
            ) : environment === 'wolfsschanze-1944' ? (
                <WeimarRoom room="hut" />
            ) : environment === 'berlin-1933' || environment === 'berlin-fire-1933' || environment === 'berlin-1944' ? (
                <Berlin variant={environment === 'berlin-1933' ? '1933' : environment === 'berlin-fire-1933' ? 'fire' : '1944'} />
            ) : environment === 'berlin-1948' ? (
                <Berlin1948 />
            ) : environment === 'white-house-1962' ? (
                <WhiteHouse1962 />
            ) : environment === 'caribbean-1962' ? (
                <Caribbean1962 />
            ) : environment === 'cuba-1962' ? (
                <Cuba1962 />
            ) : environment === 'reykjavik-1986' ? (
                <Reykjavik1986 />
            ) : environment === 'covid-hospital' ? (
                <WuhanHospital />
            ) : environment === 'covid-city' ? (
                <CovidCity />
            ) : environment === 'covid-depot' ? (
                <VaccinePlant />
            ) : environment === 'ai-campus' ? (
                <HelixCampus />
            ) : environment === 'ai-control' ? (
                <ControlRoom />
            ) : environment === 'ai-city' ? (
                <Capital />
            ) : environment === 'ai-datacenter' ? (
                <DataHall />
            ) : environment === 'earth-2100' ? (
                <Earth2100 />
            ) : environment === 'mars-2150' ? (
                <Mars2150 />
            ) : environment === 'space-2200' ? (
                <Space2200 />
            ) : environment === 'council-3000' ? (
                <Council3000 />
            ) : (
                null
            )}
            {!visiting && <><HotspotMarkers /><SceneCast /></>}
        </>
    );
}

// ─── Sky dome: vertical gradient shader ────────────────────────────────────
function SkyDome({ top, horizon, disc, haze = false }: { top: string; horizon: string; disc: EnvDef['disc']; haze?: boolean }) {
    const material = useMemo(() => {
        return new THREE.ShaderMaterial({
            side: THREE.BackSide,
            depthWrite: false,
            fog: false,
            uniforms: {
                topColor: { value: new THREE.Color(top) },
                horizonColor: { value: new THREE.Color(horizon) },
                sun: { value: new THREE.Vector3(...disc.pos).normalize() },
                light: { value: new THREE.Color(disc.color) },
                haze: { value: haze ? 1 : 0 },
            },
            vertexShader: /* glsl */ `
                varying vec3 vWorld;
                void main() {
                    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: /* glsl */ `
                uniform vec3 topColor;
                uniform vec3 horizonColor;
                uniform float haze;
                uniform vec3 light;
                uniform vec3 sun;
                varying vec3 vWorld;
                void main() {
                    vec3 ray = normalize(vWorld - cameraPosition);
                    float h = clamp(ray.y * 1.65, 0.0, 1.0);
                    h = pow(h, 0.62);
                    vec3 sky = mix(horizonColor, topColor, h);
                    vec2 uv = ray.xz * 6.0 / max(.19, ray.y + .22);
                    uv.y += .32 * sin(uv.x * 2.2 + sin(uv.y * 1.6));
                    float hazeMask = sin(uv.x + uv.y * 0.55) + 0.65 * sin(uv.x * 1.7 - uv.y * 0.82);
                    float wisps = smoothstep(0.4, 1.55, hazeMask) * (1.0 - smoothstep(0.34, 0.51, abs(h - 0.48)));
                    sky = mix(sky, vec3(0.79, 0.84, 0.88), haze * wisps * 0.16);
                    float alignment = max(0., dot(ray, sun));
                    sky += light * (.13 * pow(alignment, 8.) + .42 * pow(alignment, 115.));
                    gl_FragColor = vec4(sky, 1.0);
                    #include <tonemapping_fragment>
                    #include <colorspace_fragment>
                }
            `,
        });
    }, [top, horizon, haze, disc]);
    return (
        <mesh material={material}>
            <sphereGeometry args={[760, 24, 16]} />
        </mesh>
    );
}

// ─── Terrain: gentle hills beyond the action radius, vertex-colored ────────
function Terrain({ base, variant, winter, flat = false, detail = false }: {
    base: string; variant: string; winter: boolean; flat?: boolean; detail?: boolean;
}) {
    const surface = useMemo(() => detail ? groundNoise(winter ? '#f5faff' : '#fffaf2', [64, 64], winter ? 81 : 1405) : null, [detail, winter]);
    const geom = useMemo(() => {
        const g = new THREE.PlaneGeometry(1100, 1100, 90, 90);
        g.rotateX(-Math.PI / 2);
        const pos = g.attributes.position;
        const baseC = new THREE.Color(base);
        const varC = new THREE.Color(variant);
        const colors = new Float32Array(pos.count * 3);
        const rand = mulberry32(winter ? 77 : 42);
        // deterministic per-vertex noise from coordinates
        const noise = (x: number, z: number) =>
            Math.sin(x * 0.021) * Math.cos(z * 0.017) +
            Math.sin(x * 0.043 + 1.7) * Math.cos(z * 0.037 + 0.6) * 0.5;
        for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i);
            const z = pos.getZ(i);
            const r = Math.sqrt(x * x + z * z);
            // flat playfield, hills rising beyond
            const rim = flat ? 0 : Math.max(0, r - 140);
            const h = rim * 0.135 * (1 + noise(x, z) * 0.55 + Math.abs(noise(x * 2, z * 2)) * .34) + (r > 140 && !flat ? noise(x * 2.3, z * 2.3) * 1.6 : 0);
            pos.setY(i, h);
            const n = (noise(x * 3.1, z * 3.1) + 1.4) / 2.8 + (rand() - 0.5) * 0.06;
            const c = baseC.clone().lerp(varC, THREE.MathUtils.clamp(n, 0, 1));
            if (winter) {
                // blue-ish shading in dips, white on rises
                const shade = THREE.MathUtils.clamp(0.5 + h * 0.03 + n * 0.18, 0.4, 1);
                c.setRGB(0.78 * shade + 0.14, 0.83 * shade + 0.13, 0.88 * shade + 0.12);
            }
            colors[i * 3] = c.r;
            colors[i * 3 + 1] = c.g;
            colors[i * 3 + 2] = c.b;
        }
        g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        g.computeVertexNormals();
        return g;
    }, [base, variant, winter, flat]);
    return (
        <mesh geometry={geom} receiveShadow>
            <meshStandardMaterial vertexColors map={surface} bumpMap={surface} bumpScale={winter ? .09 : .24} roughness={1} />
        </mesh>
    );
}

// ─── Drifting clouds ───────────────────────────────────────────────────────
function Clouds({ dark }: { dark: boolean }) {
    const mesh = useRef<THREE.InstancedMesh>(null);
    const scratch = useMemo(() => new THREE.Object3D(), []);
    const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
    const banks = useMemo(() => {
        const rand = mulberry32(dark ? 55 : 33);
        return Array.from({ length: 7 }, () => {
            const x = (rand() - 0.5) * 600;
            const y = 92 + rand() * 65;
            const z = (rand() - 0.5) * 600;
            const width = 22 + rand() * 27;
            const speed = 0.5 + rand() * 0.65;
            return Array.from({ length: 5 }, (_, layer) => ({
                x: x + (layer - 2) * width * 0.32,
                y: y + (rand() - 0.46) * width * 0.21,
                z: z + (rand() - 0.5) * width * 0.3,
                width: width * (0.52 + rand() * 0.48),
                height: width * (0.14 + rand() * 0.19),
                speed,
            }));
        }).flat();
    }, [dark]);
    useFrame(({ camera, clock }) => {
        const drawing = mesh.current;
        if (!drawing) return;
        const time = reduced ? 0 : clock.elapsedTime;
        scratch.quaternion.copy(camera.quaternion);
        banks.forEach((bank, index) => {
            scratch.position.set((bank.x + time * bank.speed + 500) % 1000 - 500, bank.y, bank.z);
            scratch.scale.set(bank.width, bank.height, 1);
            scratch.updateMatrix();
            drawing.setMatrixAt(index, scratch.matrix);
        });
        drawing.instanceMatrix.needsUpdate = true;
    });
    return (
        <instancedMesh ref={mesh} args={[undefined, undefined, banks.length]} frustumCulled={false}>
            <planeGeometry />
            <meshBasicMaterial color={dark ? '#bdc8d1' : '#fff5e7'} map={softSprite()}
                transparent opacity={dark ? 0.28 : 0.58} depthWrite={false} fog={false} />
        </instancedMesh>
    );
}

function Stars() {
    const positions = useMemo(() => {
        const rand = mulberry32(99);
        const arr = new Float32Array(500 * 3);
        for (let i = 0; i < 500; i++) {
            const a = rand() * Math.PI * 2;
            const e = rand() * Math.PI * 0.46 + 0.08;
            const r = 700;
            arr[i * 3] = Math.cos(a) * Math.cos(e) * r;
            arr[i * 3 + 1] = Math.sin(e) * r;
            arr[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r;
        }
        return arr;
    }, []);
    return (
        <points>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[positions, 3]} />
            </bufferGeometry>
            <pointsMaterial color="#ffffff" size={1.3} sizeAttenuation={false} transparent opacity={0.85} fog={false} />
        </points>
    );
}

// ─── Hotspot markers (explore beats) ───────────────────────────────────────
/** Historical figures placed in the current beat (or the battle commander). */
function SceneCast() {
    const beat = useStreetBeat();
    const previous = useExperience((s) => s.script?.beats[s.previousBeatId]);
    const characters = useExperience((s) => s.script?.characters);
    if (!beat) return null;
    if (beat.kind === 'ending') {
        return previous && 'cast' in previous ? <Cast cast={previous.cast} characters={characters} scale={3} /> : null;
    }
    if (beat.kind === 'battle') {
        const id = beat.battle.commander;
        if (!id) return null;
        const field = battleDeployment(beat);
        const [x, z] = field.player.at;
        const heading = formationHeading(field, 'player');
        const flank = (field.player.width ?? 60) * 0.48 + 7;
        const px = x + Math.cos(heading) * flank - Math.sin(heading) * 8;
        const pz = z - Math.sin(heading) * flank - Math.cos(heading) * 8;
        return (
            <Cast
                characters={characters}
                cast={[{ id, position: [px, field.elevation?.(px, pz) ?? 0, pz], facing: heading, pose: 'command' }]}
                scale={2.15}
            />
        );
    }
    const player = beat.kind === 'explore' && beat.walk ? characters?.[beat.walk.player] ?? streets[beat.environment]?.guide : undefined;
    return <>
        <Cast cast={beat.cast} characters={characters} scale={3} />
        {player && beat.kind === 'explore' && <PlayerWalker key={beat.id} beat={beat} def={player} />}
    </>;
}

function HotspotMarkers() {
    const beat = useStreetBeat();
    const union = useExperience(s => s.script?.chapterId === 'ussr-collapse');
    const timur = useExperience(s => s.script?.chapterId === 'timur-legacy');
    const active = useExperience(s => s.activeHotspotId);
    if (beat?.kind !== 'explore') return null;
    return (
        <group>
            {streets[beat.environment] && <StreetDetails place={beat.environment} />}
            {!active && beat.hotspots.filter(h => !h.speaker?.startsWith('local-') && (!union || !h.advancesTo)).map((h) => (
                <HotspotMarker key={h.id} hotspot={h} timur={timur} walk={!!beat.walk} />
            ))}
        </group>
    );
}

function HotspotMarker({ hotspot, timur, walk = false }: { hotspot: Hotspot; timur: boolean; walk?: boolean }) {
    const near = useWalkHud((s) => walk && s.nearId === hotspot.id);
    const visited = useExperience((s) => s.visitedHotspots.includes(hotspot.id));
    const open = useExperience((s) => s.openHotspot);
    const visit = useExperience((s) => s.visitHotspot);
    const still = useMemo(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches,[]);
    const gemRef = useRef<THREE.Mesh>(null!);
    const ringRef = useRef<THREE.Mesh>(null!);
    useFrame(({ clock }) => {
        if(still)return;
        const t = clock.elapsedTime;
        gemRef.current.position.y = hotspot.position[1] + (timur ? 1.6 : 4) + Math.sin(t * 2) * 0.35;
        gemRef.current.rotation.y = t * 1.2;
        const s = 1 + Math.sin(t * 2.4) * (timur ? 0.08 : 0.18);
        ringRef.current.scale.set(s, s, s);
    });
    const color = hotspot.advancesTo ? '#ffb83d' : visited ? '#6dd5c8' : '#4cc3ff';
    return (
        <group position={[hotspot.position[0], 0, hotspot.position[2]]}>
            <mesh
                ref={gemRef}
                position={[0, hotspot.position[1] + (timur ? 1.6 : 4), 0]}
            >
                <octahedronGeometry args={[timur ? 0.7 : 1.1, 0]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.9} transparent opacity={0.92} />
                <mesh visible={false} onClick={(event) => {
                    if (event.delta > 6) return;
                    event.stopPropagation();
                    if (walk) {
                        walkTo(hotspot.position[0], hotspot.position[2], hotspot.id);
                        return;
                    }
                    visit(hotspot.id);
                    open(hotspot.id);
                }}>
                    <sphereGeometry args={[2.4, 8, 5]} />
                    <meshBasicMaterial />
                </mesh>
            </mesh>
            <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, hotspot.position[1] + 0.2, 0]}>
                <ringGeometry args={[1.6, 2.1, 32]} />
                <meshBasicMaterial color={color} transparent opacity={timur ? 0.28 : 0.5} side={THREE.DoubleSide} />
            </mesh>
            {walk && (near || hotspot.advancesTo) && (
                <Html position={[0, hotspot.position[1] + 7.2, 0]} center zIndexRange={[18, 0]}>
                    <button
                        type="button"
                        className="mv-place-label"
                        data-next={!!hotspot.advancesTo}
                        data-near={near}
                        data-visited={visited}
                        onClick={() => walkTo(hotspot.position[0], hotspot.position[2], hotspot.id)}
                    >
                        <span aria-hidden="true">{hotspot.icon}</span> {hotspot.label}
                    </button>
                </Html>
            )}
        </group>
    );
}

type TimurEnvironment = 'samarkand-day' | 'samarkand-dusk' | 'winter-march' | 'great-wall' | 'anatolia';
const isTimurEnvironment = (id: EnvironmentId): id is TimurEnvironment =>
    id === 'samarkand-day' || id === 'samarkand-dusk' || id === 'winter-march' || id === 'great-wall' || id === 'anatolia';

function TimurWorld({ environment, visiting }: { environment: TimurEnvironment; visiting:boolean }) {
    const beat = useStreetBeat();
    const phase = useExperience(s => visiting ? 'explore' : s.phase);
    const ending = useExperience(s => s.ending?.id);
    const narrationIndex = useExperience(s => s.narrationIndex);
    const city = environment === 'samarkand-day' || environment === 'samarkand-dusk';
    const sword = ending === 'unified-succession-by-sword';
    const frontierRetreat = beat?.id === 'east-defeat' && narrationIndex === 0;
    const stage = phase === 'ending' ? ending === 'immortal-emir' ? 'great-wall' :
        ending === 'western-campaign' || sword ? 'anatolia' : ending === 'unified-succession' ? 'samarkand-day' : 'winter-march'
        : frontierRetreat ? 'great-wall' : environment;
    const env = ENV[stage];
    const dusk = stage === 'samarkand-dusk';
    const id = visiting ? 'street' : phase === 'ending' ? ending ?? 'historical-fragmentation' : beat?.id ?? 'intro';
    const bedside = id === 'otrar-choice' || id === 'otrar-death';
    const viewWidth = useThree(s => s.size.width);
    const shadows = viewWidth >= 768 && navigator.hardwareConcurrency > 4;

    if (phase === 'loading') return null;
    return <>
        <fog attach="fog" args={[env.fog, phase === 'battle' ? 192 : 164, 485]} />
        <SkyDome disc={env.disc} top={bedside ? '#162434' : dusk ? '#3c455d' : env.skyTop}
            horizon={bedside ? '#687c94' : dusk ? '#a58a7b' : env.skyHorizon} haze={!bedside} />
        <mesh position={env.disc.pos}>
            <sphereGeometry args={[env.disc.size * 0.65, 16, 12]} />
            <meshBasicMaterial color={env.disc.color} fog={false} />
        </mesh>
        <hemisphereLight args={[dusk ? '#c8d3ec' : '#dce9f1', env.ground, bedside ? 0.72 : dusk ? 1.11 : 1.21]} />
        <directionalLight position={env.sunPos} intensity={bedside ? 0.7 : dusk ? 2.2 : 3.05} color={dusk ? '#ffcb97' : env.sun}
            castShadow={shadows} shadow-mapSize={[1024, 1024]} shadow-normalBias={0.05}
            shadow-camera-left={-88} shadow-camera-right={88} shadow-camera-top={88} shadow-camera-bottom={-88} />
        <Terrain base={env.ground} variant={env.groundVar} winter={stage === 'winter-march'} detail />
        {!bedside && <TimurHorizon cold={stage === 'winter-march'} />}
        {dusk && <Stars />}
        {stage === 'samarkand-day' || stage === 'samarkand-dusk' ? <Samarkand dusk={dusk} id={id} />
            : stage === 'winter-march' ? <WinterMarch id={id} />
            : stage === 'great-wall' ? <GreatWallField victory={id === 'beijing-falls' || id === 'immortal-emir'} retreat={frontierRetreat} />
            : <AnatoliaField id={id} />}
        {!visiting && <>
        {city && <TimurCast beat={beat} />}
        {city && beat?.kind === 'explore' && beat.walk && <PlayerWalker beat={beat} def={streets['samarkand-day']!.guide} />}
        {!city && beat?.kind === 'battle' && <TimurFigure outfit="emir" gesture="command" position={[-35, 0, 30]} facing={0.35} scale={2.5} />}
        <HotspotMarkers />
        {phase === 'ending' && <TimurEndingCamera ending={ending} />}
        </>}
    </>;
}

function TimurHorizon({ cold }: { cold: boolean }) {
    const geometry = useMemo(() => {
        const steps = 192;
        const bands = [0, 0.2, 0.46, 0.68, 1];
        const positions: number[] = [];
        const colors: number[] = [];
        const indices: number[] = [];
        const foreground = new THREE.Color(cold ? '#748d9e' : '#78877e');
        const distant = new THREE.Color(cold ? '#a4b4c2' : '#99a29a');
        const upper = new THREE.Color(cold ? '#d5e0e9' : '#a4a89a');
        const shade = new THREE.Color();
        for (let layer = 0; layer < 2; layer++) {
            const first = positions.length / 3;
            for (let i = 0; i <= steps; i++) {
                const angle = i / steps * Math.PI * 2;
                const a = angle + layer * 0.44;
                const wave = Math.sin(a * 5) * 0.34 + Math.sin(a * 9 + 1.2) * 0.14;
                const shoulders = 0.51 + Math.sin(a * 13 + 0.9) * 0.3 + Math.cos(a * 31 + 1.3) * 0.13;
                const height = 12 + (cold ? 38 : 29) * Math.max(0.19, 0.72 + wave + shoulders * 0.72);
                for (let row = 0; row < bands.length; row++) {
                    const u = bands[row];
                    const r = 145 + layer * 62 + u * 82 + wave * 15 + Math.sin(a * 11) * 3;
                    const vertical = [0, 0.4, 1, 0.53, 0.11][row];
                    const y = 2 + height * vertical + (cold ? 10 : 3) * u;
                    positions.push(Math.cos(angle) * r, y, Math.sin(angle) * r);
                    const dust = cold ? THREE.MathUtils.smoothstep(y, 25 + shoulders * 9, 43) * 0.87 : vertical * 0.43;
                    shade.copy(layer === 0 ? foreground : distant).lerp(upper, dust);
                    shade.multiplyScalar(0.88 + 0.12 * Math.sin(a * 31 + u * 1.8) + vertical * 0.14);
                    colors.push(shade.r, shade.g, shade.b);
                    if (i < steps && row < bands.length - 1) {
                        const j = first + i * bands.length + row;
                        indices.push(j, j + 1, j + bands.length, j + 1, j + bands.length + 1, j + bands.length);
                    }
                }
            }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        g.setIndex(indices);
        g.computeVertexNormals();
        return g;
    }, [cold]);
    useEffect(() => () => geometry.dispose(), [geometry]);
    return <mesh geometry={geometry}>
        <meshBasicMaterial vertexColors side={THREE.DoubleSide} />
    </mesh>;
}

function Samarkand({ dusk, id }: { dusk: boolean; id: string }) {
    const paving = useMemo(() => pavingTexture([7, 7]), []);
    const court = ['explore-city', 'council-choice', 'consolidate-cinematic', 'heir-choice', 'khan-crisis', 'khan-crisis-pir', 'khan-crisis-council', 'succession-golden',
        'unified-succession'].includes(id);
    const aftermath = id === 'succession-collapse';
    return <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} receiveShadow>
            <circleGeometry args={[28, 48]} />
            <meshStandardMaterial map={paving} color="#dcc9a9" roughness={0.95} />
        </mesh>
        <BasinRim />
        <SamarkandDetails dusk={dusk} />
        <Madrasah position={[0, 0, -32]} domeColor={PALETTE.turquoise} />
        <Madrasah position={[-34, 0, 6]} rotation={[0, Math.PI / 2.4, 0]} domeColor={PALETTE.lapis} />
        <Madrasah position={[34, 0, 6]} rotation={[0, -Math.PI / 2.4, 0]} domeColor="#437c74" />
        <GreatMosque position={[52, 0, -52]} rotation={[0, -Math.PI / 4, 0]} />
        <Mausoleum position={[-48, 0, 42]} rotation={[0, Math.PI / 5, 0]} />
        <Minaret height={22} position={[37, 0, 34]} />
        <SamarkandLandmarks />
        {!aftermath && <Bazaar position={id==='street'?[-24,0,20]:[-12, 0, 29]} />}
        <Trees count={26} innerRadius={46} outerRadius={86} />
        {!aftermath && id !== 'street' && <Citizens count={36} radius={24} />}
        <CityWalls radius={96} />
        <Banner position={[-14, 0, 12]} color="#8c344b" />
        <Banner position={[14, 0, 12]} color="#b78851" />
        <Tents position={[-18, 0, 57]} count={5} color="#ac9072" />
        {court && <TimurCourt position={[0, 0.07, 47]} />}
        {aftermath && <AbandonedRoad position={[1, 0, 15]} />}
        <Particles count={dusk ? 70 : 105} color={dusk ? '#e1cba4' : '#edcf94'} size={0.16} />
    </group>;
}

function TimurCast({ beat }: { beat: Beat | null | undefined }) {
    if (!beat || beat.kind === 'ending' || beat.kind === 'battle') return null;
    return <group>{beat.cast?.map(character => {
        const outfit = character.id === 'timur' ? 'emir' : character.id === 'shahrukh' ? 'prince' : character.id === 'pir-muhammad' ? 'rider' : 'scholar';
        return <TimurFigure key={character.id} position={character.position} facing={character.facing}
            outfit={outfit} scale={beat.kind === 'explore' ? 1.16 : 1.48}
            gesture={outfit === 'scholar' ? 'read' : character.pose === 'command' ? 'command' : 'listen'} />;
    })}</group>;
}

function TimurEndingCamera({ ending }: { ending?: string }) {
    const time = useRef(0);
    const target = useRef(new THREE.Vector3());
    useFrame(({ camera, size }, dt) => {
        time.current += Math.min(dt, 0.08);
        const drift = Math.sin(time.current * 0.11) * 3;
        if (ending === 'immortal-emir') {
            camera.position.set(30 + drift, 38, -73); target.current.set(5, 8, -129);
        } else if (ending === 'western-campaign') {
            camera.position.set(41 + drift, 27, -33); target.current.set(104, 9, -76);
        } else if (ending === 'unified-succession-by-sword') {
            camera.position.set(17 + drift, 19, -15); target.current.set(0, 11, -54);
        } else if (ending === 'unified-succession') {
            camera.position.set(17 + drift, 21, 37); target.current.set(0, 11, -24);
        } else {
            camera.position.set(-8 + drift, 9, 22); target.current.set(18, 2, -23);
        }
        camera.lookAt(target.current);
        if (camera instanceof THREE.PerspectiveCamera && size.width && size.height) {
            const portrait = size.width < 768 && size.width < size.height;
            const y = size.height * (portrait ? 0.27 : 0.23);
            if (camera.view?.fullWidth !== size.width || camera.view?.fullHeight !== size.height || camera.view?.offsetY !== y) {
                camera.fov = portrait ? 63 : 56;
                camera.setViewOffset(size.width, size.height, 0, y, size.width, size.height);
            }
        }
    });
    return null;
}

const riverCenter = (z: number) => 30 + 12 * Math.sin(z * 0.027) + 5 * Math.sin(z * 0.071 + 1);
const riverWidth = (z: number) => 9.5 + 2.4 * Math.cos(z * 0.063) + 1.1 * Math.sin(z * 0.11);

function makeWinterRiver() {
    const random = mulberry32(5312);
    const layers = [1.43, 1.2, 1].map((factor, layer) => {
        const strip = new THREE.PlaneGeometry(2, 1, 7, 85).rotateX(-Math.PI / 2);
        const vertices = strip.attributes.position;
        for (let i = 0; i < vertices.count; i++) {
            const z = vertices.getZ(i) * 292;
            vertices.setXYZ(i, riverCenter(z) + vertices.getX(i) * riverWidth(z) * factor,
                0.052 + layer * 0.032 + Math.sin(z * 0.09) * 0.008, z);
        }
        strip.computeVertexNormals();
        const geometry = strip.toNonIndexed();
        strip.dispose();
        const color = new Float32Array(geometry.attributes.position.count * 3);
        const base = new THREE.Color(['#bccad4', '#a0b4c3', '#6e9bae'][layer]);
        const pale = new THREE.Color('#d6e2e7');
        const tint = new THREE.Color();
        for (let i = 0; i < color.length; i += 9) {
            tint.copy(base).lerp(pale, random() * 0.24);
            for (let k = 0; k < 9; k += 3) tint.toArray(color, i + k);
        }
        geometry.setAttribute('color', new THREE.BufferAttribute(color, 3));
        return geometry;
    });
    const cracks = new SetPieces();
    for (let i = 0; i < 55; i++) {
        const z = random() * 230 - 115;
        const x = riverCenter(z) + (random() - 0.5) * 15;
        const sign = i % 2 === 0 ? 1 : -1;
        const a: Vec3 = [x, 0.151, z], b: Vec3 = [x + sign * 1.6, 0.152, z + 0.6], c: Vec3 = [x + sign * 2.9, 0.152, z + 3];
        cracks.rod('#b4cbd4', a, b, 0.034);
        cracks.rod('#b4cbd4', b, c, 0.024);
    }
    layers.push(cracks.finish());
    const geometry = mergeGeometries(layers);
    layers.forEach(layer => layer.dispose());
    if (!geometry) throw new Error('Unable to merge the Syr Darya');
    return geometry;
}

function riverBanks() {
    const set = new SetPieces();
    const random = mulberry32(502);
    for (let i = 0; i < 80; i++) {
        const z = (random() - 0.5) * 260;
        const side = i % 2 ? -1 : 1;
        const x = riverCenter(z) + side * (riverWidth(z) + random() * 3.4);
        set.add(i % 3 ? '#d2dce4' : '#82919b', new THREE.DodecahedronGeometry(1, 0), [x, 0.05, z],
            [0, random() * Math.PI, 0], [0.3 + random() * 1.6, 0.1 + random() * 0.37, 0.65 + random() * 2]);
    }
    for (let i = 0; i < 58; i++) {
        const z = (random() - 0.5) * 205;
        const x = (i % 3 === 0 ? riverCenter(z) + 18 + random() * 28 : -50 - random() * 53) + Math.sin(z * 0.09) * 8;
        const h = 2.4 + random() * random() * 9;
        set.cylinder('#5b514f', h * 0.025, h * 0.06, h * 0.56, [x, h * 0.28, z], 6);
        for (let layer = 0; layer < 5; layer++) {
            const span = h * (0.31 - layer * 0.044);
            const tilt = (random() - 0.5) * 0.31;
            const y = h * (0.38 + 0.135 * layer);
            set.add(layer % 2 ? '#314d50' : '#3b5357', new THREE.ConeGeometry(span, h * 0.42, 7),
                [x + tilt, y, z], [tilt, layer, -tilt], [1, 1, 0.77]);
            set.add('#b9c8d2', new THREE.ConeGeometry(span * 0.83, h * 0.31, 7),
                [x + tilt + 0.14, y + h * 0.063, z - 0.14], [tilt, layer, -tilt], [1, 1, 0.73]);
        }
    }
    return set.finish();
}

function makeAbandonedRoad() {
    const set = new SetPieces();
    const random = mulberry32(1988);
    for (let i = 0; i < 17; i++) {
        const x = (random() - 0.5) * 14;
        const z = -random() * 29;
        if (i % 5 === 0) {
            set.rod('#564439', [x - 2, 0.18, z + 1], [x + 2, 0.37, z - 1], 0.08);
            set.box('#86505a', [2.2, 0.12, 1.14], [x + 1.21, 0.16, z + 0.06], [0, -0.4, 0]);
            set.box('#b98b54', [0.11, 0.07, 1.06], [x + 2.09, 0.22, z + 0.38], [0, -0.4, 0]);
        } else {
            set.add(i % 2 ? '#626268' : '#84684b', new THREE.CylinderGeometry(0.56, 0.56, 0.15, 9),
                [x, 0.16, z], [0, i, Math.PI * 0.42], [1, 1, 0.72]);
            set.orb('#ae955b', [0.17, 0.083, 0.16], [x, 0.36, z]);
        }
    }
    return set.finish();
}

function AbandonedRoad({ position }: { position: Vec3 }) {
    return <group position={position}><TimurSet build={makeAbandonedRoad} /></group>;
}

function makeWagon() {
    const set = new SetPieces();
    for (const x of [-0.78, 0.78]) {
        set.rod('#694e3e', [x, 0.19, -1.8], [x, 0.19, 1.73], 0.11);
        set.rod('#694e3e', [x, 0.19, 1.73], [x, 0.63, 2.18], 0.105);
        for (const z of [-1.08, 1.08]) set.rod('#6c5d49', [x, 0.19, z], [x, 0.68, z], 0.08);
    }
    set.box('#775c48', [1.78, 0.24, 2.86], [0, 0.62, 0]);
    for (const [x, z, color] of [[-0.43, -0.4, '#887368'], [0.42, -0.14, '#ab9476'], [0.13, 0.77, '#a3968a']] as const) {
        set.orb(color, [0.45, 0.48, 0.81], [x, 0.89, z], [0, x * 0.7, -0.1]);
        set.rod('#624c3c', [x - 0.32, 0.96, z - 0.16], [x + 0.32, 1.34, z - 0.16], 0.052);
    }
    return set.finish();
}

function WinterMarch({ id }: { id: string }) {
    const bedside = id === 'otrar-choice' || id === 'otrar-death';
    const tent = bedside || id === 'east-march';
    const abandoned = id === 'east-defeat' || id === 'historical-fragmentation';
    return <group>
        <TimurSet build={makeWinterRiver} />
        <TimurSet build={riverBanks} />
        <Tents position={[-2, 0, -24]} count={4} color={abandoned ? '#827d76' : '#a89b87'} />
        {!abandoned && <Fire position={[-15, 0, 7]} scale={bedside ? 0.53 : 0.84} />}
        {tent && <OtrarShelter lastNight={id === 'otrar-death'} />}
        {!bedside && <>
            <TimurColumn retreat={abandoned} />
            <group position={[-18, 0, -15]} rotation={[0, 0.32, 0]}><TimurSet build={makeWagon} /></group>
            <group position={[-20, 0, -21]} rotation={[0, -0.23, 0]}><TimurSet build={makeWagon} /></group>
            {abandoned ? <AbandonedRoad position={[-25, 0, 0]} /> : <Banner position={[-21, 0, -10]} color="#8e4052" height={6} />}
        </>}
        <Particles count={bedside ? 75 : 370} snow color="#eef3fa" size={0.23} />
    </group>;
}

function TimurColumn({ retreat = false, coastal = false }: { retreat?: boolean; coastal?: boolean }) {
    const body = useRef<THREE.InstancedMesh>(null);
    const boots = useRef<THREE.InstancedMesh>(null);
    const flames = useRef<THREE.InstancedMesh>(null);
    const mountedAt = useRef<number | null>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);
    const geometry = useMemo(() => {
        const mesh = buildMarcher();
        const colors = mesh.getAttribute('color');
        const tint = new THREE.Color();
        // The shared march model carries an extra sRGB conversion for the older light rig.
        for (let i = 0; i < colors.count; i++) {
            tint.fromBufferAttribute(colors, i).convertLinearToSRGB();
            colors.setXYZ(i, tint.r, tint.g, tint.b);
        }
        return mesh;
    }, []);
    const material = useMemo(figureMaterial, []);
    useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
    const lanes = useMemo(() => {
        const rand = mulberry32(31);
        return Array.from({ length: retreat ? 19 : 58 }, (_, i) => ({
            lane: (i % 4 - 1.5) * 2.4 + (rand() - 0.5) * (retreat ? 4 : 1.2),
            offset: Math.floor(i / 4) * (retreat ? 7 : 3.6) + rand() * 2,
            phase: rand() * Math.PI * 2,
            scale: 0.82 + rand() * 0.26,
        }));
    }, [retreat]);
    useFrame(({ clock }) => {
        if (!body.current || !boots.current || !flames.current) return;
        mountedAt.current ??= clock.elapsedTime;
        const t = clock.elapsedTime - mountedAt.current;
        let torch = 0;
        lanes.forEach((u, i) => {
            const advance = retreat ? -0.88 : 1.59;
            const track = THREE.MathUtils.euclideanModulo(u.offset + t * advance, 115);
            const z = coastal ? track - 36 : track - 75;
            const x = (coastal ? -16 : -27) + u.lane + Math.sin(z * 0.068) * 3.7;
            const step = Math.sin(t * (retreat ? 3.7 : 5.1) + u.phase);
            const lift = Math.abs(step) * 0.09;
            const heading = retreat ? Math.PI : 0;
            dummy.position.set(x, lift, z);
            dummy.rotation.set(retreat ? 0.13 : 0, heading, step * 0.038);
            dummy.scale.setScalar(u.scale);
            dummy.updateMatrix();
            body.current?.setMatrixAt(i, dummy.matrix);
            for (const side of [-1, 1]) {
                dummy.position.set(x + side * 0.19, 0.12 + Math.max(0, side * step * 0.22), z + side * step * 0.33);
                dummy.rotation.set(step * side * 0.42, heading, 0);
                dummy.scale.set(0.18, 0.21, 0.36);
                dummy.updateMatrix();
                boots.current?.setMatrixAt(i * 2 + (side === 1 ? 1 : 0), dummy.matrix);
            }
            if (i % 7 === 0) {
                dummy.position.set(x + 0.45, 2.27 * u.scale + lift, z);
                dummy.scale.set(0.83, 1 + Math.sin(t * 9 + i) * 0.25, 0.83);
                dummy.rotation.set(0, t * 1.5 + i, 0.14);
                dummy.updateMatrix();
                flames.current?.setMatrixAt(torch++, dummy.matrix);
            }
        });
        body.current.instanceMatrix.needsUpdate = true;
        boots.current.instanceMatrix.needsUpdate = true;
        flames.current.count = torch;
        flames.current.instanceMatrix.needsUpdate = true;
    });
    return <group>
        <instancedMesh ref={body} args={[geometry, material, lanes.length]} frustumCulled={false} />
        <instancedMesh ref={boots} args={[undefined, undefined, lanes.length * 2]} frustumCulled={false}>
            <boxGeometry />
            <meshStandardMaterial color="#463b38" roughness={1} />
        </instancedMesh>
        <instancedMesh ref={flames} args={[undefined, undefined, Math.ceil(lanes.length / 7)]} frustumCulled={false}>
            <coneGeometry args={[0.14, 0.41, 6]} />
            <meshStandardMaterial color="#ffc077" emissive="#e88044" emissiveIntensity={2.1} />
        </instancedMesh>
    </group>;
}

function makeFrontierWall(victory: boolean) {
    const set = new SetPieces();
    const stone = '#948477';
    const dark = '#645954';
    const trim = '#b3a18a';
    const roof = '#42616a';
    const roofEdge = '#375361';
    for (let i = -5; i <= 5; i++) {
        if (i === 0) continue;
        const x = i * 19.6;
        const z = -56 - Math.abs(i) * 3.2 - ((i + 5) % 2) * 1.4;
        const h = 9.5 + Math.abs(i) * 1.25;
        const rotation: Vec3 = [0, Math.sign(i) * 0.16, 0];
        set.box(stone, [20.5, h, 6.2], [x, h / 2, z], rotation);
        set.box(trim, [20.5, 0.39, 6.8], [x, h - 0.45, z], rotation);
        for (let row = 1; row < 4; row++) {
            for (let j = -2; j < 3; j++) {
                const dx = j * 3.8 + (row % 2) * 0.96;
                set.box(j % 2 ? '#a89a88' : '#81756a', [2.05, 0.43, 0.105],
                    [x + dx, h * 0.23 * row, z + 3.12 - dx * Math.sin(rotation[1])], rotation);
            }
        }
        for (const side of [-1, 1]) {
            set.box(dark, [20.5, 0.55, 0.49], [x, h + 0.16, z + side * 2.79], rotation);
            for (let j = -3; j <= 3; j++) {
                const dx = j * 2.75;
                set.box(trim, [1.48, 0.96, 0.72], [x + dx, h + 0.66, z + side * 2.83 - dx * Math.sin(rotation[1])], rotation);
            }
        }
    }
    for (const x of [-23, 23, -62, 62]) {
        const z = Math.abs(x) > 40 ? -67 : -58;
        const height = Math.abs(x) > 40 ? 17.5 : 15.5;
        set.box(stone, [12.4, height, 11.4], [x, height / 2, z]);
        set.box(trim, [12.9, 0.54, 11.9], [x, 3.1, z]);
        set.box(dark, [13.4, 0.55, 12.4], [x, height - 0.4, z]);
        for (const dx of [-3.6, 0, 3.6]) {
            set.box(trim, [1.72, 2.64, 0.61], [x + dx, height - 3.08, z + 5.77]);
            set.box('#3f3535', [1.07, 1.98, 0.64], [x + dx, height - 3.11, z + 5.81]);
            set.box('#8d5746', [0.13, 1.89, 0.65], [x + dx, height - 3.1, z + 5.88]);
        }
        for (const [y, w] of [[height, 10.8], [height + 4.9, 7.8]]) {
            set.add(roofEdge, new THREE.CylinderGeometry(w * 0.83, w, 0.64, 4),
                [x, y + 0.26, z], [0, Math.PI / 4, 0], [1, 1, 0.86]);
            set.add(roof, new THREE.CylinderGeometry(w * 0.22, w * 0.86, 2.65, 4),
                [x, y + 1.54, z], [0, Math.PI / 4, 0], [1, 1, 0.86]);
            set.box('#704840', [w, 1.9, w * 0.7], [x, y + 3.17, z]);
            set.box(dark, [w * 0.54, 1.24, 0.1], [x, y + 3.29, z + w * 0.35 + 0.06]);
            set.rod(trim, [x - w * 0.45, y + 2.96, z], [x + w * 0.45, y + 2.96, z], 0.15);
        }
    }
    for (const x of [-9.6, 9.6]) {
        set.box(stone, [11.7, 10.6, 7.4], [x, 5.28, -56]);
        set.box(trim, [1.05, 7.5, 7.64], [x * 0.46, 3.74, -56]);
    }
    set.box(dark, [11.8, 3.45, 7.75], [0, 8.87, -56]);
    set.box(trim, [15, 0.51, 8], [0, 10.51, -56]);
    set.box('#806b53', [7.65, 0.105, 53], [0, 0.059, -57]);
    if (!victory) {
        for (const x of [-1.84, 1.84]) {
            set.box('#6a4437', [3.57, 7.2, 0.49], [x, 3.65, -53.1]);
            set.box('#ba916b', [3.38, 0.17, 0.12], [x, 2.12, -52.77]);
            set.box('#ba916b', [3.38, 0.17, 0.12], [x, 5.18, -52.77]);
        }
    } else {
        for (let i = 0; i < 23; i++) {
            const x = Math.sin(i * 3.8) * (4.5 + i % 4);
            const z = -49 + Math.cos(i * 2.4) * 7.8;
            set.box(i % 3 ? stone : trim, [0.54 + i % 3 * 0.3, 0.49, 0.65], [x, 0.25, z], [0.2, i * 0.9, i * 0.26]);
        }
        for (const x of [-15, 0, 15]) {
            const z = -118 - (x === 0 ? 11 : 0);
            set.box('#a1836a', [10.3, 6.9, 8.5], [x, 3.45, z]);
            set.add(roof, new THREE.CylinderGeometry(2, 8.3, 3.7, 4), [x, 8.5, z], [0, Math.PI / 4, 0]);
            set.box('#55413a', [3.16, 3.7, 0.22], [x, 2, z + 4.22]);
        }
    }
    return set.finish();
}

export function GreatWallField({ victory = false, retreat = false }: { victory?: boolean; retreat?: boolean }) {
    const build = useCallback(() => makeFrontierWall(victory), [victory]);
    return <group>
        <group position={[0, 0, victory || retreat ? 0 : -18]}>
            <TimurSet build={build} />
            <Banner position={[-23, 22, -52]} height={4} color={victory ? PALETTE.crimson : '#466c8c'} />
            <Banner position={[23, 22, -52]} height={4} color={victory ? PALETTE.crimson : '#466c8c'} />
        </group>
        <Tents position={[-62, 0, 56]} count={5} color="#b8a28b" />
        {victory ? <>
            <AbandonedRoad position={[0, 0, -55]} />
            <group position={[25, 0, -78]}><TimurColumn coastal /></group>
        </> : <Banner position={[-27, 0, 61]} height={6} color={PALETTE.crimson} />}
        {retreat && <><AbandonedRoad position={[-21, 0, -3]} /><TimurColumn retreat coastal /></>}
        <Trees count={21} innerRadius={90} outerRadius={149} />
        <Particles count={100} color="#d9c089" size={0.2} />
    </group>;
}

function makeCitadel(steppe: boolean, broken: boolean) {
    const set = new SetPieces();
    const base = steppe ? '#80694f' : '#8f8370';
    const wall = steppe ? '#ac8864' : '#b5aa92';
    const rim = steppe ? '#d7ae7e' : '#d4cbb5';
    const roof = steppe ? '#2f6669' : '#594b46';
    const z = -62;
    set.cylinder(base, 28, 35, 4.5, [0, 2.19, z], 14);
    const entryX = [-9.3, 9.3, -22, 22];
    for (const x of entryX) {
        const dz = Math.abs(x) > 16 ? -5 : 0;
        const h = Math.abs(x) > 16 ? 11.5 : 15.5;
        set.cylinder(wall, 2.6, 3.3, h, [x, h / 2 + 3.7, z + 18 + dz], steppe ? 8 : 12);
        set.cylinder(rim, 2.9, 2.63, 0.75, [x, h + 3.4, z + 18 + dz]);
        for (let i = 0; i < 8; i++) {
            const angle = i / 8 * Math.PI * 2;
            set.box(rim, [0.82, 0.94, 0.67], [x + Math.sin(angle) * 2.61, h + 4.12, z + 18 + dz + Math.cos(angle) * 2.61], [0, angle, 0]);
        }
        set.box('#524944', [0.74, 2.4, 0.21], [x, h + 0.94, z + 20.63 + dz]);
    }
    for (const sign of [-1, 1]) {
        set.box(wall, [12.2, 9.2, 3.6], [sign * 16.1, 8.4, z + 17], [0, sign * 0.36, 0]);
        set.box(rim, [12.4, 0.39, 4], [sign * 16.1, 13.1, z + 17], [0, sign * 0.36, 0]);
        set.box(wall, [3.4, 9.55, 4.45], [sign * 5.4, 8.5, z + 18]);
        set.box(rim, [0.72, 8.5, 4.75], [sign * 3.85, 8.08, z + 18]);
    }
    set.box(wall, [8.1, 3.2, 4.55], [0, 11.9, z + 18]);
    set.box(rim, [8.3, 0.52, 4.8], [0, 13.51, z + 18]);
    if (!broken) set.box('#61493a', [6.9, 7.1, 0.76], [0, 7.32, z + 17.8]);
    set.add('#a19178', new THREE.BoxGeometry(7.8, 23.5, 0.3), [0, 1.8, z + 32], [-1.42, 0, 0]);
    set.box(wall, [18, 17, 15.2], [0, 12.5, z - 5]);
    set.box(rim, [18.4, 0.64, 15.5], [0, 20.85, z - 5]);
    set.box(base, [13.8, 1.05, 0.41], [0, 15.6, z + 2.61]);
    for (let i = -2; i <= 2; i++) {
        set.box(rim, [1.62, 3.65, 0.46], [i * 2.85, 16.08, z + 2.66]);
        set.box('#554943', [0.91, 3.1, 0.49], [i * 2.85, 16, z + 2.72]);
    }
    if (!steppe) {
        set.cylinder('#7c7871', 4.15, 4.6, 1.4, [0, 21.48, z - 5]);
        set.orb(roof, [4.2, 3.68, 4.2], [0, 22.6, z - 5]);
        set.cylinder('#ac8758', 0.08, 0.23, 1.65, [0, 26.35, z - 5], 8);
    } else {
        set.box(roof, [13.4, 0.65, 11.6], [0, 21.18, z - 5]);
        for (const x of [-6.3, -3.15, 0, 3.15, 6.3]) set.box(rim, [1.45, 1.18, 0.71], [x, 21.57, z + 0.5]);
    }
    return set.finish();
}

function makeCoast() {
    const set = new SetPieces();
    const rand = mulberry32(105);
    const shore = new THREE.PlaneGeometry(1, 1, 12, 38).rotateX(-Math.PI / 2);
    const points = shore.attributes.position;
    for (let i = 0; i < points.count; i++) {
        const z = points.getZ(i) * 315 - 24;
        const u = points.getX(i) + 0.5;
        const west = 50 + Math.sin(z * 0.056) * 10;
        const east = 128 + Math.sin(z * 0.035 - 0.7) * 22;
        points.setXYZ(i, THREE.MathUtils.lerp(west, east, u), 0.085, z);
    }
    shore.computeVertexNormals();
    set.add('#54808a', shore, [0, 0, 0]);
    for (let i = 0; i < 130; i++) {
        const z = rand() * 296 - 166;
        const a = 51 + Math.sin(z * 0.056) * 10;
        const e = 128 + Math.sin(z * 0.035 - 0.7) * 22;
        const x = a + 2 + rand() * (e - a - 8);
        set.box(i % 4 === 0 ? '#91aca8' : '#658b93', [2 + rand() * 7.5, 0.025, 0.17 + rand() * 0.2], [x, 0.105, z], [0, 0.055, 0]);
        if (i % 2 === 0) {
            const side = i % 4 === 0 ? a - 3 : e + 5;
            set.add('#9e8c6f', new THREE.DodecahedronGeometry(1, 0), [side, 0, z], [0, i, 0],
                [1.6 + rand() * 4.8, 0.5 + rand() * 1.3, 1.1 + rand() * 1.7]);
        }
    }
    for (const p of [[139, 4, -56], [153, 4, -91], [155, 5, -128]] as Vec3[]) {
        set.add('#968b78', new THREE.DodecahedronGeometry(1, 0), p, [0, 0.45, 0.12], [19, 7 + rand() * 7, 25]);
    }
    return set.finish();
}

function makeSteppeGrove() {
    const set = new SetPieces();
    const rand = mulberry32(224);
    for (const [cx, cz] of [[-46, 5], [-37, -40], [39, -23], [18, 53], [-38, 74], [38, -90]]) {
        for (let i = 0; i < 6; i++) {
            const h = 2.4 + rand() * 4.6;
            const x = cx + (rand() - 0.5) * 12;
            const z = cz + (rand() - 0.5) * 11;
            set.cylinder('#605244', 0.105, 0.21, h * 0.55, [x, h * 0.225, z], 7);
            set.add(i % 2 ? '#486150' : '#354e43', new THREE.IcosahedronGeometry(1, 1), [x, h * 0.62, z],
                [rand() * 0.18, i, 0.09], [h * 0.21, h * 0.45, h * 0.19]);
            set.add('#567060', new THREE.IcosahedronGeometry(1, 0), [x + h * 0.1, h * 0.73, z],
                [0, i * 0.9, -0.2], [h * 0.13, h * 0.32, h * 0.13]);
        }
    }
    return set.finish();
}

function makeSailboat() {
    const set = new SetPieces();
    set.orb('#6a4640', [1.17, 0.67, 4.01], [0, 0.46, 0]);
    set.orb('#947959', [1.02, 0.31, 3.69], [0, 0.92, 0]);
    set.rod('#674c41', [0, 0.89, 0], [0, 6.1, 0], 0.11);
    set.rod('#674c41', [0, 3.2, -2.1], [0, 5.6, 2.03], 0.085);
    const sail = new THREE.BufferGeometry();
    sail.setAttribute('position', new THREE.Float32BufferAttribute([
        0, 3.2, -2.1, 0.55, 1.2, -1.27, 0.66, 3.96, 0.14,
        0, 3.2, -2.1, 0.66, 3.96, 0.14, 0, 5.6, 2.03,
        0.66, 3.96, 0.14, 0.55, 1.2, -1.27, 0.17, 2.72, 2.09,
        0.66, 3.96, 0.14, 0.17, 2.72, 2.09, 0, 5.6, 2.03,
    ], 3));
    sail.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(24), 2));
    sail.computeVertexNormals();
    set.add('#e3cf9e', sail, [0, 0, 0]);
    set.rod('#897057', [0, 5.62, 2], [0, 1.02, 3.29], 0.035);
    set.rod('#897057', [0, 3.2, -2.1], [0, 0.99, -3.25], 0.035);
    return set.finish();
}

function StraitBoats() {
    const group = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        group.current?.children.forEach((boat, i) => {
            const t = clock.elapsedTime;
            boat.position.x = 66 + i * 9.3 + Math.sin(t * 0.18 + i) * 2.4;
            boat.position.y = 0.11 + Math.sin(t * 1.24 + i * 0.7) * 0.13;
            boat.rotation.x = Math.sin(t * 1.24 + i * 0.9) * 0.029;
        });
    });
    return <group ref={group}>
        {[0, 1, 2, 3, 4].map(i => <group key={i} position={[66 + i * 9.3, 0.11, -42 - i * 11.5]}
            rotation={[0, 1.04 + i * 0.11, 0]} scale={1 + (i % 2) * 0.32}>
            <TimurSet build={makeSailboat} />
        </group>)}
    </group>;
}

export function AnatoliaField({ id }: { id: string }) {
    const sword = id === 'succession-golden-by-sword' || id === 'unified-succession-by-sword';
    const steppe = id === 'revolt-battle' || sword;
    const broken = id === 'europe-opens' || id === 'western-campaign' || sword;
    const build = useCallback(() => makeCitadel(steppe, broken), [steppe, broken]);
    const battle = id === 'revolt-battle' || id === 'gates-battle';
    return <group>
        <group position={[0, 0, battle ? -36 : 0]}>
            <TimurSet build={build} />
            <Banner position={[-9, 19, -44]} height={4.4} color={broken ? '#94465c' : steppe ? '#746091' : '#477459'} />
        </group>
        {!steppe && <TimurSet build={makeCoast} />}
        <TimurSet build={makeSteppeGrove} />
        {id === 'west-march' && <TimurColumn coastal />}
        {id === 'west-defeat' && <><TimurColumn retreat coastal /><AbandonedRoad position={[-11, 0, 22]} /></>}
        {broken && !steppe && <StraitBoats />}
        {broken && steppe && <><AbandonedRoad position={[0, 0, -26]} /><TimurColumn coastal /></>}
        {id === 'gates-battle' && <StraitBoats />}
        {battle && <Tents position={[-65, 0, 54]} count={4} color="#b8a590" />}
        <Particles count={105} color="#dcc18d" size={0.18} />
    </group>;
}
