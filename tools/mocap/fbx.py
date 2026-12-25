import bpy,sys,numpy as np
f,out=sys.argv[-2:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=f)
o=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; B=[b.name for b in o.data.bones]; M=o.matrix_world
C=np.array([[1,0,0],[0,0,1],[0,-1,0]],float)
rest=[np.array((M@b.matrix_local).to_3x3().normalized()) for b in o.data.bones]; head=np.array([C@np.array(M@b.head_local) for b in o.data.bones])
a,b=map(int,o.animation_data.action.frame_range); R=[];H=[]; s=bpy.context.scene
for i in range(a,b+1):
    s.frame_set(i); r=[];h=[]
    for k,n in enumerate(B):
        m=M@o.pose.bones[n].matrix; r.append(C@np.array(m.to_3x3().normalized())); h.append(C@np.array(m.to_translation()))
    R.append(r);H.append(h)
np.savez_compressed(out,B=np.array(B),R=np.array(R,'f4'),H=np.array(H,'f4'),head=head,fps=s.render.fps); print(out,len(R)); print({n:tuple(np.round(p,2)) for n,p in zip(B,head)} if '135_01' in f else '')
