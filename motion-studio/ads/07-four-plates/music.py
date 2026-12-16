# Mikonos 07 "The 4 Plates of Christmas" soundtrack.
# Original arrangement of "The Twelve Days of Christmas" (traditional, public domain), written out note by note.
# Key of F, 120 BPM: 1 beat = 0.5 s = 15 frames. Celesta/glockenspiel lead, warm piano, soft string pad,
# sleigh bells throughout, tubular church-bell chimes on the big hits, soft kick + light snare, warm bass.
# Hit map (beats): 0,1 title words; 2 "at Mikonos"; slots (12 beats) start at 4,16,28,40 (kicker = "On the Nth day"),
# card lands slot+1, ornament hangs slot+11.5 ("tree"); 52 "FIVE GOLD-EN RINGS" + bell swell, drop on 53 (star);
# 54 CTA ("four calling birds, three French hens, two turtle doves"); 60 end card ("and a partridge in a pear tree").
import numpy as np, wave, sys
TOTAL=975; SR=44100; B=0.5; N=int(SR*TOTAL/30); out=np.zeros(N); rng=np.random.default_rng(7)
def add(sig,t,g=1.0):
    i=int(round(t*SR)); j=min(N,i+len(sig))
    if 0<=i<N: out[i:j]+=g*sig[:j-i]
mf=lambda m: 440*2**((m-69)/12)
def partials(freq,dur,parts,attack=0.002):
    n=int(SR*dur); t=np.arange(n)/SR; s=np.zeros(n)
    for ratio,amp,dec in parts:
        if freq*ratio<SR/2.2: s+=amp*np.sin(2*np.pi*freq*ratio*t)*np.exp(-t/dec)
    k=max(1,int(attack*SR)); s[:k]*=np.linspace(0,1,k); return s
def celesta(m,dur=1.2,g=1.0): return g*partials(mf(m),dur,[(1,1,.7),(2,.28,.3),(3,.08,.12),(4.1,.05,.06)],0.002)
def glock(m,dur=1.2,g=1.0):   return g*partials(mf(m),dur,[(1,1,.9),(2.76,.35,.25),(5.4,.15,.08),(8.9,.06,.04)])
def piano(m,dur=0.9,g=1.0):   return g*partials(mf(m),dur,[(1,1,.7),(2,.5,.4),(3,.25,.22),(4,.12,.12),(5,.06,.08)],0.003)
def bass(m,dur=0.45,g=1.0):   return g*partials(mf(m),dur,[(1,1,.4),(2,.35,.16),(3,.1,.08)],0.006)
def tubular(m,dur=3.0,g=1.0):  # church-bell chime: inharmonic partials, long decay, slight beating
    f=mf(m); return g*partials(f,dur,[(1,.5,2.2),(1.003,.35,2.0),(2.0,.8,1.6),(3.0,.6,1.0),(4.2,.45,.7),(5.4,.3,.5),(6.8,.2,.35),(0.5,.25,1.4)],0.001)
def hp(x,a=0.95): y=x.copy(); y[1:]=x[1:]-a*x[:-1]; return y
def jingle(g=0.25):   # sleigh-bell shake: cluster of tiny metallic pings + noise
    n=int(SR*0.2); t=np.arange(n)/SR; s=0.35*hp(rng.standard_normal(n),0.97)*np.exp(-t/0.03)
    for _ in range(7):
        f=rng.uniform(4200,9000); d=int(rng.uniform(0,0.035)*SR)
        p=np.sin(2*np.pi*f*t)*np.exp(-t/0.05); s[d:]+=0.25*p[:n-d]
    return g*s
def kick(g=0.4): t=np.arange(int(SR*.3))/SR; f=48+55*np.exp(-t*22); return g*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*10)
def snare(g=0.15): n=int(SR*.18); t=np.arange(n)/SR; return g*(hp(rng.standard_normal(n),0.5)*np.exp(-t/0.045)+0.4*np.sin(2*np.pi*200*t)*np.exp(-t/0.035))
def boom(g=1.0): t=np.arange(int(SR*1.4))/SR; f=42+40*np.exp(-t*7); return g*np.tanh(1.5*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*2.2))
def shake_roll(d,g=0.2,up=True):
    s=np.zeros(int(SR*d)+int(SR*.25)); K=int(d/0.035)
    for k in range(K):
        p=jingle(g*((0.3+0.7*k/K) if up else 1)); i=int(k*0.035*SR); s[i:i+len(p)]+=p[:len(s)-i]
    return s
def swell(d,g=0.3):   # airy noise swell for the bell build
    n=int(SR*d); t=np.arange(n)/SR; return g*hp(rng.standard_normal(n),0.92)*(t/d)**2.5
def pad(ms,t0,d,g=0.05):   # soft string pad: detuned saws (few partials) with slow attack/release
    n=int(SR*d); t=np.arange(n)/SR; s=np.zeros(n)
    for m in ms:
        for det in (-0.07,0.0,0.06):
            f=mf(m+det)
            for h in range(1,7): s+=np.sin(2*np.pi*f*h*t+h)/h**1.3
    a=np.minimum(1,t/0.25)*np.minimum(1,(d-t)/0.3); add(g*s*a/len(ms),t0)

# notes (key of F)
C4,D4,E4,F4,G4,A4,Bb4,B4,C5,D5,E5,F5,G5,A5=60,62,64,65,67,69,70,71,72,74,76,77,79,81
CH={'F':[53,57,60],'Bb':[53,58,62],'C':[52,55,60],'C7':[52,55,58,60],'Dm':[53,57,62],'G7':[55,59,62,65]}
ROOT={'F':41,'Bb':46,'C':36,'C7':36,'Dm':38,'G7':43}
def chord(name,t,g=0.16,dur=1.0):
    for k,m in enumerate(CH[name]): add(piano(m,dur,g),t+k*0.01)
def lead(m,t,d,g=0.8,oct=True):   # celesta lead, doubled by glockenspiel an octave up (softly)
    add(celesta(m+12,max(0.7,d*B+.5),g),t); add(glock(m+24,max(.6,d*B+.3),g*0.22),t)
    if oct: add(piano(m,d*B+.35,g*0.22),t)
def harm_bed(seq,t0,layer):   # seq: list of (beatOffset, chord, beats)
    for (o,c,d) in seq:
        t=t0+o*B
        pad(CH[c],t,d*B+0.15,0.035+0.01*layer)
        for k in range(int(round(d*2))):
            tt=t+k*B/2
            if k%2==0: add(bass(ROOT[c] if k%4==0 else ROOT[c]+7,0.45,.55+.08*layer),tt)
            else: chord(c,tt,.10+.02*layer,.45)
def groove(b0,nb,layer):
    for b in range(nb):
        t=(b0+b)*B
        add(kick(.30+.04*layer),t) if (layer>=1 or b%2==0) else None
        if layer>=2 and b%2==1: add(snare(.12),t)
        add(jingle(.30),t); add(jingle(.20),t+B/2)
        if layer>=1: add(jingle(.13),t+B/4); add(jingle(.13),t+3*B/4)

# ---------------- HOOK (beats 0-4): title words on 0,1; "at Mikonos" on 2
for b,(c,top) in enumerate([('F',C5),('Bb',D5)]):
    add(tubular(top+12,2.5,.30),b*B); add(celesta(top+12,1.4,.8),b*B); chord(c,b*B,.25,1.0); add(bass(ROOT[c],.6,.7),b*B); add(jingle(.45),b*B)
add(tubular(F5+12,3.0,.34),2*B); add(tubular(C5+12,3.0,.2),2*B); chord('F',2*B,.28,1.6); add(bass(41,1.0,.8),2*B)
for k,m in enumerate([F5,A5,C5+12,F5+12]): add(glock(m+12,.7,.5),2*B+k*B/4)
pad(CH['F'],0,4*B,0.05); add(shake_roll(2*B,.22),2*B)
for b in range(4): add(jingle(.28),b*B+B/2)

# ---------------- 4 SLOTS (12 beats each): one verse each, straight melody
# "On the Nth day of Christ-mas / my true love gave to me / and a par-tridge in a pear tree"
VERSE=[(C4,0,.5),(C4,.5,.5),(C4,1,1),(F4,2,.5),(F4,2.5,.5),(F4,3,.75),(E4,3.75,.25),
       (F4,4,.5),(G4,4.5,.5),(A4,5,.5),(Bb4,5.5,.5),(G4,6,.5),(A4,6.5,1.5),
       (A4,8,.5),(Bb4,8.5,.5),(C5,9,.5),(D5,9.5,.5),(Bb4,10,.5),(A4,10.5,.25),(F4,10.75,.25),(G4,11,.5),(F4,11.5,.5)]
HARM=[(0,'F',3.5),(3.5,'C',.5),(4,'F',1.5),(5.5,'Bb',.5),(6,'C',.5),(6.5,'F',1.5),(8,'F',1),(9,'Bb',1.5),(10.5,'F',.5),(11,'C7',.5),(11.5,'F',.5)]
for n in range(4):
    s=4+12*n; t0=s*B
    for (m,o,d) in VERSE: lead(m,t0+o*B,d,.78)
    if n>=1:   # cumulative counter-line on piano for later days
        for (m,o,d) in [(A4,0,2),(C5,2,2),(A4,4,1.5),(D5,5.5,1),(C5,6.5,1.5),(C5,8,1),(D5,9,1.5),(C5,10.5,1),(A4,11.5,.5)]: add(piano(m+12,d*B+.3,.09+.03*n),t0+o*B)
    harm_bed(HARM,t0,n)
    groove(s,12,min(n,2))
    # hits
    add(tubular(C5+12,2.0,.14),t0); add(jingle(.4),t0)                                       # kicker / phrase start
    add(tubular(F4+12,2.6,.30),t0+B); add(boom(.45),t0+B); chord('F',t0+B,.22,1.2); add(glock(F5+12,1.2,.55),t0+B)   # card lands
    th=t0+11.5*B; add(tubular(F5+12,2.4,.26),th); add(glock(C5+24,1.0,.45),th); add(glock(F5+24,1.0,.3),th+0.06); add(kick(.45),th)  # ornament hangs
    if n<3: add(shake_roll(.5,.16),t0+11.5*B)

# ---------------- FINALE: "FIVE GOLD-EN RINGS", drop on beat 53 (star lights)
t=52*B
for (m,o,d) in [(C5,0,.5),(D5,.5,.25),(B4,.75,.25)]: lead(m,t+o*B,d,.95); add(tubular(m+12,1.5,.18),t+o*B)
harm_bed([(0,'C',.5),(.5,'G7',.5)],t,3)
add(swell(1.0,.22),52*B-0.5*B); add(shake_roll(1.0,.24),52*B-0.5*B)
for k,m in enumerate([F4,A4,C5,F5,A5,C5+12]): add(glock(m+12,.5,.35+.1*k),52*B+k*B/6)
td=53*B   # DROP: "RINGS" big with bell swell
lead(C5,td,2,1.1); add(celesta(C5+24,2.5,.6),td)
for m in (F4,C5,F5): add(tubular(m+12,4.0,.34),td)
add(boom(1.0),td); chord('F',td,.32,2.0); add(bass(29,1.6,.9),td); add(bass(41,1.6,.6),td); pad([53,57,60,65],td,1.0*B+0.3,0.09)
add(shake_roll(1.0,.3,False),td)
for k,m in enumerate([C5+12,A5,F5,C5,A4]): add(glock(m+12,.8,.45),td+0.25*B+k*B/4)
# CTA beats 54-60: "four calling birds, three French hens, two turtle doves"
CTA=[(C5,0,.5),(Bb4,.5,.25),(A4,.75,.5),(G4,1.25,.25),(F4,1.5,.5),
     (Bb4,2,.5),(D4,2.5,.5),(F4,3,1),
     (G4,4,.5),(F4,4.5,.25),(E4,4.75,.5),(D4,5.25,.25),(C4,5.5,.5)]
for (m,o,d) in CTA: lead(m,54*B+o*B,d,.85)
harm_bed([(0,'F',2),(2,'Bb',2),(4,'C7',2)],54*B,3); groove(54,6,2)
add(tubular(F5+12,2.5,.24),54*B); add(boom(.5),54*B)
# END CARD beat 60: "and a par-tridge in a pear tree" (broadened), final F
END=[(A4,0,.25),(Bb4,.25,.25),(C5,.5,.5),(D5,1,.5),(Bb4,1.5,.25),(A4,1.75,.25),(F4,2,.5),(G4,2.5,.5),(F4,3,3)]
for (m,o,d) in END: lead(m,60*B+o*B,d,.9)
harm_bed([(0,'Bb',1.5),(1.5,'F',.5),(2,'C7',1)],60*B,3)
for b in range(60,63): add(jingle(.28),b*B); add(jingle(.18),b*B+B/2); add(kick(.3),b*B)
add(boom(.8),60*B); add(tubular(F5+12,3.5,.32),60*B); add(tubular(A5+12,3.5,.2),60*B); add(shake_roll(.6,.25),60*B)
tf=63*B   # final chord
for m in (F4,C5,F5): add(tubular(m+12,3.0,.3),tf)
chord('F',tf,.3,2.0); add(bass(41,1.6,.8),tf); add(bass(29,1.6,.6),tf); pad([53,57,60,65],tf,1.6,0.07); add(shake_roll(.9,.2,False),tf)
add(celesta(F5+12,2.0,.7),tf); add(glock(A5+12,1.5,.3),tf+.05); add(glock(C5+24,1.5,.3),tf+.1)

# master: soft-clip to the kit's loudness (xmas.wav RMS ~0.45 of full scale), 0.5 s fade
out/=np.max(np.abs(out)); target=0.42
lo,hi=0.5,20
for _ in range(40):
    g=(lo+hi)/2; r=np.sqrt(np.mean(np.tanh(out*g)**2))
    lo,hi=(g,hi) if r<target else (lo,g)
out=np.tanh(out*g); out/=np.max(np.abs(out))/0.93
f=int(SR*.5); out[-f:]*=np.linspace(1,0,f)
print('len %.2fs rms %.3f peak %.3f gain %.2f'%(N/SR,np.sqrt(np.mean(out**2)),np.max(np.abs(out)),g))
st=(np.stack([out,out],1)*32767).astype('<i2')
with wave.open(sys.argv[1] if len(sys.argv)>1 else 'music.wav','wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
