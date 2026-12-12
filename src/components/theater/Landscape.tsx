import { memo } from 'react';
import type { Plate } from './atlas';

export const Landscape = memo(function Landscape({ plate, id }: { plate: Plate; id: string }) {
    const { coast, water, rivers, woods, relief, reference, dry, space } = plate;
    const land = coast + (water ?? '');
    const ink = (key: string) => 'url(#' + id + key + ')';
    if (space) return <>
        <rect width="1000" height="600" fill="#091627"/>
        {Array.from({ length: 270 }, (_, i) => <circle key={i} cx={(i*271)%1000} cy={(i*137)%600} r={i%3*.55+.3} fill="#b9ddff"/>)}
        {[135,240,480,620,775].map(r => <ellipse key={r} cx="80" cy="219" rx={r} ry={r*.57} stroke="#5782a4" strokeDasharray="4 7" fill="none"/>)}
    </>;
    return <>
        <defs>
            <linearGradient id={id+'sea'} x2=".35" y2="1">
                <stop stopColor="#0d3648"/><stop offset="1" stopColor="#206072"/>
            </linearGradient>
            <linearGradient id={id+'land'} x2=".15" y2="1">
                <stop stopColor={dry?'#98ac81':'#abbcad'}/><stop offset=".46" stopColor={dry?'#e1bd7f':'#a9be80'}/><stop offset="1" stopColor={dry?'#c08853':'#d7b87d'}/>
            </linearGradient>
            <pattern id={id+'grid'} width="50" height="50" patternUnits="userSpaceOnUse">
                <path d="M50 0H0V50" stroke="#fef4bd" opacity=".27" fill="none"/>
                <path d="M23 25h4m-2 -2v4" stroke="#fff" opacity=".14"/>
            </pattern>
            <pattern id={id+'grass'} width="68" height="47" patternUnits="userSpaceOnUse">
                <path fill="#775111" opacity=".085" d="M1 22l13-14 28 9-15 17ZM39 29l8-8 20 9-10 14Z"/>
                <path fill="#fff5c3" opacity=".15" d="M1 22l13-14 5 2-8 15ZM43 9l21 8-7 6-16-9Z"/>
            </pattern>
            <clipPath id={id+'clip'}><path d={land} clipRule="evenodd"/></clipPath>
            <g id={id+'peak'}>
                <path d="M-17 1L0-28 25 0 11 5Z" fill="#4a422e" opacity=".35"/>
                <path d="M-18 2L0-28 14 2 4-2 -6 3Z" fill="#796654"/>
                <path d="M-18 2L0-28 -4-7 2-9 -6 3Z" fill="#ded29f"/>
                <path d="M-8-15L0-28 7-14 0-19 -3-15 -4-18Z" fill="#fff9dc"/>
            </g>
            <g id={id+'tree'}>
                <path d="M-5 0L0-15 5 0 12 3 2 4Z" fill="#1d382b" opacity=".54"/>
                <path d="M-6 0L0-17 5 0Z" fill="#275739"/><path d="M-6 0L0-17 -1-1Z" fill="#609049"/>
            </g>
        </defs>
        <rect width="1000" height="600" fill={ink('sea')}/>
        {[32,15,6].map(w=><path key={w} d={land} stroke="#6ee1c2" opacity=".15" strokeWidth={w} fill="none" strokeLinejoin="round"/>)}
        <path d={land} fill={ink('land')} fillRule="evenodd" stroke="#fff0b8" strokeWidth="3" />
        <path d={land} fill={ink('grass')} fillRule="evenodd" />
        <rect width="1000" height="600" fill={ink('grid')} />
        <g clipPath={ink('clip')}>
            <path d={rivers} stroke="#ebe0b5" strokeWidth="6" fill="none"/>
            <path d={rivers} stroke="#377f95" strokeWidth="3.5" fill="none"/>
            {woods.map(([x,y],i) => <g key={i} transform={'translate('+x+' '+y+')'}>
                <ellipse rx="47" ry="25" fill="#416436" opacity=".24"/>
                {Array.from({length:24},(_,j)=><use key={j} href={'#'+id+'tree'} x={(j*41)%81-40} y={j*1.75-17}/>)}
            </g>)}
            {relief.map(([x,y,w,h],i)=>{
                const n = Math.ceil(Math.hypot(w,h)/13);
                return <g key={i}>
                    <path d={'M'+x+' '+y+'l'+w+' '+h} stroke="#745234" opacity=".19" strokeWidth="34" strokeLinecap="round"/>
                    {Array.from({length:n},(_,j)=><use key={j} href={'#'+id+'peak'} transform={'translate('+(x+j*w/n+8*Math.sin(j*4))+' '+(y+j*h/n+8*Math.cos(j*2))+') scale('+(.56+(j*17%11)*.064)+')'} />)}
                </g>;
            })}
        </g>
        {reference && <g transform={'translate(0 '+reference+')'}>
            <path d="M0 0H1000" stroke="#182931" strokeWidth="3" strokeDasharray="10 5"/>
            <text x="715" y="-7" fill="#fff6cb" fontWeight="bold">38°</text>
        </g>}
    </>;
});
