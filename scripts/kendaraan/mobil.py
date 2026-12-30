# umum.py nama : bodi + tekstur dari lembar 360 derajat (ukuran diambil dari foto yang diperbesar 4x)
import numpy as np, base64, json, sys
from PIL import Image, ImageDraw
K=4; NS,NC=16,9; TW=TH=1024
SP={
'ev':dict(s=(680,196,320,120),d=(78,188,180,140),b=(78,512,180,140),x0=37,PX=252.7,PY=275.,g=458,L=4.8,R=.35,W=.9375,roda=[(226,362),(1030,362)],rr=93,ar=(.43,.40),
 top=[(37,275),(55,250),(80,232),(130,210),(200,188),(270,175),(355,163),(400,135),(450,105),(520,72),(600,48),(680,41),(760,41),(850,50),(950,72),(1040,100),(1120,130),(1180,150),(1230,158),(1240,176),(1250,300)],
 bw=[(0,.25),(.12,.215),(.5,.20),(1.2,.19),(3.5,.19),(4.3,.21),(4.55,.29),(4.8,.36)],
 wf=[(0,.90),(.18,.93),(.41,.94),(.706,.93),(.853,.885),(1.0,.80),(1.10,.71),(1.29,.63),(1.41,.56),(1.51,.49)],wb=[(0,.90),(.62,.937),(.853,.91),(1.03,.857),(1.206,.67),(1.41,.59),(1.51,.543)],
 fd=(357,370.,540,340.),fb=(361,359.,540,340.),pel=((259,393,461,458),(255,388,455,460)),hid=(.50,2.6,.36,3.2),atap=(600,905,(24,26,30)),nada=(1.06,.92),mid=745,sp=(-.75,1.08,1.0),spw=0x9fb6d6),
'mpv':dict(s=(680,182,320,130),d=(78,172,180,150),b=(78,494,180,160),x0=37,PX=230.7,PY=248.,g=497,L=5.25,R=.37,W=.98,roda=[(245,406),(1010,406)],rr=91,ar=(.47,.43),
 top=[(37,262),(50,225),(75,210),(130,203),(200,198),(250,178),(270,166),(330,130),(400,88),(470,55),(540,35),(620,24),(700,20),(900,23),(1050,32),(1140,40),(1198,46),(1207,60),(1218,120),(1234,190),(1248,340)],
 bw=[(0,.30),(.12,.24),(.5,.22),(1.2,.21),(3.8,.21),(4.6,.24),(5.0,.28),(5.25,.34)],
 wf=[(0,.95),(.21,.97),(.63,.98),(.98,.95),(1.19,.90),(1.36,.83),(1.67,.74),(1.85,.68),(1.92,.62)],wb=[(0,.95),(.63,.98),(1.0,.96),(1.25,.93),(1.38,.90),(1.6,.85),(1.86,.78),(1.92,.72)],
 fd=(362,327.,582,288.),fb=(358,324.,610,296.),pel=((272,416,446,468),(274,316,443,372)),hid=(.38,3.4,.22,5.5),atap=(545,1125,(226,229,232)),nada=(1.0,.94),mid=800,sp=(-.99,1.36,1.06),spw=0xeceef0),
'suv':dict(s=(680,163,320,140),d=(78,158,180,150),b=(78,482,180,160),x0=35,PX=247.6,PY=270.,g=537,L=4.9,R=.392,W=.96,roda=[(260,433),(1003,433)],rr=106,ar=(.455,.47),
 top=[(35,330),(48,245),(75,222),(110,205),(150,198),(250,190),(370,182),(400,160),(450,120),(510,80),(560,60),(610,46),(680,37),(800,34),(1000,36),(1090,44),(1160,60),(1170,74),(1190,130),(1215,170),(1230,192),(1248,330)],
 bw=[(0,.52),(.15,.42),(.35,.36),(1.4,.34),(3.4,.34),(4.4,.36),(4.7,.43),(4.9,.50)],
 wf=[(0,.95),(.64,.96),(.967,.95),(1.164,.89),(1.31,.82),(1.41,.72),(1.623,.635),(1.787,.56),(1.87,.50)],wb=[(0,.95),(.70,.96),(1.03,.943),(1.294,.906),(1.426,.76),(1.72,.665),(1.87,.57)],
 fd=(358,347.,595,305.),fb=(360,331.,612,303.),pel=((256,412,460,458),(264,280,453,326)),hid=(.33,4.0,.22,5.5),atap=(562,1128,(24,24,27)),nada=(1.12,.86),mid=800,sp=(-.67,1.38,1.04),spw=0x111214,kap=(98,64,47))}
def buat(k):
    c=SP[k]; im=Image.open(k+'.webp').convert('RGB'); crop=lambda b: im.crop((b[0],b[1],b[0]+b[2],b[1]+b[3])).resize((b[2]*K,b[3]*K),Image.LANCZOS)
    S,F,B=crop(c['s']),crop(c['d']),crop(c['b']); S.crop((c['roda'][0][0]-c['rr'],c['roda'][0][1]-c['rr'],c['roda'][0][0]+c['rr'],c['roda'][0][1]+c['rr'])).resize((256,256),Image.LANCZOS).save(k+'-roda.png')
    for g,q in zip((F,B),c['pel']): ImageDraw.Draw(g).rectangle(q,fill=(38,38,41) if k!='suv' else (225,225,226))
    S,F,B=[np.asarray(g).astype(float) for g in (S,F,B)]; L,PX,PY,g0,x0,W,AH=c['L'],c['PX'],c['PY'],c['g'],c['x0'],c['W'],c['R']; X=lambda p:(p-x0)/PX
    tp=np.array(c['top'],float); tx,ty=X(tp[:,0]),(g0-tp[:,1])/PY; tx[-1]=L; mentah=lambda x:np.interp(x,tx,ty); top=lambda x:sum(mentah(x+d) for d in (-.03,-.015,0,.015,.03))/5
    bb=np.array(c['bw']); AX=[X(r[0]) for r in c['roda']]; aa,ab=c['ar']; f_,fe,r_,re=c['hid']; wf,wb=np.array(c['wf']),np.array(c['wb'])
    def bot(x):
        y=np.interp(x,bb[:,0],bb[:,1])
        for a in AX: d=max(0,1-((x-a)/aa)**2); y=max(y,AH+ab*np.sqrt(d)) if d>0 else y
        return y
    WH=lambda h,x:(lambda r:np.interp(h,wf[:,0],wf[:,1])*(1-r)+np.interp(h,wb[:,0],wb[:,1])*r)(np.clip((x/L-.3)/.4,0,1)); plan=lambda x:min(np.clip(x/f_,0,1)**(1/fe),np.clip((L-x)/r_,0,1)**(1/re))
    def bagian(x):
        ht=top(x); hb=min(bot(x),ht-.12); pl=plan(x); hs=ht-.055; h=np.linspace(hb,hs,NS); w=WH(h,x)*pl; w[0]-=.03*pl; w0=w[-1]; z=w0*(1-np.linspace(0,1,NC+1)[1:]**.8); return np.r_[w,z],np.r_[h,hs+.055*np.sqrt(1-(z/max(w0,1e-6))**4) if w0>1e-6 else np.full(NC,ht)]
    e=[]; [e.extend(list(a+aa*np.sin(np.linspace(-np.pi/2,np.pi/2,11)))+[a-aa-.005,a+aa+.005]) for a in AX]; xs=np.unique(np.round(np.r_[f_*np.linspace(0,1,12)**fe,L-r_*np.linspace(0,1,10)[::-1]**re,np.linspace(f_,L-r_,30),e],4)); q=[xs[0]]
    for a in xs[1:]:
        if a-q[-1]>.0035 or a==xs[-1]: q.append(a)
    xs=np.array(q); P=[]
    for x in xs: z,h=bagian(float(x)); P.append(np.c_[np.full(2*len(z)-1,x),np.r_[h,h[:-1][::-1]],np.r_[z,-z[:-1][::-1]]])
    P=np.array(P); N=np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0)); N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-9); s=np.sign(((P-[L/2,.7,0])*N).sum(2,keepdims=True)); s[s==0]=1; N*=s
    du=np.maximum(np.linalg.norm(np.diff(P,axis=0),axis=2).max(1),.018); u=np.r_[0,np.cumsum(du)]/du.sum(); lv=np.linalg.norm(np.diff(P[len(xs)//2],axis=0),axis=1)+.004; v=np.r_[0,np.cumsum(lv)]/lv.sum()
    U=(np.arange(TW)+.5)/TW; V=(np.arange(TH)+.5)/TH; i=np.clip(np.searchsorted(u,U)-1,0,len(u)-2); j=np.clip(np.searchsorted(v,V)-1,0,len(v)-2); a=((U-u[i])/(u[i+1]-u[i]))[None,:,None]; b=((V-v[j])/(v[j+1]-v[j]))[:,None,None]
    def grid(A): A=A.transpose(1,0,2); return (A[j][:,i]*(1-b)+A[j+1][:,i]*b)*(1-a)+(A[j][:,i+1]*(1-b)+A[j+1][:,i+1]*b)*a
    p,n=grid(P),grid(N); x,h,z=p[...,0],p[...,1],p[...,2]
    def amb(I,X_,Y_): H_,W_,_=I.shape; X_=np.clip(X_,0,W_-1.01); Y_=np.clip(Y_,0,H_-1.01); q=X_.astype(int); w=Y_.astype(int); fx=(X_-q)[...,None]; fy=(Y_-w)[...,None]; return (I[w,q]*(1-fx)+I[w,q+1]*fx)*(1-fy)+(I[w+1,q]*(1-fx)+I[w+1,q+1]*fx)*fy
    sx=np.clip(x0+x*PX,x0+6,x0+L*PX-7); cs=amb(S,sx,np.maximum(g0-h*PY,g0-mentah((sx-x0)/PX)*PY+7))
    def ujung(I,f,wt,arah): cx,px,gd,py=f; hw=np.interp(h,wt[:,0],wt[:,1])*px-8; ht=wt[-1,0]; return amb(I,cx+np.clip(arah*z*px,-hw,hw),np.maximum(gd-h*py,gd-ht*py+7))
    cf,cb=ujung(F,c['fd'],wf,-1),ujung(B,c['fb'],wb,1); nx,ny,nz=np.abs(n[...,0]),n[...,1],np.abs(n[...,2]); mid=X(c['mid']); r=np.clip((x-mid)/.5+.5,0,1)[...,None]; t=(nx+.75*np.clip(ny,0,1))**4; t=t/(t+nz**4+1e-9); t=np.clip((t-.35)/.3,0,1); t=(t*t*(3-2*t))[...,None]; C=cs*(1-t)+(cf*(1-r)+cb*r)*t
    Vv=V[:,None]; e0=v[NS-1]; tepi=np.clip(np.minimum(Vv-e0,(1-e0)-Vv)/.006+.5,0,1)*np.ones((1,TW)); a0,a1,wr=c['atap']; m=(np.clip((x-X(a0))/.02,0,1)*np.clip((X(a1)-x)/.02,0,1)*tepi)[...,None]; C=C*(1-m)+np.array(wr,float)*(1+.05*np.cos((x-mid)*1.6))[...,None]*m
    if 'kap' in c:
        lum=C.mean(2); pucat=np.clip((lum-85)/40,0,1)*np.clip((ny-.45)/.25,0,1)*np.clip((X(385)-x)/.1,0,1)*np.clip((x-.12)/.12,0,1); d=np.array(c['kap'],float)*np.clip(.8+lum/700,.8,1.12)[...,None]; C=C*(1-pucat[...,None])+d*pucat[...,None]
    for a_ in AX: q=((x-a_)/(aa+.012))**2+((h-AH)/(ab+.012))**2; m=np.clip((1.04-q)/.08,0,1)[...,None]; C=C*(1-m)+14*m
    f,gm=c['nada']; C=255*np.clip(C/255*f,0,1)**gm; Image.fromarray(np.clip(C,0,255).astype('uint8')).save(k+'.png')
    q=np.round((P+[0,0,1.2])*12000).astype('<u2'); return {'n':[len(xs),P.shape[1]],'u':[round(float(a),4) for a in u],'v':[round(float(a),4) for a in v],'L':L,'as':[round(a,3) for a in AX],'R':AH,'tapak':round(W-.155,3),'spion':c['sp'],'warnaSpion':c['spw'],'titik':base64.b64encode(q.tobytes()).decode()}
D={k:buat(k) for k in SP}; json.dump(D,open('mobil.json','w'),separators=(',',':')); print({k:d['n'] for k,d in D.items()})
