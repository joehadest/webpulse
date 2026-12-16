"""Run in Blender's scripting workspace. Set GLB_PATH for a different output."""
import bpy
import bmesh
from mathutils import Vector
from tempfile import gettempdir
from pathlib import Path

target = globals().get("GLB_PATH", str(Path(gettempdir()) / "pulse-master.glb"))
window = bpy.context.window
original = window.scene
studio = bpy.data.scenes.new("WebPulse • Studio")
window.scene = studio
studio.world = bpy.data.worlds.new("Midnight")
studio.world.color = (.002, .007, .019)

def material(name, color, metal, rough, light=0, glass=0):
    m = bpy.data.materials.new(name)
    if not m.use_nodes:
        m.use_nodes = True
    inputs = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs
    m.diffuse_color = inputs['Base Color'].default_value = (*color, 1)
    m.metallic = inputs['Metallic'].default_value = metal
    m.roughness = inputs['Roughness'].default_value = rough
    inputs['Emission Color'].default_value = (*color, 1)
    inputs['Emission Strength'].default_value = light
    inputs['Transmission Weight'].default_value = glass
    return m

def link(name, data, xyz):
    obj = bpy.data.objects.new(name, data)
    studio.collection.objects.link(obj)
    obj.location = xyz
    return obj

# Original rising W. Front of the assembly faces -Y.
silhouette = [(0,42),(31,42),(54,91),(78,42),(109,42),(133,91),
              (174,8),(207,8),(155,122),(149,130),(118,130),(94,83),
              (70,130),(39,130),(33,122)]

def lamina(name, depth, width, radius, mat, scale=1):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    face = bm.faces.new([bm.verts.new(((x-102)*.032*scale,width/2,(73-z)*.032*scale)) for x,z in silhouette])
    new = bmesh.ops.extrude_face_region(bm,geom=[face])
    bmesh.ops.translate(bm,verts=[v for v in new['geom'] if isinstance(v,bmesh.types.BMVert)],vec=(0,-width,0))
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bmesh.ops.bevel(bm, geom=list(bm.edges)+list(bm.verts),offset=radius,segments=6 if radius>.04 else 3,profile=.58)
    for f in bm.faces:
        f.smooth=True
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(mat)
    obj=link(name,mesh,(0,-depth,0))
    obj.modifiers.new("Studio normals",next(i.identifier for i in bpy.types.Modifier.bl_rna.properties['type'].enum_items if 'WEIGHTED_NORMAL' in i.identifier))
    return obj

try:
    titanium=material("Liquid titanium",(.54,.65,.81),1,.17)
    obsidian=material("Black chrome",(.026,.061,.11),.98,.21)
    core=material("Ion core",(.01,.58,1),.05,.15,3)
    lens=material("Polar glass",(.014,.29,.58),.1,.09,.14,.82)
    sheets=[("Face",.565,.41,.116,titanium),("Seal",.322,.065,.017,obsidian),
            ("LightA",.255,.058,.014,core),("Optic",.121,.207,.044,lens),
            ("Foil",-.014,.052,.014,titanium),("Chassis",-.193,.295,.045,obsidian),
            ("LightB",-.382,.067,.016,core),("Back",-.559,.276,.074,titanium)]
    layers=[lamina(*s) for s in sheets]
    for i in range(5):
        layers.append(lamina("Fin%d"%i,-.082-.054*i,.022,.006,titanium,1.008))
    for name, loc, tint, power, size in [
        ('Softbox',(-3,-4,6),(.8,.91,1),1200,5),
        ('Azure rim',(5,1,3),(.02,.48,1),1700,4),
        ('Bounce',(-3,-1,-4),(.06,.35,1),950,3)]:
        kind = next(i.identifier for i in bpy.types.Light.bl_rna.properties['type'].enum_items if 'AREA' in i.identifier)
        l=link(name,bpy.data.lights.new(name,kind),loc)
        l.rotation_euler=(-l.location).to_track_quat('-Z','Y').to_euler()
        l.data.energy,l.data.size,l.data.color=power,size,tint
    cam=link("Pulse Camera",bpy.data.cameras.new("Studio Camera"),(4,-12,3))
    studio.camera=cam
    studio.frame_end=120
    for frame,x in [(1,4),(60,-3),(120,4)]:
        cam.location.x=x
        cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler()
        cam.keyframe_insert(data_path="location",frame=frame)
        cam.keyframe_insert(data_path="rotation_euler",frame=frame)
    studio.frame_set(1)
    for layer in layers:
        layer.select_set(True)
    bpy.context.view_layer.objects.active=layers[0]
    bpy.context.view_layer.update()
    if target:
        bpy.ops.export_scene.gltf(filepath=target,use_selection=True,use_active_scene=True,
            export_apply=True,export_animations=False,export_texcoords=False)
        print(target,Path(target).stat().st_size, len(layers), "layers")
finally:
    window.scene=original
