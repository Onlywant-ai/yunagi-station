"""Make a shot-locked construction breakdown from the saved geometry, without UI."""
import bpy,math,sys
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parents[1]
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
wide='wide' in args
dest=root/'.work'/('steps-wide' if wide else 'steps')
dest.mkdir(exist_ok=True,parents=True)
sc=bpy.context.scene
sc.cycles.device='CPU'
prefs=bpy.context.preferences.addons['cycles'].preferences
for kind in ['OPTIX','CUDA','HIP','METAL']:
    try:
        prefs.compute_device_type=kind;prefs.refresh_devices()
        if any(d.type==kind for d in prefs.devices):
            for d in prefs.devices:d.use=d.type==kind
            sc.cycles.device='GPU';break
    except Exception: pass
r=sc.render
r.resolution_x=1920 if wide else 1080
r.resolution_y=1080 if wide else 1920
r.resolution_percentage=100
r.use_persistent_data=True
r.image_settings.file_format='PNG'
sc.cycles.adaptive_threshold=.025
sc.cycles.use_denoising=True
cam=sc.camera
if not wide:
    cam.location=(1.66,-14.86,1.43)
    cam.rotation_euler=(math.pi/2-.015,0,.055)
    cam.data.sensor_fit='VERTICAL'
    cam.data.lens=cam.data.sensor_height/(2*math.tan(math.radians(84/2)))
sun=next(o for o in sc.objects if o.type=='LIGHT' and o.data.type=='SUN')
old=(sun.rotation_euler.copy(),tuple(sun.data.color),sun.data.energy,sun.data.angle)
atmos=next(o for o in sc.objects if o.name.startswith('Aerial perspective'))
real=sc.world
lab=bpy.data.worlds.new('Modelling studio')
lab.use_nodes=True
back=lab.node_tree.nodes.get('Background')
back.inputs[0].default_value=(.585,.658,.73,1.)
back.inputs[1].default_value=.775
clay=bpy.data.materials.new('Scale study')
clay.use_nodes=True
shader=clay.node_tree.nodes.get('Principled BSDF')
shader.inputs['Base Color'].default_value=(.54,.565,.568,1.)
shader.inputs['Roughness'].default_value=.78
parts={}
for o in sc.objects:
    if o.type!='MESH' or o==atmos:continue
    cat=int(o.users_collection[0].name[:2])
    n=o.name
    when={1:0,2:0,3:0,4:5,5:3,6:6,7:4,8:11,9:6,10:6}[cat]
    if cat==3:
        if n.startswith('Cross frame'):when=1
        elif n.startswith(('Zinc canopy','Ladder trays')):when=2
        elif n.startswith('Pier fittings'):when=4
    if cat==1 and n.startswith(('Tactile','Door','Direction')):when=3
    if cat==6 and n.startswith(('Elevated','Viaduct','Fastenings')):when=1
    parts[o]=(cat,when,tuple(m.material for m in o.material_slots))
for s in range(13):
    if args and any(a.isnumeric() for a in args) and str(s) not in args:continue
    sc.frame_set({11:258,12:276 if not wide else 269}.get(s,1))
    for obj,(cat,when,materials) in parts.items():
        obj.hide_render=s<when
        realmat=s>=8 or (s==7 and cat in [1,2,3,5,6,9,10])
        for slot,m in zip(obj.material_slots,materials):slot.material=m if realmat else clay
    sc.world=real if s>=9 else lab
    atmos.hide_render=s<10
    r.use_compositing=s>=10
    if s>=9:
        sun.rotation_euler=old[0].copy()
        sun.data.color=old[1];sun.data.energy=old[2];sun.data.angle=old[3]
    else:
        sun.rotation_euler=(-Vector((.67,.17,.72))).to_track_quat('-Z','Y').to_euler()
        sun.data.color=(1.,.956,.901);sun.data.energy=3.65;sun.data.angle=math.radians(5.)
    sc.cycles.samples=22 if s<7 else (32 if s<10 else 48)
    r.filepath=str(dest/(f'{s:02d}.png'))
    print('SHOT',s,flush=True)
    bpy.ops.render.render(write_still=True)
