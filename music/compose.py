"""向着星空 — original 50-bar score. Render with Python 3.12, tinysoundfont,
numpy and ffmpeg: python music/compose.py path/to/GeneralUser-GS.sf2
"""
import sys, json, subprocess, tempfile
from pathlib import Path
import numpy as np
import tinysoundfont as ts

root=Path(__file__).resolve().parents[1]
bpm=126
sr=44100
unit=sr*60/bpm
# Voicings in D. The high refrain moves up a whole step.
voicing={
 'D':[38,54,57,62,64], 'A':[33,52,57,61,64], 'C':[37,52,57,61,64],
 'B':[35,54,57,62,66], 'G':[31,55,59,62,66], 'F':[42,54,57,61,64],
 'E':[40,55,59,62,66], 'H':[42,54,58,61,64], 'S':[33,52,55,57,62],
 'K':[35,54,57,63,66], 'J':[38,54,57,61,66]
}
# Each string spans eight quavers. A dash sustains a note, a dot rests.
pitch=dict(zip('abcdefgABCDEFGXYZ',[57,59,61,62,64,66,67,69,71,73,74,76,78,79,81,83,85]))
intro=[('D','.-a-d-f-'),('G','g-f-eb--'),('B','d-efA--f'),('S','e---.a.c')]
verse=[('D','d--fa-d-'),('C','e-f-A--e'),('B','f-A-B-Af'),('F','e---ca--'),
 ('G','b-deg--f'),('D','f-e-da-d'),('E','egB-A-ge'),('S','e---.efg')]
answer=[('D','A--fd-ef'),('C','e-f-A-AC'),('B','D--CA-fd'),('F','e-A-C--e'),
 ('G','g-f-e-dg'),('H','f-e-c-af'),('B','B--Afd-f'),('A','e---.f-A')]
chorus=[('G','B--AG-FE'),('A','C-E-A--C'),('F','A-C-EC-A'),('B','D--CBA-f'),
 ('G','g-B-D-EG'),('D','F--EDA-f'),('E','B-D-E-DB'),('A','C---.ABC')]
breakdown=[('G','D--BA-g-'),('F','A--fe---'),('E','b-d-e-g-'),('K','f-------')]
finale=[('G','B--ADF-E'),('A','C-E-A--C'),('F','A-C-EC-A'),('B','D--CBA-f'),
 ('G','g-B-D-EG'),('D','F--EDA-F'),('E','G--FED-B'),('A','E--CABA-'),
 ('G','B-D-G-FE'),('A','E---C--A')]
outro=[('D','D---A-f-'),('G','g-f-eb--'),('B','d-efA--f'),('E','e-g-B--A'),
       ('A','C--Ae-c-'),('D','D--Afe-d'),('G','g-B-A-g-'),('A','e-c-d---')]
bars=intro+verse+answer+chorus+breakdown+finale+outro
assert len(bars)==50 and all(len(s)==8 for _,s in bars)
end=len(bars)*4
hits=list(range(16,32,2))+list(range(32,112))+[128]+list(range(132,164))+[164,166]
events=[]
def put(ch,t,n,l,v):
    events.extend([(round(unit*t),1,ch,n,v),(round(unit*(t+l)),0,ch,n,0)])
def drum(t,n,v): put(9,t,n,.18,v)
for bar,(name,s) in enumerate(bars):
    off=bar*4
    up=2 if bar>=32 else 0
    bass,*ch=[n+up for n in voicing[name]]
    quiet=bar<4 or 28<=bar<32 or bar>=42
    peak=32<=bar<42
    if bar==49:
        # Resolve on beat 198 (94.29s), as the score appears.
        for n in [bass,*ch]:put(3,off,n,1.98,45)
        put(0,off,66,.94,77);put(0,off+1,63,.93,72)
        for j,n in enumerate([40,56,61,66,71,76]):
            put(0,off+2+j*.035,n,2.65,75-j*3)
            put(3,off+2,n,2.25,37)
        put(4,off+2.25,88,2,64)
        continue
    # Piano, a second voice on flute, then strings carrying the refrain.
    for k,c in enumerate(s):
        if c in '.-':continue
        length=1
        while k+length<8 and s[k+length]=='-': length+=1
        n=pitch[c]+up
        t=off+.5*k
        put(0,t,n,length*.485,86 if quiet else 103)
        if 12<=bar<28 or peak:put(5,t,n,length*.48,76 if peak else 63)
        if peak or 20<=bar<28:put(6,t,n-12,length*.5,74)
        if (k==0 and bar in (12,16,20,24,28,32,36,40,42,47)) or (quiet and k==4):
            put(4,t,n+12,1,60)
    if quiet:
        if bar in (42,43):
            # Carry the pulse across liftoff, then hand it to the harp.
            for k in range(8):drum(off+k*.5,42,60-2*k-18*(bar-42))
            for k in (0,2):drum(off+k,36,91-26*(bar-42)-6*k)
            if bar==42:
                drum(off,49,73)
                put(5,off,76,2.2,65)
                put(6,off,64,3.9,60)
        put(0,off,bass,3.8,63)
        for j,n in enumerate(ch): put(1,off+j*.055,n,3.7,53)
        if bar!=31:
            for j,i in enumerate([0,1,2,3,2,1]):
                put(7,off+.5+j*.5,ch[i],.86,52)
        if 28<=bar<31 or bar>=42:
            for n in ch:put(3,off,n,3.98,44 if bar!=47 else 34)
        if bar==3:
            for j in range(4):drum(off+j,37,71+j*7)
        if bar==31:
            for j in [2,3]:drum(off+j,37,105);put(4,off+j,83,.3,74)
        continue
    # Alternating low/high plucks and short off-beat guitar chops.
    for k in range(8):
        t=off+.5*k
        put(2,t,bass+(12 if k%2 else 0),.355 if k%2 else .44,89 if k%2 else 105)
        drum(t,46 if k==7 and bar%2 else 42,56 if k%2 else 77)
        if k%2:
            for j,n in enumerate(ch):put(8,t+j*.008,n,.156,67 if peak else 54)
    for k in (0,2):drum(off+k,36,115)
    if bar>=12:drum(off+2.5,36,92)
    for k in (1,3):drum(off+k,38 if bar>=12 else 37,103)
    if bar in (4,12,20,32,36,40):drum(off,49,88)
    if bar in (11,19,27,35,41):
        for j,n in enumerate([50,48,45,43]):drum(off+3+j*.25,n,84+j*6)
    for j,n in enumerate(ch):
        put(1,off+j*.012,n,1.38,58)
        if bar>=12:put(3,off,n,3.96,66 if peak else 53)
    if 20<=bar<28 or peak:
        for j,i in enumerate([0,1,2,3,1,2,3,2]):
            put(7,off+j*.5,ch[i]+12,.48,65)
    if peak:
        for k in (0,1.5,3):
            for n in ch[:3]:put(10,off+k,n,.52,66)
# Audible pulse and game chart share absolute beats from the beginning.
for beat in hits:
    bar=beat//4
    put(11,beat,voicing[bars[bar][0]][3]+(14 if bar>=32 else 12),.19,69)
synth=ts.Synth(gain=-9,samplerate=sr)
font=synth.sfload(sys.argv[1])
for i,(patch,pan) in enumerate([(0,64),(4,42),(33,64),(48,83),(9,76),(73,59),(40,73),(46,30),(27,95),(0,64),(60,51),(12,64)]):
    synth.program_select(i,font,128 if i==9 else 0,patch,i==9)
    synth.control_change(i,10,pan)
mix=np.zeros((round(unit*end)+sr*2,2),dtype='float32')
pos=0
for at,on,ch,n,v in sorted(events)+[(len(mix),0,0,0,0)]:
    if at>pos:
        mix[pos:at]=np.frombuffer(synth.generate(at-pos),dtype='float32').reshape(-1,2)
        pos=at
    if on:synth.noteon(ch,n,v)
    else:synth.noteoff(ch,n)
# A short stereo room plus a quiet dotted-eighth echo.
for delay,amount in [(.037,.074),(.061,.065),(.099,.045),(.143,.037),(45/bpm,.068)]:
    lag=round(sr*delay)
    mix[lag:]+=mix[:-lag,::-1]*amount
mix[-sr:]*=np.linspace(1,0,sr)[:,None]
mix/=np.max(abs(mix))
mix[:int(unit*16)]*=.85
mix[int(unit*112):int(unit*126)]*=.68
with tempfile.TemporaryDirectory() as tmp:
    f=Path(tmp)/'master.raw'
    mix.tofile(f)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i',str(f),'-af','highpass=f=32,acompressor=threshold=0.16:ratio=2:attack=14:release=125:makeup=1.52,alimiter=limit=0.85:level=false:latency=true','-b:a','224k',str(root/'public/starlight.mp3')],check=True)
(root/'chart.json').write_text(json.dumps(dict(bpm=bpm,hits=hits,breakBeat=112,launch=128,coda=168,end=end))+'\n')
# Sixteen-second music-box variation for the opening film.
synth=ts.Synth(gain=-9,samplerate=sr)
font=synth.sfload(sys.argv[1])
for i,patch in enumerate([8,0,48,46]):synth.program_select(i,font,0,patch)
events=[]
unit=sr/2
for i,(name,melody) in enumerate([intro[0],intro[1],verse[2],verse[3],answer[4],verse[6],verse[7],('J','d-------')]):
    t=i*4
    base,*ch=voicing[name]
    put(1,t,base,3.8,53)
    for n in ch:put(2,t,n,3.96,39)
    for k,c in enumerate(melody):
        if c in pitch:put(0,t+k*.5,pitch[c]+12,.9,65)
    if i<7:
        for j,n in enumerate(ch):put(3,t+j*.5,n,1.6,56)
lead=np.zeros((16*sr,2),dtype='float32')
pos=0
for at,on,ch,n,v in sorted(events)+[(len(lead),0,0,0,0)]:
    if at>=len(lead):at=len(lead)
    if at>pos:
        lead[pos:at]=np.frombuffer(synth.generate(at-pos),dtype='float32').reshape(-1,2)
        pos=at
    if on:synth.noteon(ch,n,v)
    else:synth.noteoff(ch,n)
lead[-sr:]*=np.linspace(1,0,sr)[:,None]
lead*=.46/np.max(abs(lead))
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-b:a','192k',str(root/'public/prelude.mp3')],input=lead.tobytes(),check=True)
