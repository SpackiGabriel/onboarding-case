import re,bmesh,bpy
from pathlib import Path
base=Path(__file__).parent.resolve()
s=bpy.context.scene
for o in s.objects:
 o.name=re.sub(r'\.(\d{3})$',r'_part_\1',o.name)
 if o.name.startswith('Reed_'):
  b=bmesh.new();b.from_mesh(o.data);bmesh.ops.recalc_face_normals(b,faces=list(b.faces));b.to_mesh(o.data);b.free()
s.frame_set(1)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(base/'Prelude.blend'))
