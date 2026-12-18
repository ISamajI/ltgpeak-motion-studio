# Mikonos 08 "The Holiday Menu" soundtrack: an original cinematic arrangement of "Carol of the Bells",
# built on Mykola Leontovych's "Shchedryk" (1914, public domain) and its four-note ostinato (Bb A Bb G).
# Everything below the ostinato (bass descent, cello line, violin countermelody, bells) is written fresh here.
# G minor, 3/4, 120 BPM: 1 beat = 0.5 s = 15 frames, 1 bar = 1.5 s = 45 frames.
# Cut map (bars): 0 card slides in (seal pops on beat 2) | 1 cover opens + dish I | 5 dish II | 9 dish III |
# 13 dish IV | 17 card flips to the back page: finale drop (timpani, church bells) | 20 end card: resolve to G major.
import numpy as np, wave, sys
TOTAL=1000; SR=44100; B=0.5; BAR=1.5; N=int(SR*TOTAL/30); dry=np.zeros(N); rng=np.random.default_rng(8)
def add(sig,t,g=1.0):
    i=int(round(t*SR)); j=min(N,i+len(sig))
    if 0<=i<N and j>i: dry[i:j]+=g*sig[:j-i]
mf=lambda m: 440*2**((m-69)/12)
def partials(freq,dur,parts,attack=0.002,rel=0.05):
    n=int(SR*dur); t=np.arange(n)/SR; s=np.zeros(n)
    for ratio,amp,dec in parts:
        if freq*ratio<SR/2.2: s+=amp*np.sin(2*np.pi*freq*ratio*t+ratio)*np.exp(-t/dec)
    k=max(1,int(attack*SR)); s[:k]*=np.linspace(0,1,k); r=int(rel*SR); s[-r:]*=np.linspace(1,0,r); return s
def hp(x,a=0.95): y=x.copy(); y[1:]=x[1:]-a*x[:-1]; return y
def lp(x,k=8): return np.convolve(x,np.ones(k)/k,'same')

# ---------- instruments
def celesta(m,d=.8,g=1.): return g*partials(mf(m),d+.5,[(1,1,.7),(2,.25,.28),(3,.07,.12),(4.1,.05,.06)],0.002,0.25)
def glock(m,d=.6,g=1.): return g*partials(mf(m),d+.8,[(1,1,.9),(2.76,.32,.25),(5.4,.12,.08),(8.9,.04,.04)],0.001,0.3)
def pizz(m,g=1.):   # plucked string: Karplus-Strong, vectorised per period
    f=mf(m); P=max(2,int(round(SR/f))); n=int(SR*.9); y=np.zeros(n+P)
    y[:P]=lp(rng.standard_normal(P),2)*.9; dec=.994 if m<55 else .990
    for i in range(P,n+P,P):
        seg=y[i-P:i]; nxt=0.5*(seg+np.roll(seg,-1))*dec; y[i:i+P]=nxt[:len(y[i:i+P])]
    s=y[:n]; t=np.arange(n)/SR; s=s*np.exp(-t/(.35 if m>=55 else .55)); s[-2000:]*=np.linspace(1,0,2000)
    return g*lp(s,3)
def strings(ms,d,g=1.,att=.35,vib=.004,bright=7):   # sustained ensemble: detuned saws, slow bow attack
    n=int(SR*(d+.4)); t=np.arange(n)/SR; s=np.zeros(n)
    for m in ms:
        for det in (-0.07,0,0.06):
            f=mf(m+det); ph=2*np.pi*f*(t+vib/(2*np.pi*5)*np.sin(2*np.pi*5.2*t+det*30))
            for h in range(1,bright): s+=np.sin(h*ph+h*.7)/h**1.3
    env=np.minimum(1,t/att)*np.clip((d+.4-t)/.4,0,1)
    return g*s*env/(len(ms)*3)
def cello(m,d,g=1.): return strings([m],d,g,att=.18,vib=.006,bright=9)
def chime(m,d=4.,g=1.): return g*partials(mf(m),d,[(1,.5,2.6),(1.004,.3,2.3),(2.,.6,1.8),(3.,.35,1.1),(4.2,.25,.7),(5.4,.15,.45),(.5,.2,1.8)],0.003,0.4)
def church(m,d=6.,g=1.):   # big bronze bell: hum, prime, minor tierce, quint, nominal
    return g*partials(mf(m),d,[(.5,.55,4.),(1,.6,3.),(1.19,.45,2.4),(1.5,.3,2.),(2,.5,1.6),(2.51,.25,1.),(3.01,.2,.7),(4.16,.12,.45)],0.002,0.6)
def bellswell(m,d,g=1.):
    n=int(SR*d); t=np.arange(n)/SR; env=(t/d)**2.4
    s=sum(np.sin(2*np.pi*mf(m+o)*t)*a for o,a in [(0,1),(7,.5),(12,.6),(19,.25),(24,.3)])+.25*np.sin(2*np.pi*mf(m+12)*2.76*t)
    return g*s*env/2.5
def jingle(g=.08):
    n=int(SR*.16); t=np.arange(n)/SR; s=.25*hp(rng.standard_normal(n),.97)*np.exp(-t/.025)
    for _ in range(5):
        f=rng.uniform(5000,9500); d=int(rng.uniform(0,.03)*SR); p=np.sin(2*np.pi*f*t)*np.exp(-t/.04); s[d:]+=.2*p[:n-d]
    return g*s
def timp(m=43,g=1.,d=1.8):
    n=int(SR*d); t=np.arange(n)/SR; f=mf(m)*(1+.04*np.exp(-t*18))
    s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.7)+.4*np.sin(2*np.pi*np.cumsum(f*1.5)/SR)*np.exp(-t/.35)
    s+=.25*lp(rng.standard_normal(n),12)*np.exp(-t/.05); return g*s
def riser(d,g=1.):
    n=int(SR*d); t=np.arange(n)/SR; return g*hp(lp(rng.standard_normal(n),4),.6)*(t/d)**3

# ---------- material
G3,Bb3,D4,G4,A4,Bb4,C5,D5,Eb5,F5,G5,A5,Bb5=55,58,62,67,69,70,72,74,75,77,79,81,82
OST=[(Bb4,0,1),(A4,1,.5),(Bb4,1.5,.5),(G4,2,1)]          # Leontovych's ostinato, one 3/4 bar
CYC=['Gm','F','Eb','D']                                     # 4-bar descending bass cycle under it
BASS={'Gm':43,'F':41,'Eb':39,'D':38,'G':43}
CH={'Gm':[55,58,62],'F':[53,58,62],'Eb':[55,58,63],'D':[54,57,62],'G':[55,59,62]}
CELLO=[(62,0,3),(60,3,3),(58,6,2),(60,8,1),(57,9,2),(62,11,1)]        # original cello line over one cycle (beats)
VLN=[(79,0,2),(81,2,1),(82,3,3),(79,6,1.5),(77,7.5,.5),(75,8,1),(74,9,3)]  # original violin countermelody (beats)
def ost(t0,inst,oct=0,g=1.):
    for m,o,d in OST: add(inst(m+oct,d*B+.2,g),t0+o*B)
def bar_bed(b,ch,lvl):
    t=b*BAR
    add(pizz(BASS[ch]-12 if lvl>=3 else BASS[ch],.55+.08*lvl),t)
    for k in (1,2): add(pizz(CH[ch][k%3]+12,.22+.04*lvl),t+k*B)
    for k in range(3): add(jingle(.025+.012*lvl),t+(k+.5)*B)

# ---------- bar 0: the card slides in, celesta alone; seal pops on beat 2
ost(0,celesta,12,.30); add(strings(CH['Gm'],BAR,.10),0)
add(glock(D5+12,.4,.22),2*B); add(pizz(G4,.5),2*B); add(bellswell(G4,BAR-.1,.22),.1)
# ---------- bars 1-16: four dishes, building
for b in range(1,17):
    sec=(b-1)//4; ch=CYC[(b-1)%4]; t=b*BAR
    ost(t,celesta,12,.30+.03*sec)
    bar_bed(b,ch,sec)
    if sec>=1: add(strings(CH[ch],BAR,.10+.03*sec),t)
    if sec>=2: ost(t,glock,24,.10+.02*sec)
    if sec>=3: ost(t,lambda m,d,g:pizz(m,g),0,.35)
for s in range(4):   # page-turn hits on each dish's first bar
    t=(1+4*s)*BAR; add(chime(G4+12,3.5,.16+.03*s),t); add(chime(D5+12,3.5,.08+.02*s),t)
    if s>=1:
        for m,o,d in CELLO: add(cello(m-12,d*B,.32+.06*s),t+o*B)
    if s>=2:
        for m,o,d in VLN: add(strings([m],d*B,.20+.05*s,att=.12),t+o*B)
    if s<3: add(bellswell(G4,.9,.18+.04*s),(5+4*s)*BAR-.9)
for b in range(13,17): add(chime(BASS[CYC[(b-1)%4]]+24,3.,.10),b*BAR)
# build into the finale: timpani roll + riser + bell swell across bar 16
t16=16*BAR
for k in range(12): add(timp(43,.06+.025*k,.5),t16+k*BAR/12)
add(riser(BAR,.10),t16); add(bellswell(G4,BAR,.42),t16)
for k in range(6): add(jingle(.03+.012*k),t16+k*BAR/6)

# ---------- bars 17-19: CTA peak (finale drop: soft timpani, church bells, full strings)
t17=17*BAR
add(timp(43,.55,2.4),t17); add(timp(31,.25,2.4),t17)
add(church(G3,7.,.30),t17); add(church(D4,6.,.18),t17+.02); add(chime(G5,4.5,.16),t17)
for k,ch in enumerate(['Gm','F','Eb']):
    t=(17+k)*BAR
    ost(t,lambda m,d,g:strings([m],d,g,att=.06),12,.55); ost(t,celesta,24,.30); ost(t,glock,24,.16)
    add(strings(CH[ch]+[CH[ch][0]+12],BAR,.30),t); add(cello(BASS[ch],BAR,.5),t); add(pizz(BASS[ch]-12,.7),t)
    for j in range(3): add(jingle(.06),t+(j+.5)*B)
    if k>0: add(chime(BASS[ch]+24,3.,.14),t)
t19=19*BAR+1.5*B   # Eb -> D on the second half of bar 19, the dominant into the end card
add(strings(CH['D'],1.5*B,.22),t19); add(cello(50,1.5*B,.4),t19); add(bellswell(G4,.75,.35),20*BAR-.75)
# ---------- bar 20+: end card, resolve to G major and ring out
t20=20*BAR
add(church(G3,8.,.32),t20); add(chime(G4+12,5.,.18),t20); add(chime(71+12,5.,.10),t20+.03); add(chime(D5+12,5.,.10),t20+.06)
add(strings(CH['G']+[67,71,74],3.4,.30,att=.25),t20); add(cello(43,3.4,.45),t20); add(timp(43,.22,2.),t20)
for m,o,d in [(71,0,1),(69,1,.5),(71,1.5,.5),(67,2,1)]: add(celesta(m+12,d*B+.6,.32),t20+o*B)   # ostinato in major, once
add(celesta(79+12,2.,.22),t20+3*B); add(glock(83+12,1.5,.12),t20+3*B)
for k in range(5): add(jingle(.05-.008*k),t20+k*.09)

# ---------- hall reverb
L=int(SR*2.6); tt=np.arange(L)/SR; ir=lp(rng.standard_normal(L),6)*np.exp(-tt/.7); ir[:int(.02*SR)]=0; ir/=np.sqrt(np.sum(ir**2))
M=1<<int(np.ceil(np.log2(N+L))); wet=np.fft.irfft(np.fft.rfft(dry,M)*np.fft.rfft(ir,M),M)[:N]
out=dry+0.32*wet*np.std(dry)/max(1e-9,np.std(wet))
# ---------- master: soft-clip toward the kit's loudness, 0.5 s fade
out/=np.max(np.abs(out)); target=0.44; lo,hi=.5,20
for _ in range(40):
    g=(lo+hi)/2; r=np.sqrt(np.mean(np.tanh(out*g)**2)); lo,hi=(g,hi) if r<target else (lo,g)
out=np.tanh(out*g); out/=np.max(np.abs(out))/0.93
f=int(SR*.5); out[-f:]*=np.linspace(1,0,f)
print('len %.2fs rms %.3f peak %.3f drive %.2f'%(N/SR,np.sqrt(np.mean(out**2)),np.max(np.abs(out)),g))
st=(np.stack([out,out],1)*32767).astype('<i2')
with wave.open(sys.argv[1] if len(sys.argv)>1 else 'music.wav','wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
