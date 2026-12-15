from math import *
from pathlib import Path
import json
base=Path.home()/'.agents/skills/blender-cinematic-scene/examples/prompts'
def load(s):return json.loads((base/('product_hero_watch'+s+'.json')).read_text())
m=load('')
m.update(task_id='prelude',brief='A continuous engraved braid of ink filaments in three dimensions for an editorial study of onboarding continuity',output_mode='interactive_web',style=dict(mood='graphic, warm, tactile',palette=['graphite','soot','carbon'],camera_language='front projection',lighting_language='studio softbox'))
m['target'].update(render_resolution=[1200,1200],preview_resolution=[540,540])
def save(n,d):Path('production/'+n+'.json').write_text(json.dumps(d))
save('scene_manifest',m)
a=[dict(op='ensure_standard_collections')]
for name,c in zip(['Ink','Carbon','Graphite'],[.005,.013,.025]):
 a.append(dict(op='create_material',schema=dict(name=name,preset='glossy_plastic',pbr=dict(base_color=[c,c,c,1],roughness=.64))))
for i in range(81):
 u=i/40-1
 points=[]
 for j in range(64):
  t=2*pi*j/63
  angle=2*t+.58+u*.36*cos(3*t+.35)
  r=1.65+.73*cos(3*t)+u*.59*sin(3*t+.35)
  x=r*cos(angle)
  z=r*sin(angle)
  y=sin(3*t)+u*.59
  points.append([round(v,5) for v in [x,y,z]])
 a.append(dict(op='create_curve_tube',name=f'Trace_{i:03}',points=points,bevel_depth=.006,material=['Ink','Carbon','Graphite'][i%3],collection='SUBJECT',resolution=2))
light,cam,meta=load('.recipe')['operations'][-3:]
light['schema']['world']=dict(color=[1,.95,.85],strength=1)
cam['schema'].update(target='Trace_040',location=[0,-15,0],lens=dict(focal_length_mm=72,dof=False))
save('braid.recipe',dict(operations=a+[light,cam,meta,dict(op='create_animation',schema=dict(animation_name='Approach',mode='scroll_linked',frame_start=1,frame_end=96,fps=24,camera=dict(name='camera_hero_macro',start_location=[0,-15,0],end_location=[0,-11,0]),export=dict(include_in_glb=True)))]))
