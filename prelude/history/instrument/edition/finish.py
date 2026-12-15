# Run after studio blockout
for o in list(s.objects):
 if o.name.startswith('Knurl') or o.name.startswith('Flute'):
  o.data.materials[0]=gold
 if o.name.startswith('Reed_'):
  i=int(o.name[-2:])
  o.data.materials[0]=gold if i%5!=0 else steel
for l in bpy.data.lights:
 l.energy*=.52
 if l.name=='Warm window':l.size_y=1.55;l.energy*=.76
 if l.name=='Cold edge':l.energy*=1.3
 if l.name=='Card':l.energy*=.35
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.03,.026,.024,1)
s.view_settings.exposure=-.48
lamp('Strip',(-5,1,4),160,(1,.91,.79),1,3)
# Sight rule and blackened engraving
box('Calibrated bridge',(0,1.305,1.82),(4.44,.235,.12),blue,.023)
box('Index wire',(0,1.202,1.88),(4.38,.018,.009),pale,.003)
for i in range(49):
 x=-2.04+i*.085
 if abs(x)>.66:box('Scale tick',(x,1.25,1.885),(.008,.095 if i%4==0 else .046,.008),pale,.002)
label('P R E L U D E',(0,1.307,1.889),.125,pale)
for sign in [-1,1]:
 x=sign*2.39
 for a in [-1.65,1.65]:
  cyl('Pin',(x,a,1.61 if a<0 else 1.8),.098,.024,pale,'Z')
  box('Stud slot',(x,a,1.625 if a<0 else 1.815),(.124,.014,.008),dark,.002)
 for i in range(4):cyl('Spacer',(sign*(1.84+i*.05),-1.68,1.42),.186,.022,steel)
 for i in range(6):box('Inlaid seam',(sign*2.683,-1.11+i*.435,1.125),(.012,.34,.009),gold,.002)
# Rounded keys slide on the stage; an unresolved assignment stays disengaged.
for i in range(6):
 o=bpy.data.objects['Stop_'+str(i)]
 o.animation_data_clear()
 x=o.location.x
 for f,y,z in [(1,-.975,1.241),(7+11*i,-.975,1.241),(14+11*i,[-.74,-.975,-.975,-1.19,-.975,-.975][i],1.32),(82,[-.74,-.975,-.975,-1.19,-.975,-.975][i],1.32),(96,-.975,1.241),(148,-.975,1.241),(152,-1.12,1.24),(163+i*6,-1.12,1.24),(173+i*6,-.62 if i!=3 else -1.12,1.265),(207,-.62 if i!=3 else -1.12,1.265),(221,-.62,1.265),(240,-.62,1.265)]:
  o.location=(x,y,z);o.keyframe_insert('location',frame=f)
 box('Guide',(x,-.894,1.182),(.072,.79,.039),steel,.01)
 cyl('Plug',(x,-.53,1.2),.078,.042,gold,'Z')
# Paper transport and camera choreography
for o in list(s.objects):
 if o.name.startswith('Transport'):
  for frame,t in [(1,0),(96,-6),(152,-13),(240,-17)]:
   o.rotation_euler.x=t;o.keyframe_insert('rotation_euler',frame=frame)
cam.animation_data_clear()
for f,loc,target,lens in [(1,(-7.3,-10.1,8.9),(0,-.21,1.02),63),(38,(-3.8,-8.8,9.4),(0,-.29,1.15),70),(86,(-.65,-4.1,9.7),(0,-.36,1.29),66),(98,(-.7,-4.7,8.7),(0,-.39,1.3),65),(128,(-5.8,-6.5,4.9),(0,-1.37,1.1),63),(151,(-4,-8,4.85),(0,-1.3,1.01),65),(154,(3.6,-6.3,7.8),(0,-.62,1.16),59),(207,(.2,-4,9),(0,-.25,1.24),59),(240,(5.6,-9.9,8.9),(0,-.38,1),61)]:
 cam.location=loc;aim(cam,target);cam.data.lens=lens
 cam.keyframe_insert('location',frame=f);cam.keyframe_insert('rotation_euler',frame=f);cam.data.keyframe_insert('lens',frame=f)
for i,name in [(1,'Soleira • Recognize'),(96,'Soleira • Keep'),(154,'CargoPrice • Decide')]:s.timeline_markers.new(name,frame=i)
s.frame_set(1)
for i in [1,96,153,154,240]:
 s.frame_set(i)
s.frame_set(1)
s.render.image_settings.compression=12
s.render.resolution_x=720;s.render.resolution_y=630;s.render.filepath='/tmp/second.png'
s.cycles.samples=5
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Prelude.blend'))
bpy.ops.render.render(write_still=True)
