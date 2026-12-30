import numpy as np, base64, sys
from PIL import Image, ImageDraw, ImageFilter
SR="sedan-lembar.webp"                                   # lembar 360 derajat dari pemilik
im=Image.open(SR).convert('RGB'); K=4
def crop(x,y,w,h): return im.crop((x,y,x+w,y+h)).resize((w*K,h*K),Image.LANCZOS)
S,F,B=crop(680,180,320,130),crop(83,180,170,130),crop(83,498,170,130)
for g,box in ((F,(283,335,408,397)),(B,(963,320,1083,373))):       # pelat polos
    x0=0 if g is F else 680; ImageDraw.Draw(g).rectangle((box[0]-x0,box[1],box[2]-x0,box[3]),fill=(38,38,41))
def isi(g,cut):                                                     # latar diganti warna bodi terdekat supaya tepi tidak abu-abu
    a=np.asarray(g).astype(float); mx,mn=a.max(2),a.min(2); terang=(mn>135)&(mx-mn<26); h,w=terang.shape
    m=np.zeros((h,w),bool); m[0,:]=m[:,0]=m[:,-1]=True; m&=terang
    for _ in range(3000):
        n=m.copy(); n[1:]|=m[:-1]; n[:-1]|=m[1:]; n[:,1:]|=m[:,:-1]; n[:,:-1]|=m[:,1:]; n&=terang
        if (n==m).all(): break
        m=n
    for c in cut: m[c[1]:c[3],c[0]:c[2]]=True
    ok=~m; e=ok.copy()
    for _ in range(5): e[1:-1,1:-1]&=e[:-2,1:-1]&e[2:,1:-1]&e[1:-1,:-2]&e[1:-1,2:]
    ok=e; a=a*ok[...,None]
    for _ in range(170):
        s=np.zeros_like(a); c=np.zeros(ok.shape)
        for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)): s+=np.roll(a*ok[...,None],(dy,dx),(0,1)); c+=np.roll(ok,(dy,dx),(0,1))
        q=(~ok)&(c>0); a[q]=(s[q]/c[q][:,None]); ok|=q
        if ok.all(): break
    return a
S_=isi(S,[]); F_=isi(F,[(0,110,97,185),(592,110,680,185)]); B_=isi(B,[(0,110,112,172),(568,110,680,172)])
PX,PY=262.2,275.; L=(1250-28)/PX; X=lambda p:(p-28)/PX; H=lambda q:(990-q)/PY; W=.9
def pc(p): p=np.array(p,float); return lambda x:np.interp(x,p[:,0],p[:,1])
def halus(f,x,e=.03): return sum(f(x+d) for d in (-e,-e/2,0,e/2,e))/5
top=pc([(X(a),H(b)) for a,b in [(28,782),(45,770),(80,757),(130,742),(190,726),(250,712),(310,702),(370,692),(440,650),(520,606),(600,583),(660,575),(740,573),(810,574),(880,581),(960,603),(1040,640),(1120,671),(1200,681),(1232,688),(1250,720)]])
bw=pc([(0,.245),(.12,.225),(.45,.215),(1.2,.23),(3.4,.23),(4.1,.25),(4.35,.30),(L,.37)])
AX=[X(247),X(1009)]; AH=.338
def bot(x):
    y=bw(x)
    for a in AX: d=np.clip(1-((x-a)/.395)**2,0,None); y=np.maximum(y,np.where(d>0,AH+.355*np.sqrt(d),0))
    return y
WH=pc([(0,.86),(.3,.89),(.6,.90),(.8,.885),(.93,.85),(1.03,.79),(1.10,.715),(1.2,.655),(1.35,.565),(1.46,.50),(1.52,.46)])
def plan(x):
    f=np.clip(x/.50,0,1)**(1/2.6); r=np.clip((L-x)/.36,0,1)**(1/3.2); return np.minimum(f,r)*(1-.03*np.clip((x-3.6)/1,0,1))
NS,NC=16,9
def bagian(x):                                                      # setengah penampang: sisi (NS titik) lalu atas (NC titik)
    ht=halus(top,x); hb=min(bot(x),ht-.12); pl=plan(x); hs=ht-.055; h=np.linspace(hb,hs,NS); w=WH(h)*pl; w[0]-=.03*pl; w0=w[-1]; s=np.linspace(0,1,NC+1)[1:]**.8; z=w0*(1-s); hh=hs+.055*np.sqrt(1-(z/max(w0,1e-6))**4) if w0>1e-6 else np.full(NC,ht)
    return np.r_[w,z],np.r_[h,hh]
def stasiun(n):
    a=.5*np.linspace(0,1,12)**2.6; b=L-.36*np.linspace(0,1,10)[::-1]**3.2; m=np.linspace(.5,L-.36,n)[1:-1]; e=[]
    for c in AX: e+=list(c+.395*np.sin(np.linspace(-np.pi/2,np.pi/2,11)))+[c-.4,c+.4]
    x=np.unique(np.round(np.r_[a,b,m,e],4)); k=[x[0]]
    for v in x[1:]:
        if v-k[-1]>.0035 or v==x[-1]: k.append(v)
    return np.array(k)
def jala(xs):
    P=[]
    for x in xs: z,h=bagian(float(x)); P.append(np.c_[np.full(2*len(z)-1,x),np.r_[h,h[:-1][::-1]],np.r_[z,-z[:-1][::-1]]])
    return np.array(P)
def normal(P):
    dx=np.gradient(P,axis=0); dv=np.gradient(P,axis=1); n=np.cross(dv,dx); l=np.linalg.norm(n,axis=2,keepdims=True); n=n/np.maximum(l,1e-9); c=np.array([L/2,.7,0]); s=np.sign(((P-c)*n).sum(2,keepdims=True)); s[s==0]=1; return n*s
xs=stasiun(30); P=jala(xs); N=normal(P); TW,TH=1024,1024
# tekstur: u = urutan stasiun (dibobot panjang), v = urutan penampang
du=np.maximum(np.linalg.norm(np.diff(P,axis=0),axis=2).max(1),.018); u=np.r_[0,np.cumsum(du)]/du.sum(); lv=np.linalg.norm(np.diff(P[len(xs)//2],axis=0),axis=1)+.004; v=np.r_[0,np.cumsum(lv)]/lv.sum()
def grid(A):
    U=(np.arange(TW)+.5)/TW; V=(np.arange(TH)+.5)/TH; i=np.clip(np.searchsorted(u,U)-1,0,len(u)-2); j=np.clip(np.searchsorted(v,V)-1,0,len(v)-2); a=((U-u[i])/(u[i+1]-u[i]))[None,:,None]; b=((V-v[j])/(v[j+1]-v[j]))[:,None,None]; A=A.transpose(1,0,2)
    return (A[j][:,i]*(1-b)+A[j+1][:,i]*b)*(1-a)+(A[j][:,i+1]*(1-b)+A[j+1][:,i+1]*b)*a
p,n=grid(P),grid(N)
def amb(I,x,y):
    h,w,_=I.shape; x=np.clip(x,0,w-1.01); y=np.clip(y,0,h-1.01); a=x.astype(int); b=y.astype(int); fx=(x-a)[...,None]; fy=(y-b)[...,None]; return (I[b,a]*(1-fx)+I[b,a+1]*fx)*(1-fy)+(I[b+1,a]*(1-fx)+I[b+1,a+1]*fx)*fy
x,h,z=p[...,0],p[...,1],p[...,2]
cs=amb(S_,28+x*PX,470-h*PY); cf=amb(F_,344-z*351,500-h*308); cb=amb(B_,344+z*340,497-h*306)
nx,ny,nz=np.abs(n[...,0]),n[...,1],np.abs(n[...,2]); ws=nz**4; we=(nx+.75*np.clip(ny,0,1))**4; mid=X(745); r=np.clip((x-mid)/.5+.5,0,1)[...,None]; ce=cf*(1-r)+cb*r; t=(we/(we+ws+1e-9)); t=np.clip((t-.35)/.3,0,1); t=(t*t*(3-2*t))[...,None]; C=cs*(1-t)+ce*t
lum=C.mean(2); Vv=((np.arange(TH)+.5)/TH)[:,None]; e0=v[NS-1]; tepi=np.clip(np.minimum(Vv-e0,(1-e0)-Vv)/.006+.5,0,1)*np.ones((1,TW)); atap=(x>X(575))&(x<X(926))&(tepi>.5); mer=np.clip((C[...,0]-C[...,1]-10)/14,0,1); mer=np.where(atap,1,mer*np.clip((ny-.25)/.25,0,1))*tepi; mer=mer[...,None]
dasar=np.array([168,22,30.])*np.clip(.62+lum/420,.7,1.12)[...,None]; dasar=np.where(atap[...,None],np.array([150,18,26.])*(1+.10*np.cos((x-mid)*2.2))[...,None],dasar); C=C*(1-mer)+dasar*mer
for a in AX:
    q=((x-a)/.41)**2+((h-AH)/.365)**2; g=np.clip((1.06-q)/.1,0,1)[...,None]; C=C*(1-g)+14*g
C=255*np.clip(C/255*1.12,0,1)**.8
C=np.where((h<.26)[...,None]&(C.min(2,keepdims=True)>120),40,C)
Image.fromarray(np.clip(C,0,255).astype('uint8')).save('sedan.png')
for i,cx in enumerate((247,)): S.crop((cx-96,377-96,cx+96,377+96)).resize((256,256),Image.LANCZOS).save('roda.png')
q=np.round((P*np.array([1,1,1])+np.array([0,0,1.2]))*12000).astype('<u2'); open('sedan.txt','w').write(base64.b64encode(q.tobytes()).decode()); import json; json.dump({'n':[len(xs),P.shape[1]],'u':[round(float(a),4) for a in u],'v':[round(float(a),4) for a in v],'L':L,'as':AX,'R':AH},open('sedan.json','w')); print(P.shape,'segitiga',2*(P.shape[0]-1)*(P.shape[1]-1))
