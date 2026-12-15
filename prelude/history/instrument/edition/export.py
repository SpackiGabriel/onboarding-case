import bpy,sys,json
from pathlib import Path
root=Path(__file__).parent.resolve()
sys.path.insert(0,str(Path.home()/'.agents/skills/blender-cinematic-scene/addon'))
from blender_cinematic_agent.scene_inspector import inspect_scene
s=bpy.context.scene
cam=s.camera
shots=[]
for f in range(1,241):
 s.frame_set(f)
 forward=cam.matrix_world.to_quaternion() @ __import__('mathutils').Vector((0,0,-1))
 x,y,z=cam.location
 a,b,c=forward
 shots.append([round(v,5) for v in (x,z,-y,a,c,-b,cam.data.lens,bpy.data.materials['Ruled stock'].node_tree.nodes.get('Vector Math').inputs[1].default_value[1])])
(root.parent/'public/camera.json').write_text(json.dumps(shots))
s.frame_set(1)
s['camera_path_json']=json.dumps(dict(segments=[dict(from_scroll=0,to_scroll=1,camera_from_frame=1,camera_to_frame=240)],samples=[dict(frame=i+1,position=p[:3]) for i,p in enumerate(shots) if i%12==0]))
(root/'inspection.json').write_text(json.dumps(inspect_scene(),default=str))
bpy.ops.object.select_all(action='DESELECT')
for o in s.objects:
 if o.type in ['MESH','FONT']:o.select_set(True)
# Turn the Blender score mapping into a runtime UV offset, retaining every original vertex.
nt=bpy.data.materials['Ruled stock'].node_tree
tex=next(n for n in nt.nodes if n.type=='TEX_IMAGE')
nt.links.remove(tex.inputs[0].links[0])
for m in bpy.data.materials:
 if not m.use_nodes:continue
 b=m.node_tree.nodes.get('Principled BSDF')
 if not b:continue
 for k in ['Normal']+(['Base Color'] if m.name=='Rosewood' else []):
  for l in list(b.inputs[k].links):m.node_tree.links.remove(l)
bpy.ops.export_scene.gltf(filepath=str(root/'source.glb'),export_format='GLB',use_selection=True,export_apply=True,export_animation_mode='SCENE',export_animations=True,export_frame_range=True,export_force_sampling=True,export_cameras=False,export_lights=False)
