"""Prepare the editable timeline with both paper textures and chapter markers."""
import bpy,json
from pathlib import Path
root=Path(__file__).parent.resolve()
s=bpy.context.scene
paper=bpy.data.materials['Ruled stock']
nt=paper.node_tree
uv=nt.nodes.get('Vector Math')
tex=next(n for n in nt.nodes if n.type=='TEX_IMAGE')
freight=nt.nodes.new('ShaderNodeTexImage')
freight.image=bpy.data.images.load(str(root/'routes.png'));freight.image.pack()
mix=nt.nodes.new('ShaderNodeMixRGB');mix.label='From leases to freight'
nt.links.new(uv.outputs[0],freight.inputs[0])
nt.links.new(tex.outputs[0],mix.inputs[1]);nt.links.new(freight.outputs[0],mix.inputs[2])
nt.links.new(mix.outputs[0],nt.nodes.get('Principled BSDF').inputs[0])
for f,v in [(1,0),(153,0),(154,1),(240,1)]:
 mix.inputs[0].default_value=v;mix.inputs[0].keyframe_insert(data_path='default_value',frame=f)
for i,n in enumerate([tex,freight]):n.location=(-650,150-i*370)
uv.location=(-925,50);mix.location=(-200,50)
nt.nodes.get('Principled BSDF').location=(80,40)
next(n for n in nt.nodes if n.type=='OUTPUT_MATERIAL').location=(455,80)
s['camera_path_json']=json.dumps(json.load(open(root/'inspection.json'))['camera_path_json'])
s.render.resolution_x=1600;s.render.resolution_y=1400
s.cycles.samples=20;s.render.filepath='//renders/Prelude-'
s.frame_set(1)
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  area.spaces.active.region_3d.view_perspective='CAMERA'
  area.spaces.active.overlay.show_overlays=False
  area.spaces.active.shading.color_type='MATERIAL'
for m in bpy.data.materials:
 if m.name=='Ruled stock':m.diffuse_color=(.88,.77,.56,1)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Prelude-Master.blend'),compress=True)
