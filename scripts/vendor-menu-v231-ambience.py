"""One-time development-time acquisition. Never called by the browser."""
import urllib.request,re,html,subprocess,math,array,hashlib,base64,pathlib,tempfile
SOURCE='https://freesound.org/s/366888/'
fingerprint=[-32.52,-32.49,-28.93,-28.51,-24.32,-19.05,-24.39,-24.87,-28.98,-28.8,-30.1,-30.35,-28.95,-28.86,-30.07,-35.91,-34.92,-32.49,-29.57,-28.8,-31.18,-32.49,-28.59,-28.33,-22.22,-19.56]
def get(url):
    return urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0 (Pinewood audio asset vendoring)'}),timeout=40).read()
page=html.unescape(get(SOURCE).decode('utf-8','replace')).replace('\\/','/')
urls=re.findall(r'https://cdn\.freesound\.org/previews/366/366888_\d+-(?:hq|lq)\.(?:ogg|mp3)',page)
assert urls,'No official preview URL found for verified sound 366888'
url=sorted(set(urls),key=lambda u:('hq' not in u,not u.endswith('.ogg')))[0]
assert '-hq.' in url,'No high quality preview'
data=get(url)
with tempfile.TemporaryDirectory() as td:
    source=pathlib.Path(td)/('source'+pathlib.Path(url).suffix);source.write_bytes(data)
    decoded=subprocess.check_output(['ffmpeg','-v','error','-i',str(source),'-f','f32le','-ac','2','-ar','48000','-'])
    samples=array.array('f');samples.frombytes(decoded)
    assert abs(len(samples)/96000-14.887)<.25,'Recording duration mismatch'
    def rms(block):return 10*math.log10(sum(v*v for v in block)/len(block)+1e-20)
    observed=[rms(samples[i*48000:(i+1)*48000]) for i in range(len(fingerprint))]
    def centered(v):
        mu=sum(v)/len(v);return [x-mu for x in v]
    a,b=centered(fingerprint),centered(observed)
    corr=sum(x*y for x,y in zip(a,b))/math.sqrt(sum(x*x for x in a)*sum(y*y for y in b))
    assert corr>.85,('Recording fingerprint mismatch',corr)
    end=round(13.8872*48000)*2;n=14400*2
    samples=samples[:end];assert len(samples)>n*2
    output=array.array('f',samples[n:-n])
    for i in range(0,n,2):
        w=.5-.5*math.cos(math.pi*(i//2)/(n//2-1))
        for c in range(2):output.append(samples[-n+i+c]*(1-w)+samples[i+c]*w)
    dest=pathlib.Path('review/menu-v231/assets/366888-creepy-ambience-loop.ogg');dest.parent.mkdir(parents=True,exist_ok=True)
    subprocess.run(['ffmpeg','-v','error','-f','f32le','-ac','2','-ar','48000','-i','-','-c:a','libopus','-b:a','96k','-map_metadata','-1','-y',str(dest)],input=output.tobytes(),check=True)
    asset=dest.read_bytes()
    print('V231_AUDIO_PROVENANCE',url,hashlib.sha256(data).hexdigest(),hashlib.sha256(asset).hexdigest(),corr,len(output)/96000)
    encoded=base64.b64encode(asset).decode()
    for i in range(0,len(encoded),4096):print('V231_AUDIO_CHUNK',i//4096,encoded[i:i+4096])
    print('V231_AUDIO_END',len(encoded))
