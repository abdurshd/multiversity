/* CPU regression: actual store/model/localizer; not a browser or GPU play-test. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }, fileName: filename }).outputText, filename);
const { russianEmpireScript: script, makeRussianEmpireScript } = require('../src/experience/scripts/russianEmpire.ts');
const { useExperience } = require('../src/experience/store.ts');
const { localizeScript } = require('../src/experience/localizeScript.ts');
const { PROPOSALS, newNegotiation, propose, negotiationOutcome } = require('../src/experience/russia/negotiation.ts');
const { RUSSIA_TEXT } = require('../src/experience/russia/text.ts');
let assertions=0;
const check=(condition,label)=>{ assert.ok(condition,label); assertions++; };
const state=()=>useExperience.getState();
const paths=[];
function enumerate(s,path=[]) {
    check(s.seals>=0 && s.seals<=5,'Budget stays bounded');
    check(s.choices.length===s.round,'One article per round');
    if(s.round===3){ paths.push({path,outcome:negotiationOutcome(s)}); return; }
    check(negotiationOutcome(s)===null,'Cannot resolve incomplete accord');
    for(let option=0;option<2;option++) {
        const before=JSON.stringify(s);
        const next=propose(s,s.round,option);
        check(JSON.stringify(s)===before,'Input not mutated');
        if(PROPOSALS[s.round][option].cost>s.seals) check(next===s,'Unaffordable article rejected');
        else {
            check(next.round===s.round+1,'Article progresses once');
            check(propose(next,s.round,option)===next,'Stale double-click rejected');
            enumerate(next,[...path,option]);
        }
    }
}
enumerate(newNegotiation());
check(paths.length===7,'All seven affordable packages');
check(new Set(paths.map(p=>p.outcome)).size===3,'All three outcomes reachable');
check(propose(newNegotiation(),-1,0).round===0,'Invalid round ignored');
check(propose(newNegotiation(),0,9).round===0,'Invalid choice ignored');
const allBeats=new Set();
function cinematic(skip) {
    while(state().phase==='cinematic') {
        allBeats.add(state().beatId);
        if(skip) state().skipCinematic(); else state().advanceNarration();
    }
}
for(const lang of ['en','uz','ko']) {
    const resources=JSON.parse(fs.readFileSync(`src/locales/${lang}/experience/russian-empire.json`,'utf8'));
    const keys=[];
    const tr=(key,{defaultValue})=>{
        const path=key.split(':')[1];keys.push(path);
        const value=path.split('.').reduce((o,k)=>o?.[k],resources);
        check(typeof value==='string'&&value.trim().length>0,`${lang} localized ${path}`);
        return value??defaultValue;
    };
    const localized=localizeScript(script,tr);
    check(JSON.stringify(localized)===JSON.stringify({...makeRussianEmpireScript(RUSSIA_TEXT[lang]), characters:undefined}),`${lang} resource script agrees with typed authoring copy`);
    check(Object.keys(RUSSIA_TEXT[lang]).length===Object.keys(RUSSIA_TEXT.en).length,`${lang} UI key parity`);
    for(const copy of Object.values(RUSSIA_TEXT[lang])) check(copy.trim().length>0,`${lang} UI nonempty`);
    for(const skip of [true,false]) for(const {path,outcome} of paths) {
        state().loadScript(localized);state().begin();cinematic(skip);
        check(state().beatId==='note-choice'&&state().phase==='choice','The night before ends in the first choice');allBeats.add('note-choice');
        const first=localized.beats['note-choice'].options[skip?0:1];state().choose(first.effects,first.flags,first.next,first.id);cinematic(skip);
        check(state().beatId==='square','Intro reaches square');allBeats.add('square');
        for(const h of localized.beats.square.hotspots) {
            state().visitHotspot(h.id);state().visitHotspot(h.id);state().openHotspot(h.id);
            check(state().activeHotspotId===h.id,'Evidence opens');
            state().openHotspot(null);check(state().activeHotspotId===null,'Evidence closes');
        }
        check(state().visitedHotspots.length===4,'Visits deduplicate');
        state().choose(undefined,undefined,'negotiation');allBeats.add('negotiation');
        let deal=newNegotiation();path.forEach((option,round)=>{deal=propose(deal,round,option);});
        check(negotiationOutcome(deal)===outcome,'Replay package deterministic');
        const option=localized.beats.negotiation.options.find(o=>o.id===outcome);
        check(!!option,'Outcome has graph option');state().choose(option.effects,option.flags,option.next);cinematic(skip);
        if(outcome==='suppression') {
            check(state().beatId==='pistol-choice','Failed talks lead to the general');
            state().reset();continue;
        }
        check(state().phase==='ride','An agreement in the capital still has to reach the south');
        check(state().flags.includes(`russia:${outcome}`),'Consequences recorded');
        state().reset();check(state().phase==='loading'&&state().flags.length===0&&state().visitedHotspots.length===0,'Replay reset clean');
    }
}
// every road through the day after the talks fail, walked in the real store
const endingsMet=new Map();
function walk(picks) {
    state().loadScript(script);state().begin();
    const used=[];let steps=0;
    for(let step=0;step<140&&state().phase!=='ending';step++) {
        const beat=script.beats[state().beatId];allBeats.add(beat.id);
        if(beat.kind==='cinematic') { state().advanceNarration();continue; }
        if(beat.kind!=='cinematic') steps++;
        if(beat.kind==='ride') { state().arrive(used.length%2?'early':'late');state().advanceNarration();continue; }
        if(beat.kind==='explore') { if(picks.at(-1)%2) state().addFlags((beat.deeds??[]).map(d=>d.flag).filter(Boolean)); const exit=beat.hotspots.find(h=>h.advancesTo);check(!!exit,`${beat.id} has a way on`);state().choose(undefined,undefined,exit.advancesTo);continue; }
        const option=beat.options[picks[used.length]??0];used.push({beat,option});
        if(!option) return null;
        state().choose(option.effects,option.flags,option.next,option.id);
    }
    check(steps>=7,`${picks} asks the player for at least seven things`);
    check(state().phase==='ending',`${picks} comes to an end`);allBeats.add('ending');
    const met={id:state().ending.id,used,lines:state().ending.epilogue.map(l=>l.text)};
    endingsMet.set(met.id,met);
    return met;
}
/** What the two halves of the story ask: before the night of 14 December, and after it. */
const lost=(first,{papers=0,south=1,sheet=0,irkutsk=0,letters=0}={})=>walk([...first,papers,south,sheet,irkutsk,letters]);
const kept=(first,{south=1,promise=0}={})=>walk([...first,south,promise]);
const T=RUSSIA_TEXT.en;
for(const note of [0,1]) {
    for(const [talks,end] of [[0,'charter'],[1,'truce']]) for(const south of [0,1,2]) for(const promise of [0,1]) {
        const met=kept([note,talks],{south,promise});
        check(met.id===end,`${end} still decides the ending`);
        check([T.memKiev,T.memGuns,T.memSermon].every((line,i)=>met.lines.includes(line)===(i===south)),'The epilogue remembers what the regiment did');
        check([T.memAloud,T.memTrust].every((line,i)=>met.lines.includes(line)===(i===promise)),'The epilogue remembers who heard the promise');
    }
    for(const pistol of [0,1]) {
        check((note?kept:lost)([note,2,pistol,1]).id===(note?'morning':'long-night')||!note,'The crowd holds only if the men were told');
        check((pistol?kept:lost)([note,2,pistol,2]).id===(pistol?'mercy':'letters'),'Marching back is forgiven only if the general lives');
        for(const papers of [0,1]) for(const south of [0,1,2]) for(const sheet of [0,1,2]) for(const irkutsk of [0,1]) for(const [letters,end] of [[0,'letters'],[1,'school'],[2,'suppression']]) {
            const met=lost([note,2,pistol,0],{papers,south,sheet,irkutsk,letters});
            check(met.id===end,`Siberia ends in ${end}`);
            check([T.named,T.silent,T.spoke].every((line,i)=>met.lines.includes(line)===(i===sheet)),'The epilogue remembers what was written on the sheet');
            check(met.lines.includes(T.memHidden)===(papers===0)&&met.lines.includes(T.memBurned)===(papers===1),'The epilogue remembers the papers');
            check(met.lines.includes(T.memQuarters)===(south===2),'The epilogue remembers the regiment');
        }
    }
}
check(lost([0,2,0,1],{letters:2}).id==='long-night','A crowd that was told nothing goes home');
check(lost([0,2,0,2],{letters:2}).id==='swords','Two officers pay for a square that was left in good order');
state().reset();
check(endingsMet.size===script.endings.length&&script.endings.length===9,'All nine endings reached');
const choices=Object.values(script.beats).filter(b=>b.kind==='choice');
check(choices.length===11,'Eleven choices');
// what became of a promise that was never given is nobody's history
for(const beat of choices) check(beat.options.filter(o=>o.historical).length===(beat.id==='promise-choice'?0:1),`${beat.id} marks what really happened once`);
for(const lang of ['en','uz','ko']) {
    const {notes,news}=JSON.parse(fs.readFileSync(`src/locales/${lang}/experience/russian-empire.json`,'utf8')).street;
    for(const {options} of choices) for(const {id} of options) for(const [name,copy] of [['notes',notes],['news',news]]) check(typeof copy[id]==='string'&&copy[id].trim(),`${lang} street.${name}.${id}`);
}
check(!/\b(hang(ed|ing|man)?|gallows|noose)\b/i.test(Object.values(script.beats).flatMap(b=>b.narration??[]).map(l=>l.text).join(' ')),'The execution is not described');
check(allBeats.size===Object.keys(script.beats).length,`All beats exercised in store: ${allBeats.size} of ${Object.keys(script.beats).length}`);
check(!Object.values(script.beats).some(b=>b.kind==='battle'),'No battle reskin');
check(script.endings.every(e=>!e.linkedTimelineId),'No link to legacy instant-democracy scenario');
console.log(`PASS: ${assertions} CPU assertions; ${paths.length} affordable packages × 3 languages × full/skip narration; ${allBeats.size} beats; ${endingsMet.size} endings. Browser, physical touch and 3D checks NOT included.`);
