"""Blender Cycles macro cinematography for the Pulse engineering concept."""
from pathlib import Path
import sys
exec(Path(__file__).with_name('pulse.py').read_text().split('b.ops.export_scene')[0])
args=sys.argv[sys.argv.index('--')+1:]
proof='proof' in args
s.render.engine='CYCLES';s.cycles.samples=3 if proof else 5
s.cycles.use_denoising=False;s.cycles.max_bounces=3;s.cycles.sample_clamp_indirect=3
s.render.resolution_x=576 if proof else 832;s.render.resolution_y=324 if proof else 468;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.fps=24
s.world=b.data.worlds.new('Studio');s.world.color=(.007,.009,.012)
s.view_settings.look='AgX - Medium High Contrast'
for mat in (silver,black,cu):
 tree=mat.node_tree; nodes=tree.nodes;bs=nodes.get('Principled BSDF')
 tex=nodes.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=340;tex.inputs['Detail'].default_value=2
 rough=nodes.new('ShaderNodeMapRange');rough.inputs[3].default_value=.14;rough.inputs[4].default_value=.36
 tree.links.new(tex.outputs['Fac'],rough.inputs[0]);tree.links.new(rough.outputs[0],bs.inputs['Roughness'])
 if bs.inputs.get('Anisotropic IOR Level'):bs.inputs['Anisotropic IOR Level'].default_value=.44
def aim(o,pt=(0,0,0)):
 o.rotation_euler=(Vector(pt)-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add();cam=s.camera=b.context.object
cam.data.lens=64;cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=1.8
lights=[]
for pos,power,width,height,color in [((1,-3,5),440,4,.48,(1,.87,.72)),((-3,2,1),630,3,.43,(.68,.78,1)),((2,3,-2),260,2,.4,(1,.44,.17)),((-3,-3,-1),290,1,.42,(1,1,1)),((0,2,4),180,2,.14,(1,.95,.93))]:
 b.ops.object.light_add(type='AREA',location=pos);o=b.context.object;aim(o);o.data.energy=power;o.data.shape='RECTANGLE';o.data.size=width;o.data.size_y=height;o.data.color=color;lights.append(o)
def ease(x):
 x=min(1,max(0,x));return x*x*(3-2*x)
def render(i):
 t=min(1,i/71)
 for o in s.objects:
  if o.type!='MESH':continue
  z,start={'Yoke':(-1.6,.41),'Pole':(-1.6,.41),'Magnet':(-1,.34),'Plate':(-.58,.26),'Basket':(-.39,.23),'Trim':(-.39,.23),'Coil':(.27,.18),'Former':(.27,.18)}.get(o.name,(1.03,.12))
  o.location.z=z*(1-ease((t-start)/.54))
 lights[0].location.x=-1+3*t;aim(lights[0])
 if i<24:
  u=i/24;target=Vector((.21,-.19,.235-.066*u));cam.location=(1.34+.16*u,-1.2,.56-.39*u);roll=-.33
 elif i<53:
  u=(i-24)/29;target=Vector((0,0,-.28+.28*u));cam.location=(4.6+.1*u,-5.7,2.3-.6*u);roll=-1.24-.24*u
 else:
  u=(i-53)/18;target=Vector((.095,-.08,.17));cam.location=(.98+.24*u,-1.28,1.54+.77*u);roll=-.9
 aim(cam,target);cam.rotation_euler.rotate_axis('Z',roll)
 cam.data.dof.focus_distance=(cam.location-target).length-.04
 s.render.filepath=str(Path.cwd()/('check' if proof else 'frames')/('%03d.png'%i))
 b.ops.render.render(write_still=True)
for i in ([0,15,24,40,52,62,71] if proof else range(72)):render(i)
