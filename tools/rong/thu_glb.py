"""MỞ LẠI tệp GLB bằng Blender (bộ đọc glTF chính thức) rồi chụp: kiểm tra tệp chuẩn và xem dáng.
python thu_glb.py <glb> <tiền tố ảnh> <đoạn:giây:tx,ty,tz,xa,phương vị,độ cao,fov> ..."""
import bpy, sys, math, mathutils
f, ra = sys.argv[1:3]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f); S = bpy.context.scene; arm = [o for o in S.objects if o.type == 'ARMATURE'][0]; print(len(arm.data.bones), 'xuong', len(bpy.data.actions), 'doan', [len(m.vertices) for m in bpy.data.meshes])
import os; LD = os.environ.get('LOD', '0'); RX, RY = map(int, os.environ.get('CO', '900x560').split('x'))
for o in S.objects:
    if o.type == 'MESH': o.hide_render = not o.name.startswith('ThanhLong_LOD' + LD)
if arm.animation_data is None: arm.animation_data_create()
for t in list(arm.animation_data.nla_tracks): t.mute = True
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.55, .68, .9, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .75
for e, r in ((4.2, (.75, .2, .7)), (1.4, (1.2, 0, -2.2))): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.angle = .05; q = bpy.data.objects.new('s', l); q.rotation_euler = r; S.collection.objects.link(q)
if os.environ.get('DAT'): bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -2.45)); m = bpy.data.materials.new('dat'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.25, .27, .24, 1); bpy.context.object.data.materials.append(m)
S.render.engine = 'CYCLES'; S.cycles.samples = 14; S.cycles.use_denoising = False; S.view_settings.view_transform = 'Standard'; S.render.resolution_x, S.render.resolution_y = RX, RY; S.render.threads_mode = 'FIXED'; S.render.threads = 2; S.render.fps = 30; c = bpy.data.cameras.new('c'); O = bpy.data.objects.new('c', c); S.collection.objects.link(O); S.camera = O; c.clip_end = 300
for i, g in enumerate(sys.argv[3:]):
    k, t, v = g.split(':'); a = [x for x in bpy.data.actions if x.name.split('_ThanhLong')[0].split('.')[0] == k or x.name == k][0]; arm.animation_data.action = a
    try: arm.animation_data.action_slot = a.slots[0]
    except Exception: pass
    S.frame_set(int(float(t) * 30)); x, y, z, xa, a1, b1, fov = map(float, v.split(',')); p = mathutils.Vector((x, -z, y)); a1, b1 = math.radians(a1), math.radians(b1); D = mathutils.Vector((math.sin(a1) * math.cos(b1), -math.cos(a1) * math.cos(b1), math.sin(b1))); O.location = p + D * xa; O.rotation_euler = (-D).to_track_quat('-Z', 'Y').to_euler(); c.angle = math.radians(fov); S.render.filepath = f'{ra}{i}.png'; bpy.ops.render.render(write_still=True)
