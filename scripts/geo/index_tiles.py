import requests,re,io,struct,json,concurrent.futures as cf,time
import pyarrow.parquet as pq,pyarrow as pa
B='https://overturemaps-us-west-2.s3.amazonaws.com/';R='release/2026-12-16.0/theme=buildings/type=building/'
S=requests.Session();a=requests.adapters.HTTPAdapter(pool_maxsize=32,max_retries=4);S.mount('https://',a)
files=[];tok=''
while True:
    x=S.get(B,params={'list-type':'2','prefix':R,**({'continuation-token':tok} if tok else {})}).text
    files+=[(k,int(s)) for k,s in re.findall(r'<Key>([^<]+)</Key>.*?<Size>(\d+)</Size>',x)]
    m=re.search(r'<NextContinuationToken>([^<]+)',x)
    if not m:break
    tok=m[1]
print(len(files),sum(s for _,s in files)/1e9)
def foot(f):
    k,s=f
    t=S.get(B+k,headers={'Range':f'bytes={s-8}-{s-1}'}).content;n=struct.unpack('<I',t[:4])[0]
    b=S.get(B+k,headers={'Range':f'bytes={s-8-n}-{s-1}'}).content
    md=pq.read_metadata(io.BytesIO(b'PAR1'+b))
    names=[md.schema.column(i).path for i in range(md.num_columns)]
    ix={c:names.index('bbox.'+c) for c in('xmin','xmax','ymin','ymax')}
    out=[]
    for g in range(md.num_row_groups):
        rg=md.row_group(g);st={c:rg.column(i).statistics for c,i in ix.items()}
        out.append((k,s,g,st['xmin'].min,st['xmax'].max,st['ymin'].min,st['ymax'].max,n))
    return out
t=time.time()
with cf.ThreadPoolExecutor(24) as ex: r=[x for o in ex.map(foot,files) for x in o]
json.dump(r,open('/tmp/geo/idx.json','w'));print(len(r),time.time()-t, r[0])
