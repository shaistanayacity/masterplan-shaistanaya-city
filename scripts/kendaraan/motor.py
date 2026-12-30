import numpy as np, base64, json
from PIL import Image, ImageDraw
K=4
SP={'vespa':dict(s=(680,100,310,225),d=(92,103,150,240),b=(92,455,150,240),flip=False,PX=587.,g=860,hx=805,fg=945,fp=650.,fc=302,bg=950,bc=303,
 roda=[(1067,725),(242,725)],r=137,badan=[
 ('P',[(92,540),(118,490),(150,435),(215,400),(330,400),(460,420),(560,450),(615,485),(600,520),(598,570),(612,610),(640,640),(520,650),(440,635),(330,612),(200,590),(110,560)],[(640,.17),(620,.20),(560,.25),(500,.235),(450,.19),(400,.13)],[(92,.4),(180,.82),(300,1),(520,.92),(640,.6)],.07),
 ('P',[(228,335),(245,318),(340,322),(430,338),(520,350),(610,350),(655,375),(680,430),(672,465),(650,480),(600,465),(520,425),(430,405),(330,395),(235,385)],[(0,.155)],[(228,.8),(300,1),(560,.95),(680,.62)],.05),
 ('P',[(500,655),(650,622),(700,640),(790,640),(830,620),(870,590),(905,600),(900,660),(850,720),(800,745),(700,745),(580,765),(540,720),(500,690)],[(765,.13),(700,.185),(640,.19)],[(0,1)],.03),
 ('P',[(805,275),(870,245),(905,270),(940,330),(990,410),(1040,495),(1000,520),(960,560),(930,620),(905,670),(860,700),(845,600),(862,560),(858,470),(840,380),(820,320)],[(700,.19),(600,.222),(480,.225),(400,.21),(300,.17),(245,.09)],[(0,1)],.03),
 ('P',[(150,690),(170,655),(300,665),(390,640),(480,650),(540,700),(550,745),(430,780),(310,780),(180,740)],[(0,.15)],[(0,1)],.03),
 ('P',[(105,565),(165,570),(130,612),(100,650),(70,680),(58,668),(85,620)],[(0,.07)],[(0,1)],.015),
 ('C',(212,355,.0),(222,362,.13),.016),('C',(222,362,.13),(365,394,.15),.016)],
 setir=[('P',[(790,240),(782,212),(835,180),(840,140),(870,130),(905,140),(920,180),(915,225),(895,238),(875,262),(812,272)],[(262,.06),(235,.10),(215,.19),(195,.205),(175,.15),(150,.09),(130,.075)],[(0,1)],.03),('C',(805,206,.19),(800,212,.35),.019),
 ('P',[(905,660),(930,600),(985,545),(1040,505),(1100,515),(1150,560),(1178,600),(1120,590),(1067,584),(1010,600),(965,636),(935,680)],[(0,.115)],[(0,1)],.05),('C',(955,570,.075),(1067,725,.075),.02)],spion=(806,82,.365,.058)),
'nmax':dict(s=(685,95,310,215),d=(92,95,150,240),b=(92,470,150,240),flip=True,PX=590.,g=828,hx=715,fg=930,fp=658.,fc=303,bg=915,bc=305,
 roda=[(198,690),(1027,687)],r=144,badan=[
 ('P',[(325,100),(355,130),(395,200),(440,230),(485,310),(470,350),(420,410),(385,470),(345,520),(400,600),(480,660),(620,665),(640,735),(480,740),(360,735),(345,650),(290,590),(235,520),(205,480),(205,440),(165,400),(165,345),(185,310),(240,220)],[(740,.18),(650,.25),(560,.27),(400,.265),(300,.245),(225,.17),(150,.155),(100,.10)],[(165,.62),(230,1),(640,.85)],.05),
 ('P',[(345,520),(385,470),(420,410),(470,455),(530,470),(600,455),(700,450),(880,460),(850,520),(790,570),(760,640),(640,735),(480,740),(400,640)],[(0,.185)],[(0,1)],.06),
 ('P',[(560,465),(590,430),(680,345),(830,325),(930,265),(1140,255),(1145,270),(1165,300),(1140,350),(1040,410),(900,455),(860,465),(700,460)],[(0,.19)],[(560,.62),(700,.85),(860,1),(1000,.98),(1165,.5)],.06),
 ('P',[(755,660),(790,580),(850,545),(940,515),(1060,520),(1110,570),(1105,610),(1085,660),(1030,715),(920,740),(800,720)],[(0,.17)],[(0,1)],.04),
 ('P',[(1040,410),(1170,395),(1165,420),(1232,600),(1200,592),(1110,500)],[(0,.075)],[(0,1)],.015),('C',(1015,425,.13),(1042,530,.13),.024)],
 setir=[('P',[(400,190),(440,155),(520,165),(545,185),(530,205),(470,235),(430,215)],[(0,.11)],[(0,1)],.03),('C',(520,183,.10),(528,186,.35),.019),('P',[(85,565),(130,520),(200,490),(240,500),(240,560),(190,565),(150,575)],[(0,.085)],[(0,1)],.03),('C',(235,520,.09),(196,690,.09),.023)],spion=(512,62,.40,.058))}
def sdpoli(X,Y,p):
    p=np.array(p,float); d=np.full(X.shape,1e9); dl=np.zeros(X.shape,bool); n=len(p)
    for i in range(n):
        a,b=p[i],p[(i+1)%n]; e=b-a; wx,wy=X-a[0],Y-a[1]; t=np.clip((wx*e[0]+wy*e[1])/(e@e),0,1); d=np.minimum(d,np.hypot(wx-e[0]*t,wy-e[1]*t)); c=((a[1]>Y)!=(b[1]>Y))&(X<(b[0]-a[0])*(Y-a[1])/(b[1]-a[1]+1e-12)+a[0]); dl^=c
    return np.where(dl,d,-d)
def jaring(F,o,h):                                                   # surface nets
    S=F>0; nx,ny,nz=F.shape; c=np.stack([S[i:nx-1+i,j:ny-1+j,k:nz-1+k] for i in (0,1) for j in (0,1) for k in (0,1)]); akt=c.any(0)&~c.all(0); id=-np.ones(akt.shape,int); id[akt]=np.arange(akt.sum()); I=np.argwhere(akt); s=np.zeros((len(I),3)); m=np.zeros(len(I)); V=[(i,j,k) for i in (0,1) for j in (0,1) for k in (0,1)]
    for a in V:
        for ax in range(3):
            if a[ax]: continue
            b=list(a); b[ax]=1; fa=F[tuple((I+a).T)]; fb=F[tuple((I+b).T)]; x=(fa>0)!=(fb>0); t=np.where(x,fa/np.where(x,fa-fb,1),0); q=np.array(a,float)[None].repeat(len(I),0); q[:,ax]=t; s+=q*x[:,None]; m+=x
    P=(I+s/m[:,None])*h+o; T=[]
    for ax in range(3):
        u,v=(ax+1)%3,(ax+2)%3; A=np.argwhere(np.diff(S.astype(int),axis=ax)!=0); A=A[(A[:,u]>0)&(A[:,v]>0)&(A[:,u]<akt.shape[u])&(A[:,v]<akt.shape[v])]; E=np.eye(3,dtype=int); q=[id[tuple((A-du*E[u]-dv*E[v]).T)] for du,dv in ((0,0),(1,0),(1,1),(0,1))]; luar=S[tuple(A.T)]
        for a,b,c_ in ((0,1,2),(0,2,3)): T.append(np.where(luar[:,None],np.c_[q[a],q[b],q[c_]],np.c_[q[a],q[c_],q[b]]))
    T=np.concatenate(T); return P,T[(T>=0).all(1)]
def lebur(a,ok,n):                                                   # warna dalam merambat keluar garis
    a=a*ok[...,None]; ok=ok.copy()
    for _ in range(n):
        s=np.zeros_like(a); c=np.zeros(ok.shape)
        for d in ((0,1),(0,-1),(1,0),(-1,0)): s+=np.roll(a*ok[...,None],d,(0,1)); c+=np.roll(ok,d,(0,1))
        q=(~ok)&(c>0); a[q]=s[q]/c[q][:,None]; ok|=q
    return a
def kikis(m,n):
    for _ in range(n): e=m.copy(); e[1:]&=m[:-1]; e[:-1]&=m[1:]; e[:,1:]&=m[:,:-1]; e[:,:-1]&=m[:,1:]; m=e
    return m
OUT={}
for k,c in SP.items():
    im=Image.open(k+'.webp').convert('RGB'); crop=lambda b: im.crop((b[0],b[1],b[0]+b[2],b[1]+b[3])).resize((b[2]*K,b[3]*K),Image.LANCZOS); G=[crop(c[q]) for q in 'sdb']; W0=G[0].size[0]; PX=c['PX']
    rx,ry=c['roda'][0]; r=c['r']; w=G[0].crop((rx-r,ry-r,rx+r,ry+r)); (w.transpose(Image.FLIP_LEFT_RIGHT) if c['flip'] else w).resize((256,256),Image.LANCZOS).save(k+'-roda.png')
    H,W=np.array(G[0]).shape[:2]; yy,xx=np.mgrid[0:H,0:W]; mask=np.zeros((H,W),bool)
    for q in c['badan']+c['setir']:
        if q[0]=='P': mk=Image.new('1',(W,H)); ImageDraw.Draw(mk).polygon(q[1],fill=1); mask|=np.array(mk)
        else: mk=Image.new('1',(W,H)); ImageDraw.Draw(mk).line([q[1][:2],q[2][:2]],fill=1,width=22); mask|=np.array(mk)
    A=[lebur(np.array(G[0]).astype(float),kikis(mask,5 if k=='vespa' else 9),30)]
    for no,g in enumerate(G[1:]):
        a=np.array(g).astype(float); mx,mn=a.max(2),a.min(2); m=(mx-mn>16)|(mx<(105 if k=='vespa' else 135)); mk=Image.new('1',(a.shape[1],a.shape[0])); dr=ImageDraw.Draw(mk)
        for q in {('vespa',0):[('e',(243,107,363,225)),('r',(262,250,340,610)),('r',(165,300,440,520)),('r',(150,170,455,215))],('vespa',1):[('r',(195,315,405,430)),('r',(180,440,425,620)),('r',(250,120,355,200))],('nmax',0):[('r',(190,110,412,620))],('nmax',1):[('r',(170,300,440,420)),('r',(240,110,360,200))]}[(k,no)]: (dr.ellipse if q[0]=='e' else dr.rectangle)(q[1],fill=1)
        m=kikis(m,3)|np.array(mk); A.append(lebur(a,m,60))
    sk=720/900; at=Image.new('RGB',(2048,720),(40,40,42)); at.paste(Image.fromarray(np.clip(A[0],0,255).astype('uint8')).resize((1040,int(H*1040/W)),Image.LANCZOS),(0,0))
    for i,a in enumerate(A[1:]): at.paste(Image.fromarray(np.clip(a,0,255).astype('uint8')).resize((450,720),Image.LANCZOS),(1048+i*458,0))
    a=np.asarray(at)/255.; Image.fromarray((np.clip((a-a.mean(2,keepdims=True))*(1.35 if k=='vespa' else 1.1)+a.mean(2,keepdims=True)*(.96 if k=='vespa' else .85),0,1)*255).astype('uint8')).save(k+'.png')
    fx=(lambda p:W0-p) if c['flip'] else (lambda p:p); O={}
    for bag in ('badan','setir'):
        h=.0255; pts=np.array([p for q in c[bag] for p in (q[1] if q[0]=='P' else (q[1][:2],q[2][:2]))],float); x0,x1=pts[:,0].min()/PX-.06,pts[:,0].max()/PX+.06; y0,y1=pts[:,1].min()/PX-.06,pts[:,1].max()/PX+.06; X=np.arange(x0,x1,h); Y=np.arange(y0,y1,h); Z=np.arange(-.44,.4401,h); XX,YY=np.meshgrid(X,Y,indexing='ij'); F=np.full((len(X),len(Y),len(Z)),-1.)
        for q in c[bag]:
            if q[0]=='P':
                d2=sdpoli(XX*PX,YY*PX,q[1])/PX; wh=np.array(sorted(q[2]),float); wx=np.array(q[3],float); w=np.interp(YY*PX,wh[:,0],wh[:,1])*np.interp(XX*PX,wx[:,0],wx[:,1]); d1=w[...,None]-np.abs(Z); r_=np.minimum(q[4],w*.9)[...,None]; f=r_-np.sqrt(np.maximum(r_-d2[...,None],0)**2+np.maximum(r_-d1,0)**2)
            else:
                a,b=[np.array([p[0]/PX,p[1]/PX,p[2]]) for p in q[1:3]]; Q=np.stack(np.broadcast_arrays(XX[...,None],YY[...,None],np.abs(Z)),-1); e=b-a; t=np.clip(((Q-a)@e)/(e@e),0,1); f=q[3]-np.linalg.norm(Q-a-t[...,None]*e,axis=-1)
            F=np.maximum(F,f)
        P,T=jaring(F,np.array([X[0],Y[0],Z[0]]),h); n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); cen=P[T].mean(1)
        # arah luar: bandingkan dengan gradien medan
        gi=[np.clip(np.round((cen[:,i]+n[:,i]*h-[X[0],Y[0],Z[0]][i])/h).astype(int),0,F.shape[i]-1) for i in range(3)]; go=[np.clip(np.round((cen[:,i]-n[:,i]*h-[X[0],Y[0],Z[0]][i])/h).astype(int),0,F.shape[i]-1) for i in range(3)]; bal=F[tuple(gi)]>F[tuple(go)]
        if bal.mean()>.5: T=T[:,::-1]; n=-n
        maju=n[:,0]*(-1 if c['flip'] else 1); px=fx(cen[:,0]*PX); depan=(maju>.55)&(px>(800 if k=='vespa' else 740)); bel=(maju<-.55)&(px<330); at_=np.where(depan,1,np.where(bel,2,0)); V=P[T]; pz,ph=V[...,2],(c['g']/PX-V[...,1])
        us=V[...,0]*PX/W0*1040/2048; vs=V[...,1]*PX/H*(H*1040/W)/720
        uf=(1048+np.clip((c['fc']-pz*c['fp'])/600,0,1)*450)/2048; vf=np.clip((c['fg']-ph*c['fp'])/960,0,1); ub=(1048+458+np.clip((c['bc']+pz*c['fp'])/600,0,1)*450)/2048; vb=np.clip((c['bg']-ph*c['fp'])/960,0,1)
        u=np.where(at_[:,None]==1,uf,np.where(at_[:,None]==2,ub,us)); v=np.where(at_[:,None]==1,vf,np.where(at_[:,None]==2,vb,vs)); zz=-.335+(c['hx']-fx(V[...,0]*PX))/PX; pos=np.stack([pz*(1 if not c['flip'] else -1),ph,zz],-1)
        if True:                                                    # cermin sumbu: hadap depan = -z
            T2=np.arange(len(T)*3).reshape(-1,3); a_,b_,c_=pos[:,0],pos[:,1],pos[:,2]; nn=np.cross(b_-a_,c_-a_); N0=np.stack([n[:,2]*(1 if not c['flip'] else -1),-n[:,1],-n[:,0]*(1 if not c['flip'] else -1)],-1)
            if (nn*N0).sum(1).mean()<0: pos=pos[:,::-1]; u=u[:,::-1]; v=v[:,::-1]
        key=np.round(np.concatenate([pos,u[...,None],v[...,None]],-1).reshape(-1,5)*[8000,8000,8000,16000,16000]).astype(int); uq,inv=np.unique(key,axis=0,return_inverse=True); off=np.array([8000,800,12000,0,0]); q=(uq+off); assert q.min()>=0 and q.max()<65536 and len(uq)<65536,(q.min(),q.max()); O[bag]={'n':len(uq),'p':base64.b64encode(q.astype('<u2').tobytes()).decode(),'i':base64.b64encode(inv.reshape(-1).astype('<u2').tobytes()).decode()}; print(k,bag,'titik',len(uq),'segitiga',len(T))
    zr=[-.335+(c['hx']-fx(p[0]))/PX for p in c['roda']]; s=c['spion']; OUT[k]={**O,'roda':[round(float(a),3) for a in zr],'R':round(c['r']/PX,3),'spion':[s[2],round((c['g']-s[1])/PX,3),round(-.335+(c['hx']-fx(s[0]))/PX,3),s[3]]}
json.dump(OUT,open('motor.json','w'),separators=(',',':')); print({k:(o['roda'],o['R'],o['spion']) for k,o in OUT.items()})
