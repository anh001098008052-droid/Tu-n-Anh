# dong_cudong.py <thư mục npz> <ra.glb>: ghép các đoạn quay từ người thật thành kho chuyển động cho nhân vật chính
# npz: a_*.npz là Rocketbox (nguoi_luoi.py), c_*.npz là CMU (doi_cmu.py). Mỗi tệp O: (khung, 29, 4, 4) ở 30 khung/giây
import sys,os,json,struct,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from doi_cmu import X,I,CH
D,RA=sys.argv[1:3]; B=np.load(D+'/goc.npz')['B'].astype('f8'); HZ=30
nap=lambda t:np.load(f'{D}/{t}.npz')['O'].astype('f8')
def gauss(a,s):
    r=int(s*3); k=np.exp(-.5*(np.arange(-r,r+1)/s)**2); k/=k.sum(); p=np.concatenate([a[:1]-(a[1:r+1][::-1]-a[:1]),a,a[-1:]+(a[-1:]-a[-r-1:-1][::-1])]) if len(a)>r+1 else np.pad(a,[(r,r)]+[(0,0)]*(a.ndim-1),mode='edge'); return np.stack([np.convolve(p[:,i],k,'valid') for i in range(p.shape[1])],1)
def yaw(O):
    a=O[:,I['L Thigh'],:3,3]-O[:,I['R Thigh'],:3,3]; b=O[:,I['L UpperArm'],:3,3]-O[:,I['R UpperArm'],:3,3]; c=a/np.linalg.norm(a[:,[0,2]],axis=1)[:,None]+.6*b/np.linalg.norm(b[:,[0,2]],axis=1)[:,None]; return np.unwrap(np.arctan2(-c[:,2],c[:,0]))
def Ry(h):
    c,s=np.cos(h),np.sin(h); o=np.zeros(np.shape(h)+(4,4)); o[...,0,0]=c; o[...,0,2]=s; o[...,2,0]=-s; o[...,2,2]=c; o[...,1,1]=1; o[...,3,3]=1; return o
def tran(x,z):
    o=np.broadcast_to(np.eye(4),np.shape(x)+(4,4)).copy(); o[...,0,3]=x; o[...,2,3]=z; return o
def qf(m):
    t=np.trace(m,axis1=-2,axis2=-1); d=np.diagonal(m,axis1=-2,axis2=-1); a=np.stack([1+2*d[...,i]-t for i in range(3)]+[1+t],-1); k=a.argmax(-1); r=lambda i,j:m[...,i,j]
    x=[np.stack(v,-1) for v in ([a[...,0],r(0,1)+r(1,0),r(0,2)+r(2,0),r(2,1)-r(1,2)],[r(0,1)+r(1,0),a[...,1],r(1,2)+r(2,1),r(0,2)-r(2,0)],[r(0,2)+r(2,0),r(1,2)+r(2,1),a[...,2],r(1,0)-r(0,1)],[r(2,1)-r(1,2),r(0,2)-r(2,0),r(1,0)-r(0,1),a[...,3]])]
    o=np.take_along_axis(np.stack(x,-2),k[...,None,None],-2)[...,0,:]; return o/np.linalg.norm(o,axis=-1,keepdims=True)
def noi(L,h=5):
    """nối các đoạn, đặt gốc đoạn sau trùng hướng và vị trí đoạn trước; hòa vài khung quanh chỗ nối"""
    O=L[0]
    for q in L[1:]:
        e=O[-1]; f=q[0]; hy=yaw(e[None])[0]-yaw(f[None])[0]; M=tran(e[0,0,3],e[0,2,3])@Ry(hy)@tran(-f[0,0,3],-f[0,2,3]); q=M@q; d=e[:,:3,3]-q[0,:,:3,3]; q=q.copy()
        for i in range(min(h*2,len(q))): q[i,:,:3,3]+=d*(1-(i+1)/(h*2+1))**2
        O=np.concatenate([O,q[1:]])
    return O
def lap(t,k): q=nap(t); return noi([q]*k)
dung=lambda n:nap('a_m_idle_neutral_01')[30:30+n]
# ---- các chuỗi cho khớp chuyển động: (tên, khung, khung cuối được chọn)
MM=[]
def th(ten,O,bo=0): MM.append((ten,O,len(O)-bo))
th('dung',dung(120),30)
th('di',noi([dung(20),nap('a_m_walk_start')]+[nap('a_m_walk_neutral')]*2+[nap('a_m_walk_stop'),dung(30)]),25)
th('chay',noi([dung(12),nap('a_m_run_start')]+[nap('a_m_run_neutral')]*3+[nap('a_m_run_stop'),dung(30)]),25)
th('dichay',noi([nap('a_m_walk_neutral'),nap('a_m_walk_to_run')]+[nap('a_m_run_neutral')]*2+[nap('a_m_run_to_walk')]+[nap('a_m_walk_neutral')]*2),32)
for t in ('left_60','left_120','left_180','right_60','right_120','right_180'): th('q'+t,noi([dung(8),nap(f'a_m_turn_{t}_to_walk')]+[nap('a_m_walk_neutral')]*2),32); th('t'+t,noi([nap(f'a_m_turn_{t}'),dung(25)]),22)
for t in ('left_90','right_90'): th('t'+t,noi([nap(f'a_m_turn_{t}'),dung(25)]),22)
for t,k in (('walk_slow_01',4),('walk_fast_01',4),('walk_fast_02',4),('run_slow_01',5),('run_fast_01',6)): th(t,lap('a_m_'+t,k),31)
for c in ('16_12','16_14','16_17','16_18','16_19','16_20','16_38','16_40','16_41','16_42','16_43','16_44','16_48','16_49','16_51','16_52','16_53','16_54'): th(c,nap('c_'+c),20 if len(nap('c_'+c))>60 else 10)
for c in ('16_08','16_57','16_34'): th(c,nap('c_'+c),20)
for c,a,b in (('69_50',0,400),('40_03',0,500)): O=nap('c_'+c)[a:b]; th(c,O,30)
# ---- đoạn riêng, chơi theo lệnh: (tên, đoạn, bước lấy mẫu)
RI=[]
def ri(ten,O,b=1,**k): RI.append((ten,O[::b],b,k))
ri('n1',nap('a_m_idle_neutral_02')[40:340],2,lap=1); ri('n2',nap('a_m_idle_neutral_05')[100:460],2,lap=1); ri('n3',nap('a_m_idle_neutral_03')[200:520],2,lap=1); ri('n4',nap('a_m_idle_breathe_02')[10:290],2,lap=1)
for t in ('look_around_01','look_around_02','look_around_03','scratch_head_01','dust_01','stretch_arms_01','shake_arms_01'): ri('v_'+t[:-3].replace('_','')+t[-1],nap('a_m_idle_'+t),2)
ri('thup',nap('a_m_crouch_in')[8:70],1); ri('day',nap('a_m_crouch_out')[60:134],1)
def bay(O,a,b):
    """tách phần bay của cú nhảy: hông trừ đi cung parabol, để độ cao do game tính"""
    O=O.copy(); y=O[:,0,1,3]; n=len(O); g=np.zeros(n); t=np.arange(n); k=(t-a)/(b-a); y0=y[a]; y1=y[b]; m=(k>0)&(k<1); h=9.81*((b-a)/HZ)**2/8; g[m]=(4*h*k*(1-k))[m]; O[:,:,1,3]-=g[:,None]; return O
ri('nhaychay',bay(nap('c_75_02'),16,25)[12:38],1,bd=4,kt=13); ri('nhaydung',bay(nap('c_13_39'),35,57)[27:74],1,bd=8,kt=30)
ri('boi',nap('c_125_06')[560:],1,tim=1); ri('ech',nap('c_126_03')[120:],1,tim=1)
ri('day2',nap('c_111_07')[352:470],1); ri('nhat',nap('c_111_17')[4:100],1)
# đòn đánh: (tên, tệp, khung đầu, khung cuối, khung chạm)
for t,f,a,b,c in (('thang','14_01',61,82,72),('cheo','14_01',75,99,83),('moc','14_02',547,576,559),('thap','14_03',806,836,821),('da','113_13',230,278,249)): ri('d_'+t,nap('c_'+f)[a:b],1,tr=c-a,huong=('L Hand' if t=='thang' else 'R Foot' if t=='da' else 'R Hand'))
ri('thupn',nap('a_m_crouch_idle')[10:130],2,lap=1); ri('thu',nap('c_14_02')[270:370],1,lap=1,lech=1)
def goc(O):
    """gốc trên mặt đất: chỗ đứng và hướng, làm mượt"""
    s=min(6,max(1.5,(len(O)-2)/3.2)); p=gauss(O[:,0,:3,3][:,[0,2]],s); h=gauss(yaw(O)[:,None],s)[:,0]; return p,h
MB=np.diag([-1.,1,1,1]); DOI=[I[x.replace('L ','R ') if x[:2]=='L ' else x.replace('R ','L ') if x[:2]=='R ' else x] for x in X]
def guong(O):
    o=np.empty_like(O)
    for j in range(29):
        k=DOI[j]; o[:,j]=O[:,k]; o[:,j,:3,:3]=MB[:3,:3]@O[:,k,:3,:3]@np.linalg.inv(B[k,:3,:3])@MB[:3,:3]@B[j,:3,:3]; o[:,j,:3,3]=O[:,k,:3,3]*np.array([-1,1,1])
    return o
def cuc(O):
    L=O.copy()
    for j in range(1,29): L[:,j]=np.linalg.inv(O[:,CH[j]])@O[:,j]
    return L
Q=[];P=[];G=[];C=[];F=[];DS=[]; r=0
FT=[10,20,30]
LECH=[0]
def ghi(O,mm,tr=None,huong=None,lech=0):
    """trả về số khung; thêm vào kho"""
    p,h=goc(O)
    if huong: # đòn đánh: gốc quay thẳng về phía đòn, để tay chân tới đúng người trước mặt
        d=O[tr,I[huong],:3,3]-O[tr,0,:3,3]; g=np.arctan2(d[0],d[2]); g=h[0]+np.arctan2(np.sin(g-h[0]),np.cos(g-h[0])); LECH[0]=h[0]-g if huong=='L Hand' else LECH[0]; h=np.full(len(h),g)
    if lech: h=np.full(len(h),np.mean(h)-LECH[0])
    M=np.linalg.inv(tran(p[:,0],p[:,1])@Ry(h)); L=M[:,None]@O; q=qf(cuc(L)[...,:3,:3]); n=len(O); Q.append(q); P.append(L[:,0,:3,3])
    dp=np.zeros((n,3)); d=np.diff(p,axis=0); c,s=np.cos(h[:-1]),np.sin(h[:-1]); dp[:-1,0]=d[:,0]*c-d[:,1]*s; dp[:-1,1]=d[:,0]*s+d[:,1]*c; dp[:-1,2]=np.diff(h); dp[-1]=dp[-2]; G.append(dp)
    fl=O[:,I['L Foot'],:3,3]; fr=O[:,I['R Foot'],:3,3]; tl=O[:,I['L Toe0'],:3,3]; tr=O[:,I['R Toe0'],:3,3]; ct=np.zeros((n,2),'u1')
    for k,(f,t) in enumerate(((fl,tl),(fr,tr))): v=np.linalg.norm(np.gradient((f+t)/2,axis=0),axis=1)*HZ; vt=np.linalg.norm(np.gradient(t,axis=0),axis=1)*HZ; ct[:,k]=((np.minimum(v,vt)<.55)&(np.minimum(f[:,1]-.10,t[:,1])<.055))
    C.append(ct)
    if mm:
        a=np.zeros((n,27)); loc=lambda v:np.stack([v[:,0]*np.cos(h)-v[:,-1]*np.sin(h),v[:,0]*np.sin(h)+v[:,-1]*np.cos(h)],1); vl=lambda f:np.gradient(f,axis=0)*HZ
        a[:,0:3]=L[:,I['L Foot'],:3,3]; a[:,3:6]=L[:,I['R Foot'],:3,3]
        for k,f in ((6,fl),(9,fr),(12,O[:,0,:3,3])): v=vl(f); w=loc(v); a[:,k]=w[:,0]; a[:,k+1]=v[:,1]; a[:,k+2]=w[:,1]
        ve=np.array([p[-1]-p[-2]]); wh=0
        for k,f in enumerate(FT):
            i=np.arange(n)+f; q=np.minimum(i,n-1); du=(i-q)[:,None]; pf=p[q]+ve*du; hf=h[q]; w=loc(pf-p); a[:,15+2*k:17+2*k]=w; a[:,21+2*k]=np.sin(hf-h); a[:,22+2*k]=np.cos(hf-h)
        F.append(a)
    return n
for ten,O,n0 in MM:
    for g in (0,1):
        n=ghi(guong(O) if g else O,1); DS.append(dict(ten=ten+('_g' if g else ''),r=r,n=n,cuoi=n0 if n0>0 else n)); r+=n
nm=r
def chuky(O):
    """tìm một chu kỳ lặp của động tác bơi"""
    L=cuc(O); q=qf(L[:,:,:3,:3]); b=None
    for a in range(0,min(80,len(O)//3),2):
        for d in range(24,min(110,len(O)-a-14)):
            e=(1-np.abs((q[a:a+10:3]*q[a+d:a+d+10:3]).sum(-1))).sum()
            if b is None or e<b[0]: b=(e,a,d)
    return b
for ten,O,b,k in RI:
    if k.pop('tim',0): e,a,d=chuky(O); print(ten,'chu kỳ',a,d,round(float(e),3)); O=O[a:a+d+12]; k['lap']=1
    n=ghi(O,0,k.get('tr'),k.pop('huong',None),k.pop('lech',0)); lp=k.pop('lap',0); e=dict(ten=ten,r=r,n=n,b=b,**k)
    if lp: # khép vòng: hòa đuôi vào đầu
        m=max(4,round(12/b)); q=Q[-1]; pp=P[-1]
        for i in range(m): t=(i+1)/(m+1); t=t*t*(3-2*t); j=n-m+i; s=np.sign((q[j]*q[i]).sum(-1,keepdims=True)); s[s==0]=1; u=q[i]*t*s+q[j]*(1-t); q[j]=u/np.linalg.norm(u,axis=-1,keepdims=True); pp[j]=pp[j]*(1-t)+pp[i]*t
        e['lap']=1; e['m']=m
    DS.append(e); r+=n
Q=np.concatenate(Q); P=np.concatenate(P); G=np.concatenate(G); C=np.concatenate(C); F=np.concatenate(F)
nh=[slice(0,6),slice(6,12),slice(12,15),slice(15,21),slice(21,27)]; tl=[1.1,.9,1.1,1.25,1.4]; tb=F.mean(0); dl=np.zeros(27)
for s,w in zip(nh,tl): dl[s]=F[:,s].std(0).mean()/w
F=(F-tb)/dl; lon=float(np.abs(F).max())
ph=[];BV=[];so=0
def them(a):
    global so
    b=a.tobytes(); BV.append(dict(buffer=0,byteOffset=so,byteLength=len(b))); ph.append(b+b'\0'*(-len(b)%4)); so+=len(ph[-1]); return len(BV)-1
J=dict(n=len(Q),nm=nm,ds=DS,tb=np.round(tb,5).tolist(),dl=np.round(dl,5).tolist(),lon=lon,q=them((np.clip(Q,-1,1)*32767).round().astype('<i2')),p=them(P.astype('<f4')),g=them(G.astype('<f4')),c=them(C),f=them((F/lon*32767).round().astype('<i2')))
j=json.dumps(dict(asset=dict(version='2.0',generator='dong_cudong.py',copyright='Microsoft Rocketbox (MIT); mocap.cs.cmu.edu (free use)'),buffers=[dict(byteLength=so)],bufferViews=BV,extras=dict(cudong=J)),separators=(',',':')).encode(); j+=b' '*(-len(j)%4); b=b''.join(ph)
open(RA,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(b))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(b),0x004E4942)+b); print('khung',len(Q),'khớp',nm,'cỡ',(28+len(j)+len(b))>>10,'KB, chạm đất',C[:nm].mean(0).round(2))
