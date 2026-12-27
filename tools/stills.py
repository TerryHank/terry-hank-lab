"""Render transparent catalog stills from models exported by studio.mjs."""
import json
import sys
import time
from pathlib import Path
import bpy
import numpy as np
from mathutils import Matrix, Vector

folder, width, rays, *selection = sys.argv[sys.argv.index('--') + 1:]
folder = Path(folder)
width = int(width)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
cycles = bpy.context.preferences.addons['cycles'].preferences
try:
    cycles.compute_device_type = 'OPTIX'
    cycles.refresh_devices()
    if any(d.type == 'OPTIX' for d in cycles.devices):
        for d in cycles.devices:
            d.use = d.type == 'OPTIX'
        scene.cycles.device = 'GPU'
except (RuntimeError, TypeError):
    scene.cycles.device = 'CPU'
scene.render.threads_mode = 'FIXED'
scene.render.threads = 6
scene.cycles.samples = int(rays)
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 5
scene.cycles.diffuse_bounces = 2
scene.cycles.glossy_bounces = 3
scene.cycles.sample_clamp_indirect = 8
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.quality = 95
scene.render.resolution_x = width
scene.render.resolution_y = round(width * 2/3)
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.world = bpy.data.worlds.new('Studio')
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.25,.31,.4,1)
change = Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))


def put(name, data):
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    return obj


def light(x, y, z, power, length, breadth, color):
    data = bpy.data.lights.new('Softbox', 'AREA')
    data.shape = 'RECTANGLE'
    data.energy = power
    data.size = length
    data.size_y = breadth
    data.color = color
    obj = put('Strip', data)
    obj.location = change.to_3x3() @ Vector((x, y, z))
    obj.rotation_euler = (-obj.location).to_track_quat('-Z', 'Y').to_euler()


light(-3.6,5.7,3.1,680,4.25,3.2,(1,.96,.91))
light(4.8,3,-2.2,820,1.12,5.4,(.67,.8,1))
light(-3.1,1,-3.3,620,1.6,3.7,(1,.29,.092))
light(1.7,-2.2,3.2,95,3.7,.8,(.45,.63,1))
light(-1.2,2,6.5,125,3,.42,(1,1,1))
light(0,5.8,-.8,420,5,.54,(1,.975,.94))
cam = put('Product camera', bpy.data.cameras.new('Ortho'))
cam.data.type = 'ORTHO'
cam.data.ortho_scale = 6
scene.camera = cam


def render(src):
    started = time.monotonic()
    raw = json.loads(src.read_text())
    scene.render.resolution_y = width if raw.get('square') else round(width * 2 / 3)
    cam.data.ortho_scale = raw.get('width', 6)
    data = np.fromfile(src.with_suffix('.bin'),dtype=np.float32).reshape(-1,3)
    cam.matrix_world = change @ Matrix(np.array(raw['camera']).reshape(4,4).T.tolist())
    models = []
    pos = 0
    for n, color, roughness, metal, glow in raw['parts']:
        vertices = data[pos:pos+n]
        normals = data[pos+n:pos+2*n]
        pos += n*2
        geo = bpy.data.meshes.new('Product')
        geo.vertices.add(n)
        geo.vertices.foreach_set('co',vertices.ravel())
        geo.loops.add(n)
        geo.loops.foreach_set('vertex_index',np.arange(n,dtype=np.int32))
        geo.polygons.add(n//3)
        geo.polygons.foreach_set('loop_start',np.arange(0,n,3,dtype=np.int32))
        geo.polygons.foreach_set('use_smooth',np.ones(n//3,dtype=np.bool_))
        geo.update()
        geo.normals_split_custom_set_from_vertices(normals.tolist())
        mat = bpy.data.materials.new('Surface')
        bsdf = mat.node_tree.nodes['Principled BSDF'].inputs
        bsdf['Base Color'].default_value = (*color,1)
        bsdf['Metallic'].default_value = metal
        bsdf['Roughness'].default_value = roughness
        if glow:
            bsdf['Emission Color'].default_value = (*color,1)
            bsdf['Emission Strength'].default_value = glow
        geo.materials.append(mat)
        obj = put('Artifact', geo)
        obj.matrix_world = change @ Matrix.Scale(raw['scale'],4)
        models.append((obj,geo,mat))
    assert pos == len(data)
    scene.render.filepath = str(folder/(src.stem+'-'+str(width)+'.webp'))
    bpy.ops.render.render(write_still=True)
    print('Complete',src.stem,scene.cycles.device,width,round(time.monotonic()-started,2),flush=True)
    for obj,geo,mat in models:
        bpy.data.objects.remove(obj,do_unlink=True)
        bpy.data.meshes.remove(geo)
        bpy.data.materials.remove(mat)


for path in sorted(folder.glob('*.json')):
    if not selection or path.stem in selection:
        render(path)
