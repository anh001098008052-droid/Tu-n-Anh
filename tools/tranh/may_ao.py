# may_ao.py: may áo trên thân CC0 của mẫu VRoid (tư thế chữ T). Mọi lưới và ảnh vải ở đây tự dựng, không lấy từ mẫu quần áo nào.
# 'baba' áo bà ba tay dài không cổ, cài cúc giữa, hai túi vạt; 'bo' áo đồ bộ cổ tròn tay lỡ
# kiểu: 'mo' sơ mi mở cúc khoác ngoài áo thun; 'somi' sơ mi cài cúc; 'thun' áo thun cổ tròn; 'polo' áo thun có cổ
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from mathutils.bvhtree import BVHTree
from mathutils import Vector
def day(P): return [Vector(p) for p in P]
class Than:
    """thân người đã bỏ tay chân thừa: hỏi bán kính theo hướng và mượn trọng số xương của điểm gần nhất"""
    def __init__(s,m,XI,loai):
        da=max((p for p in m.phan if loai(p['ten'])=='da'),key=lambda p:p['P'][:,1].ptp() if hasattr(p['P'],'ptp') else np.ptp(p['P'][:,1])); s.X=m.X; s.P,s.F,s.W=da['P'],da['F'],da['W']; s.XI=XI
        k=np.abs(s.P[:,0])<s.X['taT'][0]+.03; q=[p for p in m.phan if loai(p['ten'])=='quan']; P=[s.P]; F=[s.F[k[s.F].all(1)]]; n=len(s.P)
        for p in q: P.append(p['P']); F.append(p['F']+n); n+=len(p['P'])
        s.bT=BVHTree.FromPolygons(np.concatenate(P).tolist(),np.concatenate(F).tolist()); s.bD=BVHTree.FromPolygons(s.P.tolist(),s.F.tolist()); s.tz=.012
    def r(s,y,th):
        d=np.array([np.sin(th),0,np.cos(th)]); o=np.array([0,y,s.tz])+d*.6; h=s.bT.ray_cast(Vector(o),Vector(-d),.6); return .6-h[3] if h[0] is not None else np.nan
    def rt(s,x,ph,S):  # bán kính cánh tay quanh trục tay
        a,b=s.X['ta'+S],s.X['ct'+S]; t=(x-a[0])/(b[0]-a[0]); c=a+(b-a)*t; d=np.array([0,np.cos(ph),np.sin(ph)]); h=s.bD.ray_cast(Vector(c+d*.25),Vector(-d),.25); return c,d,(.25-h[3] if h[0] is not None else np.nan)
    def w(s,P):
        O=np.zeros((len(P),29))
        for i,p in enumerate(P):
            h=s.bD.find_nearest(Vector(p)); f=s.F[h[2]]; A,B,C=s.P[f]; q=np.array(h[0]); v0,v1,v2=B-A,C-A,q-A; a,b,c,d,e=v0@v0,v0@v1,v1@v1,v2@v0,v2@v1; k=a*c-b*b or 1; v=np.clip((c*d-b*e)/k,0,1); w=np.clip((a*e-b*d)/k,0,1-v); O[i]=s.W[f[0]]*(1-v-w)+s.W[f[1]]*v+s.W[f[2]]*w
        return O/np.maximum(1e-9,O.sum(1,keepdims=True))
def lap(R,vong,n=2):
    for _ in range(n):
        Q=np.pad(R,((1,1),(0,0)),'edge'); R=(Q[:-2]+2*Q[1:-1]+Q[2:])/4; Q=np.concatenate([R[:,-1:],R,R[:,:1]],1) if vong else np.pad(R,((0,0),(1,1)),'edge'); R=(Q[:,:-2]+2*Q[:,1:-1]+Q[:,2:])/4
    return R
def vaNan(R):
    for _ in range(40):
        k=np.isnan(R)
        if not k.any(): break
        Q=np.pad(R,1,'edge'); n=np.stack([Q[:-2,1:-1],Q[2:,1:-1],Q[1:-1,:-2],Q[1:-1,2:]]); m=np.nanmean(np.where(np.isnan(n),np.nan,n),0); R=np.where(k,m,R)
    return R
def luoi(P,U,ra,lat=False):
    """lưới hàng × cột thành tam giác, quay mặt ra ngoài; ra: hướng ra ngoài của từng đỉnh"""
    n,m=P.shape[:2]; i=np.arange(n*m).reshape(n,m); a,b,c,d=i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,1:].ravel(),i[1:,:-1].ravel(); F=np.concatenate([np.c_[a,b,c],np.c_[a,c,d]]); V=P.reshape(-1,3); N=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); O=ra.reshape(-1,3)
    if (N*O[F].mean(1)).sum()<0: F=F[:,::-1]; N=-N
    Q=np.zeros_like(V)
    for k in range(3): np.add.at(Q,F[:,k],N)
    # đỉnh trùng chỗ (mép khép vòng) dùng chung pháp tuyến
    key=np.round(V*1e5).astype(int); _,iv=np.unique(key,axis=0,return_inverse=True); iv=iv.ravel(); S=np.zeros((iv.max()+1,3)); np.add.at(S,iv,Q); Q=S[iv]; Q/=np.maximum(1e-9,np.linalg.norm(Q,axis=1,keepdims=True)); return V,F,Q,U.reshape(-1,2)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def thanAo(s,g,y0,ph,rong,cots,hangs,co,UV,deu=0):
    """thân áo: g(θ) mép trên, y0 gấu, ph(t) nửa góc hở phía trước"""
    X=s.X; ys=np.linspace(y0,1.56*X['co'][1]/1.456,64); tt=np.linspace(-np.pi,np.pi,97); R=vaNan(np.array([[s.r(y,t) for t in tt] for y in ys])); R=np.minimum(R,.30)
    # vải treo: đi xuống thì không thu vào quá nhanh
    H=R.copy(); dy=ys[1]-ys[0]; yn=X['lung2'][1]+.04
    for i in range(len(ys)-2,-1,-1):
        if ys[i]<yn: H[i]=np.maximum(R[i],H[i+1]-dy*.16)
    H=lap(H,True,3); H=np.maximum(H,R+.002)
    t=np.linspace(0,1,hangs)[:,None]; u=np.linspace(0,1,cots)[None]; f=ph(t); th=f+(2*np.pi-2*f)*u; g_=g(th); y=y0+(g_-y0)*t**.94; ti=((th+np.pi)%(2*np.pi)-np.pi); a=np.clip((y-ys[0])/dy,0,len(ys)-1.001); b=(ti+np.pi)/(2*np.pi)*96; b=np.clip(b,0,95.999); i,j=a.astype(int),b.astype(int); fa,fb=a-i,b-j
    r=(H[i,j]*(1-fa)+H[i+1,j]*fa)*(1-fb)+(H[i,j+1]*(1-fa)+H[i+1,j+1]*fa)*fb; r=r+rong(t,ti); r=lap(r,ph(0.5)<1e-3,1)
    # nếp vải lượn nhẹ ở gấu
    r=r+.0045*(1-t)**2*np.sin(ti*7+1.3)+.003*(1-t)**2*np.sin(ti*13)
    P=np.stack([np.sin(th)*r,np.broadcast_to(y,r.shape),s.tz+np.cos(th)*r],-1); ra=np.stack([np.sin(th),0*th,np.cos(th)],-1); u0,v0,u1,v1=UV; tv=t
    if deu: e=np.linalg.norm(np.diff(P,axis=0),axis=2).mean(1); tv=np.r_[0,np.cumsum(e)]; tv=(tv/tv[-1])[:,None]  # vải có hoa: trải theo độ dài thật để hoa không bị kéo dài ở vai
    U=np.stack([u0+(u1-u0)*np.broadcast_to(u,r.shape),v1+(v0-v1)*np.broadcast_to(tv,r.shape)],-1); return P,ra,U,th
def tayAo(s,S,dai,e0,e1,UV):
    a,b=s.X['ta'+S],s.X['ct'+S]; L=abs(b[0]-a[0]); sg=1 if S=='T' else -1; nh=8 if dai<1 else 16; xs=a[0]+sg*np.linspace(-.022,dai*L,nh); ph=np.linspace(0,2*np.pi,21); R=np.zeros((nh,21)); C=np.zeros((nh,3)); Dd=np.zeros((21,3))
    for i,x in enumerate(xs):
        for j,q in enumerate(ph): C[i],Dd[j],R[i,j]=s.rt(x,q,S)
    R=vaNan(np.minimum(R,.075)); t=np.linspace(0,1,nh)[:,None]; R=np.maximum(R,np.median(R,1,keepdims=True)*.96); R=lap(R[:,:-1],True,2); R=np.c_[R,R[:,:1]]; R=R+(e0+(e1-e0)*t)*ss(-.12,.35,t)-.010*(1-ss(0,.3,t))+.004*t*np.sin(ph*3+1)
    P=C[:,None]+Dd[None]*R[...,None]; ra=np.broadcast_to(Dd[None],P.shape); u0,v0,u1,v1=UV; U=np.stack([np.broadcast_to(u0+(u1-u0)*ph/(2*np.pi),R.shape),v0+(v1-v0)*np.broadcast_to(t,R.shape)],-1); return P,ra,U
def coAo(P,ra,mo,UV,cao=.020,xoe=.017,b=None):
    """cổ bẻ: đi lên theo gáy rồi gập ra ngoài; phía trước xòe thành ve, đầu ve nhọn. b: mặt áo và người, cổ luôn nằm trên mặt này"""
    v=P[-1]; d=ra[-1]; n=len(v); u=np.linspace(0,1,n); tr=np.minimum(u,1-u)*2; k=1-ss(0,.42,tr); up=np.array([0,1.,0]); c=cao*(1-.45*k)[:,None]; x=xoe*(1+.9*k)[:,None]; ha=(.038+.010*k+.017*np.exp(-((tr-.15)/.085)**2)-.012*(1-ss(0,.06,tr)))[:,None]
    H=[v-d*.004,v+up*c*.75-d*.003,v+up*c+d*.006,v+up*c*.55+d*x*.55]+[v+up*(c*(.55*(1-t))+(c-ha)*t)+d*x*(.55+(.40 if mo else .35)*t) for t in(.36,.70,1.)]; Q=np.stack(H); m=len(Q); N=np.broadcast_to(d[None],Q.shape)+up*.4
    if b is not None:
        E=np.zeros(Q.shape[:2]+(3,))
        for i in range(3,m):
            t=(i-3)/(m-4); day=.0045+.0045*np.sin(np.pi*min(1,t*.8+.2))  # phồng nhẹ giữa bản cổ, mép áp sát vải
            for j in range(n):
                g,nn,_,r=b.find_nearest(Vector(Q[i,j]))
                if g is None: continue
                g,nn=np.array(g),np.array(nn); nn=nn if nn@(d[j]+up*.8)>0 else -nn; h=(Q[i,j]-g)@nn
                if h<day or t>.6: E[i,j]=nn*(day-h) if h<day else (g+nn*day-Q[i,j])*(.8 if h<.03 else 0)
        for _ in range(3): E[:,1:-1]=(E[:,:-2]+E[:,1:-1]*2+E[:,2:])/4
        Q=Q+E
        for i in range(3,m):  # sau khi là phẳng, bảo đảm không điểm nào còn chìm
            for j in range(n):
                g,nn,_,r=b.find_nearest(Vector(Q[i,j]))
                if g is None: continue
                g,nn=np.array(g),np.array(nn); nn=nn if nn@(d[j]+up*.8)>0 else -nn; h=(Q[i,j]-g)@nn
                if h<.0038: Q[i,j]+=nn*(.0038-h)
        # mép dưới gập dày: thêm một vòng quay vào trong cho cổ có bề dày
        Q=np.concatenate([Q,Q[-1:]-(N[-1:]/np.linalg.norm(N[-1:],axis=-1,keepdims=True))*.0030]); N=np.concatenate([N,N[-1:]*.3-up*.8]); m+=1
    u0,v0,u1,v1=UV; U=np.stack([np.broadcast_to(u0+(u1-u0)*u,Q.shape[:2]),v0+(v1-v0)*np.broadcast_to(np.linspace(0,1,m)[:,None],Q.shape[:2])],-1); return Q,N,U
def nep(d,a,b,w,m,cong=0.):
    """một nếp vải: vệt nhọn hai đầu"""
    a,b=np.array(a,float),np.array(b,float); v=b-a; n=np.array([-v[1],v[0]])/max(1e-6,np.hypot(*v)); t=np.linspace(0,1,14); c=a+v*t[:,None]+n*(np.sin(np.pi*t)*cong)[:,None]; r=(np.sin(np.pi*t)**.8*w)[:,None]; d.polygon([tuple(p) for p in np.r_[c+n*r,(c-n*r)[::-1]]],fill=m)
def vai(kieu):
    """ảnh vải xám sáng 1024: thân áo ở trên, tay áo và cổ ở dưới. Nhân với màu áo sau"""
    n=1024; I=Image.new('L',(n,n),238); d=ImageDraw.Draw(I); rg=np.random.default_rng(5); H=int(n*.64)
    for s_ in(1,-1):
        X=lambda u:n*(.5+s_*u)
        for (a,b,w,c) in(((.27,.20),(.15,.36),7,14),((.29,.26),(.18,.47),8,18),((.25,.58),(.10,.50),6,-12),((.30,.66),(.14,.62),7,-16),((.36,.24),(.42,.42),7,10),((.40,.80),(.36,.55),8,8),((.12,.92),(.09,.70),7,-6),((.24,.95),(.27,.76),8,8),((.46,.90),(.44,.68),6,5),((.04,.30),(.06,.52),5,6)): nep(d,(X(a[0]),a[1]*H),(X(b[0]),b[1]*H),w,206,c*s_)
    y0,y1=int(n*.66),int(n*.86)
    for i in range(11): x=rg.uniform(0,n); nep(d,(x,y0+rg.uniform(4,50)),(x+rg.uniform(-60,60),y0+rg.uniform(90,190)),6,208,rg.uniform(-10,10))
    I=I.filter(ImageFilter.GaussianBlur(2.2)); d=ImageDraw.Draw(I)
    d.line([(0,H-17),(n,H-17)],fill=196,width=3); d.line([(0,y1-16),(n,y1-16)],fill=196,width=3)  # đường may gấu
    if kieu in('mo','somi'):
        for x in(22,n-22): d.line([(x,0),(x,H)],fill=196,width=3)
        d.line([(n*.18,H*.13),(n*.82,H*.13)],fill=200,width=3)  # cầu vai
        for x in(.155,.845): 
            if kieu=='somi' or x<.5: d.rounded_rectangle((n*x-58,H*.30,n*x+58,H*.50),10,outline=192,width=4); d.line([(n*x-58,H*.335),(n*x+58,H*.335)],fill=198,width=3)
        if kieu=='somi':
            for i in range(6): y=H*(.07+i*.155); d.ellipse((n-20,y-7,n-6,y+7),fill=150)
    if kieu=='baba':  # nẹp cúc giữa ngực, hai túi vạt trước
        for x in(16,n-16): d.line([(x,0),(x,H)],fill=192,width=3)
        for i in range(5): y=H*(.10+i*.17); d.ellipse((n-14,y-7,n,y+7),fill=140); d.ellipse((0,y-7,8,y+7),fill=140)
        for x in(.13,.87): d.rounded_rectangle((n*x-62,H*.66,n*x+62,H*.90),8,outline=190,width=4); d.line([(n*x-62,H*.70),(n*x+62,H*.70)],fill=196,width=3)
    if kieu=='polo':
        d.rectangle((0,0,20,H*.30),fill=222); d.rectangle((n-20,0,n,H*.30),fill=222); d.line([(20,0),(20,H*.30)],fill=190,width=4); d.line([(n-20,0),(n-20,H*.30)],fill=190,width=4)
    y2=int(n*.88); d.rectangle((0,y2,n,n),fill=244); d.line([(0,n-14),(n,n-14)],fill=200,width=3); return np.asarray(I).astype('f4')/255
def hoaVai(n,mau,co=1.,hat=3):
    """hoa văn vải đồ bộ: bông năm cánh và lá nhỏ rải đều, tự vẽ; trả về màu và độ phủ"""
    q=n*2; I=Image.new('RGBA',(q,q),(0,0,0,0)); d=ImageDraw.Draw(I); rg=np.random.default_rng(hat); b=int(q/(12/co)); 
    for j in range(-1,q//b+2):
        for i in range(-1,q//b+2):
            x=(i+.5*(j%2)+rg.uniform(-.16,.16))*b; y=(j+rg.uniform(-.16,.16))*b; R=b*rg.uniform(.17,.25); a0=rg.uniform(0,6.28); c=mau[rg.integers(len(mau)-1)]
            for k in range(2): a=a0+k*2.6; X,Y=x+np.cos(a)*R*1.55,y+np.sin(a)*R*1.55; d.ellipse((X-R*.42,Y-R*.42,X+R*.42,Y+R*.42),fill=mau[-1])
            for k in range(5): a=a0+k*1.2566; X,Y=x+np.cos(a)*R*.62,y+np.sin(a)*R*.62; d.ellipse((X-R*.48,Y-R*.48,X+R*.48,Y+R*.48),fill=c)
            d.ellipse((x-R*.28,y-R*.28,x+R*.28,y+R*.28),fill='#ffe08a')
    a=np.asarray(I.resize((n,n),Image.LANCZOS)).astype('f4')/255; return a[...,:3],a[...,3:]
def may(m,kieu,XI,loai,them):
    s=Than(m,XI,loai); X=s.X; yc=X['co'][1]; ho=X['cho'][1]; L=[]; mk={'textureProperties':{},'vectorProperties':{'_Color':[1,1,1,1]}}
    def dua(ten,k,Ps,a,w=None):
        V,F,N,U=[],[],[],[]; c=0
        for P,ra,u in Ps:
            v,f,n,q=luoi(P,u,ra); V.append(v); F.append(f+c); N.append(n); U.append(q); c+=len(v)
        P=np.concatenate(V); W=s.w(P)
        # phần dưới hông đi theo hông, chỉ hơi theo đùi; để áo không bị xé theo hai chân
        d=np.clip((ho+.04-P[:,1])/.14,0,1); g=np.zeros((len(P),29)); q=np.clip(d-.45,0,1)*.45; x=np.clip(P[:,0]/.14*.5+.5,0,1); g[:,XI['cho']]=1-q; g[:,XI['duiT']]=q*x; g[:,XI['duiP']]=q*(1-x); W=W*(1-ss(0,.35,d))[:,None]+g*ss(0,.35,d)[:,None]
        L.append(dict(ten=ten,k0=k,m=mk,P=P,N=np.concatenate(N),U=np.concatenate(U),W=W,F=np.concatenate(F),B=np.zeros_like(P),M=np.zeros_like(P),a0=a))
    mo=kieu=='mo'; sm=kieu in('mo','somi','polo'); pi=np.pi
    g=lambda th:yc+(.040 if sm else .026)-(.052 if mo else .040 if sm else .036)*ss(.45,1.,(np.cos(th)+1)/2)
    if kieu=='baba': g=lambda th:yc+.020-.050*ss(.35,1.,(np.cos(th)+1)/2)
    if mo: ph=lambda t:.32-.10*ss(0,.45,t)+.42*ss(.60,1,t)
    elif sm: ph=lambda t:1e-6+.46*ss(.80,1,t)
    else: ph=lambda t:t*0+1e-6
    dai=them.get('dai',-.075); y0=ho+dai
    rong=lambda t,ti:(.010+.016*ss(1,.45,t)+.012*ss(.5,0,t))+(.010*np.exp(-(np.abs(ti)-.25)**2/.06)*(1-t) if mo else 0)
    P,ra,U,th=thanAo(s,g,y0,ph,rong,45,22,sm,(.0,.0,1.,.64),bool(them.get('hoa'))); v=vai(kieu); a=np.dstack([v,v,v,np.ones_like(v)]); B=[(P,ra,U)]; tay=them.get('tay',.66)
    for S in 'TP': B.append(tayAo(s,S,tay,.012,.024 if tay<.9 else .014,(0,.66,1,.86)))
    if sm:
        V,F,c=[],[],0
        for P_,ra_,u_ in B: v_,f_,_,_=luoi(P_,u_,ra_); V.append(v_); F.append(f_+c); c+=len(v_)
        F.append(s.F+c); V.append(s.P); B.append(coAo(P,ra,mo,(0,.88,1,1),b=BVHTree.FromPolygons(np.concatenate(V).tolist(),np.concatenate(F).tolist())))
    else:  # bo cổ tròn
        q=P[-1]; d=ra[-1]; up=np.array([0,1.,0]); Q=np.stack([q+d*.001,q+up*.009+d*.002,q+up*.012-d*.005]); u=np.linspace(0,1,Q.shape[1]); B.append((Q,np.broadcast_to(d,Q.shape),np.stack([np.broadcast_to(u,Q.shape[:2]),.88+.12*np.broadcast_to(np.linspace(0,1,3)[:,None],Q.shape[:2])],-1)))
    dua('MayTops_'+kieu,'ao',B,a)
    if mo:  # áo thun trong: chỉ mảng trước
        g2=lambda th:yc-.006-.018*ss(.5,1.,(np.cos(th)+1)/2); ph2=lambda t:t*0+(pi+.0)
        s2=thanAo(s,g2,y0-.012,lambda t:t*0+1e-6,lambda t,ti:.004+.009*ss(1,.4,t),49,14,0,(0,0,1,1)); P2,r2,U2,_=s2; n=P2.shape[1]; ix=np.r_[np.arange(n-9,n-1),np.arange(0,9)]; P2,r2=P2[:,ix],r2[:,ix]; lui=np.r_[.011,.007,.003,np.zeros(len(ix)-6),.003,.007,.011]; P2=P2-r2*lui[None,:,None]; U2=np.stack(np.broadcast_arrays(np.linspace(0,1,len(ix))[None],np.linspace(1,0,len(P2))[:,None]),-1); I=Image.new('L',(256,256),240); d=ImageDraw.Draw(I)
        for a_,b_ in(((60,60),(96,150)),((196,60),(160,150)),((80,240),(100,170)),((180,240),(150,180)),((128,120),(120,210))): nep(d,a_,b_,4,212,6)
        d.line([(0,9),(256,9)],fill=205,width=3); v2=np.asarray(I.filter(ImageFilter.GaussianBlur(1))).astype('f4')/255; dua('MayTrong','trong',[(P2,r2,U2)],np.dstack([v2,v2,v2,np.ones_like(v2)]))
    if them.get('tui'):  # túi đeo chéo: quai căng qua vai trái (người mặc), túi nằm hông phải hơi về sau
        V=np.concatenate([q['P'] for q in L]); n0=0; Fs=[]
        for q in L: Fs.append(q['F']+n0); n0+=len(q['P'])
        b=BVHTree.FromPolygons(np.concatenate([V,s.P]).tolist(),np.concatenate(Fs+[s.F+n0]).tolist()); A=np.array([.088,yc-.045,s.tz-.005]); B=np.array([-.150,ho-.015,s.tz-.005]); c=(A+B)/2; d1=(A-B)/np.linalg.norm(A-B); d2=np.array([0,0,1.]); nv=np.cross(d1,d2); g_=np.linspace(0,2*pi,73)[:-1]
        D=[]
        for g1 in g_:
            d=d1*np.cos(g1)+d2*np.sin(g1); m_=0
            for o in(-.016,0,.016): h=b.ray_cast(Vector(c+nv*o+d*.45),Vector(-d),.45); m_=max(m_,.45-h[3] if h[0] is not None else 0)
            D.append(m_+.005)
        D=np.array(D); xy=np.c_[np.cos(g_)*D,np.sin(g_)*D]
        def bao(P):  # bao lồi: quai căng không lõm theo người
            P=sorted(map(tuple,P)); cr=lambda o,a,b:(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]); r=[]
            for Q in(P,P[::-1]):
                k=[]
                for p in Q:
                    while len(k)>1 and cr(k[-2],k[-1],p)<=0: k.pop()
                    k.append(p)
                r+=k[:-1]
            return np.array(r)
        K=bao(xy); g0=np.linspace(0,2*pi,49); R=np.zeros(49)
        for i,g1 in enumerate(g0):
            u=np.array([np.cos(g1),np.sin(g1)])
            for p,q in zip(K,np.roll(K,-1,0)):
                e=q-p; dt=u[0]*e[1]-u[1]*e[0]
                if abs(dt)<1e-9: continue
                a_=(p[0]*e[1]-p[1]*e[0])/dt; b_=(p[0]*u[1]-p[1]*u[0])/dt
                if a_>0 and -1e-6<=b_<=1+1e-6: R[i]=max(R[i],a_)
        d=d1*np.cos(g0)[:,None]+d2*np.sin(g0)[:,None]; q=c+d*R[:,None]; Q=np.stack([q+nv*.017-d*.004,q+nv*.017+d*.0015,q-nv*.017+d*.0015,q-nv*.017-d*.004]); quai=(Q,np.broadcast_to(d,Q.shape),np.stack([np.broadcast_to(np.linspace(0,1,49),Q.shape[:2]),np.broadcast_to(np.array([.02,.04,.16,.18])[:,None],Q.shape[:2])],-1))
        # thân túi: hộp bo tròn, nắp gập
        ax=np.array([-np.cos(.55),0,-np.sin(.55)]); ay=np.array([0,1.,0]); az=np.cross(ax,ay); h=b.ray_cast(Vector(np.array([0,ho-.045,s.tz])+ax*.45),Vector(-ax),.45); r0=.45-h[3] if h[0] is not None else .16; O=np.array([0,ho-.055,s.tz])+ax*(r0+.030); el=np.linspace(-pi/2,pi/2,9)[:,None]; lo=np.linspace(0,2*pi,25)[None]; sg=lambda v,e:np.sign(v)*np.abs(v)**e; x_=sg(np.cos(el),.45)*sg(np.cos(lo),.5)*.034; z_=sg(np.cos(el),.45)*sg(np.sin(lo),.5)*.098; y_=sg(np.sin(el),.45)*.070; T_=O+x_[...,None]*ax+z_[...,None]*az+y_[...,None]*ay; ra=T_-O; tui=(T_,ra,np.stack([np.broadcast_to(lo/(2*pi),T_.shape[:2]),.24+.74*(.5-y_/.14)*np.ones_like(lo)],-1))
        I=Image.new('RGB',(256,256),them.get('mtui','#d2452f')); d_=ImageDraw.Draw(I); d_.rectangle((0,0,256,56),fill='#2a3047'); d_.line([(0,16),(256,16)],fill='#444c69',width=2); d_.line([(0,36),(256,36)],fill='#444c69',width=2); d_.rectangle((0,58,256,150),fill='#e2553c'); d_.line([(0,151),(256,151)],fill='#8f2a1c',width=5); d_.line([(0,142),(256,142)],fill='#f2917c',width=2); d_.rectangle((240,60,256,170),fill='#2a3047'); d_.rectangle((0,60,14,170),fill='#2a3047'); d_.rectangle((0,150,10,162),fill='#ffd23f'); d_.rectangle((246,150,256,162),fill='#ffd23f'); d_.line([(0,246),(256,246)],fill='#a53321',width=3); v=np.asarray(I).astype('f4')/255; n1=quai[0].shape[0]*quai[0].shape[1]; dua('MayTui','tui',[quai,tui],np.dstack([v,np.ones(v.shape[:2],'f4')])); L[-1]['W'][n1:]=0; L[-1]['W'][n1:,XI['cho']]=1
    if them.get('gau'):  # gấu quần xắn: hai lớp vòng quanh cổ chân
        q=next(p for p in m.phan if loai(p['ten'])=='quan'); yg=q['P'][:,1].min()+.030; B=[]; ph=np.linspace(0,2*pi,19)
        for S in 'TP':
            sg=1 if S=='T' else -1; b=BVHTree.FromPolygons(q['P'].tolist(),q['F'][(q['P'][q['F']][:,:,0]*sg>0).all(1)].tolist()); k=(q['P'][:,0]*sg>0)&(np.abs(q['P'][:,1]-yg)<.03); c=q['P'][k].mean(0) if k.any() else X['chan'+S]; R=np.zeros(19)
            for j,a_ in enumerate(ph): d=np.array([np.sin(a_),0,np.cos(a_)]); h=b.ray_cast(Vector(np.array([c[0],yg,c[2]])+d*.2),Vector(-d),.2); R[j]=.2-h[3] if h[0] is not None else np.nan
            R=np.where(np.isnan(R),np.nanmedian(R),R); H=[(-.022,.004),(-.022,.013),(.020,.014),(.022,.004)]; Q=np.stack([np.stack([c[0]+np.sin(ph)*(R+e),np.full(19,yg+h),c[2]+np.cos(ph)*(R+e)],-1) for h,e in H]); ra=np.broadcast_to(np.stack([np.sin(ph),0*ph,np.cos(ph)],-1)[None],Q.shape); B.append((Q,ra,np.stack([np.broadcast_to(ph/(2*pi),(4,19)),np.broadcast_to(np.linspace(0,1,4)[:,None],(4,19))],-1)))
        I=Image.new('L',(128,64),236); d=ImageDraw.Draw(I); d.line([(0,14),(128,14)],fill=196,width=3); d.line([(0,50),(128,50)],fill=196,width=3); v=np.asarray(I).astype('f4')/255; dua('MayGau','gau',B,np.dstack([v,v,v,np.ones_like(v)])); p=L[-1]
        for i,v_ in enumerate(p['P']): e=q['P']-v_; e=(e*e).sum(1)+(q['P'][:,0]*(1 if i<len(p['P'])//2 else -1)<0)*9; p['W'][i]=q['W'][e.argmin()]
    return L
