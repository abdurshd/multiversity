"""Write public/geo/<place>.land (161x161 int16 heights in decimetres, north row first, then 161x161 RGB) and .city (building outlines)."""
import json, sys, os, struct, zlib, random
import numpy as np
from PIL import Image
from shapely.geometry import Polygon
SRC='/tmp/geo'; OUT='public/geo'; os.makedirs(OUT,exist_ok=True)
P=json.load(open('scripts/geo/places.json')); tot=0
for n in P:
    h=open(f'{SRC}/out/{n}.bin','rb').read()
    alias={'white-house':'washington','fords-theatre':'washington','bendler':'berlin-palace','chancellery':'berlin-palace'}.get(n,n)
    img=Image.open(f'{SRC}/out/{alias}.jpg').resize((161,161),Image.BOX).convert('RGB')
    open(f'{OUT}/{n}.land','wb').write(h+np.asarray(img).tobytes()); tot+=len(h)+161*161*3
    B=[]
    for pts,ht,name in json.load(open(f'{SRC}/b_{n}.json')):
        q=Polygon(pts)
        if not q.is_valid or q.area<45: continue
        c=q.centroid; r=(c.x**2+c.y**2)**.5
        if r<70 or r>1250: continue
        q=q.simplify(1.6); p=[(round(x),round(y)) for x,y in q.exterior.coords[:-1]]
        if len(p)<3 or len(p)>24: 
            m=q.minimum_rotated_rectangle; p=[(round(x),round(y)) for x,y in m.exterior.coords[:-1]]
        if Polygon(p).exterior.is_ccw is False: p=p[::-1]
        B.append((r,q.area,p,ht))
    # near ones matter most; far ones only when large
    B.sort(key=lambda b:b[0]-min(b[1],900)*.35); B=B[:2600]
    if len(B)<60: continue
    o=struct.pack('<H',len(B))
    for r,a,p,ht in B: o+=struct.pack('<BB',len(p),min(255,round(ht)))+b''.join(struct.pack('<hh',*q) for q in p)
    open(f'{OUT}/{n}.city','wb').write(o); tot+=len(o); print(n,len(B),len(o)//1024,'KB',sum(1 for b in B if b[3])*100//len(B),'% heights')
print(tot/1e6)

# What stands at the very centre, which the story scenes leave out, for the globe view.
near={}
for n in P:
    kept=[]
    for pts,ht,name in json.load(open(f'{SRC}/b_{n}.json')):
        q=Polygon(pts)
        if not q.is_valid or q.area<20 or (q.centroid.x**2+q.centroid.y**2)**.5>=70: continue
        q=q.simplify(.4); kept.append([round(ht or 0,1),*[round(v,1) for p in q.exterior.coords[:-1] for v in p]])
    if kept: near[n]=kept
json.dump(near,open(f'{OUT}/landmarks.json','w'),separators=(',',':')); print('landmarks',len(near))
