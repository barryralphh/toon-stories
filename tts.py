import json, numpy as np, soundfile as sf
from kokoro import KPipeline
S=json.load(open('script.json')); SR=24000
pipe=KPipeline(lang_code='a'); audio=[]; shots=[]
for line in S['lines']:
    a=np.concatenate([np.asarray(r.audio) for r in pipe(line,voice='am_michael')])
    n=max(int(S['minShot']*SR), len(a)+SR//2)
    audio.append(np.pad(a,(0,n-len(a))))
    shots.append({'text':line,'dur':n/SR,'speech':len(a)/SR})
sf.write('voice.wav',np.concatenate(audio),SR)
json.dump(shots,open('timing.json','w'))
