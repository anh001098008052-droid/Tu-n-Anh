# dong.py: đóng gói nhân vật và cử động thành một tệp GLB (phần mô tả nằm trong extras.pho)
import numpy as np,glob,json,struct,io,sys,os
from PIL import Image,ImageFilter
D=(sys.argv[3]+'/n/'); RA=(sys.argv[4]+'/'); NHE=len(sys.argv)>2 and sys.argv[2]=='nhe'
X=29
NG=[ # tên trong game, nguồn, nữ
('lan','Female_Adult_02',1),('mai','Female_Adult_03',1),('thu','Female_Adult_05',1),('ngoc','Female_Adult_08',1),('vy','Female_Adult_12',1),('ha','Business_Female_01',1),('hanh','Business_Female_03',1),
('nam','Male_Adult_01',0),('duc','Male_Adult_02',0),('quang','Male_Adult_08',0),('long','Male_Adult_09',0),('khoa','Male_Adult_10',0),('son','Male_Adult_11',0),('bay','Male_Adult_14',0),('tai','Male_Adult_17',0),('ti','Male_Adult_18',0),('hung','Male_Adult_20',0),('tho','Construction_Male_07',0),('ca','Police_Male_01',0),('ve','Security_Male_01',0)]
DO=[ # tên, tệp nam, tệp nữ, khung đầu, số khung nguồn (0: cả đoạn, lặp sẵn), bước lấy mẫu
('di1','m_walk_neutral','f_walk_neutral',0,0,1.5),('di2','m_walk_stroll_01','f_walk_neutral_02',0,0,1.5),('diN','m_walk_fast_01','f_walk_fast_01',0,0,1.5),('chay','m_run_neutral','f_run_neutral',0,0,1),('chayN','m_run_fast_01','f_run_fast_01',0,0,1),
('dung1','m_idle_neutral_01','f_idle_neutral_01',20,180,2.5),('dung2','m_idle_waiting_01','f_idle_waiting_01',20,240,2.5),('goi','m_cell_phone_talk_01','m_cell_phone_talk_01',120,210,2.5),('nhan','m_cell_phone_textmessage','f_cell_phone_textmessage',90,180,2.5),
('noi1','m_gestic_talk_neutral_01','f_gestic_talk_neutral_01',15,240,2.5),('noi2','m_gestic_talk_relaxed_01','f_gestic_talk_relaxed_01',15,240,2.5),('nghe','m_gestic_listen_neutral_01','f_gestic_listen_neutral_01',10,180,2.5),
('ngoi','m_sit_chair_idle_neutral_01','f_sit_chair_idle_neutral_01',60,180,3),('gian','m_gestic_talk_angry_01','m_gestic_talk_angry_01',10,210,2.5),('so','m_crouch_idle','m_crouch_idle',20,90,3),('vay','m_wave_01','m_wave_01',5,80,2),('lam','m_work_mid','f_work_mid',30,180,2.5),('uong','m_drink_drinking','m_drink_drinking',5,120,2.5)]
def qf(R):
    m=R; o=np.zeros(m.shape[:-2]+(4,)); t=np.trace(m,axis1=-2,axis2=-1)
    a=np.stack([1+2*np.diagonal(m,axis1=-2,axis2=-1)[...,i]-t for i in range(3)]+[1+t],-1); k=a.argmax(-1)
    x=[None]*4
    def r(i,j): return m[...,i,j]
    x[0]=np.stack([a[...,0],r(0,1)+r(1,0),r(0,2)+r(2,0),r(2,1)-r(1,2)],-1); x[1]=np.stack([r(0,1)+r(1,0),a[...,1],r(1,2)+r(2,1),r(0,2)-r(2,0)],-1); x[2]=np.stack([r(0,2)+r(2,0),r(1,2)+r(2,1),a[...,2],r(1,0)-r(0,1)],-1); x[3]=np.stack([r(2,1)-r(1,2),r(0,2)-r(2,0),r(1,0)-r(0,1),a[...,3]],-1)
    o=np.take_along_axis(np.stack(x,-2),k[...,None,None],-2)[...,0,:]; return o/np.linalg.norm(o,axis=-1,keepdims=True)
from luoi_x import CH
def cuc(W):
    L=W.copy()
    for j,c in enumerate(CH):
        if c>=0: L[...,j,:,:]=np.linalg.inv(W[...,c,:,:])@W[...,j,:,:]
    return L
def lay(f): return cuc(np.load(RA+'a_'+f+'.npz')['O'].astype('f8'))
def tron(a,b,t):
    s=np.sign((a*b).sum(-1,keepdims=True)); s[s==0]=1; o=a*(1-t)+b*s*t; return o/np.linalg.norm(o,axis=-1,keepdims=True)
def doan(f,d,n,b):
    L=lay(f); q=qf(L[...,:3,:3]); p=L[:,0,:3,3]
    if n==0:
        N=len(q)-1; q=q[:N]; p=p[:N]; m=max(8,int(round(N/b))); T=np.arange(m)/m*N; lap=lambda i:i%N
    else:
        n=min(n,len(q)-d-1); B=min(15,d); q=q.copy(); p=p.copy()
        for i in range(B): t=(i+1)/B; t=t*t*(3-2*t); k=d+n-B+i; q[k]=tron(q[k],q[d-B+i],t); p[k]=p[k]*(1-t)+p[d-B+i]*t
        q=q[d:d+n]; p=p[d:d+n]; N=n; m=int(round(n/b)); T=np.arange(m)/m*N
    i=np.floor(T).astype(int); t=(T-i); j=(i+1)%N; i%=N
    return tron(q[i],q[j],t[:,None,None]),p[i]*(1-t[:,None])+p[j]*t[:,None],N/30
ph=[]; so=0; BV=[]
def them(b,al=4):
    global so
    b=bytes(b); BV.append(dict(buffer=0,byteOffset=so,byteLength=len(b))); ph.append(b+b'\0'*(-len(b)%4)); so+=len(ph[-1]); return len(BV)-1
def anh(im,q): o=io.BytesIO(); im.save(o,'WEBP',quality=q,method=5); return them(o.getvalue())
def mo(p,s): return Image.open(p).convert('RGB').resize(s,Image.LANCZOS)
def f32(im): return np.asarray(im).astype('f4')/255
def im8(a): return Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1'))
def toc(a,k=1.,da=1):
    """tóc nâu, vàng hóa đen; da ngả ấm; mắt xanh hóa nâu"""
    l=a@np.array([.3,.59,.11]); w=np.clip((.44-l)/.16,0,1)[...,None]*k; g=l[...,None]*.58*np.array([1.03,1.,.97]); o=a*(1-w*.85)+g*w*.85
    if da: m=np.clip((l-.38)/.15,0,1)[...,None]*((a[...,0]>a[...,2]*1.12))[...,None]; o=o*(1-m)+o*np.array([.965,1.0,.90])*m
    return o
def mat(a):
    h,w,_=a.shape; y0,y1,x0,x1=int(h*.84),h,int(w*.19),int(w*.36); q=a[y0:y1,x0:x1]; m=np.clip((q[...,2]-q[...,0]*.92)*12,0,1)[...,None]*np.clip((.75-q.mean(-1))*6,0,1)[...,None]; l=q.mean(-1,keepdims=True); a[y0:y1,x0:x1]=q*(1-m)+l*np.array([.95,.62,.42])*m; return a
F=.5 if NHE else 1; TW,TH=int(2048*F),int(1536*F)
O={'body':(0,0,1024,1024),'head':(1024,0,1024,1024),'opacity':(0,1024,1024,512),'helmet':(0,1024,1024,512),'equipment':(1024,1024,512,512),'pistol':(1536,1024,512,512)}
def tep(n,k,l):
    g=glob.glob(D+f'{n}/*_{k}_{l}.tga'); return g[0] if g else None
def ve(n):
    A=np.full((TH,TW,3),.5,'f4'); N=np.zeros((TH//2,TW//2,3),'f4'); N[:]=(.5,.5,1.); al=np.ones((TH,TW),'f4')
    for k,(x,y,w,h) in O.items():
        f=tep(n,k,'color')
        if not f: continue
        x,y,w,h=[int(v*F) for v in (x,y,w,h)]; S2=(w*2,h*2); a=f32(mo(f,(w,h)))
        if k=='head':
            if n=='Police_Male_01':
                b=f32(mo(tep('Male_Adult_10','head','color'),(w,h))); b[int(h*.70):]=a[int(h*.70):]; a=b
            a=toc(a) if n!='Male_Adult_14' else np.clip(a*1.35,0,1); a=mat(a)
        if k=='opacity':
            a=toc(a,1,0); im=Image.open(f)
            if im.mode=='RGBA': al[y:y+h,x:x+w]=np.asarray(im.split()[3].resize((w,h),Image.LANCZOS)).astype('f4')/255
        if k=='body':
            if n=='Male_Adult_10':  # áo khoác: bỏ sọc trắng trên tay
                r=a; yy,xx=np.mgrid[0:h,0:w]/h; m=(xx<.31)&(yy>.43)&(yy<.82)|(xx>.70)&(yy>.43)&(yy<.82)|(yy>.42)&(yy<.49)&(xx>.33)&(xx<.67)
                sat=r[...,0]-r[...,1]; q=np.asarray(Image.fromarray(((m&(sat<.16)&(r[...,0]>.10))*255).astype('u1')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.5))).astype('f4')[...,None]/255; l=r.mean(-1,keepdims=True); r[:]=r*(1-q)+(np.array([.40,.075,.07])*(.75+.35*l))*q
            if n=='Male_Adult_08': pass
            a=toc(a,0)
        if n=='Police_Male_01' and k in('body','head'):  # đồng phục xanh sang vàng ka-ki, bỏ phù hiệu
            if k=='body':
                for (cx,cy) in ((.145,.525),(.848,.525)):
                    x0,x1,y0,y1=[int(v*w) for v in (cx-.045,cx+.045,cy-.045,cy+.045)]; a[y0:y1,x0:x1]=a[y0:y1,x0-(x1-x0) if cx>.5 else x1:x0 if cx>.5 else x1+(x1-x0)]
                x0,x1,y0,y1=[int(v*w) for v in (.385,.615,.36,.40)]; 
            m=np.clip((a[...,2]-a[...,0])*9-.2,0,1)[...,None]; l=a@np.array([.3,.59,.11]); a=a*(1-m)+(l[...,None]*np.array([1.62,1.36,.86]))*m
        A[y:y+h,x:x+w]=a
        f=tep(n,k,'normal')
        if f: N[y//2:y//2+h//2,x//2:x//2+w//2]=f32(mo(f,(w//2,h//2)))
    return A,N,al
def goi(uv,M,vl):
    o=np.zeros_like(uv)
    for i,m in enumerate(vl):
        k=m.split('_')[-1]; x,y,w,h=O[k]; s=M==i; u=uv[s]; u=np.where((u<-.001)|(u>1.001),u-np.floor(u),np.clip(u,0,1)); o[s]=np.c_[(x+u[:,0]*w)/2048,(y+(1-u[:,1])*h)/1536]
    return o
J=dict(nguoi=[],doan=[],xuong=[],khung={})
for nu,mau in ((0,'Male_Adult_10'),(1,'Female_Adult_02')):
    B=np.load(RA+mau+'.npz')['B'].astype('f8'); L=cuc(B); q=qf(L[:,:3,:3]); J['khung'][nu]=dict(q=np.round(q,6).ravel().tolist(),p=np.round(L[:,:3,3],5).ravel().tolist())
J['cha']=CH
for t,m,f,d,n,b in DO:
    e=dict(ten=t)
    for nu,g in ((0,m),(1,f)):
        q,p,s=doan(g,d,n,b)
        if nu and g[0]=='m': p=p*np.array([1,.955,1])
        e['f'if nu else'm']=dict(n=len(q),dai=round(s,4),q=them((np.clip(q,-1,1)*32767).round().astype('<i2').tobytes()),p=them(p.astype('<f4').tobytes()))
    J['doan'].append(e)
for t,n,nu in NG:
    k=np.load(RA+n+'.npz',allow_pickle=True); vl=[str(v) for v in k['vl']]; A,N,al=ve(n)
    if (al<.99).any(): im=im8(np.dstack([A,al]))
    else: im=im8(A)
    e=dict(ten=t,nu=nu,mau=anh(im,82),phap=anh(im8(N),80) if not NHE else -1,muc=[],cao=float(k['L0P'][:,1].max()))
    for i in range(3):
        P=k[f'L{i}P']; lo=P.min(0); hi=P.max(0); s=(hi-lo).max()/65535; uv=goi(k[f'L{i}U'],k[f'L{i}M'],vl); W=(k[f'L{i}W']*255).round().astype('u1'); W[:,0]+=(255-W.sum(1).astype(int)).astype('u1'); m=k[f'L{i}M']; op=np.array([v.endswith('opacity') for v in vl])[m]
        F3=k[f'L{i}F'].reshape(-1,3); o3=op[F3[:,0]]; F3=np.r_[F3[~o3],F3[o3]]
        e['muc'].append(dict(v=len(P),i=F3.size,mo=int((~o3).sum()*3),lo=lo.astype(float).round(5).tolist(),s=float(s),P=them(np.c_[((P-lo)/s).round(),np.zeros(len(P))].astype('<u2').tobytes()),N=them(np.c_[(k[f'L{i}N']*127).round(),np.zeros(len(P))].astype('i1').tobytes()),U=them((uv.clip(0,1)*65535).round().astype('<u2').tobytes()),J=them(k[f'L{i}J'].tobytes()),W=them(W.tobytes()),F=them(F3.astype('<u2').tobytes()) if len(P)<65536 else None))
    J['nguoi'].append(e); print(t,n,so>>10,'KB',[x['v'] for x in e['muc']],e['cao'])
G=dict(asset=dict(version='2.0',generator='dong.py',copyright='Microsoft Rocketbox, MIT, (c) 2020 Microsoft'),buffers=[dict(byteLength=so)],bufferViews=BV,extras=dict(pho=J)); j=json.dumps(G,separators=(',',':')).encode(); j+=b' '*(-len(j)%4); b=b''.join(ph)
open(sys.argv[1],'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(b))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(b),0x004E4942)+b); print(sys.argv[1],(28+len(j)+len(b))>>10,'KB')
