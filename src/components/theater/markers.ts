import type { CampaignState } from '../../simulation/campaignTypes';
import type { BattleConfig, BattleSide } from '../../experience/types';
import type { Plate, Point } from './atlas';

type Box = { x:number; y:number; w:number; h:number };
export type Marker = { at:Point; to:Point; count:number; color:string; origin:Point };

// Each dot is fixed to the approach. The ranks are its callout on the
// indicated side (several encounters are smaller than a single town icon).
type Approach = [number, number, number, number];
const approaches: Record<string, [Approach, Approach]> = {
    omaha: [[211,222,193,194],[226,292,212,329]],
    alamein: [[515,253,547,276],[471,252,441,273]],
    sudeten: [[516,303,551,312],[480,278,451,259]],
    marne: [[301,284,334,265],[280,304,247,340]],
    kaiserschlacht: [[304,272,340,247],[275,277,236,288]],
    gettysburg: [[606,222,634,186],[591,216,550,207]],
    antietam: [[588,233,619,197],[569,243,531,230]],
    yorktown: [[606,294,542,301],[622,284,621,243]],
    'philadelphia-raid': [[649,214,600,206],[669,229,684,181]],
    pusan: [[604,431,621,431],[547,409,510,392]],
    chosin: [[526,181,522,218],[509,153,485,121]],
    valmy: [[307,306,270,352],[338,288,373,268]],
    marengo: [[412,417,448,384],[385,425,346,401]],
    bastille: [[264,316,222,341],[287,312,331,315]],
    odeon: [[430,332,434,287],[429,355,463,387]],
    sa: [[479,214,442,207],[498,228,537,243]],
    bendler: [[478,225,440,244],[500,215,538,201]],
    cuba: [[555,302,549,245],[493,345,522,370]],
    convoy: [[395,232,353,246],[423,230,460,263]],
    'gates-of-europe': [[88,264,131,284],[25,270,49,280]],
    'steppe-revolt': [[457,235,486,267],[430,182,397,147]],
    'china-campaign': [[768,194,734,182],[849,223,886,195]],
    mars: [[479,257,443,238],[566,278,617,290]],
    coup: [[177,322,142,298],[237,362,269,391]],
};
export const speculative = new Set(['sa','bendler','convoy','cuba','sudeten','philadelphia-raid',
    'coup','mars','gates-of-europe','china-campaign','steppe-revolt']);
export function arrange(plate:Plate, names:Record<string,string>, battle?:BattleConfig, colors?:Record<BattleSide,string>, state?:CampaignState) {
    const { focus, towns } = plate;
    const boxes:Box[] = Object.values(towns).map(([x,y])=>({x,y,w:25,h:30}));
    if (battle) boxes.push({x:focus[0],y:focus[1],w:46,h:46});
    // Reserve callouts independently of the pin. Dense city clusters get leaders.
    const place = ([x,y]:Point,w:number,h:number,first:number):Point => {
        for (let r=0;r<32;r++) for (const angle of [0,4,1,-1,2,-2,3,-3]) {
            const a = first + angle*Math.PI/4;
            const cx = Math.max(w/2+8,Math.min(992-w/2,x+Math.cos(a)*(w/2+16+r*22)));
            const cy = Math.max(h/2+18,Math.min(578-h/2,y+Math.sin(a)*(h/2+16+r*18)));
            if (!boxes.some(b=>2*Math.abs(cx-b.x)<w+b.w+5 && 2*Math.abs(cy-b.y)<h+b.h+5)) {
                boxes.push({x:cx,y:cy,w,h});
                return [cx,cy];
            }
        }
        return [x,y];
    };
    const markers:Marker[]=[];
    if (battle && colors) {
        const pair = approaches[battle.id];
        (['player','enemy'] as const).forEach((side,i)=>{
            const [x,y,cx,cy] = pair?.[i] ?? [focus[0],focus[1],focus[0]+(i?62:-62),focus[1]];
            const origin:Point=[x,y], at:Point=[cx,cy];
            boxes.push({x:cx,y:cy,w:88,h:88},{x,y,w:17,h:17});
            const force=battle[side];
            markers.push({at,to:focus,origin,count:force.infantry+force.cavalry+force.archers,color:colors[side]});
        });
    } else if (state) {
        state.units.forEach((unit,i)=>{
            const points=unit.route.map(k=>towns[k]).filter(Boolean);
            if (points.length<2) return;
            const leg=Math.min(Math.floor(unit.routeProgress*(points.length-1)),points.length-2);
            const [x,y]=points[leg], to=points[leg+1];
            const p=unit.routeProgress*(points.length-1)-leg;
            const origin:Point=[x+(to[0]-x)*p,y+(to[1]-y)*p];
            const at=place(origin,88,88,i%2?Math.PI/2:-Math.PI/2);
            const command=unit.id==='nasa-command' || unit.id==='cosmos-command';
            markers.push({at,to,origin,count:command ? 0 : 10*Math.min(8,Math.round(unit.size*32)),color:unit.color});
        });
    }
    const labels=Object.entries(towns).map(([key,point])=>{
        const w=20+Array.from(names[key] ?? key).reduce((sum,c)=>sum+(c.charCodeAt(0)>0x300?16:9.5),0);
        return {key,point,w,at:place(point,w,26,Math.PI/2)};
    });
    return {markers,labels};
}
