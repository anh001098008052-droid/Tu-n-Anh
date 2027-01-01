import bpy,sys,numpy as np
f,out=sys.argv[-2:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=f)
print([(o.name,o.type) for o in bpy.data.objects][:40])
C=np.array([[1,0,0],[0,0,1],[0,-1,0]],float)
A=[o for o in bpy.data.objects if o.type=='ARMATURE']
if A:
    o=A[0]; M=o.matrix_world; B=[b.name for b in o.data.bones]; R=np.array([C@np.array((M@b.matrix_local).to_3x3().normalized()) for b in o.data.bones]); H=np.array([C@np.array(M@b.head_local) for b in o.data.bones]); np.savez(out,B=np.array(B),R=R,H=H)
    for n,p in zip(B,H): print(n,np.round(p,2))
