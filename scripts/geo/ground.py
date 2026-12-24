"""Bake a 16 km square of real ground around each place: heights (161x161 int16 LE, decimetres) and a Sentinel-2 picture."""
import json, math, sys, io, os, re, concurrent.futures as cf
import numpy as np, requests, mgrs, rasterio
from rasterio.warp import transform_bounds, transform, reproject, Resampling
from rasterio.transform import from_bounds
from PIL import Image
OUT='/tmp/geo/out'; HALF=8000; N=161; PX=1024
places=json.load(open('scripts/geo/places.json')); M=mgrs.MGRS()
S=requests.Session()
os.environ['GDAL_DISABLE_READDIR_ON_OPEN']='EMPTY_DIR'
def crs(lat,lon): return f'+proj=laea +lat_0={lat} +lon_0={lon} +ellps=WGS84 +units=m'
tiles={}
def tile(z,x,y):
    k=(z,x,y)
    if k not in tiles:
        r=S.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=40); r.raise_for_status()
        a=np.asarray(Image.open(io.BytesIO(r.content)).convert('RGB')).astype(np.float64); tiles[k]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    return tiles[k]
def heights(name,lat,lon):
    g=np.linspace(-HALF,HALF,N); X,Y=np.meshgrid(g,g[::-1])   # row 0 = north
    lo,la=transform(crs(lat,lon),'EPSG:4326',X.ravel(),Y.ravel()); lo=np.array(lo);la=np.array(la)
    z=12; n=2**z*256
    px=(lo+180)/360*n; py=(1-np.log(np.tan(np.radians(la))+1/np.cos(np.radians(la)))/math.pi)/2*n
    def at(ix,iy):
        o=np.zeros(len(ix))
        for t in set(zip(ix//256,iy//256)):
            m=(ix//256==t[0])&(iy//256==t[1]); o[m]=tile(z,int(t[0]),int(t[1]))[iy[m]%256,ix[m]%256]
        return o
    px-=.5;py-=.5; ix=np.floor(px).astype(int);iy=np.floor(py).astype(int);fx=px-ix;fy=py-iy
    h=(at(ix,iy)*(1-fx)+at(ix+1,iy)*fx)*(1-fy)+(at(ix,iy+1)*(1-fx)+at(ix+1,iy+1)*fx)*fy
    h=np.clip(h,-60,6000); (h.reshape(N,N)*10).round().astype('<i2').tofile(f'{OUT}/{name}.bin'); return h.min(),h.max()
def imagery(name,lat,lon):
    out=f'{OUT}/{name}.jpg'
    if os.path.exists(out): return 'cached'
    c=crs(lat,lon); dst=from_bounds(-HALF,-HALF,HALF,HALF,PX,PX); w,s,e,n=transform_bounds(c,'EPSG:4326',-HALF,-HALF,HALF,HALF)
    grids=sorted({M.toMGRS(a,b,MGRSPrecision=0) for a in (s,lat,n) for b in (w,lon,e)}, key=lambda g: g!=M.toMGRS(lat,lon,MGRSPrecision=0))
    if name=='sarajevo': grids=['33TYJ']
    acc=np.zeros((PX,PX,3),np.uint8); have=np.zeros((PX,PX),bool)
    for g in grids:
        zone,band,sq=str(int(g[:-3])),g[-3],g[-2:]; scenes=[]
        L='CDEFGHJKLMNPQRSTUVWX'; bands=[band]+[L[i] for i in (L.index(band)+1,L.index(band)-1)]
        for bd in bands:
          if S.get(f'https://sentinel-cogs.s3.us-west-2.amazonaws.com/?list-type=2&delimiter=/&max-keys=3&prefix=sentinel-s2-l2a-cogs/{zone}/{bd}/{sq}/',timeout=40).text.count('CommonPrefixes'): band=bd; break
        for ym in ('2024/7','2024/8','2024/6','2023/7','2023/8','2024/9','2024/5','2024/1','2023/12'):
            r=S.get(f'https://sentinel-cogs.s3.us-west-2.amazonaws.com/?list-type=2&delimiter=/&prefix=sentinel-s2-l2a-cogs/{zone}/{band}/{sq}/{ym}/',timeout=40).text
            for p in re.findall(r'<Prefix>(sentinel-s2-l2a-cogs/\d+/\w/\w\w/\d+/\d+/([^/]+)/)</Prefix>',r):
                try: q=S.get(f'https://sentinel-cogs.s3.us-west-2.amazonaws.com/{p[0]}{p[1]}.json',timeout=40).json()['properties']; scenes.append((q.get('eo:cloud_cover',99)+q.get('s2:nodata_pixel_percentage',0)*.4,p))
                except Exception: pass
            if sum(x[0]<8 for x in scenes)>=4: break
        best=[]
        for _,p in sorted(scenes)[:8]:
            try:
                with rasterio.open(f'https://sentinel-cogs.s3.us-west-2.amazonaws.com/{p[0]}TCI.tif') as src:
                    a=np.zeros((3,PX,PX),np.uint8)
                    for b in range(3): reproject(rasterio.band(src,b+1),a[b],dst_transform=dst,dst_crs=c,resampling=Resampling.bilinear)
            except Exception: continue
            a=a.transpose(1,2,0); seen=a.max(2)>0
            if seen.mean()<.02: continue
            wh=((a.min(2)>190)).sum()/seen.sum(); best.append((wh+(1-seen.mean())*.3,len(best),a,seen))
            if wh<.01 and seen.mean()>.99: break
        for w,_,a,seen in sorted(best,key=lambda b:b[:2]):
            ok=seen&~have; acc[ok]=a[ok]; have|=ok
            print(name,round(w,3),flush=True)
            if have.mean()>.995: break
        if have.mean()>.995: break
    img=acc.astype(np.float32)
    lo,hi=[np.percentile(img[have],q) for q in (1,99)] if have.any() else (0,255)
    img=np.clip((img-lo*.8)/max(hi-lo*.8,60),0,1)**.86*245
    Image.fromarray(img.astype(np.uint8)).save(out,quality=80,progressive=True); return f'{have.mean():.3f}'
def one(n):
    lat,lon=places[n]
    try: return n,heights(n,lat,lon),imagery(n,lat,lon)
    except Exception as x: return n,'FAIL',repr(x)[:200]
with cf.ThreadPoolExecutor(6) as ex:
    for r in ex.map(one,sys.argv[1:] or places): print(*r,flush=True)
