import bpy, math
from math import sin,cos,pi
from mathutils import Vector
s=bpy.data.scenes.new("Prelude - proof")
c=bpy.data.curves.new("Counterpoint","CURVE")
c.dimensions='3D'
c.bevel_depth=.009
c.bevel_resolution=1
for i in range(81):
 u=i/40-1
 sp=c.splines.new('POLY')
 sp.points.add(251)
 sp.use_cyclic_u=True
 for j,p in enumerate(sp.points):
  t=2*pi*j/252
  angle=2*t+.58+u*.36*cos(3*t+.35)
  r=1.65+.73*cos(3*t)+u*.59*sin(3*t+.35)
  p.co=(r*cos(angle),sin(3*t)+u*.59,r*sin(angle),1)
ob=bpy.data.objects.new("Prelude - interleaved lines",c)
s.collection.objects.link(ob)
cam=bpy.data.cameras.new("Print projection")
cam.type='ORTHO'
cam.ortho_scale=6.5
co=bpy.data.objects.new("Plate camera",cam)
s.collection.objects.link(co)
co.location=(0,-12,0)
co.rotation_euler=(pi/2,0,0)
s.camera=co
print(s.name,len(c.splines),[tuple(round(v,3) for v in p) for p in ob.bound_box])
import bpy
curves=bpy.data.objects["Prelude - interleaved lines"].data.splines
print([[round(v*10000) for p in list(s.points)[::4] for v in (p.co.x,p.co.z,-p.co.y)] for s in curves])
