"""Run in Blender with the packed .blend open, after '--python-exit-code 1'.
-- verify | preview | final. Validation is always performed before rendering.
"""
import bpy, json, sys
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parents[1]
dest=root/'outputs'
tmp=root/'.work'
tmp.mkdir(exist_ok=True)
sc=bpy.context.scene
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['verify']
cameras=sorted([o for o in sc.objects if o.type=='CAMERA'], key=lambda o:o.name)
images=[i for i in bpy.data.images if i.source=='FILE' and i.filepath]
missing=[im.name for im in images if not im.packed_file]
rig=next(ob for ob in sc.objects if ob.type=='EMPTY' and ob.name.startswith('Express'))
times=[]
for f in [1,273,301,521,1050]:
    sc.frame_set(f)
    times.append([f,round(-rig.location.y,3)])
motion=[]
cam=cameras[-1]
for f in [1,159,160,244,273,463,589,727,900]:
    sc.frame_set(f)
    motion.append([f,*[round(v,5) for v in cam.location],round(cam.data.lens,5)])
assert (Vector(motion[0][1:4])-Vector((2.36,-13.72,1.595))).length<.0001
assert (Vector(motion[3][1:4])-Vector((1.697,-4.348,1.491))).length<.0001
assert abs(motion[1][2]-motion[2][2])>.9 and len(sc.timeline_markers)==8
sc.frame_set(1)
counts=dict(components=len([o for o in sc.objects if o.type=='MESH' and not o.hide_select]),
            triangles=sum(len(o.data.polygons) for o in sc.objects if o.type=='MESH' and not o.hide_select),
            packed_images=len(images)-len(missing),missing=missing,cameras=[o.name for o in cameras],
            groups=sorted([c.name for c in sc.collection.children]),train_z=times,tour_camera=motion,
            version=bpy.app.version_string)
assert not missing and len(images)>=75 and len(cameras)==8 and len(counts['groups'])==11
assert abs(times[2][1]-12.5)<.001 and sc.camera==cameras[0]
assert all(len(o.data.uv_layers) and o.data.color_attributes.get('Tint') for o in sc.objects if o.type=='MESH' and not o.hide_select)
print('REOPEN CHECK',json.dumps(counts,ensure_ascii=False),flush=True)
(tmp/'blend-check.json').write_text(json.dumps(counts,ensure_ascii=False,indent=2),encoding='utf8')
p=bpy.context.preferences.addons['cycles'].preferences
for backend in ['OPTIX','CUDA','HIP','METAL']:
    try:
        p.compute_device_type=backend;p.refresh_devices()
        if any(d.type==backend for d in p.devices):
            for d in p.devices:d.use=d.type==backend
            sc.cycles.device='GPU'
            break
    except Exception:pass
else:sc.cycles.device='CPU'
sc.render.use_persistent_data=True
if 'tour' in args:
    sc.camera=cam
    for f in [137,231,273,428,556,669,813]:
        sc.frame_set(f)
        sc.render.resolution_x=960;sc.render.resolution_y=540;sc.cycles.samples=14
        sc.render.filepath=str(tmp/('tour-'+str(f)+'.png'))
        bpy.ops.render.render(write_still=True)
if 'preview' in args:
    for index,frame in [(1,1),(3,273),(4,1),(6,1),(5,1)]:
        sc.camera=cameras[index];sc.frame_set(frame)
        sc.render.resolution_x=1152;sc.render.resolution_y=648;sc.cycles.samples=18
        sc.render.filepath=str(tmp/('sample-'+str(index)+'.png'))
        bpy.ops.render.render(write_still=True)
if 'final' in args:
    for index,frame,label,w,n in [(0,1,'Yunagi-4K',3840,160),(1,1,'Vending',2560,96),(3,273,'Express',2560,96),(6,1,'Paving',2560,96)]:
        if len(args)>1 and label not in args: continue
        sc.camera=cameras[index];sc.frame_set(frame)
        sc.render.resolution_x=w
        sc.render.resolution_y=w*9//16
        sc.cycles.samples=n
        sc.cycles.adaptive_threshold=.006
        sc.render.filepath=str(dest/(label+'.png'))
        bpy.ops.render.render(write_still=True)
