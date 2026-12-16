"""blender -b --factory-startup -P scripts/pulse-camera.py -- /tmp/pulse-frames"""
from pathlib import Path
import sys
from mathutils import Euler, Vector

output = Path(sys.argv[-1] if "--" in sys.argv else "/tmp/pulse-frames")
output.mkdir(parents=True, exist_ok=True)
GLB_PATH = None  # Study the source geometry without exporting or repacking it.
exec(Path(__file__).with_name("pulse-studio.py").read_text())

# Stage a copy for lens tests. Preserve the source glb and all 13 original pieces.
window.scene = studio
cam.animation_data_clear()
cam.data.lens = 52
studio.render.engine = 'CYCLES'
studio.cycles.samples = 5
studio.cycles.use_denoising = True
studio.render.resolution_x, studio.render.resolution_y = 520, 440
studio.render.resolution_percentage = 100
studio.render.image_settings.file_format = 'PNG'
studio.view_settings.look = 'AgX - Medium High Contrast'
studio.world.use_nodes = True
sky = next(n for n in studio.world.node_tree.nodes if n.type == 'BACKGROUND')
sky.inputs['Color'].default_value = (.018,.032,.061,1)
sky.inputs['Strength'].default_value = .25
# Long reflection cards reveal where the brushed bevel catches light.
for name, pos, size, power, rgb in [
    ('Strip', (4,-5,-2), 4, 720, (.52,.72,1)),
    ('Hairline', (-5,-3,1), 5, 380, (.28,.62,1)),
    ('Key', (2,-4,5), 6, 900, (.93,.98,1)),
]:
    lamp = link(name,bpy.data.lights.new(name,kind),pos)
    lamp.rotation_euler=(-lamp.location).to_track_quat('-Z','Y').to_euler()
    lamp.data.energy,lamp.data.size,lamp.data.color=power,size,rgb
    lamp.data.shape='RECTANGLE'
    lamp.data.size_y = .5
emitter=next(n for n in core.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Emission Strength']
base = [obj.location.y for obj in layers]
studio.frame_end = 200
# Pitch, yaw, roll in view space. Target maps glTF Y-up to Blender Z-up.
# Covers: Hero, Diagonal Macro, Services Spread, Canyon Pass-Through,
# Process Assembly, Tech Interior Entry/Cruise, and Footer Finale.
for frame,pitch,yaw,roll,distance,focus,spread,energy in [
    (1,-.235,-.56,.11,11.7,(0,.16,0),1,2.6),
    (32,-.29,-.82,.28,3.85,(2.18,.08,.31),1.22,5.2),
    (68,-.25,-.98,.22,12.9,(0,.16,0),4.4,2.0),
    (96,.04,-.64,-.68,3.35,(1.95,.12,.68),4.6,5.2),
    (132,-.25,.96,-.18,13,(0,.16,0),4.8,1.8),
    (160,.48,1.08,.42,4.8,(.36,.38,.22),2.45,4.2),
    (178,.58,1.24,.54,4.15,(.18,.52,.25),2.2,4.8),
    (200,-.19,-.38,.075,11.4,(0,.16,0),1,3.2)
]:
    rot = Euler((pitch,yaw,roll),'YXZ').to_quaternion().inverted()
    def blender(point):
        x,y,z=point
        return Vector((x,-z,y))
    cam.location = blender(Vector(focus)+rot@Vector((0,0,distance)))
    cam.rotation_euler = (Euler((1.57079633,0,0)).to_quaternion()@rot).to_euler()
    cam.keyframe_insert(data_path='location',frame=frame)
    cam.keyframe_insert(data_path='rotation_euler',frame=frame)
    for obj,y in zip(layers,base):
        obj.location.y=y*spread
        obj.keyframe_insert(data_path='location',frame=frame)
    emitter.default_value=energy
    emitter.keyframe_insert(data_path='default_value',frame=frame)
    studio.frame_set(frame)
    studio.render.filepath=str(output / f"take-{frame:03}.png")
    bpy.ops.render.render(write_still=True,scene=studio.name)
studio.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(output / 'WebPulse-Camera.blend'),copy=True)
window.scene=original
