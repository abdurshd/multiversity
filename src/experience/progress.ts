import type { Checkpoint, Decision } from './store';
import type { StatKey } from './types';

// A session-only copy also works in a storage-denied webview or at quota.
const fallback = new Map<string,string|null>();
export function readLocal(key:string):unknown {
    let raw = fallback.get(key);
    try {
        if (raw===undefined) raw=window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
    } catch { return null; }
}

export function writeLocal(key:string,value:unknown) {
    const raw = value===null ? null : JSON.stringify(value);
    try {
        if (raw===null) window.localStorage.removeItem(key);
        else window.localStorage.setItem(key,raw);
        fallback.delete(key);
    } catch { fallback.set(key,raw); }
}

export function readDiscovered(chapter:string):string[] {
    const ids=readLocal('mv:worlds:'+chapter);
    return Array.isArray(ids)?ids.filter((id):id is string=>typeof id==='string'):[];
}

export interface SavedRun {
    at:number;
    beatId:string;
    previousBeatId:string;
    narrationIndex:number;
    dispatchPending:boolean;
    stats:Record<StatKey,number>;
    flags:string[];
    decisions:Decision[];
    checkpoints:Checkpoint[];
    visitedHotspots:string[];
}

const record = (v:unknown):v is Record<string,unknown> => !!v && typeof v==='object' && !Array.isArray(v);
const strings = (v:unknown):v is string[] => Array.isArray(v) && v.every(i=>typeof i==='string');
function snapshot(v:unknown) {
    if (!record(v)||typeof v.beatId!=='string'||!strings(v.flags)||!strings(v.visitedHotspots)) return false;
    const stats=v.stats;
    return record(stats)&&['chaos','strength','freedom','diplomacy'].every(k=>Number.isFinite(stats[k]));
}

export const runKey=(chapter:string)=>'mv:run:1:'+chapter;
export function readRun(chapter:string):SavedRun|null {
    const v=readLocal(runKey(chapter));
    if(!record(v)||!snapshot(v)||!Number.isFinite(v.at)||!Number.isInteger(v.narrationIndex)||
        typeof v.previousBeatId!=='string'||typeof v.dispatchPending!=='boolean') return null;
    if(!Array.isArray(v.decisions)||!v.decisions.every(d=>record(d)&&typeof d.beatId==='string'&&typeof d.optionId==='string'))return null;
    if(!Array.isArray(v.checkpoints)||!v.checkpoints.every(c=>record(c)&&snapshot(c)&&Number.isInteger(c.decisions)))return null;
    return v as unknown as SavedRun;
}

// One road through each episode, from the length of its lines, walks, rides and battles.
const minutes:Record<string,string> = {
    'timur-legacy':'14–20','russian-empire':'10–15','lenin-revolution':'8–14','ussr-collapse':'8–14',
    'us-independence':'15–25','french-revolution':'12–22','lincoln-era':'14–24','world-war-1':'14–28',
    'world-war-2':'12–30','cold-war':'15–35','korea-destiny':'15–35','hitler-rise':'15–35',
    'ai-revolution':'15–22','future-earth':'13–22','covid-pandemic':'14–20',
};
export function playInfo(id:string) {
    const run=readRun(id);
    return { duration:minutes[id], finished:readDiscovered(id).length>0, saved:!!run, at:run?.at??0,
        href:'/experience/'+id+'?play=1' };
}
