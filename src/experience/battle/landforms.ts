/** Low, local crests blend back into the existing roads, wharves and ramparts.
 * The renderer, deployment chart, and troops sample exactly the same profile. */
type Hill = [number, number, number, number, number];
type Height = (x:number,z:number) => number;
export const marneRoad = (x:number) => -31 - Math.sin((x + 4) * .032) * 18 - .26 * x;

function hills(...mounds:Hill[]):Height {
    return (x,z) => {
        let y=0;
        for (const [cx,cz,w,d,h] of mounds) {
            const r = 1 - ((x-cx)/w)**2 - ((z-cz)/d)**2;
            if (r>0) y += h*r*r;
        }
        return y;
    };
}

const marne = hills([7,15,49,26,4.2],[-38,-54,61,24,3.8],[83,12,52,43,6.2]);
const basin = hills([-45,24,35,27,6.1],[26,-53,43,26,4.1],[68,-37,37,21,6.5],[84,37,29,25,7.6]);

export const landforms:Record<string,Height | undefined> = {
    marne: (x,z) => marne(x,z)*Math.min(1,Math.max(0,(Math.abs(z-marneRoad(x))-7)/13)),
    pusan: (x,z) => Math.abs(x+4)<3.9 && Math.abs(z+12)<13 ? .82 : basin(x,z),
    yorktown: hills([-32,4,24,28,2.9],[40,14,30,17,3.2],[-80,-25,40,44,4.4]),
    'steppe-revolt': hills([32,-4,45,34,4.1],[-45,17,35,48,3.6],[-85,-37,36,37,7.5]),
    'gates-of-europe': hills([-43,-16,41,43,5.1],[42,10,37,41,3.4],[67,-40,26,21,6]),
    'china-campaign': hills([-27,-8,49,31,3.4],[60,8,36,36,6.5],[-81,-17,32,63,8.1]),
    chosin: hills([-41,-7,34,56,6.6],[37,25,28,64,5.9],[48,-49,36,40,7.3]),
    kaiserschlacht: hills([-18,8,25,25,2.4],[46,-14,46,16,2.5],[-68,-20,35,23,3.7]),
    alamein: hills([-47,22,56,17,4.2],[32,-8,42,13,3.1],[70,32,46,18,3.7],[-78,-42,49,24,4.2]),
    cuba: hills([-48,-12,40,31,6.4],[28,-13,36,24,3.2],[85,-37,41,56,6.7]),
    sudeten: hills([51,-12,34,54,5.6],[-42,12,26,30,4.8],[-67,-41,37,40,7.2]),
};
