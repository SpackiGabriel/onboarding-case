import bpy,json
from bpy_extras.object_utils import world_to_camera_view
from pathlib import Path
from mathutils import Vector
s=bpy.context.scene
s.frame_set(1)
s.render.resolution_x=1600;s.render.resolution_y=1400
def project(pt):
 v=world_to_camera_view(s,s.camera,pt)
 return [round(v.x*1600,2),round((1-v.y)*1400,2)]
keys=[]
for i in range(24):
 o=bpy.data.objects['Reed_%02d'%i]
 points=[project(o.matrix_world@o.data.vertices[4*j+3].co) for j in range(7)]
 points+=[project(o.matrix_world@o.data.vertices[4*j+2].co) for j in range(6,-1,-1)]
 keys.append(points)
(Path(__file__).parent/'keys.json').write_text(json.dumps(keys))
for f in [1,42,83,125,153,154,204,240]:
 s.frame_set(f)
 mat=bpy.data.materials['Ruled stock']
 print('POSE',f,round(s.camera.location.x,3),round(bpy.data.objects['Stop_3'].location.y,3),mat.node_tree.nodes.get('Mix (Legacy)').inputs[0].default_value if mat.node_tree.nodes.get('Mix (Legacy)') else 'mix')
print('packed',[(im.name,im.size[:]) for im in bpy.data.images if im.packed_file])
