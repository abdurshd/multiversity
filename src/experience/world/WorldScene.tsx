import { Registan } from './samarkand/Registan';
import { Meadow } from './timur/Meadow';
import { Spindrift } from './colonial/winter';
/* World renderer: composes the stylized environments used by experience beats. */
import { lazy, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Beat, EnvironmentId, Hotspot, Vec3 } from '../types';
import { StreetDetails } from './StreetDetails';
import { Turf } from '../look/Turf';
import { wear } from '../look/surfaces';
import { SMALL, streets, useStreetBeat } from '../walk/streets';
import { useExperience } from '../store';
import {
    Banner, CityWalls, Fire,
    PALETTE, Particles, Tents, Trees, mulberry32,
} from './parts';
import { pavingTexture } from './textures';
import { Sky, type SkyLook } from '../look/Sky';
import { useSkyMood } from '../look/skyMood';
import { Sun } from '../look/Sun';
import { lightOf } from '../look/light';
import { Land } from '../look/Land';
import { Breeze, Wood, type Planted } from '../look/Wood';
import { Elements } from '../look/Elements';
import { Building } from './Building';
import { passName } from './textures';
import { buildCastle, buildCrag, buildSteppeCitadel, buildWallPass, CASTLE_STONE, MUD_BRICK, WALL_BRICK } from './strongholds';
import { Strait } from './timur/Strait';
import { BasinRim, OtrarShelter, SamarkandDetails, SetPieces, TimurCourt, TimurFigure, TimurSet } from './samarkandDetails';
import { BazaarCrowd, TimurColumn } from './TimurCrowds';
import { Cast } from './HeroCharacter';
import { PlayerWalker } from '../walk/PlayerWalker';

import { Petrograd1917 } from './petrograd';
import { Aftermath } from './aftermath/Aftermath';

// Only load the sets needed by the current episode. Shared props stay in
// Vite's common chunks when two periods use the same architecture.
const russia = () => import('./russia');
const SenateSquare1825 = lazy(() => russia().then(m => ({ default: m.SenateSquare1825 })));
const Assembly1825 = lazy(() => russia().then(m => ({ default: m.Assembly1825 })));
const Exile1826 = lazy(() => russia().then(m => ({ default: m.Exile1826 })));
const Vasilkov = lazy(() => import('./russia/vasilkov').then(m => ({ default: m.Vasilkov })));
const Ustymivka = lazy(() => import('./russia/field').then(m => ({ default: m.Ustymivka })));
const IrkutskRoom = lazy(() => import('./russia/irkutsk').then(m => ({ default: m.IrkutskRoom })));

const revolution = () => import('./revolution');
const MarengoField = lazy(() => revolution().then(m => ({ default: m.MarengoField })));
const ParisBastille = lazy(() => revolution().then(m => ({ default: m.ParisBastille })));
const ParisTerror = lazy(() => revolution().then(m => ({ default: m.ParisTerror })));
const ValmyField = lazy(() => revolution().then(m => ({ default: m.ValmyField })));
const Varennes = lazy(() => revolution().then(m => ({ default: m.Varennes })));

const Flight = () => import('./revolution/Flight');
const CoachHouse = lazy(() => Flight().then(m => ({ default: m.CoachHouse })));
const SainteMenehould = lazy(() => Flight().then(m => ({ default: m.SainteMenehould })));
const Trenton = lazy(() => import('./colonial/Trenton').then(m => ({ default: m.Trenton })));
const Ferry = lazy(() => import('./colonial/Ferry').then(m => ({ default: m.Ferry })));
const NightTrain = lazy(() => import('./civilwar/NightTrain').then(m => ({ default: m.NightTrain })));
const SleepingCar = lazy(() => import('./civilwar/NightTrain').then(m => ({ default: m.SleepingCar })));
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
const WashingtonGoesToWar = lazy(() => greatwar().then(m => ({ default: m.WashingtonGoesToWar })));
const Sarajevo1914 = lazy(() => greatwar().then(m => ({ default: m.Sarajevo1914 })));
const WesternFront = lazy(() => greatwar().then(m => ({ default: m.WesternFront })));

const ww2 = () => import('./ww2');
const ElAlamein = lazy(() => ww2().then(m => ({ default: m.ElAlamein })));
const Konopiste = lazy(() => greatwar().then(m => ({ default: m.Konopiste })));
const Harbour1940 = lazy(() => ww2().then(m => ({ default: m.Harbour1940 })));
const London1940 = lazy(() => ww2().then(m => ({ default: m.London1940 })));
const Midway1942 = lazy(() => ww2().then(m => ({ default: m.Midway1942 })));
const Normandy1944 = lazy(() => ww2().then(m => ({ default: m.Normandy1944 })));
const Southwick1944 = lazy(() => ww2().then(m => ({ default: m.Southwick1944 })));
const Concorde1914 = lazy(() => import('./greatwar/concorde').then(m => ({ default: m.Concorde1914 })));
const Channel1944 = lazy(() => ww2().then(m => ({ default: m.Channel1944 })));
const Sudeten1938 = lazy(() => ww2().then(m => ({ default: m.Sudeten1938 })));

const korea = () => import('./korea');
const Busan1950 = lazy(() => korea().then(m => ({ default: m.Busan1950 })));
const Chosin1950 = lazy(() => korea().then(m => ({ default: m.Chosin1950 })));
const Incheon1950 = lazy(() => korea().then(m => ({ default: m.Incheon1950 })));
const Panmunjom1953 = lazy(() => korea().then(m => ({ default: m.Panmunjom1953 })));
const Moscow1950 = lazy(() => korea().then(m => ({ default: m.Moscow1950 })));
const Washington1950 = lazy(() => korea().then(m => ({ default: m.Washington1950 })));
const Kaesong = lazy(() => import('./korea/Kaesong').then(m => ({ default: m.Kaesong })));
const Hungnam = lazy(() => import('./korea/Hungnam').then(m => ({ default: m.Hungnam })));
const Yeongdo = lazy(() => import('./korea/Yeongdo').then(m => ({ default: m.Yeongdo })));
const Seoul1983 = lazy(() => korea().then(m => ({ default: m.Seoul1983 })));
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
const Hill = lazy(() => import('./hill/Hill').then(m => ({ default: m.Hill })));
const Harbour = lazy(() => import('./trebizond/Harbour').then(m => ({ default: m.Harbour })));
const Narva = lazy(() => import('./narva/Narva').then(m => ({ default: m.Narva })));
const Viskuli = lazy(() => import('./viskuli/Viskuli').then(m => ({ default: m.Viskuli })));
const Lodge = lazy(() => import('./viskuli/Lodge').then(m => ({ default: m.Lodge })));
const August1991 = lazy(() => import('./union1991/August').then(m => ({ default: m.August1991 })));

const weimar = () => import('./weimar');
const Berlin = lazy(() => weimar().then(m => ({ default: m.Berlin })));
const Munich1923 = lazy(() => weimar().then(m => ({ default: m.Munich1923 })));
const WeimarRoom = lazy(() => weimar().then(m => ({ default: m.WeimarRoom })));

const future = () => import('./future');
const Council3000 = lazy(() => import('./future/Council').then(m => ({ default: m.Council3000 })));
const Earth2100 = lazy(() => future().then(m => ({ default: m.Earth2100 })));
const SeaGate2100 = lazy(() => import('./future/SeaGate').then(m => ({ default: m.SeaGate2100 })));
const Lift2111 = lazy(() => import('./future/Lift').then(m => ({ default: m.Lift2111 })));
const Mars2150 = lazy(() => import('./mars/Olympus').then(m => ({ default: m.Mars2150 })));
const Space2200 = lazy(() => import('./future/Swarm').then(m => ({ default: m.Space2200 })));

const helix = () => import('./helix');
const Capital = lazy(() => helix().then(m => ({ default: m.Capital })));
const ControlRoom = lazy(() => import('./helix/ControlRoom').then(m => ({ default: m.ControlRoom })));
const BorderTown = lazy(() => import('./helix/Border').then(m => ({ default: m.BorderTown })));
const ClinicCellar = lazy(() => import('./helix/Border').then(m => ({ default: m.ClinicCellar })));
const DataHall = lazy(() => import('./helix/DataHall').then(m => ({ default: m.DataHall })));
const HelixCampus = lazy(() => helix().then(m => ({ default: m.HelixCampus })));

const pandemic = () => import('./pandemic');
const CovidCity = lazy(() => pandemic().then(m => ({ default: m.CovidCity })));
const HankouLane = lazy(() => import('./pandemic/Lane').then(m => ({ default: m.HankouLane })));
const QuarantineFlat = lazy(() => import('./pandemic/Flat').then(m => ({ default: m.QuarantineFlat })));
const VaccinePlant = lazy(() => import('./pandemic/Plant').then(m => ({ default: m.VaccinePlant })));
const WuhanHospital = lazy(() => import('./pandemic/Wuhan').then(m => ({ default: m.WuhanHospital })));
const IntensiveCare = lazy(() => import('./pandemic/IntensiveCare').then(m => ({ default: m.IntensiveCare })));

const coldwar = () => import('./coldwar');
const Berlin1948 = lazy(() => coldwar().then(m => ({ default: m.Berlin1948 })));
const Caribbean1962 = lazy(() => coldwar().then(m => ({ default: m.Caribbean1962 })));
const Cuba1962 = lazy(() => coldwar().then(m => ({ default: m.Cuba1962 })));
const Reykjavik1986 = lazy(() => coldwar().then(m => ({ default: m.Reykjavik1986 })));
const Bunker = lazy(() => import('./coldwar/Bunker').then(m => ({ default: m.Bunker })));
const Boat = lazy(() => import('./coldwar/Boat').then(m => ({ default: m.Boat })));
const Surfaced = lazy(() => import('./coldwar/Surfaced').then(m => ({ default: m.Surfaced })));
const MosqueWorks = lazy(() => import('./samarkand/Works').then(m => ({ default: m.MosqueWorks })));
const PalaceRoof = lazy(() => import('./samarkand/Roof').then(m => ({ default: m.PalaceRoof })));
const Crossing = lazy(() => import('./timur/Crossing').then(m => ({ default: m.Crossing })));
const Feast = lazy(() => import('./timur/Feast').then(m => ({ default: m.Feast })));
const StraitsCamp = lazy(() => import('./timur/StraitsCamp').then(m => ({ default: m.StraitsCamp })));
const Telegraph1917 = lazy(() => import('./petrograd/Telegraph').then(m => ({ default: m.Telegraph1917 })));
const Tauride1918 = lazy(() => import('./petrograd/Tauride').then(m => ({ default: m.Tauride1918 })));
const Keller = lazy(() => import('./weimar/Keller').then(m => ({ default: m.Keller })));
const Border = lazy(() => import('./weimar/Border').then(m => ({ default: m.Border })));
const BerlinStreet = lazy(() => import('./coldwar/BerlinStreet').then(m => ({ default: m.BerlinStreet })));
const Tunnel = lazy(() => import('./coldwar/Tunnel').then(m => ({ default: m.Tunnel })));
const Bornholmer = lazy(() => import('./coldwar/Bornholmer').then(m => ({ default: m.Bornholmer })));
const PrintShop = lazy(() => import('./weimar/PrintShop').then(m => ({ default: m.PrintShop })));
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
        skyTop:'#4c6483', skyHorizon:'#f2cca2', fog:'#d6c6be', sun:'#ffddb8', sunPos:[-80,32,-51], ambient:.6, ground:'#dce4e9', groundVar:'#c8d3dd', disc:{pos:[-250,210,170],color:'#fff2dd',size:22}, clouds:true,
    },
    'senate-1825-dusk': {
        skyTop:'#243047', skyHorizon:'#b8978c', fog:'#768293', sun:'#e7b88a', sunPos:[-60,28,40], ambient:.45, ground:'#c4cfdb', groundVar:'#adbccb', disc:{pos:[-250,90,170],color:'#ffd1a0',size:22}, clouds:false,
    },
    'assembly-1825': {
        skyTop:'#26394a', skyHorizon:'#9baebc', fog:'#6c7e8b', sun:'#ffe0b1', sunPos:[0,55,-70], ambient:.7, ground:'#394b56', groundVar:'#2e414d', disc:{pos:[0,250,-300],color:'#ffe3bb',size:18}, clouds:false,
    },
    'winter-palace-1825': { skyTop: '#111a2a', skyHorizon: '#3b4a60', fog: '#5b4a44', sun: '#ffd6a0', sunPos: [10, 60, 40], ambient: .4, ground: '#3a2f2a', groundVar: '#2f2622', disc: { pos: [200, 260, -200], color: '#cfdcf0', size: 12 }, clouds: false },
    'fortress-1826': { skyTop: '#5a6b85', skyHorizon: '#e8b48c', fog: '#8a8278', sun: '#ffd0a0', sunPos: [10, 50, -60], ambient: .35, ground: '#4c463d', groundVar: '#403a33', disc: { pos: [100, 120, -300], color: '#ffe0b8', size: 18 }, clouds: false },
    'siberia-1828': { skyTop: '#4a6a94', skyHorizon: '#f0c9a4', fog: '#bccbdc', sun: '#ffd8ac', sunPos: [-62, 26, 40], ambient: .6, ground: '#dfe8f0', groundVar: '#cbd8e4', disc: { pos: [-260, 110, 160], color: '#fff0d6', size: 20 }, clouds: true },
    'vasilkov-1825': { skyTop: '#5876a2', skyHorizon: '#f1cda8', fog: '#c6cfda', sun: '#ffd6a6', sunPos: [-54, 30, 34], ambient: .58, ground: '#dfe8f0', groundVar: '#cbd8e4', disc: { pos: [-250, 140, 170], color: '#fff0d6', size: 20 }, clouds: true },
    'ustymivka-1826': { skyTop: '#5f7388', skyHorizon: '#e3cfba', fog: '#c9ced3', sun: '#ffe0bb', sunPos: [60, 26, 26], ambient: .6, ground: '#dde6ee', groundVar: '#c9d5e0', disc: { pos: [270, 120, 130], color: '#fff0d6', size: 20 }, clouds: true },
    'irkutsk-1827': { skyTop: '#26394a', skyHorizon: '#9baebc', fog: '#8a8f8c', sun: '#e9eef6', sunPos: [0, 55, -70], ambient: .5, ground: '#4b4038', groundVar: '#3f362f', disc: { pos: [0, 250, -300], color: '#ffe3bb', size: 18 }, clouds: false },
    'petrograd-1917': { skyTop: '#263e51', skyHorizon: '#aab5b3', fog: '#82939a', sun: '#ffd3a0', sunPos: [-60, 35, 45], ambient: .55, ground: '#535b59', groundVar: '#646d69', disc: { pos: [-300, 170, 220], color: '#ffe1b3', size: 22 }, clouds: true },
    'telegraph-1917': { skyTop: '#1a2634', skyHorizon: '#6d7a80', fog: '#5b655f', sun: '#ffdcae', sunPos: [22, 60, 34], ambient: .6, ground: '#474b48', groundVar: '#535952', disc: { pos: [170, 300, 170], color: '#c4d8e1', size: 14 }, clouds: false },
    'tauride-1918': { skyTop: '#182436', skyHorizon: '#6f7f8a', fog: '#59646a', sun: '#ffe0b4', sunPos: [14, 60, 30], ambient: .5, ground: '#474b48', groundVar: '#535952', disc: { pos: [170, 300, 170], color: '#c4d8e1', size: 14 }, clouds: false },
    'smolny-1917': { skyTop: '#070d1a', skyHorizon: '#23324a', fog: '#1b2738', sun: '#a9bfe4', sunPos: [20, 60, 30], ambient: .5, ground: '#474b48', groundVar: '#535952', disc: { pos: [170, 300, 170], color: '#c4d8e1', size: 14 }, clouds: false },
    'barricade-1991': { skyTop: '#121b2e', skyHorizon: '#3b4152', fog: '#2f3644', sun: '#a9bde0', sunPos: [-46, 52, -60], ambient: .5, ground: '#4a4d4c', groundVar: '#54564f', disc: { pos: [-220, 260, -260], color: '#c9d6ec', size: 14 }, clouds: true },
    'union-square-1991': {
        skyTop: '#344f69', skyHorizon: '#c8b99d', fog: '#9da9ac', sun: '#ffe4b4',
        sunPos: [-40, 45, 35], ambient: 0.65, ground: '#6e797b', groundVar: '#747e80',
        disc: { pos: [-260, 180, 210], color: '#ffe2ae', size: 16 }, clouds: true,
    },
    'narva-1991': { skyTop: '#0f1a30', skyHorizon: '#3b4d69', fog: '#2c3b54', sun: '#b9ccf0', sunPos: [-52, 60, 40], ambient: .5, ground: '#cfd8e2', groundVar: '#bcc7d4', disc: { pos: [-220, 250, 170], color: '#c9d6ec', size: 14 }, clouds: true },
    'viskuli-1991': { skyTop: '#7f93a8', skyHorizon: '#d3d6d6', fog: '#bcc5cb', sun: '#fff0d8', sunPos: [-50, 42, 46], ambient: .6, ground: '#dfe6ec', groundVar: '#ccd6df', disc: { pos: [-240, 190, 220], color: '#fff0d8', size: 16 }, clouds: true },
    'viskuli-hall-1991': { skyTop: '#26364a', skyHorizon: '#6f8296', fog: '#4b5865', sun: '#f3dec0', sunPos: [10, 60, 15], ambient: .8, ground: '#555e65', groundVar: '#555e65', disc: { pos: [250, 230, 100], color: '#fff0d7', size: 15 }, clouds: false },
    'union-hall-1991': {
        skyTop: '#3b4d5b', skyHorizon: '#9baeb3', fog: '#849496', sun: '#f3dec0',
        sunPos: [10, 60, 15], ambient: 0.8, ground: '#555e65', groundVar: '#555e65',
        disc: { pos: [250, 230, 100], color: '#fff0d7', size: 15 }, clouds: false,
    },
    'samarkand-day': {
        skyTop: '#2476a2', skyHorizon: '#fbe3c2', fog: '#f7d7ac', sun: '#ffe2b7',
        sunPos: [-76, 63, 46], ambient: 0.5, ground: '#c4a87e', groundVar: '#a98f66',
        disc: { pos: [260, 340, 130], color: '#fff7e0', size: 28 }, clouds: true,
    },
    'samarkand-dusk': {
        skyTop: '#241b3e', skyHorizon: '#b3542e', fog: '#4a3a55', sun: '#ff9a52',
        sunPos: [-90, 30, 60], ambient: 0.26, ground: '#8a7458', groundVar: '#6e5c46',
        disc: { pos: [-420, 90, 280], color: '#ffb066', size: 42 }, clouds: false,
    },
    'bibi-khanym-1404': {
        skyTop: '#2476a2', skyHorizon: '#fbe3c2', fog: '#f0d5b0', sun: '#ffe2b7',
        sunPos: [-70, 58, 62], ambient: 0.5, ground: '#c4a87e', groundVar: '#a98f66',
        disc: { pos: [-260, 240, 230], color: '#fff7e0', size: 26 }, clouds: true,
    },
    'observatory-1405': { skyTop: '#3f7fbe', skyHorizon: '#f0dcb8', fog: '#e2d3b4', sun: '#ffe2ae', sunPos: [-46, 50, 40], ambient: .5, ground: '#a99a66', groundVar: '#8f9a5a', disc: { pos: [-220, 260, 180], color: '#fff3d6', size: 22 }, clouds: true },
    'trebizond-1405': { skyTop: '#4a86b8', skyHorizon: '#dfe6e0', fog: '#cfdcd8', sun: '#fff0d2', sunPos: [44, 54, 42], ambient: .55, ground: '#8f8a7c', groundVar: '#7f7b6e', disc: { pos: [220, 260, 200], color: '#fff6e0', size: 20 }, clouds: true },
    'samarkand-roof-1404': {
        skyTop: '#060c1c', skyHorizon: '#1c2740', fog: '#141d30', sun: '#a9bfe8',
        sunPos: [58, 62, 48], ambient: 0.3, ground: '#4d4436', groundVar: '#40382d',
        disc: { pos: [260, 260, 220], color: '#e9eefc', size: 12 }, clouds: false,
    },
    'winter-march': {
        skyTop: '#22304a', skyHorizon: '#b9b6bb', fog: '#a7b4c3', sun: '#ffe0bd',
        sunPos: [62, 26, -44], ambient: 0.4, ground: '#e0e8ef', groundVar: '#becddb',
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
        skyTop: '#325a8a', skyHorizon: '#ffdda3', fog: '#efd0a1', sun: '#ffdc9c',
        sunPos: [-88, 59, 38], ambient: 0.5, ground: '#7f9a5a', groundVar: '#68824a',
        disc: { pos: [250, 330, 200], color: '#fff6dc', size: 26 }, clouds: true,
    },
    'valley-forge': {
        skyTop: '#33435a', skyHorizon: '#c3b9b4', fog: '#aeb9c6', sun: '#ffd3a6',
        sunPos: [-82, 27, 22], ambient: 0.4, ground: '#dfe7ee', groundVar: '#bccbd8',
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
    'coach-house-1791': { skyTop: '#0d1324', skyHorizon: '#2f3550', fog: '#1d1813', sun: '#9fb4e0', sunPos: [30, 50, 40], ambient: .3, ground: '#4a4034', groundVar: '#3f362c', disc: { pos: [-200, 260, -300], color: '#eef2ff', size: 16 }, clouds: false },
    'sainte-menehould': { skyTop: '#33457a', skyHorizon: '#e0a184', fog: '#a78a86', sun: '#ffbb85', sunPos: [-70, 20, 34], ambient: .42, ground: '#7d745f', groundVar: '#6c6552', disc: { pos: [-300, 60, 120], color: '#ffd2a0', size: 24 }, clouds: true },
    'trenton-1776': { skyTop: '#8f9aa6', skyHorizon: '#c3c9cf', fog: '#b6bec6', sun: '#e4e9f0', sunPos: [-40, 52, 34], ambient: .62, ground: '#dbe2e8', groundVar: '#c3ccd4', disc: { pos: [-200, 260, -300], color: '#eef2ff', size: 1 }, clouds: true },
    'delaware-1776': { skyTop: '#18222f', skyHorizon: '#49586a', fog: '#3a4857', sun: '#b9c9e2', sunPos: [-46, 58, 30], ambient: .4, ground: '#cfdae4', groundVar: '#b3c1ce', disc: { pos: [-200, 260, -300], color: '#eef2ff', size: 16 }, clouds: true },
    'night-train-1861': { skyTop: '#0e1626', skyHorizon: '#2e384c', fog: '#1f2430', sun: '#9fb4e0', sunPos: [40, 60, 40], ambient: .34, ground: '#5a544b', groundVar: '#4d483f', disc: { pos: [200, 260, -300], color: '#eef2ff', size: 16 }, clouds: true },
    'sleeping-car-1861': { skyTop: '#0e1626', skyHorizon: '#2e384c', fog: '#1a1512', sun: '#9fb4e0', sunPos: [40, 60, 40], ambient: .26, ground: '#3a332b', groundVar: '#332d26', disc: { pos: [200, 260, -300], color: '#eef2ff', size: 16 }, clouds: false },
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
        skyTop: '#111a3c', skyHorizon: '#5f5a80', fog: '#2f3656', sun: '#93a8de',
        sunPos: [-70, 62, 60], ambient: 0.62, ground: '#7c7355', groundVar: '#5f5a47',
        disc: { pos: [-300, 170, 200], color: '#dfe6f7', size: 17 }, clouds: true,
    },
    'washington-1861': {
        skyTop: '#5e86b4', skyHorizon: '#e2ddd0', fog: '#d4d2c8', sun: '#fff1d6',
        sunPos: [70, 90, 60], ambient: 0.5, ground: '#86955c', groundVar: '#73824c',
        disc: { pos: [260, 300, 200], color: '#fff6e0', size: 26 }, clouds: true,
    },
    'charleston-harbor': {
        skyTop: '#16203f', skyHorizon: '#b97f6d', fog: '#4c5470', sun: '#ffc79c',
        sunPos: [40, 22, -110], ambient: 0.52, ground: '#3d5a6a', groundVar: '#365261',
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
    'konopiste-1914': {
        skyTop: '#4f8acb', skyHorizon: '#e6e2cc', fog: '#d2d6c4', sun: '#fff0cc',
        sunPos: [-62, 74, 52], ambient: 0.52, ground: '#748a4a', groundVar: '#839655',
        disc: { pos: [-240, 290, 200], color: '#fff6e0', size: 26 }, clouds: true,
    },
    'konopiste-1916': {
        skyTop: '#7f90a8', skyHorizon: '#d9dde2', fog: '#cfd5dc', sun: '#f6e6d0',
        sunPos: [-70, 40, 46], ambient: 0.5, ground: '#dfe6ee', groundVar: '#cfd8e2',
        disc: { pos: [-260, 150, 170], color: '#f7ead6', size: 18 }, clouds: true,
    },
    'paris-1914': {
        skyTop: '#6f8199', skyHorizon: '#dccdb4', fog: '#cdc3b1', sun: '#ffdfae',
        sunPos: [66, 48, 40], ambient: 0.46, ground: '#8f8a7c', groundVar: '#857f70',
        disc: { pos: [280, 220, 240], color: '#fff2d2', size: 24 }, clouds: true,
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
    'harwich-1940': {
        skyTop: '#5c6873', skyHorizon: '#b4bab9', fog: '#a3abab', sun: '#dfe0d8',
        sunPos: [60, 60, 40], ambient: 0.5, ground: '#6d6f68', groundVar: '#63655f',
        disc: { pos: [240, 220, 160], color: '#e8e8e0', size: 14 }, clouds: true,
    },
    'scapa-1941': {
        skyTop: '#56636f', skyHorizon: '#c0c4c0', fog: '#a9b0b0', sun: '#ece4d2',
        sunPos: [-64, 44, 30], ambient: 0.5, ground: '#6b7052', groundVar: '#5c624a',
        disc: { pos: [-240, 160, 120], color: '#efe8d8', size: 16 }, clouds: true,
    },
    'midway-1942': {
        skyTop: '#3f79c2', skyHorizon: '#d6e6ee', fog: '#bfd3dd', sun: '#fff4dc',
        sunPos: [50, 110, 40], ambient: 0.55, ground: '#25546d', groundVar: '#22506a',
        disc: { pos: [200, 380, 160], color: '#fffbe8', size: 26 }, clouds: true,
    },
    'el-alamein': {
        skyTop: '#4f88c6', skyHorizon: '#f0e2c2', fog: '#e6d6b2', sun: '#fff0cc',
        sunPos: [70, 90, 50], ambient: 0.55, ground: '#f8e4b6', groundVar: '#ecd09a',
        disc: { pos: [280, 320, 200], color: '#fff8e0', size: 28 }, clouds: false,
    },
    'southwick-1944': {
        skyTop: '#3e4652', skyHorizon: '#8e939a', fog: '#7d838a', sun: '#c9ccd2',
        sunPos: [-40, 70, 60], ambient: 0.42, ground: '#566b42', groundVar: '#4a5c3a',
        disc: { pos: [-200, 220, 260], color: '#d6d9de', size: 14 }, clouds: true,
    },
    'channel-1944': {
        skyTop: '#2c3743', skyHorizon: '#79858d', fog: '#6d7a83', sun: '#bfc8d0',
        sunPos: [-60, 62, -80], ambient: 0.4, ground: '#1f3440', groundVar: '#1b2f3a',
        disc: { pos: [-200, 220, -260], color: '#c6ccd2', size: 12 }, clouds: true,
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
        sunPos: [34, 52, -60], ambient: 0.6, ground: '#6b7350', groundVar: '#5f6646',
        disc: { pos: [100, 260, -300], color: '#f2ecdc', size: 14 }, clouds: false,
    },
    'reich-office-1933': {
        skyTop: '#6f7f90', skyHorizon: '#cfd2cf', fog: '#a9aca8', sun: '#fff0d6',
        sunPos: [-22, 44, -60], ambient: 0.6, ground: '#5f7048', groundVar: '#54633f',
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
        skyTop: '#0c1428', skyHorizon: '#35405e', fog: '#262d42', sun: '#a9c0f2',
        sunPos: [46, 58, 62], ambient: 0.3, ground: '#3e4634', groundVar: '#353c2d',
        disc: { pos: [-200, 260, -300], color: '#eef2ff', size: 14 }, clouds: false,
    },
    'moscow-1950': {
        skyTop: '#93a9bd', skyHorizon: '#dfe4e2', fog: '#cfd4d2', sun: '#fff0d4',
        sunPos: [-26, 40, -58], ambient: 0.5, ground: '#6a6458', groundVar: '#5f594e',
        disc: { pos: [-200, 260, -300], color: '#fff3d8', size: 14 }, clouds: false,
    },
    'washington-1950': {
        skyTop: '#8fb0cc', skyHorizon: '#e4e8e2', fog: '#cfd5d2', sun: '#fff0d4',
        sunPos: [-18, 42, 30], ambient: 0.5, ground: '#5d5a4e', groundVar: '#545146',
        disc: { pos: [-200, 260, -300], color: '#fff3d8', size: 14 }, clouds: false,
    },
    'seoul-1983': {
        skyTop: '#4b5f8c', skyHorizon: '#f0b588', fog: '#c9a792', sun: '#ffc48c',
        sunPos: [-78, 30, 34], ambient: 0.5, ground: '#8f897a', groundVar: '#837d6f',
        disc: { pos: [-300, 90, 160], color: '#ffd9a8', size: 24 }, clouds: true,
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
    'berlin-1962': {
        skyTop: '#7489a0', skyHorizon: '#d9d8d0', fog: '#bfc1bd', sun: '#f6ead2',
        sunPos: [-46, 62, 58], ambient: 0.56, ground: '#6f6d62', groundVar: '#65645a',
        disc: { pos: [-240, 260, 260], color: '#fbf4e4', size: 18 }, clouds: true,
    },
    'white-house-1962': {
        skyTop: '#5f8cc0', skyHorizon: '#dfe4e2', fog: '#c9d2d4', sun: '#ffe9c4',
        sunPos: [-34, 42, -62], ambient: 0.6, ground: '#5d7246', groundVar: '#50643c',
        disc: { pos: [-200, 260, -300], color: '#fff3d8', size: 14 }, clouds: false,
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
    'serpukhov-1983': {
        skyTop: '#0c1012', skyHorizon: '#1c2322', fog: '#161c1b', sun: '#cfe0d4',
        sunPos: [10, 70, 34], ambient: 0.34, ground: '#3a413c', groundVar: '#343a36',
        disc: { pos: [-200, 260, -300], color: '#eef2ff', size: 1 }, clouds: false,
    },
    'b59-1962': {
        skyTop: '#07090a', skyHorizon: '#121716', fog: '#141512', sun: '#d8c8a4',
        sunPos: [6, 70, 20], ambient: 0.16, ground: '#22261f', groundVar: '#1e221c',
        disc: { pos: [-200, 260, -300], color: '#eef2ff', size: 1 }, clouds: false,
    },
    'sargasso-1962': {
        skyTop: '#0b1424', skyHorizon: '#2b3a4e', fog: '#1d2838', sun: '#a9bddc',
        sunPos: [-60, 70, 40], ambient: 0.4, ground: '#16283a', groundVar: '#132434',
        disc: { pos: [-240, 230, -260], color: '#dfe8f6', size: 12 }, clouds: true,
    },
    'burgerbrau-1939': {
        skyTop: '#090b12', skyHorizon: '#1c2130', fog: '#17171a', sun: '#8fa4c8',
        sunPos: [-46, 60, 24], ambient: 0.2, ground: '#3a2c20', groundVar: '#33271d',
        disc: { pos: [-200, 260, -300], color: '#eef2ff', size: 1 }, clouds: false,
    },
    'konstanz-1939': {
        skyTop: '#0d1524', skyHorizon: '#3a4353', fog: '#2f3743', sun: '#9fb2d0',
        sunPos: [-50, 60, 30], ambient: 0.42, ground: '#3b4030', groundVar: '#343a2b',
        disc: { pos: [-240, 210, -260], color: '#d8e0ee', size: 12 }, clouds: true,
    },
    'reykjavik-1986': {
        skyTop: '#46566e', skyHorizon: '#c6ccd2', fog: '#aab3bc', sun: '#e8ecf0',
        sunPos: [-40, 30, 70], ambient: 0.55, ground: '#5d6650', groundVar: '#4f5844',
        disc: { pos: [-220, 110, 280], color: '#f2f4f6', size: 18 }, clouds: true,
    },
    'kaesong-1950': {
        skyTop: '#4a86c8', skyHorizon: '#e6e2c8', fog: '#d2d4bc', sun: '#fff0c8',
        sunPos: [-58, 62, 54], ambient: 0.55, ground: '#6f8a48', groundVar: '#82964e',
        disc: { pos: [-240, 260, 220], color: '#fffae2', size: 26 }, clouds: true,
    },
    'hungnam-1950': {
        skyTop: '#59677a', skyHorizon: '#c6cad0', fog: '#b2b9c1', sun: '#e2e2e0',
        sunPos: [-44, 40, 62], ambient: 0.5, ground: '#dfe4ea', groundVar: '#cdd4dc',
        disc: { pos: [-200, 140, 260], color: '#eef0f4', size: 16 }, clouds: true,
    },
    'yeongdo-1951': {
        skyTop: '#5f86b0', skyHorizon: '#e8cfa6', fog: '#cfc2a8', sun: '#ffd8a0',
        sunPos: [-70, 34, 40], ambient: 0.5, ground: '#8a8068', groundVar: '#7c735d',
        disc: { pos: [-280, 110, 160], color: '#ffe6bc', size: 24 }, clouds: true,
    },
    'tunnel-1964': {
        skyTop: '#090c14', skyHorizon: '#1c2230', fog: '#15161a', sun: '#8fa4c8',
        sunPos: [-46, 60, 24], ambient: 0.2, ground: '#4a4034', groundVar: '#40372c',
        disc: { pos: [-200, 260, -300], color: '#eef2ff', size: 1 }, clouds: false,
    },
    'bornholmer-1989': {
        skyTop: '#0c1322', skyHorizon: '#3d4356', fog: '#2c3342', sun: '#a4b6d4',
        sunPos: [-50, 60, 30], ambient: 0.4, ground: '#3f423e', groundVar: '#383b37',
        disc: { pos: [-240, 210, -260], color: '#d8e0ee', size: 12 }, clouds: true,
    },
    'elbe-1961': {
        skyTop: '#5f7086', skyHorizon: '#d8b896', fog: '#b0a698', sun: '#ffd0a0',
        sunPos: [-66, 26, 40], ambient: 0.5, ground: '#66714a', groundVar: '#5a6442',
        disc: { pos: [-280, 80, 160], color: '#ffdcb0', size: 20 }, clouds: true,
    },
    'post-1933': {
        skyTop: '#4a5464', skyHorizon: '#a5a7a4', fog: '#2b2823', sun: '#dfe4ea',
        sunPos: [-46, 50, 24], ambient: 0.3, ground: '#4a3a2c', groundVar: '#42342a',
        disc: { pos: [-200, 260, -300], color: '#eef2ff', size: 1 }, clouds: false,
    },
    'covid-hospital': {
        skyTop: '#9aa9b8', skyHorizon: '#e4e8e6', fog: '#dfe5e4', sun: '#8f8c88',
        sunPos: [10, 70, 40], ambient: 0.42, ground: '#8ea3a5', groundVar: '#8ea3a5',
        disc: { pos: [0, 400, -600], color: '#e4e8e6', size: 4 }, clouds: false,
    },
    'covid-ward': {
        skyTop: '#10181f', skyHorizon: '#1b2830', fog: '#16222a', sun: '#54636c',
        sunPos: [10, 70, 40], ambient: 0.2, ground: '#33454b', groundVar: '#33454b',
        disc: { pos: [0, 400, -600], color: '#1b2830', size: 4 }, clouds: false,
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
        skyTop: '#10233f', skyHorizon: '#4d6488', fog: '#2b3c59', sun: '#a9c0ee',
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
    'lagos-gate-2100': {
        skyTop: '#0d141b', skyHorizon: '#2c3a42', fog: '#1d2930', sun: '#9fb4c8',
        sunPos: [-60, 70, -50], ambient: 0.4, ground: '#2a3034', groundVar: '#242a2e',
        disc: { pos: [-220, 260, -320], color: '#dfe8f2', size: 10 }, clouds: true,
    },
    'lift-2111': {
        skyTop: '#020308', skyHorizon: '#090d16', fog: '#05070f', sun: '#fff1dc',
        sunPos: [80, 46, 60], ambient: 0.4, ground: '#4a3f36', groundVar: '#3a322c',
        disc: { pos: [420, 240, 340], color: '#fff6e0', size: 11 }, clouds: false,
    },
    'ai-border': {
        skyTop: '#22325a', skyHorizon: '#a98088', fog: '#6f7690', sun: '#ffbf94',
        sunPos: [-70, 26, -60], ambient: 0.5, ground: '#dfe5ec', groundVar: '#c9d2dc',
        disc: { pos: [-260, 90, -260], color: '#ffe2c4', size: 18 }, clouds: true,
    },
    'ai-cellar': {
        skyTop: '#0c0a09', skyHorizon: '#1c1713', fog: '#15110e', sun: '#5a5148',
        sunPos: [10, 60, 40], ambient: 0.32, ground: '#2a241f', groundVar: '#2a241f',
        disc: { pos: [0, 400, -600], color: '#1c1713', size: 4 }, clouds: false,
    },
    'covid-lane': {
        skyTop: '#3c4c70', skyHorizon: '#d7a78e', fog: '#8d8a94', sun: '#ffcba0',
        sunPos: [-46, 40, 70], ambient: 0.5, ground: '#6d6a66', groundVar: '#625f5b',
        disc: { pos: [-240, 120, 240], color: '#ffe6cc', size: 16 }, clouds: true,
    },
    'covid-flat': {
        skyTop: '#0c1526', skyHorizon: '#3a4660', fog: '#1c2536', sun: '#8fa4c8',
        sunPos: [-40, 60, -50], ambient: 0.34, ground: '#2a2c30', groundVar: '#2a2c30',
        disc: { pos: [-220, 260, -320], color: '#e6ecf6', size: 9 }, clouds: false,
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

/** Worlds floating in space: no ground at all. */
const VOID = new Set<EnvironmentId>(['space-2200', 'council-3000', 'lift-2111']);

const WINTER = new Set<EnvironmentId>(['trenton-1776', 'senate-1825', 'senate-1825-dusk', 'siberia-1828', 'vasilkov-1825', 'ustymivka-1826', 'winter-march', 'valley-forge', 'philadelphia-winter', 'chosin-1950', 'konopiste-1916', 'ai-border', 'hungnam-1950', 'delaware-1776', 'narva-1991', 'viskuli-1991']);

/** Rooms and halls, which bring their own lamps and need no country outside. */
const INDOORS = new Set<EnvironmentId>(['assembly-1825', 'winter-palace-1825', 'fortress-1826', 'irkutsk-1827', 'smolny-1917', 'telegraph-1917', 'tauride-1918', 'union-hall-1991', 'viskuli-hall-1991', 'munich-court-1924', 'reich-office-1933', 'white-house-1962', 'serpukhov-1983', 'b59-1962', 'burgerbrau-1939', 'moscow-1950', 'washington-1950', 'covid-hospital', 'covid-ward', 'covid-depot', 'covid-flat', 'ai-control', 'ai-datacenter', 'ai-cellar', 'fords-theatre', 'tunnel-1964', 'post-1933', 'coach-house-1791', 'sleeping-car-1861']);

/** Places kept clean: laboratories, wards, offices and the cities of the coming centuries. */
const CLEAN: Partial<Record<EnvironmentId, number>> = {
    'covid-hospital': .16, 'covid-ward': .2, 'covid-depot': .16, 'covid-city': .4, 'covid-flat': .3, 'lift-2111': .35, 'ai-control': .12, 'ai-datacenter': .12, 'ai-campus': .3, 'ai-city': .35, 'earth-2100': .3, 'mars-2150': .3, 'space-2200': .12,
    'council-3000': .12, 'white-house-1962': .2, 'serpukhov-1983': .3, 'moscow-1950': .25, 'washington-1950': .2, 'seoul-1983': .45, 'reich-office-1933': .25, 'munich-court-1924': .3, 'assembly-1825': .3, 'winter-palace-1825': .3, 'irkutsk-1827': .4, 'union-hall-1991': .25, 'viskuli-hall-1991': .4, 'smolny-1917': .4, 'telegraph-1917': .35, 'tauride-1918': .3, 'reykjavik-1986': .5, 'fords-theatre': .35,
};

const NIGHT = new Set<EnvironmentId>(['samarkand-roof-1404', 'varennes', 'berlin-fire-1933', 'ai-campus', 'fords-theatre', 'barricade-1991', 'sargasso-1962', 'konstanz-1939', 'lagos-gate-2100', 'covid-flat', 'bornholmer-1989', 'delaware-1776', 'narva-1991', 'night-train-1861', 'coach-house-1791', 'sleeping-car-1861']);

/** Sets high over the ground, or over water that stands lower than it: they bring their own. */
const ALOFT = new Set<EnvironmentId>(['lagos-gate-2100', 'covid-flat', 'narva-1991', 'observatory-1405', 'trebizond-1405']);

/** How closed the sky is where it is not simply clear or fair. */
const COVER: Partial<Record<EnvironmentId, number>> = {
    'western-front': .86, 'southwick-1944': .92, 'channel-1944': .96, 'reykjavik-1986': .74, 'munich-1923': .68, 'berlin-1944': .55, 'berlin-1962': .6, 'london-1940': .5, london: .62, 'paris-terror': .62, 'chosin-1950': .8,
    'normandy-1944': .74, 'paris-1914': .58, 'berlin-1914': .5, varennes: .34, 'petrograd-1917': .74, 'senate-1825': .5, 'senate-1825-dusk': .56, 'siberia-1828': .3, 'vasilkov-1825': .4, 'ustymivka-1826': .62, 'el-alamein': .08, 'mars-2150': 0, springfield: .36, 'charleston-harbor': .4, 'barricade-1991': .8, 'sargasso-1962': .5, 'konstanz-1939': .7,
};

/** Where the full moon stands over a battle by night. */
const MOON: [number, number, number] = [92, 58, -28];

/** Haze: the share of light lost over a unit of distance. */
const HAZE: Partial<Record<EnvironmentId, number>> = {
    'western-front': .0026, 'southwick-1944': .0019, 'paris-1914': .00062, 'channel-1944': .0034, 'reykjavik-1986': .0016, varennes: .0024, compiegne: .003, 'chosin-1950': .0019, 'valley-forge': .0021, 'petrograd-1917': .0026, 'berlin-fire-1933': .0024, 'munich-1923': .0021, 'barricade-1991': .0019, 'sargasso-1962': .0011, 'konstanz-1939': .0042,
};

function Weather({ environment, env, sunAt, fighting, fine }: { environment: EnvironmentId; env: EnvDef; sunAt: [number, number, number]; fighting: boolean; fine: boolean }) {
    const winter = WINTER.has(environment);
    const mood = useSkyMood(s => s.mood), light = lightOf(environment);
    const night = mood?.night ?? NIGHT.has(environment);
    const look = useMemo<SkyLook>(() => ({
        top: env.skyTop, horizon: env.skyHorizon, ground: env.ground, sun: env.sun, sunAt, night,
        cover: light.cover ?? COVER[environment] ?? (winter ? .72 : env.clouds ? .42 : .12), disc: night ? 1.5 : 1.15,
        clouds: light.clouds, high: light.high,
        ...(light.top && { top: light.top }), ...(light.horizon && { horizon: light.horizon }), ...(light.sun && { sun: light.sun }),
        ...mood,
    }), [env, sunAt, night, winter, environment, mood, light]);
    const haze = (light.haze ?? HAZE[environment] ?? (winter ? .0018 : .00115)) * (fighting ? .75 : 1);
    return <>
        <fogExp2 attach="fog" args={[INDOORS.has(environment) ? env.fog : look.horizon, haze]} />
        <Sky look={look} fine={fine} light={(INDOORS.has(environment) ? .5 : night ? 1.15 : fighting ? .56 : .72) * (light.air ?? 1)} />
    </>;
}

export function WorldScene({ environment, visiting=false, fine=true }: { environment: EnvironmentId; visiting?:boolean; fine?:boolean }) {
    const fighting = useExperience(s => !visiting && s.phase === 'battle');
    const onFoot = useExperience(s => visiting || s.phase === 'explore');
    const dark = useSkyMood(s => !!s.mood?.night) && (environment === 'petrograd-1917' || environment === 'union-square-1991' || environment === 'senate-1825-dusk');
    const env = ENV[environment], lit = lightOf(environment);
    const sunAt = useMemo<[number, number, number]>(() => {
        const [x, y, z] = lit.at ?? env.sunPos;
        return fighting ? [-116, 87, -75] : onFoot ? [x * 1.3, y, z * 1.3] : [x, y, z];
    }, [fighting, onFoot, env, lit]);
    const key = useSkyMood(s => s.mood?.power) ?? lit.key ?? 1, burning = useSkyMood(s => s.mood?.sun), glare = useSkyMood(s => s.mood?.glare), burnt = useSkyMood(s => !!s.mood?.burnt);
    // a set may lower the sun for one moment of its story
    const low = useSkyMood(state => state.mood?.sunAt);
    // a battle by night is lit by the moon
    const moonlit = useSkyMood(s => !!s.mood?.night) && fighting;
    useLayoutEffect(() => { wear.value = CLEAN[environment] ?? .8; }, [environment]);
    if (isTimurEnvironment(environment)) return <TimurWorld environment={environment} visiting={visiting} fine={fine} />;
    const winter = WINTER.has(environment), indoors = INDOORS.has(environment), space = VOID.has(environment);
    return (
        <>
            <Breeze />
            <Elements place={environment} indoors={indoors || space} />
            {!space && <Weather environment={environment} env={env} sunAt={sunAt} fighting={fighting} fine={fine} />}
            {space && <>
                <SkyDome top={env.skyTop} horizon={env.skyHorizon} disc={env.disc} />
                <mesh position={env.disc.pos}>
                    <sphereGeometry args={[env.disc.size, 32, 24]} />
                    <meshBasicMaterial color={env.disc.color} fog={false} />
                </mesh>
                <Environment resolution={64} frames={1} environmentIntensity={.45}>
                    <color attach="background" args={[env.skyHorizon]} />
                    <Lightformer form="rect" intensity={2.2} color={env.skyTop} scale={[40, 40, 1]} position={[0, 18, 0]} rotation={[Math.PI / 2, 0, 0]} />
                    <Lightformer form="circle" intensity={5} color={env.sun} scale={6} position={[env.sunPos[0] / 10, env.sunPos[1] / 10, env.sunPos[2] / 10]} target={[0, 0, 0]} />
                </Environment>
                <Stars />
            </>}
            <ambientLight intensity={env.ambient * (indoors || space ? .33 : .07) * (lit.fill ?? 1)} />
            <Sun
                from={low ?? (moonlit ? MOON : sunAt)}
                open={!indoors && !space && !NIGHT.has(environment)}
                shadow={fine}
                intensity={key * (environment === 'barricade-1991' ? 1.1 : dark ? .55 : fighting ? (moonlit ? 1.55 : environment === 'el-alamein' ? 3.1 : 3.6) : onFoot ? (winter ? 2.9 : 3.6) : environment === 'varennes' ? 0.8 : environment === 'fords-theatre' ? 0.25 : environment === 'berlin-fire-1933' ? 1.35 : environment === 'ai-campus' ? 1.5 : environment === 'western-front' ? 2.7 : environment === 'compiegne' ? 1.6 : environment === 'southwick-1944' ? 1.0 : environment === 'springfield' || environment === 'charleston-harbor' ? 2.4 : 3.3)}
                colour={fighting ? (moonlit ? '#b3c7f2' : environment === 'el-alamein' ? '#ffe9c6' : winter ? '#f3faff' : '#ffe2b2') : low ? glare ?? '#b9d2ff' : burning ?? lit.sun ?? env.sun}
            />
            <hemisphereLight args={[indoors || space ? env.skyHorizon : lit.top ?? env.skyTop, indoors ? '#7d6a55' : env.ground, (indoors || space ? .54 : .3) * (lit.fill ?? 1)]} />
            {environment === 'springfield' && <pointLight position={[-10, 7, 9]} color="#ffbd6a" intensity={140} distance={24} />}
            <directionalLight position={[-env.sunPos[0], 38, -env.sunPos[2]]} color="#c0ddff" intensity={env.ambient * (indoors || space ? .54 : .42) * (lit.fill ?? 1)} />
            {!space && !ALOFT.has(environment) && !(burnt && environment === 'cuba-1962') && <Land environment={environment} base={env.ground} variant={env.groundVar} winter={winter} night={NIGHT.has(environment)} fine={fine} sunk={environment === 'western-front' && !fighting ? 6 : 0} />}
            {!burnt && <Turf environment={environment} fine={fine} />}
            {environment === 'senate-1825' || environment === 'senate-1825-dusk' ? (
                <SenateSquare1825 dusk={environment === 'senate-1825-dusk'} visiting={visiting} />
            ) : environment === 'assembly-1825' ? (
                <Assembly1825 />
            ) : environment === 'vasilkov-1825' ? (
                <Vasilkov />
            ) : environment === 'ustymivka-1826' ? (
                <Ustymivka />
            ) : environment === 'irkutsk-1827' ? (
                <IrkutskRoom />
            ) : environment === 'winter-palace-1825' || environment === 'fortress-1826' || environment === 'siberia-1828' ? (
                <Exile1826 place={environment === 'siberia-1828' ? 'siberia' : environment === 'fortress-1826' ? 'cell' : 'palace'} />
            ) : environment === 'bibi-khanym-1404' ? (
                <MosqueWorks />
            ) : environment === 'samarkand-roof-1404' ? (
                <PalaceRoof />
            ) : environment === 'telegraph-1917' ? (
                <Telegraph1917 />
            ) : environment === 'tauride-1918' ? (
                <Tauride1918 />
            ) : environment === 'petrograd-1917' || environment === 'smolny-1917' ? (
                <Petrograd1917 visiting={visiting} interior={environment === 'smolny-1917'} />
            ) : environment === 'union-square-1991' || environment === 'union-hall-1991' ? (
                <Union1991 hall={environment === 'union-hall-1991'} />
            ) : environment === 'observatory-1405' ? (
                <Hill />
            ) : environment === 'trebizond-1405' ? (
                <Harbour />
            ) : environment === 'narva-1991' ? (
                <Narva />
            ) : environment === 'viskuli-1991' ? (
                <Viskuli />
            ) : environment === 'viskuli-hall-1991' ? (
                <Lodge />
            ) : environment === 'barricade-1991' ? (
                <August1991 />
            ) : environment === 'philadelphia' ? (
                <Philadelphia visiting={visiting} />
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
            ) : environment === 'coach-house-1791' ? (
                <CoachHouse />
            ) : environment === 'sainte-menehould' ? (
                <SainteMenehould />
            ) : environment === 'delaware-1776' ? (
                <Ferry />
            ) : environment === 'trenton-1776' ? (
                <Trenton />
            ) : environment === 'night-train-1861' ? (
                <NightTrain />
            ) : environment === 'sleeping-car-1861' ? (
                <SleepingCar />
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
                <Sarajevo1914 visiting={visiting} />
            ) : environment === 'konopiste-1914' || environment === 'konopiste-1916' ? (
                <Konopiste winter={environment === 'konopiste-1916'} visiting={visiting} />
            ) : environment === 'harwich-1940' || environment === 'scapa-1941' ? (
                <Harbour1940 north={environment === 'scapa-1941'} visiting={visiting} />
            ) : environment === 'berlin-1914' ? (
                <Berlin1914 />
            ) : environment === 'paris-1914' ? (
                <Concorde1914 />
            ) : environment === 'marne-1914' ? (
                <Marne1914 />
            ) : environment === 'western-front' ? (
                <WesternFront />
            ) : environment === 'compiegne' ? (
                <Compiegne />
            ) : environment === 'washington-1917' ? (
                <><Washington1861 year={1917} /><WashingtonGoesToWar /></>
            ) : environment === 'london-1940' ? (
                <London1940 visiting={visiting} />
            ) : environment === 'sudeten-1938' ? (
                <Sudeten1938 />
            ) : environment === 'midway-1942' ? (
                <Midway1942 />
            ) : environment === 'el-alamein' ? (
                <ElAlamein />
            ) : environment === 'channel-1944' ? (
                <Channel1944 />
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
            ) : environment === 'moscow-1950' ? (
                <Moscow1950 />
            ) : environment === 'washington-1950' ? (
                <Washington1950 />
            ) : environment === 'kaesong-1950' ? (
                <Kaesong />
            ) : environment === 'hungnam-1950' ? (
                <Hungnam />
            ) : environment === 'yeongdo-1951' ? (
                <Yeongdo />
            ) : environment === 'seoul-1983' ? (
                <Seoul1983 />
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
            ) : environment === 'berlin-1962' ? (
                <BerlinStreet />
            ) : environment === 'white-house-1962' ? (
                <WhiteHouse1962 />
            ) : environment === 'caribbean-1962' ? (
                <Caribbean1962 />
            ) : environment === 'cuba-1962' ? (
                <Cuba1962 />
            ) : environment === 'serpukhov-1983' ? (
                <Bunker />
            ) : environment === 'b59-1962' ? (
                <Boat />
            ) : environment === 'sargasso-1962' ? (
                <Surfaced />
            ) : environment === 'burgerbrau-1939' ? (
                <Keller />
            ) : environment === 'konstanz-1939' ? (
                <Border />
            ) : environment === 'tunnel-1964' ? (
                <Tunnel />
            ) : environment === 'bornholmer-1989' || environment === 'elbe-1961' ? (
                <Bornholmer elbe={environment === 'elbe-1961'} />
            ) : environment === 'post-1933' ? (
                <PrintShop />
            ) : environment === 'reykjavik-1986' ? (
                <Reykjavik1986 />
            ) : environment === 'covid-hospital' ? (
                <WuhanHospital visiting={visiting} />
            ) : environment === 'covid-ward' ? (
                <IntensiveCare />
            ) : environment === 'covid-lane' ? (
                <HankouLane />
            ) : environment === 'covid-flat' ? (
                <QuarantineFlat />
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
            ) : environment === 'ai-border' ? (
                <BorderTown />
            ) : environment === 'ai-cellar' ? (
                <ClinicCellar />
            ) : environment === 'ai-datacenter' ? (
                <DataHall />
            ) : environment === 'earth-2100' ? (
                <Earth2100 />
            ) : environment === 'mars-2150' ? (
                <Mars2150 />
            ) : environment === 'lagos-gate-2100' ? (
                <SeaGate2100 />
            ) : environment === 'lift-2111' ? (
                <Lift2111 />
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
        <mesh material={material} renderOrder={-3}>
            <sphereGeometry args={[760, 24, 16]} />
        </mesh>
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
/** Sets drawn to another measure than three units a figure: the people placed in them follow, or they would stand among the townsfolk as giants. */
const CAST_SCALE: Partial<Record<EnvironmentId, number>> = {
    'mars-2150': 1.76, 'harwich-1940': 1.87, 'konopiste-1914': 1.87, 'konopiste-1916': 1.87, 'munich-1923': 1.96, 'reykjavik-1986': 1.72, 'earth-2100': 2, 'covid-hospital': 2.45, 'covid-ward': 2.45,
};

/** Historical figures placed in the current beat. */
function SceneCast() {
    const beat = useStreetBeat();
    const previous = useExperience((s) => s.script?.beats[s.previousBeatId]);
    const characters = useExperience((s) => s.script?.characters);
    if (!beat || beat.kind === 'ride' || beat.kind === 'sneak') return null;
    if (beat.kind === 'ending') {
        return previous && 'cast' in previous ? <Cast cast={previous.cast?.map(p => ({ ...p, ...p.then }))} characters={characters} scale={previous.environment === "mars-2150" ? 1.76 : 3} /> : null;
    }
    // on a battlefield he moves with his line, see battle/Commander.tsx
    if (beat.kind === 'battle') return null;
    const player = beat.kind === 'explore' && beat.walk ? characters?.[beat.walk.player] ?? streets[beat.environment]?.guide : undefined;
    return <>
        <Cast cast={beat.cast} characters={characters} scale={beat.environment === "reykjavik-1986" && !player ? 3 : CAST_SCALE[beat.environment] ?? (SMALL.has(beat.environment) ? 2 : 3)} />
        {player && beat.kind === 'explore' && <PlayerWalker key={beat.id} beat={beat} def={player} />}
    </>;
}

function HotspotMarkers() {
    const beat = useStreetBeat();
    const timur = useExperience(s => s.script?.chapterId === 'timur-legacy');
    const active = useExperience(s => s.activeHotspotId);
    if (beat?.kind !== 'explore') return null;
    return (
        <group>
            {streets[beat.environment] && <StreetDetails place={beat.environment} />}
            {/* while walking, the signs of ui/WalkScreen.tsx show the way */}
            {!active && !beat.walk && beat.hotspots.filter(h => !h.speaker?.startsWith('local-')).map(h => <HotspotMarker key={h.id} hotspot={h} timur={timur} />)}
        </group>
    );
}

/** Marks a place in the overview from above. */
function HotspotMarker({ hotspot, timur }: { hotspot: Hotspot; timur: boolean }) {
    const visited = useExperience((s) => s.visitedHotspots.includes(hotspot.id));
    const open = useExperience((s) => s.openHotspot);
    const visit = useExperience((s) => s.visitHotspot);
    const still = useMemo(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches,[]);
    const gemRef = useRef<THREE.Mesh>(null!);
    const high = hotspot.position[1] + (timur ? 1.6 : 4);
    useFrame(({ clock }) => {
        if (still) return;
        const t = clock.elapsedTime;
        gemRef.current.position.y = high + Math.sin(t * 1.6) * .22;
        gemRef.current.rotation.y = t * .8;
    });
    const color = hotspot.advancesTo ? '#ffd08a' : visited ? '#b9b3a4' : '#fff4dc';
    return (
        <group position={[hotspot.position[0], 0, hotspot.position[2]]}>
            <mesh ref={gemRef} position={[0, high, 0]} scale={[.62, 1, .62]}>
                <octahedronGeometry args={[timur ? .55 : hotspot.advancesTo ? .95 : .7, 0]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={.8} transparent opacity={.92} />
                <mesh visible={false} onClick={(event) => {
                    if (event.delta > 6) return;
                    event.stopPropagation();
                    visit(hotspot.id);
                    open(hotspot.id);
                }}>
                    <sphereGeometry args={[2.8, 8, 5]} />
                    <meshBasicMaterial />
                </mesh>
            </mesh>
        </group>
    );
}

type TimurEnvironment = 'samarkand-day' | 'samarkand-dusk' | 'winter-march' | 'great-wall' | 'anatolia';
const isTimurEnvironment = (id: EnvironmentId): id is TimurEnvironment =>
    id === 'samarkand-day' || id === 'samarkand-dusk' || id === 'winter-march' || id === 'great-wall' || id === 'anatolia';

function TimurWorld({ environment, visiting, fine }: { environment: TimurEnvironment; visiting:boolean; fine:boolean }) {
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
    const env = ENV[stage], lit = lightOf(stage);
    const dusk = stage === 'samarkand-dusk';
    // the scribe leaves the square only once, for the winter camp at Otrar
    const id = visiting ? environment === 'winter-march' ? 'otrar-choice' : 'street' : phase === 'ending' ? ending ?? 'historical-fragmentation' : beat?.id ?? 'intro';
    const bedside = id === 'otrar-choice' || id === 'otrar-death';
    const winter = stage === 'winter-march';
    // the answer to the khans is given in the tents outside the city
    const feast = id === 'feast' || id === 'prince-choice', crossing = id === 'ice-crossing';
    const meadow = stage === 'samarkand-day' && (feast || id.startsWith('khan-crisis'));
    const look = useMemo<SkyLook>(() => ({
        top: bedside ? '#162434' : dusk ? '#33406a' : env.skyTop, horizon: bedside ? '#687c94' : dusk ? '#d08a5e' : env.skyHorizon,
        ground: env.ground, sun: dusk ? '#ffb98a' : lit.sun ?? env.sun, sunAt: env.sunPos, cover: bedside ? .7 : lit.cover ?? .38, disc: dusk ? 1.7 : 1.2,
        clouds: lit.clouds, high: bedside ? 0 : lit.high,
        ...(!bedside && lit.top && { top: lit.top }), ...(!bedside && lit.horizon && { horizon: lit.horizon }),
    }), [bedside, dusk, env, lit]);

    if (phase === 'loading') return null;
    return <>
        <Breeze />
        <Elements place={stage} indoors={bedside} />
        <fogExp2 attach="fog" args={[bedside ? env.fog : look.horizon, winter ? .0021 : phase === 'battle' ? .0009 : lit.haze ?? .0012]} />
        <Sky look={look} fine={fine} light={(bedside ? .55 : dusk ? .95 : .72) * (bedside ? 1 : lit.air ?? 1)} />
        <hemisphereLight args={[dusk ? '#c8d3ec' : '#dce9f1', meadow ? '#a9ab7c' : city ? '#d3a592' : env.ground, bedside ? 0.72 : dusk ? .4 : .24]} />
        <Sun from={env.sunPos} intensity={bedside ? 0.7 : dusk ? 2.9 : 3.5 * (lit.key ?? 1)} colour={dusk ? '#ffcb97' : lit.sun ?? env.sun} shadow={fine} open={!bedside} />
        <Land environment={stage} base={meadow ? '#8d9a55' : env.ground} variant={meadow ? '#74843f' : env.groundVar} winter={winter} night={dusk} fine={fine} />
        <Turf environment={meadow ? 'marengo' : stage} fine={fine} />
        {meadow ? <><Meadow />{feast && <Feast />}</> : crossing ? <Crossing /> : stage === 'samarkand-day' || stage === 'samarkand-dusk' ? <Samarkand dusk={dusk} id={id} />
            : stage === 'winter-march' ? <WinterMarch id={id} />
            : stage === 'great-wall' ? <GreatWallField victory={id === 'beijing-falls' || id === 'immortal-emir'} retreat={frontierRetreat} />
            : <AnatoliaField id={id} />}
        {!visiting && <>
        {city && <TimurCast beat={beat} />}
        {(city || crossing) && beat?.kind === 'explore' && beat.walk && <PlayerWalker beat={beat} def={streets['samarkand-day']!.guide} />}
        <HotspotMarkers />
        {phase === 'ending' && <TimurEndingCamera ending={ending} />}
        </>}
    </>;
}

/** Mulberry and plane trees shade the edge of the square; poplars stand behind the roofs. */
const gardenTrees: Planted[] = [...[[-21, -15], [21, -10], [-20.5, -3], [20.5, 3]].map(([x, z], i): Planted => ({ at: [x, .4, z], tall: 8.5 + i % 2, species: i % 2 ? 'oak' : 'linden' })),
    ...[[-41, -20], [-42, 10], [42, 14], [41, 27], [-20, -44], [6, -45], [-37, -40], [36, 60], [-18, 82], [27, 82], [-60, 14], [62, -6]].map(([x, z], i): Planted => ({ at: [x, 0, z], tall: 14 + i % 4 * 1.6, species: 'poplar' }))];

function Samarkand({ dusk, id }: { dusk: boolean; id: string }) {
    const paving = useMemo(() => pavingTexture([24, 24]), []);
    const court = ['explore-city', 'council-choice', 'consolidate-cinematic', 'heir-choice', 'succession-golden',
        'unified-succession'].includes(id);
    const aftermath = id === 'succession-collapse' || (id === 'street' && dusk);
    return <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} receiveShadow>
            <circleGeometry args={[46, 64]} />
            <meshStandardMaterial map={paving} color="#e3d2b2" roughness={0.95} />
        </mesh>
        <BasinRim />
        <SamarkandDetails dusk={dusk} />
        <Registan dusk={dusk} busy={!aftermath} />
        {!aftermath && <BazaarCrowd/>}
        <Wood trees={gardenTrees} />
        <Trees count={40} innerRadius={91} outerRadius={95} />
        <CityWalls radius={117} />
        <Banner position={[-6.4, 0, -25.6]} color="#8c344b" height={8} />
        <Banner position={[6.4, 0, -25.6]} color="#2f5f78" height={8} />
        <Tents position={[26, 0, 62]} count={3} color="#ac9072" />
        {court && <TimurCourt position={[0, 0.07, 47]} />}
        {aftermath && <AbandonedRoad position={[1, 0, 15]} />}
        <Particles count={dusk ? 70 : 105} color={dusk ? '#e1cba4' : '#edcf94'} size={0.16} />
    </group>;
}

function TimurCast({ beat }: { beat: Beat | null | undefined }) {
    const council = useExperience(s => s.activeHotspotId === 'council');
    if (!beat || beat.kind === 'ending' || beat.kind === 'battle' || beat.kind === 'ride' || beat.kind === 'sneak') return null;
    return <group>{beat.cast?.map(character => {
        const outfit = character.id === 'timur' ? 'emir' : character.id === 'shahrukh' ? 'prince' : character.id === 'pir-muhammad' ? 'rider' : 'boy';
        const station: Vec3 = outfit==='emir' ? [0,.23,44.82] : [outfit==='boy'?2.86:-2.86,.23,46.13];
        return <TimurFigure key={character.id} position={council ? station : character.position} facing={character.facing}
            outfit={outfit} scale={1.35}
            gesture={outfit === 'boy' ? 'read' : character.pose === 'command' ? 'command' : 'listen'} />;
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

const riverTrees = (() => {
    const random = mulberry32(88);
    return Array.from({ length: 58 }, (_, i): Planted => {
        const z = (random() - 0.5) * 205;
        const x = (i % 3 === 0 ? riverCenter(z) + 18 + random() * 28 : -50 - random() * 53) + Math.sin(z * 0.09) * 8;
        return { at: [x, 0, z], tall: 5 + random() * 11, species: 'bare' };
    });
})();

function WinterMarch({ id }: { id: string }) {
    const bedside = id === 'otrar-choice' || id === 'otrar-death';
    const tent = bedside || id === 'east-march';
    const abandoned = id === 'east-defeat' || id === 'historical-fragmentation';
    return <group>
        <TimurSet build={makeWinterRiver} />
        <TimurSet build={riverBanks} />
        <Wood trees={riverTrees} />
        <Tents position={[-2, 0, -24]} count={4} color={abandoned ? '#827d76' : '#a89b87'} />
        {!abandoned && <Fire position={[-15, 0, 7]} scale={bedside ? 0.53 : 0.84} />}
        {tent && <OtrarShelter lastNight={id === 'otrar-death'} />}
        {!bedside && <>
            <TimurColumn retreat={abandoned} />
            <group position={[-18, 0, -15]} rotation={[0, 0.32, 0]}><TimurSet build={makeWagon} /></group>
            <group position={[-20, 0, -21]} rotation={[0, -0.23, 0]}><TimurSet build={makeWagon} /></group>
            {abandoned ? <AbandonedRoad position={[-25, 0, 0]} /> : <Banner position={[-21, 0, -10]} color="#8e4052" height={6} />}
        </>}
        {bedside && <Particles count={75} snow color="#eef3fa" size={0.23} speed={.6} />}
        {!bedside && <Spindrift centre={[-22, 0, -12]} area={120} count={150} pace={10} />}
    </group>;
}

const wallPass = () => buildWallPass(false), breachedPass = () => buildWallPass(true);

export function GreatWallField({ victory = false, retreat = false }: { victory?: boolean; retreat?: boolean }) {
    return <group>
        <group position={[0, 0, victory || retreat ? 0 : -18]}>
            <Building build={victory ? breachedPass : wallPass} courses={WALL_BRICK} />
            <mesh position={[0, 10.6, -51.76]}>
                <planeGeometry args={[7.5, 1.7]} />
                <meshStandardMaterial map={passName()} roughness={.6} userData={{ grain: 'none' }} />
            </mesh>
            <Banner position={[-11, 13.2, -53.6]} height={6.4} color={victory ? PALETTE.crimson : '#466c8c'} />
            <Banner position={[11, 13.2, -53.6]} height={6.4} color={victory ? PALETTE.crimson : '#466c8c'} />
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

const castle = () => buildCastle(false), fallenCastle = () => buildCastle(true);
const steppeCitadel = () => buildSteppeCitadel(false), fallenSteppeCitadel = () => buildSteppeCitadel(true);

const steppeTrees = (() => {
    const rand = mulberry32(224);
    return [[-46, 5], [-37, -40], [39, -23], [18, 53], [-38, 74], [38, -90]].flatMap(([cx, cz]) => Array.from({ length: 6 }, (): Planted => (
        { at: [cx + (rand() - 0.5) * 12, 0, cz + (rand() - 0.5) * 11], tall: 6 + rand() * 6, species: rand() < .6 ? 'poplar' : 'oak', leaf: '#6f7f4c' })));
})();

function Crag({ colour }: { colour: string }) {
    const rock = useMemo(buildCrag, []);
    useLayoutEffect(() => () => rock.dispose(), [rock]);
    return <mesh geometry={rock} position={[0, 0, -62]} castShadow receiveShadow>
        <meshStandardMaterial color={colour} roughness={1} userData={{ grain: 'ground' }} />
    </mesh>;
}

export function AnatoliaField({ id }: { id: string }) {
    const sword = id === 'succession-golden-by-sword' || id === 'unified-succession-by-sword';
    const steppe = id === 'revolt-battle' || sword;
    const broken = id === 'europe-opens' || id === 'western-campaign' || sword;
    const build = steppe ? broken ? fallenSteppeCitadel : steppeCitadel : broken ? fallenCastle : castle;
    const battle = id === 'revolt-battle' || id === 'gates-battle', camp = id === 'straits-camp' || id === 'franks-letter';
    return <group>
        <group position={[0, 0, battle ? -36 : 0]}>
            <Crag colour={steppe ? '#a5835e' : '#9d9280'} />
            <Building build={build} at={[0, 0, -62]} courses={steppe ? MUD_BRICK : CASTLE_STONE} />
            <Banner position={[-8.9, 19.6, -43.6]} height={6} color={broken ? '#94465c' : steppe ? '#746091' : '#477459'} />
        </group>
        {!steppe && <Strait ships={broken || camp || id === 'gates-battle'} />}
        {camp && <StraitsCamp />}
        <Wood trees={steppeTrees} />
        {id === 'west-march' && <TimurColumn coastal />}
        {id === 'west-defeat' && <><Aftermath /><AbandonedRoad position={[-46, 0, 22]} /></>}
        {broken && steppe && <><AbandonedRoad position={[0, 0, -26]} /><TimurColumn coastal /></>}
        {battle && <Tents position={[-65, 0, 54]} count={4} color="#b8a590" />}
        <Particles count={105} color="#dcc18d" size={0.18} />
    </group>;
}
