"""CHỤP THỬ bằng Blender Cycles. chup(vật, ảnh, góc): vật = [(tên, v, tứ giác, uv, uv mặt, da)], góc = (tâm xyz, xa, ngang, dọc, fov)"""
import bpy, math, mathutils, numpy as np
def dung(vat, nen=(.62, .68, .76), sang=1.):
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
    for t, v, f, uv, fu, da in vat:
        m = bpy.data.meshes.new(t); f = np.asarray(f); m.from_pydata(np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1).tolist(), [], [list(dict.fromkeys(q)) for q in f.tolist()]); m.polygons.foreach_set('use_smooth', np.ones(len(m.polygons), bool))
        if uv is not None and len(uv):
            u = m.uv_layers.new(); L = []
            for q, w in zip(f.tolist(), np.asarray(fu).tolist()): L += [w[q.index(x)] for x in dict.fromkeys(q)]
            u.data.foreach_set('uv', uv[L].ravel().astype('f4'))
        o = bpy.data.objects.new(t, m); S.collection.objects.link(o); a = bpy.data.materials.new(t); a.use_nodes = True; N = a.node_tree; b = N.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = da.get('nham', .55); b.inputs['Metallic'].default_value = da.get('kim', 0); b.inputs['Base Color'].default_value = (*da.get('mau', (.6, .6, .6)), 1)
        if da.get('sss'): b.inputs['Subsurface Weight'].default_value = .12; b.inputs['Subsurface Radius'].default_value = (.02, .008, .004)
        if da.get('anh'):
            i = N.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(da['anh']); c = i.outputs['Color']
            if da.get('nhan'): x = N.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; N.links.new(c, x.inputs[6]); x.inputs[7].default_value = (*da['nhan'], 1); c = x.outputs[2]
            N.links.new(c, b.inputs['Base Color'])
            if da.get('trong'): N.links.new(i.outputs['Alpha'], b.inputs['Alpha'])
        if da.get('phap'): i = N.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(da['phap']); i.image.colorspace_settings.name = 'Non-Color'; n = N.nodes.new('ShaderNodeNormalMap'); n.inputs[0].default_value = da.get('sauPhap', 1); N.links.new(i.outputs['Color'], n.inputs[1]); N.links.new(n.outputs[0], b.inputs['Normal'])
        if da.get('orm'): i = N.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(da['orm']); i.image.colorspace_settings.name = 'Non-Color'; q = N.nodes.new('ShaderNodeSeparateColor'); N.links.new(i.outputs[0], q.inputs[0]); N.links.new(q.outputs[1], b.inputs['Roughness']); N.links.new(q.outputs[2], b.inputs['Metallic'])
        if da.get('dinh') is not None: c = m.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.c_[da['dinh'], np.ones(len(v))].ravel().astype('f4')); q = N.nodes.new('ShaderNodeVertexColor'); q.layer_name = 'mau'; N.links.new(q.outputs[0], b.inputs['Base Color'])
        m.materials.append(a)
    W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (*nen, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .6 * sang
    for e, r in ((3.2, (.85, .15, .6)), (1.1, (1.2, 0, -2.3)), (.7, (1.1, 0, -.8))): l = bpy.data.lights.new('s', 'SUN'); l.energy = e * sang; l.angle = .08; q = bpy.data.objects.new('s', l); q.rotation_euler = r; S.collection.objects.link(q)
    return S
def chup(S, ra, G, co=(520, 700), mau=20, nhan=3):
    S.render.engine = 'CYCLES'; S.cycles.samples = mau; S.cycles.use_denoising = False; S.view_settings.view_transform = 'Standard'; S.render.resolution_x, S.render.resolution_y = co; S.render.threads_mode = 'FIXED'; S.render.threads = nhan; S.cycles.transparent_max_bounces = 24; c = bpy.data.cameras.new('c'); C = bpy.data.objects.new('c', c); S.collection.objects.link(C); S.camera = C; c.clip_start = .01
    for i, (x, y, z, xa, a, b, fov) in enumerate(G):
        p = mathutils.Vector((x, -z, y)); a, b = math.radians(a), math.radians(b); D = mathutils.Vector((math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b), math.sin(b))); C.location = p + D * xa; C.rotation_euler = (-D).to_track_quat('-Z', 'Y').to_euler(); c.angle = math.radians(fov); S.render.filepath = f'{ra}{i}.png'; bpy.ops.render.render(write_still=True)
def ghep(F, ra, cot):
    from PIL import Image
    I = [Image.open(f).convert('RGB') for f in F]; w, h = I[0].size; O = Image.new('RGB', (w * cot, h * -(-len(I) // cot)))
    for i, a in enumerate(I): O.paste(a, (i % cot * w, i // cot * h))
    O.save(ra, quality=90)
