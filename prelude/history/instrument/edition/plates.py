import bpy,sys
from pathlib import Path
base=Path(__file__).parent.resolve()
s=bpy.context.scene
s.render.image_settings.file_format='WEBP'
s.render.image_settings.quality=94
for f,w,n,k in [(1,1600,'cover',20),(70,960,'recognition',8),(126,1050,'continuity',9),(195,960,'mapping',8),(240,1200,'close',10)]:
 if f>152:
  tex=next(n for n in bpy.data.materials['Ruled stock'].node_tree.nodes if n.type=='TEX_IMAGE')
  tex.image=bpy.data.images.load(str(base/'routes.png'))
 s.frame_set(f)
 s.render.resolution_x=w;s.render.resolution_y=int(w*7/8);s.cycles.samples=k
 s.render.filepath=str(base.parent/'public'/(n+'.webp'))
 bpy.ops.render.render(write_still=True)
