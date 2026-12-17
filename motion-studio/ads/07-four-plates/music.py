# Mikonos 07 "The 4 Plates of Christmas" soundtrack: a modern jazz-lounge take on
# "The Twelve Days of Christmas" (traditional, public domain), written out note by note.
# Key of F, 120 BPM: 1 beat = 0.5 s = 15 frames. Intimate piano lead with celesta doubling, upright-style bass,
# soft string pad, brushed percussion, delicate sleigh bells low in the mix, soft bell/chime swells on the hits.
# Light swing on off-beat eighths; every hit point stays on the straight grid.
# Hit map (beats): 0,1 title words; 2 "at Mikonos"; slots (12 beats) start at 4,16,28,40 (kicker = "On the Nth day"),
# card lands slot+1, ornament hangs slot+11.5 ("tree"); 52 "FIVE GOLD-EN RINGS" swell, drop on 53 (star);
# 54 CTA ("four calling birds, three French hens, two turtle doves"); 60 end card ("and a partridge in a pear tree").
import numpy as np, wave, sys
TOTAL=975; SR=44100; B=0.5; N=int(SR*TOTAL/30); dry=np.zeros(N); rng=np.random.default_rng(12)
SW=0.07   # swing delay (beats) for off-beat eighths
def add(sig,t,g=1.0):
    i=int(round(t*SR)); j=min(N,i+len(sig))
    if 0<=i<N: dry[i:j]+=g*sig[:j-i]
mf=lambda m: 440*2**((m-69)/12)
def partials(freq,dur,parts,attack=0.002,rel=0.04):
    n=int(SR*dur); t=np.arange(n)/SR; s=np.zeros(n)
    for ratio,amp,dec in parts:
        if freq*ratio<SR/2.2: s+=amp*np.sin(2*np.pi*freq*ratio*t+ratio)*np.exp(-t/dec)
    k=max(1,int(attack*SR)); s[:k]*=np.linspace(0,1,k)
    r=int(rel*SR); s[-r:]*=np.linspace(1,0,r); return s
def piano(m,dur=1.0,g=1.0):   # warm felt-ish grand: soft hammer, stretched partials, gentle decay
    f=mf(m); br=1.0 if m<72 else 0.8
    s=partials(f,dur+.4,[(1,1,1.1*br),(2.003,.42,.6),(3.01,.16,.35),(4.02,.07,.22),(5.04,.03,.15)],0.004,0.25)
    s+=partials(f*1.0015,dur+.4,[(1,.35,1.0)],0.004,0.25)
    n=len(s); t=np.arange(n)/SR; s[:int(.01*SR)]+=0.06*rng.standard_normal(int(.01*SR))*np.exp(-t[:int(.01*SR)]/.003)
    return g*s
def celesta(m,dur=1.0,g=1.0): return g*partials(mf(m),dur+.3,[(1,1,.6),(2,.22,.25),(3,.06,.1),(4.1,.04,.06)],0.002,0.2)
def bassp(m,dur=0.5,g=1.0):   # upright-style pluck: thumpy attack, round body
    f=mf(m); n=int(SR*(dur+.15)); t=np.arange(n)/SR
    s=np.sin(2*np.pi*f*t)*np.exp(-t/.7)+.35*np.sin(2*np.pi*2*f*t)*np.exp(-t/.25)+.12*np.sin(2*np.pi*3*f*t)*np.exp(-t/.1)
    s+=.25*np.sin(2*np.pi*f*.5*t)*np.exp(-t/.04)
    k=int(.006*SR); s[:k]*=np.linspace(0,1,k); r=int(.08*SR); s[-r:]*=np.linspace(1,0,r); return g*s
def chime(m,dur=3.5,g=1.0):   # soft tubular/church-bell chime
    return g*partials(mf(m),dur,[(1,.5,2.4),(1.004,.3,2.2),(2.0,.6,1.7),(3.0,.35,1.0),(4.2,.25,.7),(5.4,.15,.45),(0.5,.2,1.6)],0.003,0.3)
def bellswell(m,d,g=1.0):     # reverse-swelling bell cluster into a hit
    n=int(SR*d); t=np.arange(n)/SR; env=(t/d)**2.2
    s=sum(np.sin(2*np.pi*mf(m+o)*t)*a for o,a in [(0,1),(7,.5),(12,.6),(19,.25),(24,.3)])
    s+=.25*np.sin(2*np.pi*mf(m+12)*2.76*t)
    return g*s*env/2.5
def hp(x,a=0.95): y=x.copy(); y[1:]=x[1:]-a*x[:-1]; return y
def lp(x,k=8): return np.convolve(x,np.ones(k)/k,'same')
def brush(g=0.05,d=0.22):     # brush swish
    n=int(SR*d); t=np.arange(n)/SR; env=np.sin(np.pi*np.minimum(1,t/d))**1.5
    return g*hp(lp(rng.standard_normal(n),3),.7)*env
def tap(g=0.06):              # brush tap on 2 and 4
    n=int(SR*.12); t=np.arange(n)/SR; return g*hp(rng.standard_normal(n),.5)*np.exp(-t/.03)
def softkick(g=0.18): t=np.arange(int(SR*.25))/SR; f=55+30*np.exp(-t*25); return g*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*12)
def jingle(g=0.08):           # delicate sleigh-bell shake
    n=int(SR*0.16); t=np.arange(n)/SR; s=0.25*hp(rng.standard_normal(n),0.97)*np.exp(-t/0.025)
    for _ in range(5):
        f=rng.uniform(5000,9500); d=int(rng.uniform(0,0.03)*SR); p=np.sin(2*np.pi*f*t)*np.exp(-t/0.04); s[d:]+=0.2*p[:n-d]
    return g*s
def pad(ms,t0,d,g=0.04):      # soft string pad
    n=int(SR*d); t=np.arange(n)/SR; s=np.zeros(n)
    for m in ms:
        for det in (-0.08,0.0,0.07):
            f=mf(m+det)
            for h in range(1,6): s+=np.sin(2*np.pi*f*h*t+h*1.3+det*40)/h**1.6
    vib=1+0.002*np.sin(2*np.pi*5*t)
    a=np.minimum(1,t/0.45)*np.minimum(1,np.maximum(0,(d-t))/0.5); add(g*s*a*vib/len(ms),t0)

def sw(o): return o+SW if abs((o%1)-.5)<1e-6 else o     # swing off-beat eighths
C4,D4,E4,F4,G4,A4,Bb4,B4,C5,D5,E5,F5,G5,A5=60,62,64,65,67,69,70,71,72,74,76,77,79,81
# same chord functions as the carol (I, IV, V7), just voiced with lounge colour tones
VO={'F':[57,62,67,72],'Bb':[58,62,65,67],'C7':[58,62,64,69],'C':[58,62,64,67],'G7':[59,62,65,69],'F2':[53,57,62,67]}
ROOT={'F':41,'Bb':46,'C7':36,'C':36,'G7':43,'F2':41}
def comp(c,t,g=0.09,d=0.9):
    for k,m in enumerate(VO[c]): add(piano(m,d,g),t+k*0.012)
def lead(m,t,d,g=0.55):        # piano lead (octave up), celesta doubling softly another octave up
    add(piano(m+12,max(.35,d*B),g),t); add(piano(m+24,max(.3,d*B),g*.18),t+.004); add(celesta(m+24,max(.5,d*B+.2),g*.28),t)
def bed(seq,t0,layer,bass_on=True):
    """seq: (beatOffset, chord, beats). Pad + comping on beat 1 and the swung 'and' of 2 + walking-ish bass."""
    for idx,(o,c,d) in enumerate(seq):
        t=t0+o*B; pad(VO[c],t,d*B+.3,.028+.006*layer)
        comp(c,t,.075+.012*layer,min(d*B,1.2))
        if d>=2: comp(c,t+(1.5+SW)*B,.05+.01*layer,.4)
        if bass_on:
            nxt=seq[idx+1][1] if idx+1<len(seq) else c
            r=ROOT[c]
            for k in range(int(np.ceil(d))):
                if o+k>=o+d: break
                if k==0: m=r
                elif k==int(np.ceil(d))-1 and d>=2: m=ROOT[nxt]+(-1 if ROOT[nxt]>r else 1)   # chromatic approach
                else: m=r+[7,12,9,7][k%4]
                add(bassp(m,.48,.42+.04*layer),t+k*B)
def kit(b0,nb,layer):
    for b in range(nb):
        t=(b0+b)*B
        add(brush(.035+.01*layer),t)
        if (b0+b)%2==1: add(tap(.05+.012*layer),t)
        if layer>=1 and b%4==0: add(softkick(.16),t)
        add(jingle(.05+.012*layer),t+(.5+SW)*B)
        if layer>=2: add(jingle(.035),t)

# ---------------- HOOK (beats 0-4): title words on 0,1; "at Mikonos" on 2
add(bellswell(F4+12,0.5,.35),0); add(chime(C5+12,3.0,.20),0); lead(C5,0,1,.5); comp('F',0,.11,1.2); add(bassp(41,.9,.45),0)
add(chime(D5+12,3.0,.16),B); lead(D5,B,1,.45); comp('Bb',B,.1,1.0); add(bassp(46,.9,.4),B)
add(chime(F5+12,3.5,.22),2*B); add(chime(A5,3.5,.12),2*B); comp('F2',2*B,.11,1.6); add(bassp(41,1.2,.45),2*B)
for k,m in enumerate([A5,C5+12,F5+12]): add(celesta(m+12,.7,.22),2*B+k*B/3)
pad(VO['F'],0,4*B,.045)
for b in range(4): add(jingle(.06),(b+.5+SW)*B)
add(brush(.05,.5),3*B)

# ---------------- 4 SLOTS (12 beats each): one verse each, melody straight, lightly swung
VERSE=[(C4,0,.5),(C4,.5,.5),(C4,1,1),(F4,2,.5),(F4,2.5,.5),(F4,3,.75),(E4,3.75,.25),
       (F4,4,.5),(G4,4.5,.5),(A4,5,.5),(Bb4,5.5,.5),(G4,6,.5),(A4,6.5,1.5),
       (A4,8,.5),(Bb4,8.5,.5),(C5,9,.5),(D5,9.5,.5),(Bb4,10,.5),(A4,10.5,.25),(F4,10.75,.25),(G4,11,.5),(F4,11.5,.5)]
HARM=[(0,'F',3.5),(3.5,'C7',.5),(4,'F',1.5),(5.5,'Bb',.5),(6,'C7',.5),(6.5,'F',1.5),(8,'F',1),(9,'Bb',1.5),(10.5,'F',.5),(11,'C7',.5),(11.5,'F',.5)]
for n in range(4):
    s=4+12*n; t0=s*B
    for (m,o,d) in VERSE:
        oo=o if o==11.5 else sw(o)
        lead(m,t0+oo*B,d,.52+.03*n)
    if n>=2:   # gentle answering fill from the celesta in later verses
        for (m,o) in [(C5,7.0),(A4,7.5),(F4,7.75)]: add(celesta(m+24,.6,.10),t0+sw(o)*B)
    bed(HARM,t0,n)
    kit(s,12,min(n,2))
    add(chime(C5+12,2.0,.07),t0)                                              # kicker / phrase start
    add(bellswell(F4+12,.5,.22),t0+.5*B); add(chime(F4+12,3.0,.16),t0+B); add(chime(A4+12,3.0,.08),t0+B)   # card lands
    th=t0+11.5*B; add(bellswell(C5+12,.45,.18),th-.45); add(chime(F5+12,2.8,.15),th); add(celesta(C5+24,1.0,.18),th+.03)  # ornament hangs

# ---------------- FINALE: "FIVE GOLD-EN RINGS" with bell swell, drop on beat 53 (star)
t=52*B
for (m,o,d) in [(C5,0,.5),(D5,.5,.25),(B4,.75,.25)]: lead(m,t+o*B,d,.62); add(celesta(m+24,.8,.2),t+o*B)
pad(VO['G7'],t,B*1.05,.05); comp('C7',t,.08,.5); comp('G7',t+.5*B,.08,.5); add(bassp(36,.45,.45),t); add(bassp(43,.45,.45),t+.5*B)
add(bellswell(F4+12,1.0,.45),53*B-1.0)
for k in range(6): add(jingle(.04+.015*k),52*B+k*B/6)
td=53*B   # DROP: "RINGS" held, bloom of chimes
lead(C5,td,2,.7); add(celesta(C5+24,2.0,.35),td)
for m,g in [(F4,.22),(C5,.2),(F5,.18),(A5,.12)]: add(chime(m+12,4.5,g),td)
comp('F2',td,.12,2.0); add(bassp(41,1.2,.55),td); add(bassp(29,1.2,.3),td); pad(VO['F'],td,1.2,.07)
for k,m in enumerate([C5+12,A5,F5,C5]): add(celesta(m+12,.9,.16),td+.25*B+k*B/4)
# CTA beats 54-60: "four calling birds, three French hens, two turtle doves"
CTA=[(C5,0,.5),(Bb4,.5,.25),(A4,.75,.5),(G4,1.25,.25),(F4,1.5,.5),
     (Bb4,2,.5),(D4,2.5,.5),(F4,3,1),
     (G4,4,.5),(F4,4.5,.25),(E4,4.75,.5),(D4,5.25,.25),(C4,5.5,.5)]
for (m,o,d) in CTA: lead(m,54*B+sw(o)*B,d,.58)
bed([(0,'F',2),(2,'Bb',2),(4,'C7',2)],54*B,3); kit(54,6,2)
add(chime(F5+12,3.0,.12),54*B)
# END CARD beat 60: "and a par-tridge in a pear tree" (broadened), final chord on 63
END=[(A4,0,.25),(Bb4,.25,.25),(C5,.5,.5),(D5,1,.5),(Bb4,1.5,.25),(A4,1.75,.25),(F4,2,.5),(G4,2.5,.5),(F4,3,3)]
for (m,o,d) in END: lead(m,60*B+o*B,d,.6)
bed([(0,'Bb',1.5),(1.5,'F',.5),(2,'C7',1)],60*B,3)
for b in range(60,63): add(brush(.045),b*B); add(jingle(.05),(b+.5+SW)*B)
add(bellswell(F4+12,.5,.3),60*B-.5); add(chime(F5+12,3.5,.18),60*B); add(chime(A5,3.5,.1),60*B)
tf=63*B
for m,g in [(F4,.18),(C5,.16),(F5,.14)]: add(chime(m+12,3.5,g),tf)
comp('F2',tf,.14,2.5); add(bassp(41,1.8,.5),tf); add(bassp(29,1.8,.3),tf); pad(VO['F'],tf,1.5,.06)
add(celesta(F5+24,2.0,.25),tf+.05); add(celesta(A5+12,1.8,.15),tf+.1)
for k in range(5): add(jingle(.06-.01*k),tf+k*.07)

# ---------------- room reverb (FFT convolution with a decaying noise tail)
L=int(SR*1.8); tt=np.arange(L)/SR; ir=lp(rng.standard_normal(L),6)*np.exp(-tt/.45); ir[:int(.012*SR)]=0; ir/=np.sqrt(np.sum(ir**2))
M=1<<int(np.ceil(np.log2(N+L))); wet=np.fft.irfft(np.fft.rfft(dry,M)*np.fft.rfft(ir,M),M)[:N]
out=dry+0.22*wet*np.std(dry)/max(1e-9,np.std(wet))

# ---------------- master: gentle soft-clip toward the kit's loudness, 0.5 s fade
out/=np.max(np.abs(out)); target=0.41
lo,hi=0.5,20
for _ in range(40):
    g=(lo+hi)/2; r=np.sqrt(np.mean(np.tanh(out*g)**2)); lo,hi=(g,hi) if r<target else (lo,g)
out=np.tanh(out*g); out/=np.max(np.abs(out))/0.93
f=int(SR*.5); out[-f:]*=np.linspace(1,0,f)
print('len %.2fs rms %.3f peak %.3f drive %.2f'%(N/SR,np.sqrt(np.mean(out**2)),np.max(np.abs(out)),g))
st=(np.stack([out,out],1)*32767).astype('<i2')
with wave.open(sys.argv[1] if len(sys.argv)>1 else 'music.wav','wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
