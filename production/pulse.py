import bpy as b, math as m
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
def material(name,color,metal,rough):
 mat=b.data.materials.new(name);mat.use_nodes=True
 p=mat.node_tree.nodes.get('Principled BSDF')
 for k,v in zip(['Base Color','Metallic','Roughness'],[(*color,1),metal,rough]):p.inputs[k].default_value=v
 return mat
silver=material('Satin titanium',(.52,.54,.56),.93,.26)
black=material('Ceramic',(.022,.023,.025),.54,.32)
rubber=material('Elastomer',(.017,.018,.02),.06,.53)
cu=material('Copper',(.88,.24,.055),.84,.23)
def turn(name,profile,mat,repeat=1):
 v=[];f=[];n=144
 for j in range(repeat):
  off=len(v)
  for i in range(n):
   a=i*2*m.pi/n
   for k,(r,z) in enumerate(profile):
    v.append((r*m.cos(a),r*m.sin(a),z+j*.018))
    x=off+i*len(profile);y=off+(i+1)%n*len(profile);l=(k+1)%len(profile)
    f.append((x+k,y+k,y+l,x+l))
 mesh=b.data.meshes.new(name);mesh.from_pydata(v,[],f);mesh.update()
 obj=b.data.objects.new(name,mesh);s.collection.objects.link(obj);mesh.materials.append(mat)
 for p in mesh.polygons:p.use_smooth=True
 if repeat==1:
  mod=obj.modifiers.new('Machined edges','BEVEL');mod.width=.008;mod.segments=3
 return obj
def ring(name,r,R,z,h,mat):
 return turn(name,[(r,z),(R,z),(R,z+h),(r,z+h)],mat)
ring('Yoke',.11,.69,-.39,.075,silver)
ring('Pole',.11,.305,-.315,.32,silver)
ring('Magnet',.387,.67,-.315,.205,black)
ring('Plate',.387,.72,-.11,.09,silver)
turn('Basket',[(.69,-.1),(.74,-.1),(.97,.1),(1.08,.1),(1.08,.21),(1,.21),(1,.14),(.94,.14),(.69,-.055)],black)
ring('Trim',1.076,1.084,.135,.026,cu)
turn('Coil',[(.335+.009*m.cos(i*m.pi/5),-.176+.009*m.sin(i*m.pi/5)) for i in range(10)],cu,14)
ring('Former',.317,.325,-.18,.285,cu)
turn('Cone',[(.315,.09),(.84,.192),(.84,.22),(.315,.12)],black)
turn('Surround',[(.83,.195),(1,.195),(1,.225)]+[(.915+.083*m.cos(i*m.pi/22),.225+.062*m.sin(i*m.pi/22)) for i in range(23)],rubber)
turn('Dome',[(.0001,.085),(.34,.085)]+[(.34*m.cos(i*1.5707/32),.117+.163*m.sin(i*1.5707/32)) for i in range(33)],silver)
ring('Bond',.325,.35,.112,.02,cu)
b.ops.export_scene.gltf(filepath='driver.glb',export_apply=True)
for obj in list(s.objects):
 obj.location.z={'Yoke':-1.6,'Pole':-1.6,'Magnet':-1,'Plate':-.58,'Basket':-.39,'Trim':-.39,'Coil':.27,'Former':.27}.get(obj.name,1.03)
def aim(o):o.rotation_euler=(Vector((0,0,-.28))-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(6,-6,3.8));s.camera=b.context.object;aim(s.camera);s.camera.rotation_euler.rotate_axis('Z',-1.31);s.camera.data.lens=36
for pos,power,width,color in [((1,-3,5),430,4,(1,.89,.76)),((-3,2,1),590,3,(.8,.89,1)),((2,3,-2),350,2,(1,.47,.21)),((-3,-3,-1),290,1,(1,1,1))]:
 b.ops.object.light_add(type='AREA',location=pos);o=b.context.object;aim(o);o.data.energy=power;o.data.shape='RECTANGLE';o.data.size=width;o.data.size_y=.55;o.data.color=color
s.world=b.data.worlds.new('Studio');s.world.color=(.012,)*3
s.render.engine='CYCLES';s.cycles.samples=32;s.cycles.use_denoising=False
s.render.resolution_x=1800;s.render.resolution_y=600;s.render.resolution_percentage=100;s.render.filepath='proof.png'
b.ops.render.render(write_still=True)
