# mat_chinh.py: gói khuôn mặt sống của một nhân vật (Microsoft Rocketbox, MIT) thành ho/pho/mat-<tên>.glb
# gồm ảnh da 2048, bản đồ gồ ghề, độ bóng và các dáng biểu cảm khớp với thứ tự đỉnh trong nguoi.glb
# dùng: python -I mat_chinh.py <thư mục nhân vật, có Export và Textures> <nhân vật.npz> <tệp ra>
# nhân vật chính (Male_Adult_08) giữ ảnh 2048 và kiểu tóc cạo hai bên; người khác ảnh 1024
import bpy,sys,json,struct,io,glob,os
import numpy as np
from PIL import Image
D,RA,RAF=sys.argv[-3:]; TEN=os.path.basename(D.rstrip('/')); CHINH=TEN=='Male_Adult_08'
CD=[('chopT',['AK_09_EyeBlinkLeft']),('chopP',['AK_10_EyeBlinkRight']),('nheo',['AU_44_Squint']),('mo',['AU_05_UpperLidRaiser']),('cau',['AU_04_BrowLowerer']),('mayTrong',['AU_01_InnerBrowRaiser']),('mayNgoai',['AU_02_OuterBrowRaiser']),
('cuoi',['AU_12_LipCornerPuller']),('ma',['AU_06_CheekRaiser']),('xeu',['AU_15_LipCornerDepressor']),('ham',['AU_26_JawDrop']),('A',['AA_VI_10_aa']),('E',['AA_VI_11_E']),('O',['AA_VI_13_O']),('U',['AA_VI_14_U']),('M',['AA_VI_01_PP']),('F',['AA_VI_02_FF']),('S',['AA_VI_07_SS']),('mui',['AU_09_NoseWrinkler']),('nghien',['AU_20_LipStretcher']),('miDuoi',['AK_11_EyeLookDownLeft','AK_12_EyeLookDownRight']),('miTren',['AK_17_EyeLookUpLeft','AK_18_EyeLookUpRight'])]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=glob.glob(D+'/Export/*_facial.fbx')[0])
o=[o for o in bpy.data.objects if o.type=='MESH' and o.data.shape_keys][0]; me=o.data; n=len(me.vertices)
def lay(kb): a=np.zeros(n*3,'f4'); kb.data.foreach_get('co',a); return a.reshape(-1,3)
KB=me.shape_keys.key_blocks; B=lay(KB['Basis']); M=np.array(o.matrix_world)
def doi(a,w=1): q=a@M[:3,:3].T+(M[:3,3] if w else 0); return np.c_[q[:,0],q[:,2],-q[:,1]]
W=doi(B); print('mặt gốc',W.min(0),W.max(0))
uv=np.zeros(len(me.loops)*2,'f4'); me.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2); lv=np.zeros(len(me.loops),'i4'); me.loops.foreach_get('vertex_index',lv)
mt=np.zeros(len(me.polygons),'i4'); me.polygons.foreach_get('material_index',mt); ls=np.zeros(len(me.polygons),'i4'); me.polygons.foreach_get('loop_start',ls); lt=np.zeros(len(me.polygons),'i4'); me.polygons.foreach_get('loop_total',lt)
lm=np.repeat(mt,lt); hd=[i for i,m in enumerate(me.materials) if m.name.endswith('head')][0]
q=lm==hd; LU=uv[q]; LVx=lv[q]
k=np.load(RA,allow_pickle=True); vl=[str(v) for v in k['vl']]; P=k['L0P']; U=k['L0U']; Mt=k['L0M']; print(vl,P.min(0),P.max(0))
hm=[i for i,m in enumerate(vl) if m.endswith('head')][0]; I=np.where(Mt==hm)[0]; PH=P[I]; UH=U[I]-np.floor(U[I])*0
# so khớp: vị trí và tọa độ ảnh
best=np.zeros(len(I),'i4'); sai=np.zeros(len(I)); LP=W[LVx]
for a in range(len(I)):
    d=((LP-PH[a])**2).sum(1)*1e2+((LU-UH[a])**2).sum(1); j=d.argmin(); best[a]=LVx[j]; sai[a]=np.linalg.norm(LP[j]-PH[a])
print('đỉnh đầu',len(I),'lệch',np.percentile(sai,[50,95,100]))
DL=[]
for t,L in CD:
    d=sum(doi(lay(KB[x])-B,0) for x in L)[best]; print(t,len(np.where(np.abs(d).max(1)>1e-4)[0]),'lớn nhất',np.abs(d).max().round(4)); DL.append(d)
DL=np.stack(DL); s=float(np.abs(DL).max()/32767)
ph=[];so=0;BV=[]
def them(b):
    global so
    b=bytes(b); BV.append(dict(buffer=0,byteOffset=so,byteLength=len(b))); ph.append(b+b'\0'*(-len(b)%4)); so+=len(ph[-1]); return len(BV)-1
def anh(im,q): f=io.BytesIO(); im.save(f,'WEBP',quality=q,method=6); print('ảnh',im.size,f.tell()//1024,'KB'); return them(f.getvalue())
mo=lambda k:Image.open(glob.glob(D+f'/Textures/*_head_{k}.tga')[0]).convert('RGB').resize((2048,2048),Image.LANCZOS)
a=np.asarray(mo('color')).astype('f4')/255
if TEN=='Police_Male_01': b=np.asarray(Image.open(glob.glob(D+'/../Male_Adult_10/Textures/*_head_color.tga')[0]).convert('RGB').resize((2048,2048))).astype('f4')/255; b[1433:]=a[1433:]; a=b
if TEN=='Male_Adult_14': a=np.clip(a,0,1)**.92
if TEN=='Male_Adult_18': # da quá sẫm: nâng về nước da rám nắng
    l=a@np.array([.4,.4,.2])*255; k=(l>3)*(np.arange(2048)[:,None]<1150)*np.clip((l-5)/16,0,1); e=255*(np.maximum(l,3)/255)**.52*.98/np.maximum(l,3); g=np.clip((a*255*.52+l[...,None]*.48)*e[...,None]*np.array([1.04,.98,.90])/255,0,1); a=a*(1-k[...,None])+g*k[...,None]
# tóc, râu, mày hóa đen; mống mắt xanh hóa nâu; da sạm nhẹ kiểu người miền biển, không ngả vàng
l=a@np.array([.3,.59,.11]); hh=np.arange(2048)[:,None]/2048; ww=np.arange(2048)[None,:]/2048; tren=~((ww<.375)&(hh>.592+.44*ww)); cam=1-.85*np.exp(-(((ww-.5)/.21)**6+((hh-.50)/.10)**4))
w=(np.clip(((.58 if TEN=='Male_Adult_11' else .40)-l)/.17,0,1)*tren*(cam if TEN!='Male_Adult_08' else 1))[...,None]
if TEN=='Male_Adult_11': w=w*np.maximum(np.clip((np.abs(ww-.5)-.10)/.06+(.17-hh)/.03,0,1),np.exp(-((np.abs(ww-.5)-.082)/.055)**4-((hh-.250)/.020)**4))[...,None]*(1-np.maximum(np.exp(-(((ww-.247)/.036)**4+((hh-.36)/.068)**4)),np.exp(-(((ww-.753)/.036)**4+((hh-.36)/.068)**4))))[...,None]*np.clip((.50-hh)/.06,0,1)[...,None]
dd=0
if TEN!='Male_Adult_11': dd=np.clip((a[...,0]-a[...,2]-.30)/.14,0,1)[...,None]*(l[...,None]>.16); w=w*(1-dd*.75)
c=l[...,None]*.50*np.array([1.04,1.,.97]); a=a*(1-w*.92)+c*w*.92
if TEN=='Police_Male_01': m=np.clip((a[...,2]-a[...,0])*9-.2,0,1)[...,None]; a=a*(1-m)+((a@np.array([.3,.59,.11]))[...,None]*np.array([1.62,1.36,.86]))*m # mũ ka-ki
if CHINH or TEN=='Male_Adult_11':
    # tóc cạo hai bên và gáy: chỗ dày tóc thì chân tóc sẫm theo, hết ngả nâu
    from PIL import ImageFilter
    xx,yy=np.meshgrid(np.arange(2048)/2048,np.arange(2048)/2048); ben=((xx<.345)|(xx>.655))&(yy<.42)
    l=a@np.array([.3,.59,.11]); day=np.asarray(Image.fromarray((np.clip(((.47 if CHINH else .66)-l)/.14,0,1)*ben*255).astype('u1')).filter(ImageFilter.GaussianBlur(9))).astype('f4')/255
    tai=np.maximum(np.exp(-(((xx-.247)/.036)**4+((yy-.36)/.068)**4)),np.exp(-(((xx-.753)/.036)**4+((yy-.36)/.068)**4)))
    do=(a[...,0]-a[...,2])/(a[...,0]+.05); dinh=np.clip((.165-yy)/.02,0,1)*(np.abs(xx-.5)>.19); k=(np.maximum(np.clip(day*1.7-.12,0,1)*(1-tai)*(1-(.80 if CHINH else .35)*np.clip((yy-.27)/.09,0,1)),dinh)*ben)[...,None]; l2=np.minimum(a@np.array([.3,.59,.11]),1-dinh*.72); a=a*(1-k)+(l2[...,None]*.50*np.array([1.06,1.,.95]))*k
da=np.clip((l-.36)/.14,0,1)[...,None]*tren[...,None]; a=a*(1-da)+(np.clip(a,0,1)**1.10*.86+(np.clip(a,0,1)**1.10@np.array([.3,.59,.11]))[...,None]*.14)*np.array([.94,.955,.975])*da
y0,y1,x0,x1=1700,2048,400,730; q=a[y0:y1,x0:x1]; yy,xx=np.mgrid[y0:y1,x0:x1]; r=np.hypot(xx-538,yy-1908); m=np.clip((40-r)/4,0,1)[...,None]; L=q.mean(-1,keepdims=True); hot=np.clip((L-.62)/.2,0,1); a[y0:y1,x0:x1]=q*(1-m*(1-hot))+(L*.60*np.array([1.18,.78,.52]))*m*(1-hot)
C=Image.fromarray((a.clip(0,1)*255+.5).astype('u1')); CO=2048 if CHINH else 1024; C=C.resize((CO,CO),Image.LANCZOS); C.resize((512,512)).save(RAF[:-4]+'.xem.png') if os.environ.get('XEM') else 0
nn=np.asarray(mo('normal')); BE=Image.fromarray(np.dstack([nn[...,0],nn[...,1],np.asarray(mo('specular').convert('L'))]))
J=dict(v=int(len(P)),n=int(len(I)),s=s,dang=[t for t,_ in CD],I=them(I.astype('<u2').tobytes()),D=them((DL/s).round().astype('<i2').tobytes()),da=anh(C,86),be=anh(BE if CHINH else BE.resize((1024,1024),Image.LANCZOS),92 if CHINH else 90))
if TEN=='Male_Adult_17': J['mat']=[.1907,.7149] # tâm con ngươi trên ảnh, kiểu này nằm khác chỗ
if CHINH: # thân người: ảnh 1024 và nếp vải thật 1024 (hai kênh đầu là pháp tuyến, kênh ba là độ bóng)
    tb=lambda k:Image.open(glob.glob(D+f'/Textures/*_body_{k}.tga')[0]).convert('RGB')
    b=np.asarray(tb('color')).astype('f4')/255; l=b@np.array([.3,.59,.11]); dm=np.clip((b[...,0]/(b[...,2]+.02)-1.22)/.2,0,1)*np.clip((l-.22)/.12,0,1); dm=dm[...,None]
    b=b*(1-dm)+(b**1.10*.86+(b**1.10@np.array([.3,.59,.11]))[...,None]*.14)*np.array([.94,.955,.975])*dm
    n2=np.asarray(tb('normal')); J['th']=anh(Image.fromarray((b.clip(0,1)*255+.5).astype('u1')).resize((1024,1024),Image.LANCZOS),86); J['thb']=anh(Image.fromarray(np.dstack([n2[...,0],n2[...,1],np.asarray(tb('specular').convert('L'))])).resize((1024,1024),Image.LANCZOS),92)
    if os.environ.get('XEM'): Image.fromarray(np.hstack([np.asarray(tb('color').resize((900,900))),np.asarray(tb('normal').resize((900,900)))])).save(RAF[:-4]+'.than.png')
g=dict(asset=dict(version='2.0',generator='mat_chinh.py',copyright='Microsoft Rocketbox, MIT, (c) 2020 Microsoft'),buffers=[dict(byteLength=so)],bufferViews=BV,extras=dict(mat=J))
j=json.dumps(g,separators=(',',':')).encode(); j+=b' '*(-len(j)%4); b=b''.join(ph); open(RAF,'wb').write(struct.pack('<4sIII4s',b'glTF',2,28+len(j)+len(b),len(j),b'JSON')+j+struct.pack('<I4s',len(b),b'BIN\0')+b); print('xong',(28+len(j)+len(b))//1024,'KB')
