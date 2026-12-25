import type { Beat, CharacterOutfit, EnvironmentId, Vec3 } from '../types';
import { streets } from '../walk/streets';
import type { Decision } from '../store';

export type Trade = 'scribe'|'radio'|'wire'|'bread'|'press'|'rail'|'clerk'|'clinic'|'network'|'water';
export interface Site {
    world: EnvironmentId;
    at: Vec3;
    scale: number;
    outfit: CharacterOutfit;
    trade: Trade;
    cloth: string;
    refuge: string[];
    loss: string[];
    turn?: number;
    arrival?: Vec3;
}

// Positions are on the same streets used by the walking scenes. The local
// inspection stage is twelve units across, facing +Z before rotation.
export const sites: Record<string, Site> = {
    'us-independence': {world:'philadelphia',at:[0,.16,23],scale:1.24,arrival:[-6,.15,18],outfit:'statesman',trade:'press',cloth:'#234757',
        refuge:['united-states','confederated-states','republic-alone'],loss:['british-victory','british-victory-yorktown']},
    'russian-empire': {world:'senate-1825',at:[9.2,.32,16.3],scale:.62,arrival:[4,.32,12],outfit:'frock-coat',trade:'clerk',cloth:'#406a5b',
        refuge:['charter'],loss:['suppression','swords','long-night']},
    'lenin-revolution': {world:'petrograd-1917',at:[0,.24,15.8],scale:.945,arrival:[-5.2,.24,12.2],outfit:'suit',trade:'rail',cloth:'#9b673b',
        refuge:['coalition','assembly'],loss:['brittle']},
    'ussr-collapse': {world:'union-square-1991',at:[0,.14,3.5],scale:.77,arrival:[-5.2,.14,5.2],outfit:'suit',trade:'rail',cloth:'#5d7087',
        refuge:['compact','protected'],loss:['fragmented','authority','committee']},
    'hitler-rise': {world:'munich-1923',at:[0,.16,8],scale:1.1,arrival:[-5,.16,0],outfit:'homburg',trade:'press',cloth:'#61625a',
        refuge:['republic-endures','republic-defended','republic-strike'],loss:['downfall','himmler-reich','beer-hall','beer-hall-open']},
    'world-war-1': {world:'sarajevo-1914',at:[-24,.24,-22],turn:Math.PI,scale:.65,arrival:[-20,.22,-23],outfit:'suit',trade:'clerk',cloth:'#885044',
        refuge:['long-peace','long-peace-belgrade'],loss:['total-defeat','war-of-1917']},
    'korea-destiny': {world:'seoul-1945',at:[0,.2,21],scale:.85,arrival:[-5,.2,19],outfit:'suit',trade:'clerk',cloth:'#387577',
        refuge:['neutral-korea','blue-korea'],loss:['atomic-war']},
    'cold-war': {world:'berlin-1948',at:[0,.2,16],scale:.59,arrival:[5,.2,11],outfit:'frock-coat',trade:'bread',cloth:'#88584a',
        refuge:['wall-falls'],loss:['nuclear-war','nuclear-war-1983','nuclear-war-b59','soviet-victory','soviet-victory-berlin','soviet-victory-cuba','soviet-victory-convoy']},
    'covid-pandemic': {world:'covid-hospital',at:[0,.24,7],scale:1.17,arrival:[-5,.24,4],outfit:'scrubs',trade:'clinic',cloth:'#347d85',
        refuge:['contained','the-fourth-case','peoples-vaccine','careful-country','open-door'],loss:['long-plague']},
    'ai-revolution': {world:'ai-campus',at:[0,.24,35],scale:1.37,arrival:[6,.23,35],outfit:'casual',trade:'network',cloth:'#74477c',
        refuge:['partnership','careful-peace','candle','one-night'],loss:['paperclip','flash-war','disconnect']},
    'future-earth': {world:'earth-2100',at:[0,.25,28],scale:1.18,arrival:[-6,.23,21],outfit:'jumpsuit',trade:'water',cloth:'#20828c',
        refuge:['among-the-stars','garden-of-minds','the-long-watch'],loss:['silent-earth','silent-earth-coup','silent-earth-mars']},
    'world-war-2': {world:'london-1940', at:[16,.14,20],scale:1.55,outfit:'suit',trade:'radio',cloth:'#486979',arrival:[10,.13,14],
        refuge:['no-appeasement','allied-victory','generals-peace'],loss:['nazi-europe','d-day-fails']},
    'lincoln-era': {world:'springfield', at:[0,.16,16],scale:1.34,outfit:'frock-coat',trade:'wire',cloth:'#475659',arrival:[-6,.15,9],
        refuge:['lincoln-survives','lincoln-survives-grant','union-restored','peaceful-abolition'],loss:['confederacy-wins','confederacy-antietam','confederacy-peaceful']},
    'french-revolution': {world:'paris-1789',at:[0,.15,16],scale:.62,outfit:'statesman',trade:'bread',cloth:'#7d392d',arrival:[-5,.14,11],
        refuge:['constitutional-monarchy','girondist-victory','girondist-victory-danton','directory-republic'],loss:['robespierre-eternal','old-regime','old-regime-valmy','old-regime-marengo']},
    'timur-legacy': {world:'samarkand-day', at:[0,.12,16], scale:.51, outfit:'scholar', trade:'scribe', cloth:'#b04439',
        arrival:[4,.15,9], refuge:['unified-succession'], loss:['historical-fragmentation']},
};

/** Spots chosen by hand where the choice's own camera would put the witness on top of something. */
const spots:Partial<Record<string,{at:Vec3;turn:number;scale:number}>>={
    mandate:{at:[-5.4,.2,-11.5],turn:0,scale:.8},'plural-rights':{at:[-5,.2,-1.6],turn:.22,scale:.8},'party-rights':{at:[7.4,.2,-14.5],turn:0,scale:.7},'election-rights':{at:[-5,.2,-1.6],turn:.22,scale:.8},
    logistics:{at:[-4,.05,4],turn:.2,scale:.8},distribution:{at:[-4,.05,4],turn:.2,scale:.8},settlement:{at:[4.6,.05,4],turn:-.2,scale:.8},safety:{at:[4.6,.05,4],turn:-.2,scale:.8},
    'night-choice':{at:[4.2,.05,-9.4],turn:.1,scale:.72},'morning-choice':{at:[-6,.05,33],turn:0,scale:.8},
    'door-choice':{at:[1.7,.05,7.4],turn:0,scale:1.5},
    'declaration-choice':{at:[7.4,.1,3.6],turn:-.3,scale:.86},'convention-choice':{at:[7.4,.1,3.6],turn:-.3,scale:.86},
    'note-choice':{at:[-4,.2,4.2],turn:.1,scale:.85},negotiation:{at:[-4,.2,4.2],turn:.1,scale:.85},'dusk-choice':{at:[-3.4,.23,12.6],turn:.1,scale:.62},
};

for(const id of ['khan-crisis','khan-crisis-pir','khan-crisis-council'])spots[id]={at:[5,.1,51.5],turn:.2,scale:.51};
spots['papers-choice']={at:[-3,.2,4.6],turn:.1,scale:.85};
spots['crafts-choice']={at:[2.2,2.7,-5.4],turn:.5,scale:.69};
spots['prince-choice']={at:[4.4,.1,50.6],turn:.3,scale:.51};
spots['franks-letter']={at:[31.4,.06,18.6],turn:-.1,scale:.51};
spots['boy-question']={at:[3.6,10,-1.4],turn:.5,scale:.69};
spots['telegraph-choice']={at:[4.6,.01,4.6],turn:-.2,scale:.8};
spots['vikzhel-choice']={at:[4.6,.01,4.6],turn:-.2,scale:.8};
spots['otrar-choice']={at:[6,.05,8],turn:.1,scale:.51};

/** Decisions the witness has no part in: in studies, courts and tents where nobody would let them in, on the front, before the Tsar, in Siberia and in the bunker of 1983. */
export const alone=new Set(['sheet-choice','letters-choice','south-choice','south-choice-kept','irkutsk-choice','promise-choice','james-choice','petrov-choice','last-call','reunion-choice','b59-choice','b59-last','elser-round','elser-clock','elser-border',
    'london-talks','paris-choice','crisis-choice','zimmermann-choice','armistice-choice','trial','republic-test','decree-choice','valkyrie-choice','incheon-choice','nuke-choice',
    'fugitives-choice','post-friend-choice','flight-choice','post-choice','jersey-choice','jersey-treaty','baltimore-choice','night-choice','day-choice',
    'ballot-choice','bloc-choice','warning-choice','last-boat-choice','larue-choice','boy-choice',
    'seats-choice','elbe-choice','tokio-choice','bornholmer-choice','wreck-choice','strike-choice','last-edition',
    'vaccine-choice','line-choice','mercury-choice','trains-choice','truce-choice','terms-choice',
    'gate-choice','lift-choice','town-choice','lane-choice','window-choice']);
/** Nobody at home hears of it: the player is the witness himself, or the decision stays secret in a submarine and in a dark hall. */
export const himself=new Set(['reunion-choice','ballot-choice','bloc-choice','warning-choice','last-boat-choice','boy-choice','seats-choice','elbe-choice','tokio-choice','bornholmer-choice','wreck-choice','strike-choice','last-edition','b59-choice','b59-last','elser-round','elser-clock','elser-border']);

/** Karl never leaves Berlin: he hears of every later decision in front of his own shop, in the street that the Wall cut in two. */
const BERLIN:Partial<Site>={world:'berlin-1962',at:[0,.1,0],scale:.9};
const BERLIN_HEARS=new Set(['cuba-choice','black-saturday','luna-choice','reykjavik-choice']);
/** Decisions after which no wall runs through his street: the one of 1948, and those of the Berlin that the West gave up. */
const UNDIVIDED=new Set(['berlin-choice','seats-choice','elbe-choice']);
/** The witness's own street by now. */
export function homeOf(chapter:string,beat:string|null,decisions:Decision[]):Site{
    const site=sites[chapter], last=decisions[decisions.length-1]?.beatId;
    const later=chapter==='cold-war' && (last!==undefined && !UNDIVIDED.has(last) || BERLIN_HEARS.has(beat??''));
    return later?{...site,...BERLIN}:site;
}

const LATE=new Set(['petrov-choice','last-call','reykjavik-choice']);
/** Karl is a young baker in 1948, fifty when the Wall stands, and an old man in the eighties. */
export function witnessOf(chapter:string,site:Site,about:string):string{
    return site.world==='berlin-1962' ? LATE.has(about)?'karl-1986':'karl-1962' : 'local-'+sites[chapter].world;
}

/** Decisions taken where the witness could never stand. The film cuts to their own street, where the news arrives. */
const AT_HOME=new Set([...BERLIN_HEARS,'sumter-choice','buyout-choice','emancipation-choice','fords-choice','valley-forge-choice',
    'varennes-choice','kings-trial','terror-choice','brumaire-choice','schlieffen-choice','hindenburg-choice','yalu-choice',
    'cabinet-1940','battle-of-britain','midway-choice','dday-choice','dday-choice-b','lockdown-choice','wave-choice','jobs-choice',
    'file-choice','oath-choice','list-choice','fleet-choice','copy-choice']);

/** The witness comes to where the decision is made. Away from their own street, they stand where that scene's camera looks. */
export function meeting(site:Site,beat:Beat|null|undefined):{ground:Site;away:boolean}{
    if(beat?.kind!=='choice' || site.trade==='scribe' && !spots[beat.id] || beat.environment===site.world && !spots[beat.id] || AT_HOME.has(beat.id))return {ground:site,away:false};
    const by=spots[beat.id];
    const {position:[x,,z],target:[u,,v]}=beat.camera;
    const dx=u-x, dz=v-z, reach=Math.hypot(dx,dz);
    const scale=by?.scale ?? Math.min(1.1,Math.max(.5,reach/15));
    const floor=streets[beat.environment]?.zone.start[1] ?? .2;
    const at:Vec3=by?.at ?? [x+dx/reach*15*scale, floor, z+dz/reach*15*scale];
    return {away:true,ground:{...site,world:beat.environment,at,scale,turn:by?.turn ?? Math.atan2(-dx,-dz)}};
}

export const noteId=(beat:string,option:string)=>'source/'+beat+'/'+option;

// Consequences for this person's workplace, independent of the historical
// badge. An unlisted order keeps the normal shift, with reduced stock.
type Access={open:string[];closed:string[]};
const berlin:Access={open:['airlift','quarantine','secret-deal','hold-fire','false-alarm','take-back','grand-bargain','b59-refuse','b59-wait','b59-stop','elbe-lift','open-for-all','loudest-first'],closed:['elbe-obey','withdraw','airstrike','strike','retaliate','confirm-launch','b59-fire']};
const workplaces:Partial<Record<EnvironmentId,Access>>={
    'samarkand-day':{open:['consolidate','shahrukh','council-rule','negotiate','arc','school'],closed:['crush','wait']},
    'london-1940':{open:['resist','fight-on','radar-defense','ambush','go','lose-list','sail-west','hold-fire','free-vote'],closed:['negotiate','vengeance','caution','delay','hand-list','lie-at-anchor','strike-on','army-state']},
    springfield:{open:['buyout-plan','gradual','sign','hold-ridge','grant-escort'],closed:['immediate','let-go','delay','go']},
    'paris-1789':{open:['parley','restore','exile','danton','refuse'],closed:['let-pass','execute','purge']},
    philadelphia:{open:['declare','dominion','steuben','equal-alliance','constitution'],closed:['raid','protectorate']},
    'senate-1825':{open:['charter','strike','crowd','march'],closed:['suppression','wait']},
    'petrograd-1917':{open:['ledger','plural','protect'],closed:['defer','party','censor','dissolve','delay']},
    'union-square-1991':{open:['consent','joint','rights','sovereign','coordination','stand','crews','strike','by-hand','first-paper','copy-filed','copy-told'],closed:['pressure','defer','record','rival','give-way','silence','flour-stays','copy-burnt']},
    'munich-1923':{open:['arrest-leaders','full-term','public-works','refuse','two-charges'],closed:['let-pass','lenient','appoint','decree-rule','sign','one-charge']},
    'sarajevo-1914':{open:['speed-away','halt-in-belgrade','wheel','cancel','accept','quiet-word','votes-for-all','stop-trains','meet-regent'],closed:['reverse','blank-cheque','send','refuse','open-demand','let-them-roll','let-conrad-march']},
    'seoul-1945':{open:['trusteeship','inchon','halt','fire-macarthur','on-air','give-place','everyone-in','take-everybody'],closed:['attack','nukes','break-off','take-some']},
    'berlin-1948':berlin,'berlin-1962':berlin,
    'covid-hospital':{open:['warn','trace','waive','brake'],closed:['silence','open','wait']},
    'ai-campus':{open:['talk','ubi','rights'],closed:['shutdown','ban','weapon']},
    'earth-2100':{open:['unify','recognize','preserve','join'],closed:['strike','blockade','consume']},
};

export function streetState(site:Site, flags:string[], decisions:Decision[], ending?:string){
    const route=decisions[decisions.length-1]?.optionId??'';
    const has=(...keys:string[])=>keys.some(k=>flags.includes(k));
    const access=workplaces[site.world];
    const closed=ending ? site.loss.includes(ending) : !!access?.closed.includes(route);
    const open=ending ? site.refuge.includes(ending) && !(site.trade==='wire' && has('delayed')) :
        !!access?.open.includes(route);
    const fate=closed?'loss':open?'safe':'cost';
    const west=has('path-west');
    const heir=has('heir-pir')?1:has('heir-shahrukh')?2:has('heir-council')?3:0;
    const caravan=site.trade==='scribe' && has('path-west','path-east') && !closed;
    return {fate,route,closed,open,west,heir,caravan};
}
