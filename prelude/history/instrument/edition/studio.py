import bpy,bmesh,sys,json,os
from math import *
from pathlib import Path
from mathutils import Vector,Matrix
root=Path(__file__).parent.resolve()
sys.path.insert(0,str(Path.home()/'.agents/skills/blender-cinematic-scene/addon'))
from blender_cinematic_agent import builders as B
bpy.ops.wm.read_factory_settings(use_empty=True)
B.op_ensure_standard_collections({})
s=bpy.context.scene
s.name='Prelude • 02'
s.unit_settings.system='METRIC'
s.frame_end=240
s.render.fps=24
s.render.engine='CYCLES'
s.cycles.samples=6;s.cycles.max_bounces=5;s.cycles.use_denoising=True
s.render.film_transparent=True
s.world=bpy.data.worlds.new('Studio');s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.14,.12,.105,1)
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
def link(o,col='SUBJECT'):
 bpy.data.collections[col].objects.link(o);return o
def mat(n,c,metal=0,rough=.34,grain=0):
 m=bpy.data.materials.new(n);m.use_nodes=True;m.diffuse_color=(*c,1)
 nt=m.node_tree;b=nt.nodes.get('Principled BSDF')
 for k,v in [('Base Color',(*c,1)),('Metallic',metal),('Roughness',rough)]:b.inputs[k].default_value=v
 if grain:
  t=nt.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=grain;t.inputs['Detail'].default_value=3
  bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.16;bump.inputs['Distance'].default_value=.007
  nt.links.new(t.outputs[0],bump.inputs['Height']);nt.links.new(bump.outputs[0],b.inputs['Normal'])
  if n=='Rosewood':
   vec=nt.nodes.new('ShaderNodeVectorMath');vec.operation='MULTIPLY';vec.inputs[1].default_value=(6,1,18)
   nt.links.new(nt.nodes.new('ShaderNodeTexCoord').outputs['Generated'],vec.inputs[0]);nt.links.new(vec.outputs[0],t.inputs[0])
   ramp=nt.nodes.new('ShaderNodeValToRGB');r=ramp.color_ramp.elements
   r[0].position=.24;r[0].color=(.024,.004,.002,1);r[1].position=.74;r[1].color=(.28,.075,.022,1)
   nt.links.new(t.outputs[0],ramp.inputs[0]);nt.links.new(ramp.outputs[0],b.inputs[0])
 return m
gold=mat('Brushed brass',(.78,.44,.134),.91,.235,125)
pale=mat('Champagne',(.92,.682,.341),.83,.26)
steel=mat('Nickel',(.49,.48,.45),.94,.22)
dark=mat('Black oxide',(.013,.012,.012),.52,.31)
blue=mat('Midnight enamel',(.012,.041,.249),.39,.24,85)
wood=mat('Rosewood',(.145,.039,.013),.05,.29,7)
red=mat('Vermilion',(.79,.063,.009),.13,.24)
cream=mat('Cotton',(.88,.735,.49),0,.63,190)
light=mat('Pilot amber',(1,.19,.01))
bs=light.node_tree.nodes.get('Principled BSDF');bs.inputs['Emission Color'].default_value=(1,.11,.003,1);bs.inputs['Emission Strength'].default_value=4
def finish(o,m,b=0):
 o.data.materials.append(m)
 if b:
  mod=o.modifiers.new('Milled fillet','BEVEL');mod.width=b;mod.segments=3;mod.harden_normals=True
  o.modifiers.new('Balanced normals','WEIGHTED_NORMAL')
 return o
def box(n,p,d,m,b=.018):
 name=B.op_create_mesh_primitive(dict(type='cube',size=1,name=n,scale=d,location=p,collection='SUBJECT'))['created']
 return finish(bpy.data.objects[name],m,b)
def mesh(n,verts,faces,p,m,b=0):
 data=bpy.data.meshes.new(n);data.from_pydata(verts,[],faces);data.update()
 o=link(bpy.data.objects.new(n,data));o.location=p;return finish(o,m,b)
def cyl(n,p,r,d,m,axis='X',b=.008,N=64):
 v=[(r*cos(2*pi*i/N),r*sin(2*pi*i/N),z) for z in [-d/2,d/2] for i in range(N)]
 f=[tuple(reversed(range(N))),tuple(range(N,2*N))]+[(i,(i+1)%N,(i+1)%N+N,i+N) for i in range(N)]
 o=mesh(n,v,f,p,m,b)
 for q in list(o.data.polygons)[2:]:q.use_smooth=True
 if axis!='Z':o.data.transform(Matrix.Rotation(pi/2,4,'Y' if axis=='X' else 'X'))
 return o
def label(txt,p,size,m,rot=0):
 c=bpy.data.curves.new(txt,'FONT');c.body=txt;c.align_x='CENTER';c.align_y='CENTER';c.size=size;c.extrude=.001;c.space_character=1.23
 o=link(bpy.data.objects.new(txt,c));o.location=p;o.rotation_euler.z=rot;return finish(o,m)
box('Resonance chamber',(0,0,.49),(5.86,4.36,.97),dark,.14)
box('Floating brass band',(0,0,.22),(5.91,4.37,.046),gold,.02)
box('Enamel deck',(0,0,.99),(5.87,4.31,.27),blue,.08)
box('Score bed',(0,0,1.127),(4.15,4.19,.045),dark,.015)
for sign in [-1,1]:
 x=sign*2.92
 box('Walnut cheek',(x,0,.685),(.46,4.51,1.42),wood,.115)
 box('Inlay',(sign*2.72,0,1.362),(.028,4.31,.023),gold,.008)
 for y in [-1.68,1.6]:
  box('Riser',(2.345*sign,y,1.22),(.524,.56,.74 if y<0 else 1.13),blue,.08)
  for a,r,d,m in [(2.41,.286,.28,dark),(2.59,.255,.12,gold),(2.67,.18,.05,steel)]:
   cyl('Bearing',(a*sign,y,1.42 if y<0 else 1.72),r,d,m)
 for y in [-1.99,1.99]:
  cyl('Case rivet',(x,y,1.4),.074,.014,gold,'Z')
  box('Slot',(x,y,1.409),(.1,.014,.004),dark,.001).rotation_euler.z=.54
 for y in [-.92,-.69,-.46,-.23,0,.23,.46,.69,.92]:
  box('Sound slot',(2.395*sign,y,1.126),(.31,.07,.012),dark,.005)
# Spool and tactile knobs
cyl('Paper spool',(0,1.6,1.72),.56,4.045,cream)
for j in [-1,1]:
 for x,r,d,m in [(2.068,.674,.072,gold),(2.13,.588,.054,dark),(2.18,.397,.082,pale),(2.69,.322,.35,gold),(2.88,.246,.04,dark),(2.92,.16,.055,pale)]:
  cyl('Spool flange',(x*j,1.6,1.72),r,d,m)
 for i in range(52):
  a=2*pi*i/52
  box('Flute',(2.706*j,1.6+.321*cos(a),1.72+.321*sin(a)),(.26,.023,.022),pale,.005).rotation_euler.x=a
# paper curve (arc length UVs)
paper=mat('Ruled stock',(.94,.84,.65),0,.68,240)
nt=paper.node_tree;tex=nt.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(root/'rents.png'));tex.image.pack()
shift=nt.nodes.new('ShaderNodeVectorMath');shift.operation='ADD'
nt.links.new(nt.nodes.new('ShaderNodeTexCoord').outputs['UV'],shift.inputs[0]);nt.links.new(shift.outputs[0],tex.inputs[0]);nt.links.new(tex.outputs[0],nt.nodes.get('Principled BSDF').inputs[0])
path=[]
for i in range(49):
 a=pi*.5-pi*i/48;path.append((1.6+.57*cos(a),1.72+.57*sin(a)))
for i in range(1,42):path.append((1.6-3.68*i/41,1.15))
for i in range(1,33):
 a=pi/2*i/32;path.append((-2.08-.51*sin(a),.64+.51*cos(a)))
for i in range(1,61):
 t=i/60;path.append((-2.59-2.7*t*t,.64-2.95*t+1.7*t*t))
v=[];f=[];uv=[];dist=0
for i,(y,z) in enumerate(path):
 if i:dist+=hypot(y-path[i-1][0],z-path[i-1][1])
 for k in [0,1]:v.append(((k-.5)*4,y,z));uv.append((k,1.18-dist/(4*4/3)))
 if i:f.append((2*i-2,2*i,2*i+1,2*i-1))
sheet=mesh('Score',v,f,(0,0,0),paper)
lay=sheet.data.uv_layers.new()
for l in sheet.data.loops:lay.data[l.index].uv=uv[l.vertex_index]
for p in sheet.data.polygons:p.use_smooth=True
sheet.modifiers.new('Paper gauge','SOLIDIFY').thickness=.012
for frame,d in [(1,0),(96,.375),(152,.75),(240,1)]:
 shift.inputs[1].default_value=(0,d,0);shift.inputs[1].keyframe_insert('default_value',frame=frame)
for y,z,r,m in [(-1.68,1.42,.172,gold),(-1.38,1.314,.081,steel),(1.04,1.42,.075,steel)]:
 cyl('Transport',(0,y,z),r,4.72,m)
 for j in [-1,1]:
  for x in [1.85,1.925,2.045,2.14]:cyl('Cuff',(j*x,y,z),r+.041,.052,dark if x==1.925 else pale)
box('Reed bridge',(0,1.21,1.535),(4.53,.29,.205),gold,.044)
bank,faces=json.load(open(root/'reeds.json'))
for i,(p,vs) in enumerate(bank):
 o=mesh('Reed_%02d'%i,vs,faces,p,pale if i%3 else gold,.008)
 for frame,a in [(1,0),(10+3*i,0),(13+3*i,-.138),(15+3*i,.024),(18+3*i,0),(100,0),(105,-.21),(136,-.21),(150,0)]:
  o.rotation_euler.x=a;o.keyframe_insert('rotation_euler',frame=frame)
 cyl('Jewel',(p[0],1.215,1.696),.039,.03,dark,'Z',.004,20)
box('Bridge crown',(0,1.365,1.745),(4.52,.19,.19),blue,.035)
for i in range(6):
 x=-1.69+.68*i
 o=box('Stop_%d'%i,(x,-.975,1.241),(.36,.23,.085),red if i in [1,2,4,5] else gold,.035)
 for frame,d in [(1,0),(10+i*12,0),(16+i*12,.17),(88,.17),(98,0),(152,0),(164+i*8,.18 if i!=3 else 0),(218,.18)]:
  o.location.z=1.241+d;o.keyframe_insert('location',frame=frame)
cyl('Register rail',(0,-.975,1.21),.046,4.48,dark)
for j in [-1,1]:
 cyl('Mount',(j*2.18,-.975,1.2),.104,.166,gold,'Z')
# flywheel
for x,r,d,m in [(2.985,.32,.54,dark),(3.277,.595,.114,gold),(3.348,.494,.044,dark),(3.384,.38,.05,blue),(3.425,.185,.061,pale),(3.463,.092,.041,steel)]:
 cyl('Winding crown',(-x,-1.55,.825),r,d,m)
for i in range(58):
 a=i*2*pi/58
 box('Knurl',(-3.278,-1.55+.592*cos(a),.825+.592*sin(a)),(.099,.024,.024),pale,.006).rotation_euler.x=a
for i in range(6):
 a=i*pi/3;cyl('Winding stud',(-3.425,-1.55+.305*cos(a),.825+.305*sin(a)),.038,.07,gold)
for x in [-2.39,2.39]:
 cyl('Bezel',(x,-1.991,1.139),.085,.04,gold,'Z')
 cyl('Amber',(x,-1.991,1.169),.055,.029,light,'Z')
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def lamp(n,pos,power,color,w,h):
 l=bpy.data.lights.new(n,'AREA');l.energy=power;l.shape='RECTANGLE';l.size=w;l.size_y=h;l.color=color
 o=link(bpy.data.objects.new(n,l),'LIGHTS');o.location=pos;aim(o,(0,0,1))
lamp('Warm window',(-5,-3,7),680,(1,.79,.56),5,2.6)
lamp('Cold edge',(4,3,5),930,(.73,.84,1),4,1.2)
lamp('Footlight',(-4,5,2.7),430,(1,.61,.29),3,.6)
lamp('Card',(1,-6,2),180,(1,.9,.76),5,.9)
cam=link(bpy.data.objects.new('Macro',bpy.data.cameras.new('Prime 66')),'CAMERAS')
s.camera=cam;cam.data.lens=63
for frame,loc,target in [(1,(-6.9,-10,9.3),(0,-.21,1.02)),(96,(-1,-6,9),(0,-.5,1.21)),(152,(-7,-6,4.6),(0,-1.25,1.18)),(240,(4,-6,8),(0,0,1.1))]:
 cam.location=loc;aim(cam,target);cam.keyframe_insert('location',frame=frame);cam.keyframe_insert('rotation_euler',frame=frame)
s.frame_set(1)
s.render.resolution_percentage=100
s.render.resolution_x=720;s.render.resolution_y=630
s.render.image_settings.file_format='PNG'
s.render.filepath='/tmp/model.png'
s['brief']='Preserve the original mark through recognition, account creation and mapping'
exec((root/'finish.py').read_text())
