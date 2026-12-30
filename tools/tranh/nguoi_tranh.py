# nguoi_tranh.py: ghép đầu, tóc, thân của các mẫu VRoid CC0, gắn lại vào bộ xương 29 khớp của game, gộp ảnh, giảm lưới ba mức, đóng thành một GLB
# chạy: <python có bpy> -I nguoi_tranh.py <thư mục vrm> <nguoi.glb của game> <tệp ra> [cỡ ảnh] [chỉ những tên này, cách bởi dấu phẩy]
import json,struct,io,sys,os,numpy as np
import bpy
from PIL import Image,ImageFilter
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from may_ao import may
D,GAME,RA=sys.argv[1:4]; CO=int(sys.argv[4]) if len(sys.argv)>4 else 1024; CHI=sys.argv[5].split(',') if len(sys.argv)>5 else None
XN='cho lung lung1 lung2 co dau ham donT taT ctT tayT cai1T ngonT ngon2T duiT cangT chanT muiT donP taP ctP tayP cai1P ngonP ngon2P duiP cangP chanP muiP'.split(); XI={k:i for i,k in enumerate(XN)}
def glb(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; return json.loads(b[20:20+n]),b[28+n:]
def qm(q):
    x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
# ---- xương của game ở tư thế gốc ----
Jg,_=glb(GAME); E=Jg['extras']['pho']; CHA=E['cha']; KH=E['khung']; GX=[]
for g in range(2):
    k=KH[str(g)] if isinstance(KH,dict) else KH[g]; q=np.array(k['q']).reshape(-1,4); p=np.array(k['p']).reshape(-1,3); M=[]
    for i,c in enumerate(CHA):
        L=np.eye(4); L[:3,:3]=qm(q[i]/np.linalg.norm(q[i])); L[:3,3]=p[i]; M.append(L if c<0 else M[c]@L)
    GX.append(np.array(M)[:,:3,3])
VB={'hips':'cho','spine':'lung','chest':'lung1','upperChest':'lung2','neck':'co','head':'dau'}
for s,S in (('left','T'),('right','P')):
    VB.update({s+'Shoulder':'don'+S,s+'UpperArm':'ta'+S,s+'LowerArm':'ct'+S,s+'Hand':'tay'+S,s+'UpperLeg':'dui'+S,s+'LowerLeg':'cang'+S,s+'Foot':'chan'+S,s+'Toes':'mui'+S})
    for f in ('Proximal','Intermediate','Distal'):
        VB[s+'Thumb'+f]='cai1'+S
        for k in ('Index','Middle','Ring','Little'): VB[s+k+f]=('ngon' if f=='Proximal' else 'ngon2')+S
KIEU={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}; SL={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class Mau:
    kho={}
    def __init__(s,ten):
        J,B=glb(f'{D}/{ten}.vrm'); s.J,s.B,s.ten=J,B,ten; V=J['extensions']['VRM']; s.V=V; N=J['nodes']; n=len(N); cha=[-1]*n
        for i,o in enumerate(N):
            for c in o.get('children',[]): cha[c]=i
        G=[None]*n
        def gl(i):
            if G[i] is None:
                o=N[i]; L=np.eye(4)
                if 'matrix' in o: L=np.array(o['matrix']).reshape(4,4).T
                else: L[:3,:3]=qm(o.get('rotation',[0,0,0,1]))*np.array(o.get('scale',[1,1,1])); L[:3,3]=o.get('translation',[0,0,0])
                G[i]=L if cha[i]<0 else gl(cha[i])@L
            return G[i]
        for i in range(n): gl(i)
        hb={h['node']:VB.get(h['bone']) for h in V['humanoid']['humanBones']}; s.X={}; s.bn={}
        for h in V['humanoid']['humanBones']:
            s.bn[h['bone']]=G[h['node']][:3,3]*[-1,1,-1]
            if VB.get(h['bone']) and VB[h['bone']] not in s.X: s.X[VB[h['bone']]]=s.bn[h['bone']]
        def ve(i):
            while i>=0:
                if hb.get(i): return XI[hb[i]]
                i=cha[i]
            return 0
        s.phan=[]; mv=V['materialProperties']; bl={g['name']:g['binds'] for g in V['blendShapeMaster']['blendShapeGroups']}
        for ni,o in enumerate(N):
            if 'mesh' not in o: continue
            sk=J['skins'][o['skin']]; jt=sk['joints']; ib=s.acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1); map_=np.array([ve(j) for j in jt]); MM=np.stack([G[j]@ib[a] for a,j in enumerate(jt)])
            for p in J['meshes'][o['mesh']]['primitives']:
                A=p['attributes']; F=s.acc(p['indices']).ravel().astype(int); u=np.unique(F); r=np.full(F.max()+1,-1); r[u]=np.arange(len(u)); F=r[F]
                P=s.acc(A['POSITION'])[u]; Nn=s.acc(A['NORMAL'])[u]; U=s.acc(A['TEXCOORD_0'])[u]; w=s.acc(A['WEIGHTS_0'])[u].astype(float); j=s.acc(A['JOINTS_0'])[u].astype(int)
                T=np.einsum('vk,vkab->vab',w,MM[j]); P=np.einsum('vab,vb->va',T[:,:3,:3],P)+T[:,:3,3]; P=P*[-1,1,-1]; Nn=Nn*[-1,1,-1]
                W=np.zeros((len(u),29)); 
                for k in range(4): np.add.at(W,(np.arange(len(u)),map_[j[:,k]]),w[:,k])
                W/=np.maximum(1e-9,W.sum(1,keepdims=True)); mo={}
                for t,k in (('Blink','B'),('A','M')):
                    dl=np.zeros((len(u),3))
                    for b in bl.get(t,[]):
                        if b['mesh']==o['mesh'] and p.get('targets'): dl=dl+s.acc(p['targets'][b['index']]['POSITION'])[u]*(b['weight']/100)
                    mo[k]=dl*[-1,1,-1]
                tn=[q.split('Fcl_')[-1] for q in (p.get('extras') or {}).get('targetNames',[])]
                for k,ds in (('S',(('MTH_Fun',1.),('BRW_Fun',.7),('EYE_Joy',.16))),('C',(('BRW_Angry',1.),('MTH_Down',.7))),('G',(('BRW_Surprised',1.),('EYE_Surprised',.35)))):  # nét mặt: S cười, C cau, G nhướn mày
                    dl=np.zeros((len(u),3))
                    for t,h in ds:
                        if t in tn: dl=dl+s.acc(p['targets'][tn.index(t)]['POSITION'])[u]*h
                    mo[k]=dl*[-1,1,-1]
                m=mv[p['material']]; s.phan.append(dict(ten=m['name'],m=m,P=P,N=Nn,U=U,W=W,F=F.reshape(-1,3),**mo))
    def acc(s,i):
        a=s.J['accessors'][i]; v=s.J['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); k=SL[a['type']]; t=np.dtype(KIEU[a['componentType']]); st=v.get('byteStride',0)
        if st and st!=t.itemsize*k: r=np.frombuffer(s.B[o:o+st*(a['count']-1)+t.itemsize*k],'u1'); r=np.lib.stride_tricks.as_strided(r,(a['count'],t.itemsize*k),(st,1)).copy(); x=np.frombuffer(r.tobytes(),t).reshape(-1,k)
        else: x=np.frombuffer(s.B[o:o+a['count']*k*t.itemsize],t).reshape(-1,k)
        x=x.astype('f8') if t.kind=='f' else x
        if 'sparse' in a: raise SystemExit('sparse')
        return x
    def anh(s,m):
        t=m['textureProperties'].get('_MainTex'); im=s.J['images'][s.J['textures'][t]['source']]; v=s.J['bufferViews'][im['bufferView']]; o=v.get('byteOffset',0); return np.asarray(Image.open(io.BytesIO(s.B[o:o+v['byteLength']])).convert('RGBA')).astype('f4')/255
def mau(t):
    if t not in Mau.kho: Mau.kho[t]=Mau(t)
    return Mau.kho[t]
def xoay(a,b):
    a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); v=np.cross(a,b); c=a@b
    if c<-.9999: return -np.eye(3)
    K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
def khung2(a,b):
    a=a/np.linalg.norm(a); b=b-a*(a@b); b=b/np.linalg.norm(b); return np.stack([a,b,np.cross(a,b)],1)
def quanh(d,g):
    d=d/np.linalg.norm(d); K=np.array([[0,-d[2],d[1]],[d[2],0,-d[0]],[-d[1],d[0],0]]); return np.eye(3)+np.sin(g)*K+(1-np.cos(g))*K@K
def gan(m,p,nu,day=1.):
    """đưa một phần lưới từ tư thế chữ T của mẫu về tư thế gốc của game"""
    G=GX[nu]; X=m.X; s=G[XI['dau']][1]/X['dau'][1]; sh=s*1.09; P,N,W=p['P'],p['N'],p['W']; O=np.zeros_like(P); Q=np.zeros_like(P); al=W.sum(0)>1e-6
    Z={k:None for k in XN}; z0=G[0][2]-X['cho'][2]*s; z1=G[XI['dau']][2]-X['dau'][2]*s
    for k in XN:
        i=XI[k]
        if not al[i]: continue
        S=k[-1]; b=k[:-1]
        if k in('cho','lung','lung1','lung2','co'):
            n={'cho':'lung','lung':'lung1','lung1':'lung2','lung2':'co','co':'dau'}[k]; sy=(G[XI[n]][1]-G[i][1])/max(.02,X[n][1]-X[k][1]); y0,y1=X['cho'][1],X['dau'][1]; t=np.clip((P[:,1]-y0)/(y1-y0),0,1); g=dict(cho=0,lung=0,lung1=0,lung2=0,co=1)[k]
            R=np.eye(3); o=np.c_[P[:,0]*s*(day if k!='co' else 1),G[i][1]+(P[:,1]-X[k][1])*sy,P[:,2]*s+z0*(1-t)+z1*t]
        elif k in('dau','ham'): R=np.eye(3); o=G[XI['dau']]+(P-X['dau'])*sh
        else:
            v=X[k]; g=G[i]
            if b in('ngon','ngon2','cai1'): b='tay'; v=X['tay'+S]; g=G[XI['tay'+S]]
            if b=='mui': b='chan'; v=X['chan'+S]; g=G[XI['chan'+S]]
            if b=='chan':
                dv=X['mui'+S]-v; dg=G[XI['mui'+S]]-g; a=np.arctan2(dg[0],dg[2])-np.arctan2(dv[0],dv[2]); R=quanh(np.array([0,1.,0]),a); o=(P-v)*s@R.T; o=np.c_[o[:,0]+g[0],P[:,1]*g[1]/v[1],o[:,2]+g[2]]
            elif b=='tay':
                x='left' if S=='T' else 'right'; Rv=khung2(m.bn[x+'IndexProximal']-v,m.bn[x+'ThumbProximal']-v); Rg=khung2(G[XI['ngon'+S]]-g,G[XI['cai1'+S]]-g); R=Rg@Rv.T; o=(P-v)*s*1.04@R.T+g; Z['tay'+S]=R
            else:
                n={'don':'ta','ta':'ct','ct':'tay','dui':'cang','cang':'chan'}[b]+S; dv=X[n]-v; dg=G[XI[n]]-g; lv=np.linalg.norm(dv); d=dv/lv; R=xoay(dv,dg); kk=np.linalg.norm(dg)/lv; q=P-v; t=q@d
                if b=='ct':  # cẳng tay xoắn dần cho khớp bàn tay
                    x='left' if S=='T' else 'right'; h=X['tay'+S]; Rv=khung2(m.bn[x+'IndexProximal']-h,m.bn[x+'ThumbProximal']-h); Rg=khung2(G[XI['ngon'+S]]-G[XI['tay'+S]],G[XI['cai1'+S]]-G[XI['tay'+S]]); Rh=Rg@Rv.T; D_=Rh@R.T; e=dg/np.linalg.norm(dg); goc=np.arctan2((np.array([D_[2,1]-D_[1,2],D_[0,2]-D_[2,0],D_[1,0]-D_[0,1]])@e),np.trace(D_)-1); m.goc=goc
                    o=(q*s+np.outer(t,d)*(kk-s))@R.T; a=goc*np.clip(t/lv,0,1); c=np.cos(a)[:,None]; sn=np.sin(a)[:,None]; o=o*c+np.cross(np.broadcast_to(e,o.shape),o)*sn+np.outer(o@e,e)*(1-c); o=o+g; nn=N@R.T; nn=nn*c+np.cross(np.broadcast_to(e,nn.shape),nn)*sn+np.outer(nn@e,e)*(1-c); O+=W[:,i:i+1]*o; Q+=W[:,i:i+1]*nn; continue
                lat=s*(day if b in('don',) else 1); o=(q*lat+np.outer(t,d)*(kk-lat))@R.T+g
        O+=W[:,i:i+1]*o; Q+=W[:,i:i+1]*(N@R.T)
    Q/=np.maximum(1e-9,np.linalg.norm(Q,axis=1,keepdims=True)); return O,Q,sh
# ---- màu ----
def hexa(h): return np.array([int(h[i:i+2],16) for i in(1,3,5)])/255.
SANG=np.array([.3,.59,.11])
def nhuom(a,c,g=.55,tb=None):
    """giữ nếp sáng tối, đổi màu sang c; g là độ tương phản của nếp"""
    l=a[...,:3]@SANG; w=a[...,3]>.5; m=tb or np.median(l[w]) if w.any() else .5; k=np.clip((l/max(m,.03)),.25,2.2)**g; o=np.clip(k[...,None]*c,0,1); t=np.clip(k-1.12,0,1)[...,None]; return np.dstack([np.clip(o+t*.25,0,1),a[...,3]])
# ---- diễn viên: tên: nữ, thân, đầu, tóc, màu tóc, màu áo, màu quần, màu giày, thêm ----
SM,HM,HF,VI,SH,SB,VR,VT,DS=['Sakurada_Fumiriya','HairSample_Male','HairSample_Female','Vivi','Sendagaya_Shino','Sendagaya_Shibu','Victoria_Rubin','Vita','Darkness_Shibu']
DEN,NAU,HAT,DO,BAC,VANG='#2b2631','#4a3128','#6e4a34','#7d3b30','#b9b6bd','#c99a55'
NG={'quang':(0,HM,SM,SM,DEN,'#ffb92b','#33507c','#f1ede4',{'may':'mo','da':.93,'gau':1,'tn':1,'tui':1}),'long':(0,HM,SM,HM,DEN,'#a8323a','#23242a','#1c1c20',{'da':.97}),'nam':(0,HM,SM,SM,'#5f5a5e','#34506e','#5b5346','#e8e4da',{'may':'somi','da':.96}),'duc':(0,HM,SM,SM,DEN,'#3d4a66','#2b2d36','#2a211d',{'may':'polo'}),'khoa':(0,HM,SM,SM,HAT,'#3f9d8f','#2f4468','#f1ede4',{'may':'mo','trong':'#dfeaf2'}),'son':(0,HM,HM,HM,'#a9a5ab','#6a7f5c','#4a4238','#2b2521',{'may':'somi','da':.92,'tn':1}),'bay':(0,HM,SM,HM,'#6f6a70','#8c8f96','#3a3a40','#2b2521',{'may':'thun','da':.90,'tn':1}),
 'tai':(0,HM,HM,SM,DO,'#2b2c33','#394a6b','#d8d4cc',{'may':'polo'}),'ti':(0,HM,SM,HM,DEN,'#e07a34','#3b5278','#efe9de',{'may':'thun','da':.88,'tn':1}),'hung':(0,HM,SM,SM,NAU,'#6b2f33','#26272d','#1e1a18',{'may':'somi','tay':.62,'da':.95}),'tho':(0,HM,HM,HM,DEN,'#e8812b','#3f5677','#6b4a2f',{'may':'thun','da':.86,'tn':1}),'ca':(0,HM,SM,SM,DEN,'#c9b06f','#a98d58','#1b1a1c',{'may':'somi','da':.94,'tn':1}),'ve':(0,HM,SM,SM,DEN,'#6f93bd','#232a3d','#17171a',{'may':'somi','da':.95,'tn':1}),
 'lan':(1,HM,SH,SH,DEN,'#f0a9b4','#3b5078','#f3efe8',{'may':'thun'}),'mai':(1,HM,VI,VI,HAT,'#7fc6b0','#44598a','#e9dfd2',{'may':'mo','trong':'#fdf6e6','dai':-.045}),'thu':(1,HM,HF,SB,NAU,'#8b62a4','#26242e','#c9a27a',{'may':'baba','tay':1.72,'dai':-.17,'tron':1}),'ngoc':(1,HM,SH,SH,'#3a2a3a','#f4f0e6','#2b2f45','#3a2f33',{'may':'somi','tay':.60,'dai':-.05,'tron':1}),'vy':(1,HM,VR,SB,'#8a5a3c','#f2c14e','#5a78a8','#efe9e2',{'may':'thun','dai':-.03}),'ha':(1,HM,SB,SH,DEN,'#cfe0ea','#30384f','#241d1b',{'may':'somi','tay':1.70,'tron':1}),'hanh':(1,HM,HF,SB,'#918d8c','#6a80ad','#6a80ad','#8a6a52',{'may':'bo','tay':.86,'dai':-.13,'tron':1,'da':.95,'hoa':['#fff4ee','#ffc9d6','#ffe6a3','#8cc79c']})}
def loai(t):
    for k in('Face_00_SKIN','Body_00_SKIN','Tops','Bottoms','Shoes','AccessoryNeck','HairBack','HAIR','EyeIris','EyeWhite','EyeHighlight','EyeExtra','Eyeline','Eyelash','FaceBrow','FaceMouth'):
        if k in t: return {'Face_00_SKIN':'mat','Body_00_SKIN':'da','Tops':'ao','Bottoms':'quan','Shoes':'giay','AccessoryNeck':'co','HairBack':'toc','HAIR':'toc','EyeIris':'iris','EyeWhite':'trang','EyeHighlight':'sang','EyeExtra':'bo','Eyeline':'vien','Eyelash':'mi','FaceBrow':'may','FaceMouth':'mieng'}[k]
CANH={'mat':300,'da':330,'quan':250,'giay':130,'toc':150,'iris':150,'trang':40,'sang':60,'vien':140,'mi':110,'may':110,'mieng':90,'co':70,'trong':110,'gau':60,'tui':170}
def phuHoa(a,mau,l,co=1.):
    from may_ao import hoaVai
    c,k=hoaVai(a.shape[0],mau,co); c=c[:,:a.shape[1]]; k=k[:,:a.shape[1]]; a[...,:3]=a[...,:3]*(1-k)+c*np.clip(l,.5,1.1)*k
def lay(ten):
    nu,th,da_,to,mt,ma,mq,mg,them=NG[ten]; L=[]; kt=them.get('da',1.); da_mau=np.array([1.,.965,.93])*np.array([kt,kt**1.35,kt**1.9])
    for nguon,nhom in ((th,('da','ao','quan','giay','co')),(da_,('mat','iris','trang','sang','vien','mi','may','mieng')),(to,('toc',))):
        m=mau(nguon); ap=them.get('may') if nhom[0]=='da' else None
        for p in m.phan+(may(m,ap,XI,loai,them) if ap else []):
            k=p.get('k0') or loai(p['ten'])
            if k not in nhom and 'k0' not in p or ap and k in('ao','co') and 'k0' not in p: continue
            if k=='co' and them.get('ko'): continue  # không cà vạt
            if k in('ao','quan') and nu==1 and nguon!=SM and nguon!=HM and 'a0' not in p: vay(p,m)
            P,N,sh=gan(m,p,nu,.88 if nu and th in(SM,HM) else 1.); a=p['a0'].copy() if 'a0' in p else m.anh(p['m']).copy(); c=np.array(p['m']['vectorProperties']['_Color'][:3]); W=p['W'].copy()
            if k=='toc': a=nhuom(a,hexa(mt),.62); P=catToc(P,GX[nu][XI['dau']]) if them.get('tn') else P; W[:]=0; W[:,XI['dau']]=1; y=GX[nu][XI['co']][1]; t=np.clip((y+.04-P[:,1])/.22,0,1)*.8; W[:,XI['dau']]=1-t; W[:,XI['lung2']]=t
            elif k=='da':
                xanh=(a[...,2]>a[...,0]*.99)|(a[...,:3].max(-1)<.45); H,Wd=a.shape[:2]; yy,xx=np.mgrid[0:H,0:Wd]; xx=xx/Wd; yy=yy/H; bap=((xx<.235)|(xx>.765))&(yy>.36)&(yy<.62); mz=np.median(a[int(H*.28):int(H*.36),int(Wd*.05):int(Wd*.18),:3].reshape(-1,3),0)  # băng đen ở khuỷu tay thành da
                a[...,:3]=np.where((xanh&bap)[...,None],mz*da_mau,np.where(xanh[...,None],hexa('#3b3742'),a[...,:3]*da_mau))
            elif k=='mat': a[...,:3]*=da_mau; C=GX[nu][XI['dau']]+np.array([0,.09,-.035]); d=P-C; d[:,1]*=.75; d/=np.linalg.norm(d,axis=1,keepdims=True); N=N*.30+d*.70; N/=np.linalg.norm(N,axis=1,keepdims=True)
            elif k=='ao':
                if 'a0' in p: l=a[...,:1]; a=np.dstack([np.clip(l*hexa(ma)*1.05*(1-(1-l)*np.array([.55,.35,.0])),0,1),a[...,3]]); them.get('hoa') and phuHoa(a,them['hoa'],l)
                elif them.get('dp'): l=a[...,:3]@SANG; a=np.dstack([np.clip(np.clip(.80+l[...,None]*.30,0,1.1)*hexa(ma),0,1),a[...,3]])
                elif th==SM:  # áo gi lê: chỉ phần sẫm đổi màu, sơ mi giữ trắng
                    l=a[...,:3]@SANG; q=np.clip((l-.34)/.2,0,1)[...,None]; v=nhuom(a,hexa(ma),.5,.17); s_=np.dstack([np.clip(np.stack([l]*3,-1)*[1.04,1.03,1.02]+.06,0,1),a[...,3]]); a=np.dstack([v[...,:3]*(1-q)+s_[...,:3]*q,a[...,3]])
                else: a=nhuom(a,hexa(ma),.75,.86)
            elif k=='gau': a=np.dstack([a[...,:3]*np.clip(hexa(mq)*1.1+.30,0,1),a[...,3]])
            elif k=='trong': a=np.dstack([a[...,:3]*hexa(them.get('trong','#f6f3ea')),a[...,3]])
            elif k=='quan':
                a=nhuom(a,hexa(mq),.55)
                if them.get('tron'): l=np.clip(a[...,:3]@SANG/max(.02,hexa(mq)@SANG),.55,1.35)[...,None]; b=Image.fromarray((np.clip(l[...,0]/1.35,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(a.shape[0]/110)); l=np.asarray(b).astype('f4')[...,None]/255*1.35; a[...,:3]=np.clip(hexa(mq)*(l*.75+.32),0,1); them.get('hoa') and phuHoa(a,them['hoa'],l,1.0)  # quần vải trơn, bỏ đường chỉ quần bò
            elif k=='giay': a=nhuom(a,hexa(mg),.6)
            elif k=='co': a=nhuom(a,hexa('#2f3a5a' if ten!='hung' else '#a8323a'),.6)
            elif k in('vien','mi','may'): a[...,:3]=np.clip(a[...,:3]*c*.55,0,1)
            elif k=='iris': l=a[...,:3]@SANG; b=hexa('#6b4632'); l=l/max(.35,np.percentile(l[a[...,3]>.5],97)); a[...,:3]=np.clip(b*(l[...,None]*1.25+.08)+np.clip(l-.8,0,1)[...,None]*.7,0,1)
            F=p['F']
            if k=='ao' and them.get('ngan') and th==HM and 'a0' not in p:  # áo nỉ có mũ thành áo thun: bỏ dây rút và nửa dưới tay áo; giữ mũ sau gáy
                G=GX[nu]; U_=p['U']; oT=((U_[:,0]<.31)|(U_[:,0]>.69))&(U_[:,1]<.47)|(sum(W[:,XI[q+S]] for q in('ct','tay','ngon','ngon2','cai1') for S in 'TP')>.3); day=((U_[:,0]>.345)&(U_[:,0]<.363)|(U_[:,0]>.637)&(U_[:,0]<.655))&(U_[:,1]>.42)&(U_[:,1]<.63); xa=np.zeros(len(P),bool); P=P.copy()
                for S,d_ in(('T',1),('P',-1)): e=G[XI['ct'+S]]-G[XI['ta'+S]]; L_=np.linalg.norm(e); e=e/L_; t=(P-G[XI['ta'+S]])@e/L_; q=oT&(P[:,0]*d_>0)&(t>.72); xa|=q; P[q]-=np.outer((t[q]-.72)*L_,e)
                F=F[~(xa[F].all(1)|day[F].all(1))]
            i_=p['ten']+nguon; a=next((q['a'] for q in L if q['id']==i_),a)  # các mảnh cùng vật liệu dùng chung một ảnh
            L.append(dict(k=k,P=P,N=N,U=p['U'],W=W,F=F,B=p['B']*sh if k not in('toc','da','ao','quan','giay','co','trong','gau','tui') else None,M=p['M']*sh if p['M'].any() else None,**{q:p[q]*sh if q in p and p[q].any() else None for q in 'SCG'},a=a,id=p['ten']+nguon))
    for p in L: p['dau']=GX[nu][XI['dau']]
    nanMat(L,**MATR.get(ten,{})); daDau(L,mt); boKhuat(L)
    return nu,L
# ---- nặn mặt ---- mc, mr: mắt cao, mắt rộng; ham: bề ngang hàm; cam: cằm dài thêm (m); may: mày đậm; gia: tuổi 0..1; rau: màu râu; kieu: 1 ria mép, 2 ria và râu cằm, 3 râu lởm chởm
MATR={'quang':dict(mc=.90,mr=.98,ham=1.03,cam=.003,may=1.2),'long':dict(mc=.70,mr=1.0,ham=1.08,cam=.007,may=1.5,rau='#2a2529',kieu=3),'nam':dict(mc=.62,mr=.92,ham=1.13,cam=.008,may=1.4,gia=.75,rau='#6e6a6e',kieu=2),'duc':dict(mc=.80,ham=1.05,cam=.004),'khoa':dict(mc=.96,mr=1.03),
 'son':dict(mc=.58,mr=.90,ham=1.10,cam=.007,may=1.3,gia=1.,rau='#b4b0b4',kieu=1),'bay':dict(mc=.62,mr=.94,ham=1.12,cam=.008,may=1.7,gia=.55,rau='#3a3438',kieu=3),'tai':dict(mc=.76,mr=1.02,ham=1.04,may=1.3),'ti':dict(mc=1.05,mr=1.05,ham=.98,cam=-.003),'hung':dict(mc=.66,mr=.95,ham=1.12,cam=.008,may=1.6,gia=.35,rau='#2f2826',kieu=1),
 'tho':dict(mc=.68,mr=.93,ham=1.09,cam=.005,may=1.4,gia=.6,rau='#4a4244',kieu=3),'ca':dict(mc=.72,mr=.96,ham=1.09,cam=.006,may=1.4,gia=.3),'ve':dict(mc=.70,ham=1.08,cam=.005,may=1.3,gia=.25),'lan':dict(mc=.98),'mai':dict(mc=.90,mr=1.02),'thu':dict(mc=.76,mr=.96,ham=1.05,cam=.002,gia=.35),'ngoc':dict(mc=.88,ham=1.02),'vy':dict(mc=1.0),'ha':dict(mc=.80,mr=.98,ham=1.02,cam=.003,gia=.12),'hanh':dict(mc=.60,mr=.90,ham=1.08,cam=.003,gia=.95)}
def nanMat(L,mc=1.,mr=1.,ham=1.,cam=0.,may=1.,gia=0.,rau=None,kieu=0):
    """kéo mềm cả vùng quanh mắt và hàm (da, mắt, mi cùng một phép kéo nên không hở), rồi vẽ nếp nhăn và râu lên ảnh da theo toạ độ thật trên mặt"""
    H0=L[0]['dau']; ir=np.concatenate([p['P'] for p in L if p['k']=='iris'])-H0; D_=ir[ir[:,0]>0].mean(0); mg=[p for p in L if p['k']=='mieng']; da=[p for p in L if p['k']=='mat']
    if not da: return
    Q=np.concatenate([p['P'] for p in da])-H0; z=np.where(np.abs(Q[:,0])<.012,Q[:,2],-9); g_=(Q[:,1]<D_[1])&(Q[:,1]>D_[1]-.075); mui=Q[np.where(g_,z,-9).argmax()]; yc=Q[np.abs(Q[:,0])<.012][:,1].min(); ym=mui[1]-(mui[1]-yc)*.46
    def keo(P):
        o=P-H0; x,y,z=o[:,0].copy(),o[:,1].copy(),o[:,2].copy(); s=np.sign(x); ax=np.abs(x); tr=np.clip((z-.02)/.03,0,1)
        dx=ax-D_[0]; dy=y-D_[1]; r=np.sqrt((dx/.050)**2+(dy/.046)**2); w=np.clip(1.6-r,0,1); w=w*w*(3-2*w)*tr; y2=y+dy*(mc-1)*w; ax2=ax+dx*(mr-1)*w
        k=np.clip((D_[1]-.012-y)/.055,0,1); k=k*k*(3-2*k); ax2=ax2*(1+(ham-1)*k); y2=y2-cam*np.clip((mui[1]-y)/(mui[1]-yc),0,1.2)*np.clip((z+.02)/.05,0,1); return np.c_[s*ax2,y2,z]+H0
    for p in L:
        if p['k'] in('mat','iris','trang','sang','vien','mi','may','mieng'):
            P=p['P']; q=keo(P)
            for m in 'BMSCG':
                if p.get(m) is not None: p[m]=keo(P+p[m])-q
            p['P']=q
            if p['k']=='may' and may>1:
                o=p['P']; x=np.abs(o[:,0]-H0[0]); c=np.polyfit(x,o[:,1],2); b=np.polyval(c,x); o[:,1]=b+(o[:,1]-b)*(1+(may-1)*2.2); o[:,2]+=.0008
        if p['k']=='may': p['a'][...,3]=np.clip(p['a'][...,3]*may,0,1); (rau and gia>.7) and p['a'].__setitem__((...,slice(0,3)),p['a'][...,:3]*0+hexa(rau)*.62)
    if gia<=0 and not rau: return
    for p in da:
        a=p['a']; H,Wd=a.shape[:2]; f=min(1.,1024/Wd); h,w=int(H*f),int(Wd*f); C=np.full((h,w,3),9.,'f4'); o=p['P']-H0; U=p['U']*[w,h]
        for T in p['F']:
            u=U[T]; lo=np.floor(u.min(0)).astype(int); hi=np.ceil(u.max(0)).astype(int)+1; lo=np.maximum(lo,0); hi=np.minimum(hi,[w,h])
            if (hi<=lo).any() or o[T][:,2].max()<0: continue
            yy,xx=np.mgrid[lo[1]:hi[1],lo[0]:hi[0]]; e1,e2=u[1]-u[0],u[2]-u[0]; dt=e1[0]*e2[1]-e1[1]*e2[0]
            if abs(dt)<1e-6: continue
            X=xx+.5-u[0,0]; Y=yy+.5-u[0,1]; b=(X*e2[1]-Y*e2[0])/dt; c=(e1[0]*Y-e1[1]*X)/dt; q=(b>-.12)&(c>-.12)&(b+c<1.12); S=o[T[0]]+b[...,None]*(o[T[1]]-o[T[0]])+c[...,None]*(o[T[2]]-o[T[0]]); C[lo[1]:hi[1],lo[0]:hi[0]][q]=S[q]
        ax,y,z=np.abs(C[...,0]),C[...,1],C[...,2]; ok=(ax<1)&(z>.01); tt=np.zeros((h,w))
        def net(P,r,k):
            nonlocal tt; P=np.array(P); d=np.full((h,w),9.); vt=np.zeros((h,w))
            for i in range(len(P)-1):
                A,B=P[i],P[i+1]; v=B-A; t=np.clip(((ax-A[0])*v[0]+(y-A[1])*v[1])/(v@v),0,1); e=np.hypot(ax-A[0]-t*v[0],y-A[1]-t*v[1]); n=e<d; d=np.where(n,e,d); vt=np.where(n,(i+t)/(len(P)-1),vt)
            tt=np.maximum(tt,k*np.exp(-(d/(r*(.35+.65*np.sin(np.pi*np.clip(vt,.04,.96)))))**2)*ok)
        ex,ey=D_[0],D_[1]; mx,my=.0,mui[1]; hm=ym-cam*.5; e_h=.017*mc
        if gia>0:
            net([(.012,my+.004),(.021,my-.006),(.0255,hm-.001),(.025,hm-.010)],.0014,.62*gia+.12)
            net([(ex-.017,ey-e_h-.004),(ex-.003,ey-e_h-.0095),(ex+.013,ey-e_h-.006)],.0013,.55*gia)
            if gia>.5:
                for i in(-1,0,1): net([(ex+.023,ey-.001+i*.004),(ex+.033,ey-.001+i*.009)],.0009,.5*gia)
                for i in range(2): net([(0.,ey+.050+i*.011),(.020,ey+.0515+i*.011),(.034,ey+.048+i*.011)],.0011,.45*gia)
                net([(.0045,ey+.020),(.0035,ey+.030)],.0011,.5*gia)
        tt=np.asarray(Image.fromarray((np.clip(tt,0,1)*255).astype('u1')).resize((Wd,H),Image.BILINEAR)).astype('f4')[...,None]/255; a[...,:3]*=1-tt*np.array([.34,.50,.52])
        if rau:
            rng=np.random.default_rng(7); hat=np.asarray(Image.fromarray((rng.random((h//2,w//2))*255).astype('u1')).resize((w,h),Image.BILINEAR)).astype('f4')/255; ss=lambda e0,e1,v:(lambda k:k*k*(3-2*k))(np.clip((v-e0)/(e1-e0),0,1)); yt=my-.0125; ria=ss(.0065,.0035,np.abs(y-(yt-.0035-ax*.22)))*ss(.029,.022,ax); cb=ss(.0125,.0105,np.hypot(ax*1.05,(y-(yc-cam+.013))*(.80+.0*ax))); ham_=ss(.0,1.,np.clip((hm+.012-ax*.30-y)/.034,0,1))*ss(.0,.012,np.hypot(ax*.8,y-hm)-.004)
            m=ria*.92 if kieu==1 else np.maximum(ria,cb)*.92 if kieu==2 else np.maximum(np.maximum(ria*.8,cb*.7),ham_*.55)*.55; m=m*(.78+.22*hat)*ok; m=np.asarray(Image.fromarray((np.clip(m,0,1)*255).astype('u1')).resize((Wd,H),Image.BILINEAR)).astype('f4')[...,None]/255; a[...,:3]=a[...,:3]*(1-m)+hexa(rau)*m
def catToc(P,H):
    """tóc cắt ngắn: hai bên và gáy ép sát, ngọn thu lên trên tai; mái ngắn bớt để lộ mày và mắt"""
    o=P-H; x,y,z=o.T.copy(); s=np.clip((.055-z)/.03,0,1); s=s*s*(3-2*s); t=np.where(y<.095,.095-(.095-y)*.26,y); y1=y+(t-y)*s; k=np.clip((.13-y1)/.06,0,1)*s; x=x*(1-.15*k); z=np.where(z<0,z*(1-.13*k),z); q=np.clip((x+.06)/.11,0,1); q=q*q*(3-2*q); f=np.where(y1<.155,.155-(.155-y1)*(.46+.44*q),y1); y1=y1+(f-y1)*(1-s); u=np.clip((y1-.16)/.05,0,1)*np.clip((z+.02)/.07,0,1); y1=y1+.016*u; x=x+.012*u; return np.c_[x,y1,z]+H
def vay(p,m):
    """phần váy dưới hông: chia trọng số cho hông và hai đùi, tránh gấu váy lệch và chân đâm qua váy"""
    if p.get('vay'): return
    p['vay']=1; y=m.X['duiT'][1]-.02; d=y-p['P'][:,1]; W=p['W']; tay=sum(W[:,XI[k+S]] for k in('don','ta','ct','tay','ngon','ngon2','cai1') for S in 'TP'); s=(d>0)&(tay<.3); t=np.clip(d/.30,0,1)*.62; x=np.clip(p['P'][:,0]/.16*.5+.5,0,1); x=x*x*(3-2*x); W[s]=0; W[s,0]=1-t[s]; W[s,XI['duiT']]=(t*x)[s]; W[s,XI['duiP']]=(t*(1-x))[s]
def daDau(L,mt):
    """sơn màu tóc lên da đầu để kẽ tóc không lộ da"""
    from PIL import ImageDraw
    for p in L:
        if p['k'] not in('mat','da'): continue
        a=p['a']; H,W=a.shape[:2]; o=(p['P']-L[0]['dau']); s=(o[:,1]>.155)|((o[:,2]<.018)&(o[:,1]>.02)&(np.abs(o[:,0])<.075))|((o[:,2]<-.02)&(o[:,1]>-.01)); tai_=(np.abs(o[:,0])>.066)&(o[:,1]>-.03)&(o[:,1]<.085)&(o[:,2]>-.055); s&=~tai_; s=s if p['k']=='mat' else (p['W'][:,XI['dau']]>.6)&((o[:,2]<.03)|(o[:,1]>.12))&(o[:,1]>-.03)&~tai_; m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m)
        for f in p['F']:
            if s[f].all(): d.polygon([tuple(q) for q in p['U'][f]*[W,H]],fill=255)
        from PIL import ImageFilter
        q=np.asarray(m.filter(ImageFilter.GaussianBlur(5))).astype('f4')[...,None]/255; a[...,:3]=a[...,:3]*(1-q)+hexa(mt)*.8*q
def boKhuat(L):
    """bỏ da nằm dưới áo quần, thu phần da còn lại vào một chút để không lòi qua vải"""
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    V=[p for p in L if p['k'] in('ao','quan','giay','trong')]; d=np.cumsum([0]+[len(p['P']) for p in V]); P=np.concatenate([p['P'] for p in V]); F=np.concatenate([p['F']+a for p,a in zip(V,d)]); B=BVHTree.FromPolygons(P.tolist(),F.tolist())
    for p in L:
        if p['k']!='da': continue
        c=np.zeros(len(p['P']),bool); g=c.copy()
        for i,(q,n) in enumerate(zip(p['P'],p['N'])):
            q=Vector(q); n=Vector(n); r=B.ray_cast(q-n*.012,n,.10); c[i]=r[0] is not None; e=B.find_nearest(q,.03); g[i]=e[0] is not None
        dau=p['W'][:,XI['dau']]>.4; c&=~dau; f=p['F']; giu=~c[f].all(1); p['F']=f[giu]; p['P']=np.where(g[:,None],p['P']-p['N']*.006,p['P'])
def xepAnh(L):
    A=np.zeros((CO,CO,4),'f4'); f=CO/1024; nhom={}
    for p in L: nhom.setdefault(p['id'],[]).append(p)
    O=[]
    for i,ps in nhom.items():
        U=np.concatenate([p['U'] for p in ps]); du=np.floor(U.min(0)+1e-4)
        for p in ps: p['U']=p['U']-du
        U=U-du; lo=np.clip(U.min(0)-.004,0,1); hi=np.clip(U.max(0)+.004,0,1); O.append([ps[0]['k'],ps,lo,hi])
        if U.max()>1.02: print('  uv tràn',i,U.max(0))
    ty=1.
    while 1:
        R=[]; ok=1
        for k,ps,lo,hi in O:
            if k=='ao': R.append([0,0,512*f,512*f]); continue
            wh=(hi-lo)*np.array(ps[0]['a'].shape[1::-1]); r=wh/wh.max()*CANH[k]*ty*f*(1 if k!='toc' else 1); R.append([None,None,max(16,int(r[0])),max(16,int(r[1]))])
        sx=[(512*f,0,512*f,512*f),(0,512*f,1024*f,512*f)]; dc=sorted([i for i,o in enumerate(O) if o[0]!='ao'],key=lambda i:-R[i][3]); kv=[[x,y,x,y,0,x+w,y+h] for x,y,w,h in sx]
        for i in dc:
            w,h=R[i][2]+6,R[i][3]+6; d=0
            for v in kv:
                if v[2]+w>v[5]: 
                    if v[1]+v[4]+h>v[6]: continue
                    v[1]+=v[4]; v[2]=v[0]; v[3]=v[1]; v[4]=0
                if v[2]+w<=v[5] and v[1]+h<=v[6]: R[i][0]=v[2]+3; R[i][1]=v[1]+3; v[2]+=w; v[4]=max(v[4],h); d=1; break
            if not d: ok=0; break
        if ok: break
        ty*=.95
    for (k,ps,lo,hi),(x,y,w,h) in zip(O,R):
        x,y,w,h=map(int,(x,y,w,h)); a=ps[0]['a']; H,WW=a.shape[:2]; x0,x1=int(lo[0]*WW),max(int(hi[0]*WW),int(lo[0]*WW)+1); y0,y1=int(lo[1]*H),max(int(hi[1]*H),int(lo[1]*H)+1); q=a[y0:y1,x0:x1]
        # nhân trước độ phủ rồi thu nhỏ, màu loang ra ngoài mép để không có viền tối
        pr=np.dstack([q[...,:3]*q[...,3:4],q[...,3]]); g=np.dstack([np.asarray(Image.fromarray(pr[...,c]).resize((w,h),Image.BOX if q.shape[0]>h*1.5 else Image.BILINEAR)) for c in range(4)]); m=g[...,3:4]; tb=(pr[...,:3].sum((0,1))/max(1e-6,pr[...,3].sum())); col=np.where(m>.02,g[...,:3]/np.maximum(m,.02),tb)
        r=np.dstack([col,g[...,3]]); e=3; r=np.pad(r,((e,e),(e,e),(0,0)),'edge'); X0,Y0=max(0,x-e),max(0,y-e); X1,Y1=min(CO,x+w+e),min(CO,y+h+e); A[Y0:Y1,X0:X1]=r[Y0-y+e:Y1-y+e,X0-x+e:X1-x+e]
        for p in ps: u=p['U']; p['U']=np.c_[(x+(u[:,0]*WW-x0)/(x1-x0)*w)/CO,(y+(u[:,1]*H-y0)/(y1-y0)*h)/CO]; p['A']=(q[...,3]<.4).mean()
    o=[p for p in L if p['k']=='ao']; ma=A[int(20*f):int(490*f),int(20*f):int(490*f)]; return A,np.median(ma[ma[...,3]>.5][:,:3],0)
def giam(p,n):
    """giảm lưới bằng Blender, giữ uv và trọng số xương"""
    F=p['F']
    if n>=len(F): return {k:p[k] for k in('P','N','U','W','F')}
    # hàn các đỉnh trùng chỗ để không nứt, uv để ở góc
    key=np.round(p['P']*20000).astype(int); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); f=inv[F]; giu=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2]); f=f[giu]; Fg=F[giu]
    me=bpy.data.meshes.new('m'); me.from_pydata(p['P'][ix].tolist(),[],f.tolist()); uv=me.uv_layers.new(name='u'); 
    if len(me.polygons)!=len(f): raise SystemExit('mặt hỏng')
    uv.data.foreach_set('uv',p['U'][Fg].ravel()); o=bpy.data.objects.new('o',me); bpy.context.scene.collection.objects.link(o); W=p['W'][ix]
    for b in range(29):
        v=np.nonzero(W[:,b]>1e-4)[0]; g=o.vertex_groups.new(name=str(b))
        for i in v: g.add([int(i)],float(W[i,b]),'REPLACE')
    bpy.context.view_layer.objects.active=o; d=o.modifiers.new('d','DECIMATE'); d.ratio=n/len(f); d.use_collapse_triangulate=True; bpy.ops.object.modifier_apply(modifier='d'); me=o.data; me.calc_loop_triangles(); T=me.loop_triangles; k=len(T); li=np.zeros(k*3,int); T.foreach_get('loops',li); vi=np.zeros(k*3,int); T.foreach_get('vertices',vi)
    P=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',P); P=P.reshape(-1,3); U=np.zeros(len(me.loops)*2); me.uv_layers[0].data.foreach_get('uv',U); U=U.reshape(-1,2); w=np.zeros((len(P),29))
    for v in me.vertices:
        for e in v.groups: w[v.index,e.group]=e.weight
    w/=np.maximum(1e-9,w.sum(1,keepdims=True))
    # pháp tuyến lấy từ lưới gốc ở điểm gần nhất
    from mathutils import kdtree
    kd=kdtree.KDTree(len(p['P'])); [kd.insert(q,i) for i,q in enumerate(p['P'])]; kd.balance(); N=np.array([p['N'][kd.find(q)[1]] for q in P])
    key=np.c_[vi,np.round(U[li]*8192)]; _,a,iv=np.unique(key,axis=0,return_index=True,return_inverse=True); bpy.data.objects.remove(o); return dict(P=P[vi[a]],N=N[vi[a]],U=U[li[a]],W=w[vi[a]],F=iv.reshape(-1,3))
MUC=[{'da':1300,'ao':2300,'trong':260,'gau':200,'tui':620,'quan':900,'giay':420,'toc':4200,'co':90,'mieng':150},{'da':360,'ao':640,'trong':60,'gau':50,'tui':200,'quan':300,'giay':120,'toc':560,'co':30,'mat':200,'iris':40,'trang':24,'vien':60,'mi':30,'may':24,'sang':0,'mieng':0},{'da':80,'ao':170,'trong':20,'gau':12,'tui':50,'quan':90,'giay':36,'toc':130,'co':0,'mat':50,'iris':12,'trang':0,'vien':18,'mi':0,'may':0,'sang':0,'mieng':0}]
def gop(L,mu):
    R=[]; tg={}
    for p in L: tg[p['k']]=tg.get(p['k'],0)+len(p['F'])
    ok={}
    for p in L: ok.setdefault(p['id'],[]).append(p)
    for i,ps in ok.items():
        k=ps[0]['k']
        if k=='bo': continue
        o={q:np.concatenate([p[q] for p in ps]) for q in('P','N','U','W')}; d=np.cumsum([0]+[len(p['P']) for p in ps]); o['F']=np.concatenate([p['F']+a for p,a in zip(ps,d)]); n=MUC[mu].get(k)
        LP={'mat':40,'da':40,'toc':80}.get(k,120 if k in('trang','iris','sang','vien','mi','may','mieng') else 0)  # loại phần: 40 da, 80 tóc, 120 mắt miệng (không viền nét)
        if mu==0 and k in('mat','trang','vien','mi','may','iris','sang'):
            r=dict(o); r['T']=np.full(len(r['P']),int(k in('iris','sang')))
            for q in 'SCG': r[q]=np.concatenate([p[q] if p.get(q) is not None else np.zeros_like(p['P']) for p in ps])
            r['B']=r['P']*0; r['B']=np.concatenate([p['B'] for p in ps]); r['M']=np.concatenate([p['M'] if p['M'] is not None else np.zeros_like(p['P']) for p in ps]); r['L']=np.full(len(r['P']),LP); R.append(r); continue
        n=len(o['F']) if n is None else int(n*len(o['F'])/tg[k])
        if n<4: continue
        r=giam(o,n); r['B']=np.zeros_like(r['P']); r['M']=np.zeros_like(r['P']); r['L']=np.full(len(r['P']),LP); R.append(r)
    d=np.cumsum([0]+[len(r['P']) for r in R]); g={q:np.concatenate([r[q] for r in R]) for q in('P','N','U','W','B','M','L')}; g['F']=np.concatenate([r['F']+a for r,a in zip(R,d)])
    for q in 'SCG': g[q]=np.concatenate([r.get(q,np.zeros_like(r['P'])) for r in R])
    g['T']=np.concatenate([r.get('T',np.zeros(len(r['P']),int)) for r in R]); return g
bpy.ops.wm.read_factory_settings(use_empty=True)
ph=[]; so=0; BV=[]
def them(b):
    global so
    b=bytes(b); BV.append(dict(buffer=0,byteOffset=so,byteLength=len(b))); ph.append(b+b'\0'*(-len(b)%4)); so+=len(ph[-1]); return len(BV)-1
RAJ=[]
for t in NG:
    if CHI and t not in CHI: continue
    nu,L=lay(t); A,ma=xepAnh(L); im=Image.fromarray((np.clip(A,0,1)*255+.5).astype('u1')); o=io.BytesIO(); im.save(o,'WEBP',quality=88,method=5,exact=True); e=dict(ten=t,nu=nu,doi=int(NG[t][1] in(HM,HF)),mau=them(o.getvalue()),ao=[round(float(v),4) for v in ma],muc=[]); 
    for i in range(3):
        g=gop(L,i); P=g['P']; lo=P.min(0); hi=P.max(0); s=(hi-lo).max()/65535; I=np.argsort(-g['W'],1)[:,:4]; w=np.take_along_axis(g['W'],I,1); w/=np.maximum(1e-9,w.sum(1,keepdims=True)); W=(w*255).round().astype(int); W[:,0]+=255-W.sum(1); c=dict(v=len(P),i=int(g['F'].size),mo=int(g['F'].size),lo=lo.round(5).tolist(),s=float(s),P=them(np.c_[((P-lo)/s).round(),np.zeros(len(P))].astype('<u2').tobytes()),N=them(np.c_[(g['N']*127).round(),np.zeros(len(P))].astype('i1').tobytes()),U=them((g['U'].clip(0,1)*65535).round().astype('<u2').tobytes()),J=them(I.astype('u1').tobytes()),W=them(W.astype('u1').tobytes()),F=them(g['F'].astype('<u2').tobytes()))
        if i==0: q=max(np.abs(g['B']).max(),np.abs(g['M']).max(),1e-6)/127; c['bs']=float(q); c['B']=them(np.c_[(g['B']/q).round(),np.zeros(len(P))].astype('i1').tobytes()); c['M']=them(np.c_[(g['M']/q).round(),g['L']].astype('i1').tobytes())
        if i==0:  # nét mặt chỉ có ở vài nghìn điểm nên cất thưa: số điểm, ba dáng, cờ tròng đen
            dn_=np.c_[g['S'],g['C'],g['G']]; q=max(np.abs(dn_).max(),1e-6)/127; dn_=(dn_/q).round().astype('i1'); i3=np.nonzero(dn_.any(1)|(g['T']>0))[0]; b=np.zeros(len(i3),dtype=[('i','<u2'),('d','i1',9),('t','i1')]); b['i']=i3; b['d']=dn_[i3]; b['t']=g['T'][i3]; c['es']=float(q); c['X']=them(b.tobytes())
        e['muc'].append(c)
        if i==0: e['cao']=float(P[:,1].max()); e['day']=float(P[:,1].min())
    RAJ.append(e); print(t,'cao',round(e['cao'],2),'đáy',round(e['day'],3),[m['i']//3 for m in e['muc']],so>>10,'KB',flush=True)
    if CHI: im.save(RA+'_'+t+'.png')
G=dict(asset=dict(version='2.0',generator='nguoi_tranh.py',copyright='VRoid Project sample models, CC0'),buffers=[dict(byteLength=so)],bufferViews=BV,extras=dict(tranh=dict(nguoi=RAJ))); j=json.dumps(G,separators=(',',':')).encode(); j+=b' '*(-len(j)%4); b=b''.join(ph)
open(RA,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(b))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(b),0x004E4942)+b); print(RA,(28+len(j)+len(b))>>10,'KB')
