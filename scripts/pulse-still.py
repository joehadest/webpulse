"""Run after pulse-studio.py in the same Blender namespace to stage the static engineering view."""
from mathutils import Quaternion

for layer in layers:
    layer.location.y *= 4.7
cam.animation_data_clear()
cam.location = (-10, -7, 5)
cam.rotation_euler = ((Vector((0,0,.15)) - cam.location).to_track_quat('-Z','Y') @
                      Quaternion((0,0,1), -.42)).to_euler()
cam.data.type = 'ORTHO'
cam.data.ortho_scale = 9.6
studio.world.use_nodes = True
sky = studio.world.node_tree.nodes.get("Background")
sky.inputs["Color"].default_value = (.18, .27, .48, 1)
sky.inputs["Strength"].default_value = .7
for name,pos,color,power,width in [
    ("Key",(-6,-6,6),(.8,.95,1),1800,6),
    ("Edge",(-4,4,-2),(.18,.32,1),1200,4),
    ("Reflector",(6,-5,-3),(.12,.52,1),520,4)
]:
    lamp=link(name,bpy.data.lights.new(name,kind),pos)
    lamp.rotation_euler=(-lamp.location).to_track_quat('-Z','Y').to_euler()
    lamp.data.energy,lamp.data.size,lamp.data.color=power,width,color
studio.render.engine='CYCLES'
studio.cycles.samples=48
studio.cycles.use_denoising=True
studio.render.resolution_x=studio.render.resolution_y=840
studio.render.resolution_percentage=100
studio.render.film_transparent=True
studio.render.image_settings.file_format='WEBP'
studio.render.image_settings.color_mode='RGBA'
studio.render.image_settings.quality=93
studio.view_settings.view_transform='AgX'
studio.view_settings.look='AgX - Medium High Contrast'
