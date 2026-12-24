import json,io,math,requests,sys,time,concurrent.futures as cf,os
import pyarrow.parquet as pq
from shapely import wkb
from shapely.geometry import box
B='https://overturemaps-us-west-2.s3.amazonaws.com/'
S=requests.Session();a=requests.adapters.HTTPAdapter(pool_maxsize=48,max_retries=4);S.mount('https://',a)
idx=json.load(open('/tmp/geo/idx.json'));P=json.load(open('scripts/geo/places.json'));R=1300
class H(io.RawIOBase):
    def __init__(s,k,n):s.k,s.n,s.p=k,n,0;s.c=[]
    def readable(s):return True
    def seekable(s):return True
    def seek(s,o,w=0):s.p=o if w==0 else s.p+o if w==1 else s.n+o;return s.p
    def tell(s):return s.p
    def read(s,n=-1):
        if n<0:n=s.n-s.p
        for a,b in s.c:
            if a<=s.p and s.p+n<=a+len(b):r=b[s.p-a:s.p-a+n];s.p+=n;return r
        r=S.get(B+s.k,headers={'Range':f'bytes={s.p}-{s.p+n-1}'}).content;s.p+=len(r);return r
foots={}
def one(it):
    name,(lat,lon)=it;dy=R/111320;dx=dy/math.cos(math.radians(lat));bb=(lon-dx,lat-dy,lon+dx,lat+dy);out=[]
    if os.path.exists(f'/tmp/geo/b_{name}.json'):return name,'cached'
    by={}
    for k,s,g,x0,x1,y0,y1,n in idx:
        if x0<=bb[2] and x1>=bb[0] and y0<=bb[3] and y1>=bb[1]:by.setdefault((k,s,n),[]).append(g)
    for (k,s,n),gs in by.items():
        h=H(k,s);h.c.append((s-n-8,S.get(B+k,headers={'Range':f'bytes={s-n-8}-{s-1}'}).content))
        f=pq.ParquetFile(h,pre_buffer=False)
        for g in gs:
            t=f.read_row_group(g,columns=['bbox','geometry','height','num_floors','names','class','is_underground'])
            for r in t.to_pylist():
                b=r['bbox']
                if b['xmin']>bb[2] or b['xmax']<bb[0] or b['ymin']>bb[3] or b['ymax']<bb[1] or r['is_underground']:continue
                ge=wkb.loads(r['geometry']);
                for poly in (ge.geoms if ge.geom_type=='MultiPolygon' else [ge]):
                    pts=[((x-lon)*111320*math.cos(math.radians(lat)),(y-lat)*111320) for x,y in poly.exterior.coords[:-1]]
                    from shapely.geometry import Polygon
                    q=Polygon(pts).simplify(.8)
                    if q.area<18 or q.is_empty:continue
                    ht=r['height'] or (r['num_floors'] or 0)*3.3 or 0
                    out.append(([ [round(x),round(y)] for x,y in list(q.exterior.coords)[:-1]],round(ht,1),(r['names'] or {}).get('primary') if q.area>400 else None))
    json.dump(out,open(f'/tmp/geo/b_{name}.json','w'),separators=(',',':'));return name,len(out),sum(1 for o in out if o[1]),len(by)
t=time.time()
with cf.ThreadPoolExecutor(12) as ex:
    fs=[ex.submit(one,i) for i in P.items()]
    for f in cf.as_completed(fs):
        try:print(*f.result(),round(time.time()-t),flush=True)
        except Exception as e:print('ERR',repr(e)[:200],flush=True)
