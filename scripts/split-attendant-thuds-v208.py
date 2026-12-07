"""Split the two original impacts from the processed recording, not synthesize new sounds."""
import array, math, pathlib, subprocess, sys
source, dest=sys.argv[1:]
pcm=subprocess.check_output(['ffmpeg','-v','error','-i',source,'-ac','1','-ar','48000','-f','f32le','-'])
a=array.array('f');a.frombytes(pcm); sr=48000; hop=480
env=[math.sqrt(sum(v*v for v in a[i:i+hop])/len(a[i:i+hop])) for i in range(0,len(a),hop)]
first=max(range(len(env)),key=env.__getitem__)
other=[i for i in range(len(env)) if abs(i-first)>=34]
assert other,'recording must contain two separate impacts'
second=max(other,key=env.__getitem__)
assert env[second]>=env[first]*.10,'second distinct impact not measurable'
peaks=sorted([first,second]);mid=(peaks[0]+peaks[1])/200
for index,peak in enumerate(peaks):
    start=max(0,peak/100-.13,mid if index else 0)
    end=min(len(a)/sr,mid if index==0 else len(a)/sr,peak/100+.66)
    assert end-start>.13
    path=str(pathlib.Path(dest)/('step-a.ogg' if index==0 else 'step-b.ogg'))
    length=end-start
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(start),'-i',source,'-t',str(length),'-af',f'afade=t=in:d=0.008,afade=t=out:st={max(0,length-.06)}:d=0.06','-c:a','libvorbis','-q:a','5',path],check=True)
    print('V208_STEP',index,'peak',peak/100,'window',start,end)
