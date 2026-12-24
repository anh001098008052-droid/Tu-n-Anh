"""CHỤP THỬ bằng Blender Cycles: python chup.py <thư mục npz> <ảnh ra> <góc...>; góc = tx,ty,tz,xa,ngang,doc,fov"""
import bpy, sys, numpy as np, math, mathutils
d, ra = sys.argv[1:3]; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
MAU = dict(than=(.05, .22, .30), dau=(.05, .22, .30), ham=(.07, .26, .32), luoi=(.4, .05, .06), gac=(.75, .45, .10))
for t in sys.argv[3].split(','):
    Z = np.load(f'{d}/{t}.npz'); v, f = Z['v'], Z['f']; n = len(v); v2 = v * [-1, 1, 1]; V = np.vstack([v, v2]); Fz = np.vstack([f, f[:, ::-1] + n]); m = bpy.data.meshes.new(t); m.from_pydata([], [], []); m.vertices.add(len(V)); m.vertices.foreach_set('co', np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1).ravel().astype('f4')); m.loops.add(Fz.size); m.loops.foreach_set('vertex_index', Fz.ravel().astype('i4')); m.polygons.add(len(Fz)); m.polygons.foreach_set('loop_start', np.arange(0, Fz.size, 3, dtype='i4')); m.update(calc_edges=True); m.polygons.foreach_set('use_smooth', np.ones(len(Fz), bool)); o = bpy.data.objects.new(t, m); S.collection.objects.link(o)
    a = bpy.data.materials.new(t); a.use_nodes = True; b = a.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*MAU.get(t, (.5, .5, .5)), 1); b.inputs['Roughness'].default_value = .45; m.materials.append(a)
if 'dau' in sys.argv[3]: # nhãn cầu tạm để canh hốc mắt
    for sx in (1, -1):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.105, location=(sx * .262, -5.0, .235), segments=32, ring_count=24); o = bpy.context.object; a = bpy.data.materials.new('m'); a.use_nodes = True; a.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (1, .6, .05, 1); o.data.materials.append(a)
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.6, .7, .85, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .55
for e, r in ((3.5, (.75, .2, .7)), (1.2, (1.2, 0, -2.2))): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.angle = .05; q = bpy.data.objects.new('s', l); q.rotation_euler = r; S.collection.objects.link(q)
S.render.engine = 'CYCLES'; S.cycles.samples = 24; S.cycles.use_denoising = False; S.view_settings.view_transform = 'Standard'; S.render.resolution_x, S.render.resolution_y = 800, 560; S.render.threads_mode = 'FIXED'; S.render.threads = 3
c = bpy.data.cameras.new('c'); C = bpy.data.objects.new('c', c); S.collection.objects.link(C); S.camera = C
for i, g in enumerate(sys.argv[4:]):
    x, y, z, xa, a, b, fov = map(float, g.split(',')); p = mathutils.Vector((x, -z, y)); a, b = math.radians(a), math.radians(b); D = mathutils.Vector((math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b), math.sin(b))); C.location = p + D * xa; C.rotation_euler = (-D).to_track_quat('-Z', 'Y').to_euler(); c.angle = math.radians(fov); S.render.filepath = f'{ra}{i}.png'; bpy.ops.render.render(write_still=True)
