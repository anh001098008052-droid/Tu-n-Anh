"""Nướng clip người thật vào dong.js: thay các clip di chuyển của KayKit, giữ nguyên các clip còn lại.
python3 nuong.py <thư mục có ara.json, *.npz> <dong.js cũ> <dong.js mới>"""
import sys,os,re; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from chuyen import *
T,CU,MOI=sys.argv[1:4]; A=T+'/ara.json'; FPS=30; HONG=.932
s=open(CU).read(); BANG={m[1]:(int(m[2]),float(m[3]),float(m[4])) for m in re.finditer(r'(\w+):\[(\d+),([\d.]+),(-?[\d.]+)\]',s)}; raw=base64.b64decode(re.search(r"DONG_B64 = '([^']*)'",s)[1]); CLIP={};k=0; NX=len(KH)
for c,(n,d,v) in BANG.items(): z=n*(NX*4+3)*2; CLIP[c]=[n,d,v,raw[k:k+z]]; k+=z
def lay(Y,t):
    """lấy mẫu góc toàn cục và vị trí hông ở các giây t"""
    n=len(Y['h']); f=np.clip(np.asarray(t)*Y['fps'],0,n-1.0001); i=f.astype(int); u=(f-i)[:,None]; G={}
    for k,q in Y['G'].items():
        a,b=q[i],q[i+1]; b=np.where((a*b).sum(1,keepdims=True)<0,-b,b); G[k]=nz(a*(1-u)+b*u)
    return G,Y['h'][i]*(1-u)+Y['h'][i+1]*u
def thang(G,goc=None):
    """xoay cả người để hông trung bình nhìn thẳng +Z"""
    z=qv(G['hong'],(0,0,1)).mean(0) if goc is None else goc; a=-np.arctan2(z[0],z[2]); q=np.array([0,np.sin(a/2),0,np.cos(a/2)]); return {k:lien(nz(qm(q[None],v))) for k,v in G.items()},a
def cong(G,k,x=0,y=0,z=0):
    """nghiêng thêm một khớp và mọi khớp con không đổi: chỉ dùng cho góc toàn cục"""
    e=lambda a,i:np.array([*(np.sin(a/2)*np.eye(3)[i]),np.cos(a/2)]); G[k]=nz(qm(qm(qm(e(y,1),e(x,0)),e(z,2))[None],G[k]))
def cucbo(G): return {k:lien(nz(G[k] if c is None else qm(inv(G[c]),G[k]))) for k,c in KH}
def toan(L):
    G={}
    for k,c in KH: G[k]=L[k] if c is None else nz(qm(G[c],L[k]))
    return G
def bien(L,he,rieng={}):
    """khuếch biên độ quanh dáng trung bình (chạy nước rút)"""
    O={}
    for k,q in L.items():
        m=nz((q*np.sign((q*q[0]).sum(1,keepdims=True))).mean(0)); d=nz(qm(inv(m)[None],q)); d*=np.where(d[:,3:]<0,-1,1); w=np.clip(d[:,3:],-1,1); a=2*np.arccos(w); x=d[:,:3]/np.maximum(np.linalg.norm(d[:,:3],axis=1,keepdims=True),1e-9); a=a*rieng.get(k,rieng.get(k[:-1],he)); O[k]=nz(qm(m[None],np.concatenate([x*np.sin(a/2),np.cos(a/2)],1)))
    return O
def vong(L,h,m=4):
    """khép vòng lặp: rải phần lệch cuối-đầu ra cả clip"""
    n=len(h); u=np.linspace(0,1,n)[:,None]
    for k,q in L.items():
        d=q[0]*np.sign(q[0]@q[-1])-q[-1]; q=nz(q+d[None]*u**3*(10-15*u+6*u*u)) if 0 else nz(q+d[None]*(u*.5)); q=nz(q-(d[None]*.5*(1-u))); e=q[0]*np.sign(q[0]@q[-1])+q[-1]; e=nz(e); q[-1]=e; q[0]=e*np.sign(e@q[0]); L[k]=lien(q)
    h=h-(h[-1]-h[0])[None]*(u-.5); h[-1]=h[0]; return L,h
def ghi(ten,L,h,d,loai,nhac=None):
    G=toan(L);W=khop(G);lo=day(W);n=len(lo); nh=h[:,1]*HONG+lo; nh=nh-np.percentile(nh,12); nh=np.clip(nh,0,.4) if nhac is None else nhac
    v=0
    if loai:
        z=np.stack([W['chan'+s][:,2] for s in'TP'],1); y=np.stack([np.minimum(W['got'+s][:,1],W['mui'+s][:,1]) for s in 'TP'],1); dz=np.gradient(z,d/(n-1),axis=0); m=(y<lo[:,None]+.02)&(nh[:,None]<.03); v=float(-np.median(dz[m]))
    x=(h[:,0]-h[:,0].mean())*HONG/.31; zz=(h[:,2]-h[:,2].mean())*HONG/.248 if loai else 0*x; p=np.stack([np.clip(x,-3.9,3.9),nh,np.clip(zz,-3.9,3.9)],1)
    q=np.concatenate([(L[k]*np.where(L[k][:1,3:]<0,-1,1))[:,None] for k,_ in KH],1); CLIP[ten]=[n,d,v,np.round(np.clip(q,-1,1)*32767).astype('<i2').tobytes()+np.round(p*8192).astype('<i2').tobytes()]
    print(f"{ten:8s} n={n} d={d:.3f} v={v:.2f} nhấc={nh.max():.3f} khép={max(np.abs(L[k][0]-L[k][-1]).max() for k in L):.3f}")
def lam(Y,a,b,ten,lap=0,di=0,dao=0,sua=None,he=1,rieng={},d=None,nhac=None,quay=None,v=None):
    n=max(2,round((b-a)*FPS)+1); t=np.linspace(a,b,n); G,h=lay(Y,t); 
    if dao: G={k:v[::-1].copy() for k,v in G.items()}; h=h[::-1].copy()
    G,g=thang(G,quay); c,s_=np.cos(g),np.sin(g); h=np.stack([h[:,0]*c+h[:,2]*s_,h[:,1],-h[:,0]*s_+h[:,2]*c],1)
    G['nguc']=nz(G['nguc']); L=cucbo(G)
    if he!=1 or rieng: L=bien(L,he,rieng)
    if sua: G=toan(L); sua(G,np.linspace(0,1,n)); L=cucbo(G)
    if lap: L,h=vong(L,h)
    ghi(ten,L,h,d or b-a,di,nhac)
    if v: CLIP[ten][2]=v
    return L
di=ara(A,'walk'); chay=ara(A,'run'); nhay=ara(A,'jump'); q1=fbx(T+'/135_01.npz',T+'/base.npz'); q2=fbx(T+'/135_02.npz',T+'/base.npz')
def ngang(g): 
    def f(G,u):
        # mắt nhìn ngang: diễn viên hay cúi nhìn sàn, giữ lại dao động nhỏ
        z=qv(G['dau'],(0,0,1)); a=np.arctan2(z[:,1],np.hypot(z[:,0],z[:,2])).mean(); cong(G,'dau',x=a-g); cong(G,'co',x=(a-g)*.5)
    return f
lam(di,0,di['d'],'di',1,1,sua=ngang(.02)); lam(di,0,di['d'],'lui',1,1,dao=1,sua=ngang(.02))
lam(chay,0,chay['d'],'chay',1,1,sua=ngang(.03),v=chay['travel'][2]*HONG/chay['d'])
def rut(G,u):
    ngang(.0)(G,u); cong(G,'hong',x=.06); cong(G,'nguc',x=.13); cong(G,'co',x=.06)
lam(chay,0,chay['d'],'phong',1,1,sua=rut,he=1.12,rieng=dict(dui=1.34,cang=1.22,vai=1.45,tay=1.1,dau=.6,co=.7),v=chay['travel'][2]*HONG/chay['d']*1.27)
# đứng thở: dáng đứng của người thật, thêm nhịp thở và dồn trọng tâm
def tho(G,u):
    w=2*np.pi*u; b=np.sin(2*w); s=np.sin(w); ngang(.02)(G,u)
    e=lambda k,x=0,y=0,z=0: G.__setitem__(k,nz(qm(np.stack([np.sin(x/2)*np.ones_like(u),np.sin(y/2)*np.ones_like(u),np.sin(z/2)*np.ones_like(u),np.ones_like(u)],1),G[k])))
    e('nguc',x=-.018*b,y=.02*s); e('hong',z=.016*s,y=.018*s); e('dau',x=.012*np.sin(2*w-.7),y=.05*np.sin(w-.6)); e('co',x=-.008*b)
    for k,d in(('T',1),('P',-1)): e('vai'+k,x=.022*np.sin(w-.5),z=d*.014*b); e('tay'+k,x=.03*np.sin(w-.9)); e('ban'+k,x=.045*np.sin(w-1.3))
def dung(Y,t,ten,d): 
    n=round(d*FPS)+1; G,h=lay(Y,np.full(n,t)); G,_=thang(G); tho(G,np.linspace(0,1,n)); L,h=vong(cucbo(G),h*0+1); ghi(ten,L,h,d,0,np.zeros(n))
dung(q2,.35,'dung',4.2)
dung(q1,808/30,'thu',2.4)
lam(nhay,26/60.36,56/60.36,'nhay',d=.55,nhac=np.zeros(16)); lam(nhay,82/60.36,132/60.36,'dap',d=.62,nhac=np.zeros(26)[:round((132-82)/60.36*30)+1])
# trên không: khoảnh khắc bay của bước chạy, chân trước gập, chân sau duỗi, tay mở giữ thăng bằng
def bay(ten,t0,d):
    n=round(d*FPS)+1; u=np.linspace(0,1,n); G,h=lay(chay,t0+.012*np.sin(2*np.pi*u)); G,_=thang(G); rut(G,u); L=cucbo(G); w=2*np.pi*u
    e=lambda k,x=0,y=0,z=0: L.__setitem__(k,nz(qm(L[k],np.stack([np.sin(x/2)*np.ones_like(u),np.sin(y/2)*np.ones_like(u),np.sin(z/2)*np.ones_like(u),np.ones_like(u)],1))))
    e('duiP' if BAYP else 'duiT',x=-.42+.05*np.sin(w)); e('cangP' if BAYP else 'cangT',x=.42); e('cangT' if BAYP else 'cangP',x=.25+.08*np.sin(w)); e('chanT',x=.3); e('chanP',x=.3)
    for k,z in(('T',1),('P',-1)): L['vai'+k]=nz(qm(np.array([0,0,np.sin(z*.27),np.cos(z*.27)])[None],L['vai'+k])); e('tay'+k,x=.25+.1*np.sin(w-1))
    L,h=vong(L,h*0+1); ghi(ten,L,h,d,0,np.zeros(n))
W=khop(lay(chay,[0.])[0]); BAYP=W['cangP'][0,2]>W['cangT'][0,2]; bay('tren',0.,1.2)
lam(q2,276/30,316/30,'da',d=1.1)
XG=re.search(r"const DONG_XUONG = '([^']*)'",s)[1]; assert XG.split()==[k for k,_ in KH],XG
open(MOI,'w').write("/* HOẠT ẢNH. Đi, chạy, nước rút, lùi, đứng, thủ thế, nhảy, tiếp đất, đá: chuyển động quay từ người thật, CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu, tạo với tài trợ NSF EIA-0196217), sinh bằng tools/mocap/nuong.py. Các clip còn lại: KayKit Adventurers 1.0 của Kay Lousberg (CC0 1.0) */\nconst DONG_XUONG = '%s'.split(' '), DONG_BANG = { %s }, DONG_B64 = '%s';\n"%(XG,', '.join(f"{c}:[{n},{d:.3f},{v:.3f}]" for c,(n,d,v,_) in CLIP.items()),base64.b64encode(b''.join(x[3] for x in CLIP.values())).decode()))
