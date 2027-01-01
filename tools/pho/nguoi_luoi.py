# luoi.py: đọc nhân vật và hoạt ảnh Rocketbox (MIT) bằng Blender, xuất lưới ba mức, khung xương 29 khớp và các đoạn cử động
import bpy,sys,os,glob,numpy as np,mathutils
D=(sys.argv[3]+'/'); RA=(sys.argv[4]+'/')
X=['Pelvis','Spine','Spine1','Spine2','Neck','Head','MJaw']+[s+k for s in ('L ','R ') for k in ('Clavicle','UpperArm','Forearm','Hand','Finger0','Finger1','Finger11','Thigh','Calf','Foot','Toe0')]
CHA={'Pelvis':None,'Spine':'Pelvis','Spine1':'Spine','Spine2':'Spine1','Neck':'Spine2','Head':'Neck','MJaw':'Head'}
for s in ('L ','R '): CHA.update({s+'Clavicle':'Neck',s+'UpperArm':s+'Clavicle',s+'Forearm':s+'UpperArm',s+'Hand':s+'Forearm',s+'Finger0':s+'Hand',s+'Finger1':s+'Hand',s+'Finger11':s+'Finger1',s+'Thigh':'Pelvis',s+'Calf':s+'Thigh',s+'Foot':s+'Calf',s+'Toe0':s+'Foot'})
C=np.array([[1,0,0,0],[0,0,1,0],[0,-1,0,0],[0,0,0,1.]])   # Blender -> game: y lên, nhìn về +z
def ve(n):
    n=n.replace('Bip01 ','')
    if n in X: return X.index(n)
    s=n[:2]
    if n.startswith(s+'Finger'):
        k=n[8:]
        if k[0]=='0': return X.index(s+'Finger0')
        return X.index(s+('Finger1' if len(k)==1 else 'Finger11'))
    return X.index('Head')
def rigid(m):
    m=np.array(m); r=m[:3,:3]; r=r/np.linalg.norm(r,axis=0); o=np.eye(4); o[:3,:3]=r; o[:3,3]=m[:3,3]; return o
def mo(f): bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=f)
def arm(): return [o for o in bpy.context.scene.objects if o.type=='ARMATURE'][0]
def luoi(o,xoa=0):
    me=o.data; me.calc_loop_triangles(); T=me.loop_triangles; n=len(T)
    li=np.zeros(n*3,int); T.foreach_get('loops',li); vi=np.zeros(n*3,int); T.foreach_get('vertices',vi); mi=np.zeros(n,int); T.foreach_get('material_index',mi)
    P=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',P); P=P.reshape(-1,3); M=C@np.array(o.matrix_world); P=(np.c_[P,np.ones(len(P))]@M.T)[:,:3]
    N=np.zeros(len(me.loops)*3); me.corner_normals.foreach_get('vector',N); N=N.reshape(-1,3); R=M[:3,:3]; N=N@R.T; N/=np.maximum(1e-9,np.linalg.norm(N,axis=1,keepdims=True))
    U=np.zeros(len(me.loops)*2); me.uv_layers.active.data.foreach_get('uv',U); U=U.reshape(-1,2)
    W=np.zeros((len(P),len(X))); g=[ve(v.name) if v.name.startswith('Bip01') else 0 for v in o.vertex_groups]
    for v in me.vertices:
        for e in v.groups: W[v.index,g[e.group]]+=e.weight
    I=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,I,1); w/=np.maximum(1e-9,w.sum(1,keepdims=True))
    m=np.repeat(mi,3); key=np.c_[vi,np.round(U[li]*4096),np.round(N[li]*40),m]; _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel()
    return dict(P=P[vi[ix]].astype('f4'),N=N[li[ix]].astype('f4'),U=U[li[ix]].astype('f4'),J=I[vi[ix]].astype('u1'),W=w[vi[ix]].astype('f4'),M=m[ix].astype('u1'),F=inv.astype('u4'))
def nguoi(n):
    mo(D+f'n/{n}/{n}.fbx'); a=arm(); K={}
    B=np.stack([rigid(C@np.array(a.matrix_world)@np.array(a.data.bones['Bip01 '+x].matrix_local)) for x in X]); K['B']=B
    o=[q for q in bpy.context.scene.objects if q.type=='MESH']; assert len(o)==1; o=o[0]; o.parent=None if 0 else o.parent
    K['vl']=[m.name for m in o.data.materials]
    for q in list(o.modifiers): o.modifiers.remove(q)
    bpy.context.view_layer.objects.active=o; G0=luoi(o); 
    for k,v in G0.items(): K['L0'+k]=v
    nt=len(G0['F'])//3
    for i,dich in ((1,2300),(2,620)):
        c=o.copy(); c.data=o.data.copy(); bpy.context.scene.collection.objects.link(c); bpy.context.view_layer.objects.active=c; bpy.ops.object.select_all(action='DESELECT'); c.select_set(True)
        d=c.modifiers.new('d','DECIMATE'); d.ratio=dich/nt; bpy.ops.object.modifier_apply(modifier='d')
        for k,v in luoi(c).items(): K[f'L{i}{k}']=v
    np.savez_compressed(RA+n+'.npz',**K); print(n,nt,[len(K[f'L{i}F'])//3 for i in range(3)],K['vl'],'cao',G0['P'][:,1].max().round(3),'mũi z',G0['P'][G0['P'][:,1]>1.5][:,2].max().round(3),G0['P'][G0['P'][:,1]>1.5][:,2].min().round(3))
def doan(f):
    mo(D+f'a/{f}.fbx'); a=arm(); s=bpy.context.scene; r=a.animation_data.action.frame_range; n=int(r[1]-r[0])+1; O=np.zeros((n,len(X),4,4))
    for i in range(n):
        s.frame_set(int(r[0])+i); A=C@np.array(a.matrix_world)
        for j,x in enumerate(X): O[i,j]=rigid(A@np.array(a.pose.bones['Bip01 '+x].matrix))
    np.savez_compressed(RA+'a_'+f+'.npz',O=O.astype('f4')); print(f,n,O[0,0,:3,3].round(3),'chân',O[:,X.index('L Foot'),1,3].min().round(3))
for x in sys.argv[1:]: doan(x) if os.path.exists(D+f'a/{x}.fbx') else nguoi(x)
