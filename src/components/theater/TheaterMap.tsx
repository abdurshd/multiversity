import { memo, useId, useLayoutEffect, useMemo, useRef, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import type { CampaignState } from '../../simulation/campaignTypes';
import type { BattleConfig, BattleSide } from '../../experience/types';
import { plateFor, type Point } from './atlas';
import { arrange, speculative, type Marker } from './markers';
import { Landscape } from './Landscape';
import './map.css';

const translate = ([x,y]:Point) => 'translate('+x+' '+y+')';
function Flare({ at }: { at:Point }) {
    return <g transform={translate(at)}>
        <circle className="mv-theater-flare" r="22" stroke="#fff1af" strokeWidth="4" fill="#db472d"/>
        <path d="M0-18L4-6 15-10 8 0 16 11 4 7 0 18 -4 7 -16 11 -8 0 -15-10 -4-6Z" fill="#ffbf38" stroke="#932b1f" strokeWidth="2"/>
        <circle r="5" fill="#fffde1"/>
    </g>;
}

function March({ marker, id, military, battle }: { marker:Marker; id:string; military:boolean; battle:boolean }) {
    const { at:[x,y], origin:[ox,oy], to:[tx,ty], color, count }=marker;
    const a=Math.atan2(ty-oy,tx-ox);
    const path='M'+ox+' '+oy+' Q'+((ox+tx)/2+10*Math.sin(a))+' '+((oy+ty)/2-10*Math.cos(a))+' '+tx+' '+ty;
    const rows=battle?9:Math.min(8,count/10);
    return <g>
        <defs>
            <marker id={id+'tip'} viewBox="0 0 12 12" refX="10" refY="6" markerWidth="5" markerHeight="5" orient="auto">
                <path d="M1 1L11 6 1 11 3 6Z" fill={color} stroke="#152534"/>
            </marker>
            <g id={id+'rank'}>
                {Array.from({length:10},(_,i)=><g key={i} transform={'translate('+((i-4.5)*7.5+(i<5?-4:4))+' 0)'}>
                    <path d="M-1.6 0v-3h3.2v3M-2.7-3v-4h5.4v4Z" stroke="#111e24" strokeWidth="1.1" fill={color}/>
                    <circle cy="-9" r="2.35" fill="#fbe1ad" stroke="#202832"/><path d="M-3-10h6" stroke="#1b2532" strokeWidth="2.5"/>
                </g>)}
            </g>
        </defs>
        <path d={'M'+x+' '+y+'L'+ox+' '+oy} stroke="#152534" strokeWidth="4"/>
        <path d={path} fill="none" stroke="#0f2430" strokeWidth="8" opacity=".82"/>
        <path className="mv-theater-arrow" d={path} fill="none" stroke={color} strokeWidth="4.5" strokeDasharray="11 5" markerEnd={'url(#'+id+'tip)'}/>
        <circle cx={ox} cy={oy} r="7" stroke="#132231" strokeWidth="3" fill={color}/>
        <circle cx={ox} cy={oy} r="3" fill="#fff6da"/>
        <g transform={'translate('+x+' '+y+') scale(.72)'}>
            {military && count>0 ? <g className="mv-theater-march" style={{'--march-x':Math.cos(a)*4+'px','--march-y':Math.sin(a)*4+'px'} as CSSProperties}>
                <ellipse cy="9" rx="48" ry="25" fill="#0c2532" opacity=".3"/>
                {Array.from({length:rows},(_,j)=><use key={j} href={'#'+id+'rank'} y={j*6-rows*3+9} x={(j-rows/2)*1.4}/>)}
                <path d="M-1 22V-44" stroke="#132432" strokeWidth="3"/>
                <path d="M0-44Q13-49 32-42L27-35 33-27Q16-33 0-28Z" fill={color} stroke="#162734" strokeWidth="1.8"/>
                <rect x="-24" y="23" width="48" height="22" rx="5" fill="#102331" stroke={color} strokeWidth="2"/>
                <text y="40" textAnchor="middle" fill="#fff7d5" fontSize="19" fontWeight="bold">{count}</text>
            </g> : <circle r="9" fill={color} stroke="#fcf1d7" strokeWidth="3"/>}
        </g>
    </g>;
}

interface Props {
    chapter:string;
    state?:CampaignState;
    battle?:BattleConfig;
    colors?:Record<BattleSide,string>;
}

export const TheaterMap=memo(function TheaterMap({ chapter,state,battle,colors }:Props) {
    const {t}=useTranslation('components-simulation');
    const id=useId().replace(/[^a-zA-Z0-9]/g,'');
    const scroll=useRef<HTMLDivElement>(null);
    const plate=useMemo(()=>plateFor(chapter,battle?.id),[chapter,battle?.id]);
    const {towns,focus,space}=plate;
    const names=Object.fromEntries(Object.keys(towns).map(k=>[k,t('nodes.'+k)]));
    const {markers,labels}=arrange(plate,names,battle,colors,state);
    const military=!!battle || !['future-earth','covid-pandemic','ai-revolution','ussr-collapse','hitler-rise'].includes(chapter);
    const modern=['covid-pandemic','ai-revolution','ussr-collapse','cold-war'].includes(chapter);
    const origin=focus[0]/10+'% '+focus[1]/6+'%';
    useLayoutEffect(()=>{
        const el=scroll.current;
        if(!el)return;
        const center=()=>{
            const scale=Math.min(el.scrollWidth/1000,el.scrollHeight/600);
            const left=(el.scrollWidth-1000*scale)/2+focus[0]*scale;
            const top=(el.scrollHeight-600*scale)/2+focus[1]*scale;
            el.scrollLeft=left-el.clientWidth/2;
            el.scrollTop=top-el.clientHeight/2;
            el.style.setProperty('--pin',left+'px '+top+'px');
        };
        center();
        const observer=new ResizeObserver(center);
        observer.observe(el);
        return ()=>observer.disconnect();
    },[focus]);
    const hot=state?.fronts.filter(f=>towns[f.from] && towns[f.to]).sort((a,b)=>b.tension-a.tension)[0];
    const front=markers[0];
    const angle=front?Math.atan2(front.to[1]-front.origin[1],front.to[0]-front.origin[0])*180/Math.PI:0;
    return <div className="mv-theater">
        <div ref={scroll} className="mv-theater-scroll" tabIndex={0}>
            <svg className="mv-theater-sheet" viewBox="0 0 1000 600" style={{transformOrigin:'var(--pin, '+origin+')'}} role="img" aria-label={battle?.name??t('theaters.'+chapter+'.name')}>
                <Landscape id={id} plate={plate}/>
                <defs>
                    <radialGradient id={id+'wash'}>
                        <stop stopColor="white" offset="0" /><stop stopColor="white" stopOpacity=".65" offset=".55" />
                        <stop stopColor="white" stopOpacity="0" offset="1" />
                    </radialGradient>
                    <mask id={id+'zone'}><ellipse cx="0" cy="0" rx="252" ry="148" fill={'url(#'+id+'wash)'} /></mask>
                    <g id={id+'town'} stroke="#392c23" strokeWidth="1.4">
                        <ellipse cy="3" rx="16" ry="5" fill="#42301e" opacity=".5"/>
                        <path d="M-12 3V-7H-6V-14H5V-5H12V3Z" fill="#fff1bf"/>
                        {modern?<path d="M-4 3V-21H4V3M6 3V-13H11V3" fill="#5f8792"/>:chapter==='timur-legacy'?
                            <path d="M-7-12Q-10-19 0-25Q9-19 6-12ZM-13-6V-17H-10V-6" fill="#158986"/>:
                            <path d="M-15-6L-9-13 -4-6ZM-8-13L0-22 8-13ZM3-5L8-10 14-5Z" fill="#b54d29"/>}
                        <path d="M-2 2V-5H2V2M-10-2h2m15 0h2" fill="#4a3731"/>
                    </g>
                </defs>
                {!space && <g clipPath={'url(#'+id+'clip)'}>
                    {(state?.nodes??[]).map(n=>towns[n.id] && <g key={n.id} transform={translate(towns[n.id])}>
                        {[1,.76,.53].map(k=><circle key={k} r={k*(54+95*n.control)} opacity={.05+n.control*.15} fill={state?.factions[n.faction]}/>)}
                    </g>)}
                    {battle && <g transform={translate(focus)+' rotate('+angle+')'} mask={'url(#'+id+'zone)'}>
                        {markers.map((m,i)=><rect key={i} x={i===0?-252:0} y="-148" width="252" height="296" fill={m.color} opacity=".53"/>)}
                    </g>}
                </g>}
                {state?.fronts.map(f=>{
                    const a=towns[f.from], b=towns[f.to];
                    return a && b && <line key={f.id} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={f===hot?'#94281b':'#372a1f'} strokeWidth={1+3*f.tension} strokeDasharray="6 4" opacity=".77"/>;
                })}
                {battle?.id==='pusan' && <g fill="none">
                    <path d="M564 470Q561 446 576 416L569 391Q581 367 602 369L641 375" stroke="#311b1c" strokeWidth="6"/>
                    <path d="M564 470Q561 446 576 416L569 391Q581 367 602 369L641 375" stroke="#fff1c8" strokeWidth="3" strokeDasharray="8 5"/>
                    <path d="M590 327Q592 351 603 366" stroke="#19262c" strokeWidth="8"/>
                    <path className="mv-theater-arrow" d="M590 327Q592 351 603 366" stroke={markers[1]?.color} strokeWidth="4" strokeDasharray="11 5" markerEnd={'url(#'+id+'1tip)'}/>
                </g>}
                {battle && battle.id!=='pusan' && <g transform={translate(focus)+' rotate('+angle+')'}>
                    <path d="M-5-75L5-52 -4-32 0 0 8 28 -4 49 5 75" stroke="#311b1c" strokeWidth="5" fill="none"/>
                    <path d="M-5-75L5-52 -4-32 0 0 8 28 -4 49 5 75" stroke="#fff1c8" strokeWidth="2.5" strokeDasharray="8 5" fill="none"/>
                </g>}
                {labels.map(({key,point,at,w})=><g key={key}>
                    <path d={'M'+point.join(' ')+'L'+at.join(' ')} stroke="#18292e" strokeWidth="1.6"/>
                    {space?<circle cx={point[0]} cy={point[1]} r="13" fill={key==='mars'?'#d2683c':'#80c7ee'} stroke="#fff1d2"/>:<use href={'#'+id+'town'} x={point[0]} y={point[1]}/>}
                    <g transform={translate(at)}>
                        <rect x={-w/2} y="-12" width={w} height="24" rx="4" fill="#112735" stroke="#f9dda5"/>
                        <text textAnchor="middle" y="5" fill="#fff4d8" fontWeight="600" fontSize="14">{names[key]}</text>
                    </g>
                </g>)}
                {markers.map((m,i)=><March marker={m} key={i} id={id+i} military={military} battle={!!battle}/>)}
                {battle ? <g transform={translate(focus)+' scale(.55)'}><Flare at={[0,0]}/></g> : military && hot && <Flare at={[(towns[hot.from][0]+towns[hot.to][0])/2,(towns[hot.from][1]+towns[hot.to][1])/2]}/>}
                <g transform="translate(55 66)" stroke="#102634" strokeWidth="2">
                    <circle r="31" fill="#132f3d" stroke="#e9d39b"/>
                    <path d="M0-40L7-7 29 0 7 7 0 28 -7 7 -29 0 -7-7Z" fill="#faeac3"/>
                    <path d="M0-40L7-7 0 0Z" fill="#ca532c" stroke="none"/>
                </g>
                <rect x="7" y="7" width="986" height="586" stroke="#fff2bf" fill="none" opacity=".65"/>
            </svg>
        </div>
        <div className="mv-theater-legend">{t(battle && speculative.has(battle.id)?'atlas.imagined':military?'atlas.legend':'atlas.routes')}</div>
    </div>;
});
