import bpy,math,json
s=bpy.data.scenes.new('Prelude | Reed bank')
col=bpy.data.collections.new('Prelude • Escapement')
s.collection.children.link(col)
bank=[]
for i in range(24):
 length=1.17+.66*(1-i/23)+.095*math.sin(i*.7)
 verts=[]
 for f,w,h in [(0,.064,0),(.12,.064,0),(.20,.043,-.028),(.81,.038,-.195),(.93,.053,-.236),(.98,.053,-.26),(1,.032,-.275)]:
  for x,z in [(-w,0),(w,0),(w,.046),(-w,.046)]:
   verts.append((x,-f*length,h+z))
 faces=[(0,1,2,3),(27,26,25,24)]
 for k in range(6):
  for j in range(4):
   a=k*4+j;b=k*4+(j+1)%4
   faces.append((a,a+4,b+4,b))
 mesh=bpy.data.meshes.new('Bent phosphor bronze %02d'%i)
 mesh.from_pydata(verts,[],faces)
 mesh.update()
 obj=bpy.data.objects.new('Reed_%02d'%i,mesh)
 col.objects.link(obj)
 obj.location=((i-11.5)*.156,1.21,1.63)
 mod=obj.modifiers.new('Polished edge','BEVEL')
 mod.width=.009
 mod.segments=3
 for frame,angle in [(1,0),(10+3*i,0),(13+3*i,-.138),(15+3*i,.024),(18+3*i,0)]:
  obj.rotation_euler.x=angle
  obj.keyframe_insert(data_path='rotation_euler',frame=frame)
 bank.append([list(obj.location),[[round(n,5) for n in v.co] for v in mesh.vertices]])
print(json.dumps([bank,faces]))
