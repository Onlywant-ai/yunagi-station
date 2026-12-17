"""Compile the same station parts to an editable Blender 4.5+ project.
Run via node tools/blender.mjs. No WebGL frame is used as an image plane.
"""
import bpy, sys, json, math
from collections import defaultdict
from pathlib import Path
from mathutils import Vector
import numpy as np

ROOT=Path(__file__).resolve().parents[1]
WORK=ROOT/'.work'/'export'
ASSET=ROOT/'assets'
OUT=ROOT/'outputs'
doc=json.loads((WORK/'scene.json').read_text(encoding='utf8'))
ARGS=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.name='Yūnagi • 夕凪   |   17:45'
scene.unit_settings.system='METRIC'
scene.render.engine='CYCLES'
scene.render.resolution_x=3840
scene.render.resolution_y=2160
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGB'
scene.render.image_settings.color_depth='8'
scene.render.film_transparent=False
scene.render.fps=30
scene.frame_start=1
scene.frame_end=1050
scene.cycles.samples=80
scene.cycles.use_denoising=True
scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_threshold=.009
scene.cycles.max_bounces=7
scene.cycles.diffuse_bounces=4
scene.cycles.glossy_bounces=3
scene.cycles.transparent_max_bounces=18
scene.cycles.sample_clamp_indirect=6.
scene.cycles.preview_samples=18
scene.cycles.use_preview_denoising=True
scene.render.filepath='//Yunagi-'
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=.30

def gpu():
    p=bpy.context.preferences.addons['cycles'].preferences
    for device in ['OPTIX','CUDA','HIP','METAL']:
        try:
            p.compute_device_type=device
            p.refresh_devices()
            cards=[d for d in p.devices if d.type==device]
            if cards:
                for d in p.devices:d.use=d.type==device
                scene.cycles.device='GPU'
                print('Cycles',device,[d.name for d in cards],flush=True)
                return
        except Exception: pass
    scene.cycles.device='CPU'
gpu()

collections={}
def bucket(key):
    if key not in collections:
        c=bpy.data.collections.new(key)
        scene.collection.children.link(c)
        collections[key]=c
    return collections[key]
rig=bpy.data.objects.new('Express · 14.25 m per second',None)
bucket('08 Express').objects.link(rig)
rig.empty_display_type='PLAIN_AXES'
rig.empty_display_size=.4
for f in [1,1051]:
    rig.location.y=130-(f-1)/scene.render.fps*14.25
    rig.keyframe_insert(data_path='location',index=1,frame=f)
action=rig.animation_data.action
try:
    channels=action.fcurves
except AttributeError:
    channels=action.layers[0].strips[0].channelbags[0].fcurves
for fc in channels:
    for key in fc.keyframe_points:key.interpolation='LINEAR'
scene.frame_set(1)

def place(tree,t,x,y,label=None):
    n=tree.nodes.new(t)
    n.location=(x,y)
    if label:n.label=label
    return n
def img(path,noncolor=False):
    im=bpy.data.images.load(str(path),check_existing=True)
    if noncolor:im.colorspace_settings.name='Non-Color'
    return im
def surface(id,spec):
    name=spec['name']
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    m.diffuse_color=(*spec['albedo'],spec['opacity'])
    m.roughness=spec['rough']
    m.metallic=spec['metal']
    tree=m.node_tree;tree.nodes.clear()
    link=tree.links.new
    def node(t,x,y,label=None):return place(tree,t,x,y,label)
    out=node('ShaderNodeOutputMaterial',900,100)
    bs=node('ShaderNodeBsdfPrincipled',557,100)
    link(bs.outputs[0],out.inputs['Surface'])
    bs.inputs['Metallic'].default_value=spec['metal']
    bs.inputs['Roughness'].default_value=spec['rough']
    bs.inputs['Specular IOR Level'].default_value=.37
    base=node('ShaderNodeVertexColor',-800,450,'Per-part paint')
    base.layer_name='Tint'
    color=base.outputs['Color']
    def multiply(a,b,x,y,f=1.0,op='MULTIPLY'):
        n=node('ShaderNodeMixRGB',x,y)
        n.blend_type=op
        n.inputs[0].default_value=f
        for k,v in enumerate([a,b]):
            if isinstance(v,tuple):n.inputs[k+1].default_value=v
            else:link(v,n.inputs[k+1])
        return n.outputs[0]
    if spec['printed']:
        tex=node('ShaderNodeTexImage',-690,155,'Station artwork')
        tex.image=img(WORK/'labels'/(id+'.png'))
        tex.image.name='Graphic · '+name
        color=multiply(color,tex.outputs[0],-213,292)
        if spec['clip']:
            link(tex.outputs['Alpha'],bs.inputs['Alpha'])
        if spec['power']:
            link(color,bs.inputs['Emission Color'])
            bs.inputs['Emission Strength'].default_value=spec['power']*.932
    elif any(spec['emission']):
        bs.inputs['Emission Color'].default_value=(*spec['emission'],1.)
        bs.inputs['Emission Strength'].default_value=spec['power']*(2.1 if name=='tube' else 1.1)
    if spec['opacity']<1:
        bs.inputs['Alpha'].default_value=spec['opacity']*.52
        bs.inputs['Coat Weight'].default_value=.6
        bs.inputs['Coat Roughness'].default_value=.115
    if name in ('gravel','floor','roof'):
        stem,sz={'gravel':('gravel_stones','1k'),'floor':('concrete_floor_worn_001','2k'),'roof':('corrugated_iron','1k')}[name]
        uv=node('ShaderNodeTexCoord',-1620,60)
        mult=node('ShaderNodeVectorMath',-1390,54)
        mult.operation='MULTIPLY';mult.inputs[1].default_value=(*spec['uvScale'],1.)
        link(uv.outputs['UV'],mult.inputs[0])
        def layer(tag,y):
            t=node('ShaderNodeTexImage',-1150,y)
            t.image=img(ASSET/(stem+'_'+tag+'_'+sz+'.jpg'),tag!='diff')
            link(mult.outputs[0],t.inputs['Vector'])
            return t.outputs[0]
        color=multiply(color,layer('diff',220),-408,300)
        norm=node('ShaderNodeNormalMap',-470,-295)
        norm.inputs['Strength'].default_value=spec['normalScale']
        link(layer('nor_gl',-374),norm.inputs['Color'])
        normal=norm.outputs['Normal']
        if name=='floor':
            rough=node('ShaderNodeMath',-210,-135);rough.operation='ADD'
            rough.inputs[1].default_value=.136;link(layer('rough',-680),rough.inputs[0])
            link(rough.outputs[0],bs.inputs['Roughness'])
            geo=node('ShaderNodeNewGeometry',-1323,868)
            tile=node('ShaderNodeTexBrick',-982,859,'600 mm pavers')
            tile.offset=0;tile.offset_frequency=2;tile.squash=1
            link(geo.outputs['Position'],tile.inputs['Vector'])
            tile.inputs['Scale'].default_value=1.
            tile.inputs['Mortar Size'].default_value=.0022
            tile.inputs['Mortar Smooth'].default_value=.72
            tile.inputs['Brick Width'].default_value=.60
            tile.inputs['Row Height'].default_value=.60
            tile.inputs['Color1'].default_value=(1.63,1.57,1.41,1)
            tile.inputs['Color2'].default_value=(1.25,1.23,1.18,1)
            tile.inputs['Mortar'].default_value=(.46,.421,.38,1)
            color=multiply(color,tile.outputs['Color'],-30,308)
            bump=node('ShaderNodeBump',128,-299,'Recessed joints')
            bump.inputs['Strength'].default_value=.39;bump.inputs['Distance'].default_value=.004
            bump.invert=True
            link(tile.outputs['Fac'],bump.inputs['Height']);link(normal,bump.inputs['Normal'])
            normal=bump.outputs[0]
        link(normal,bs.inputs['Normal'])
    elif spec['kind'] in ('paint','metal') and not spec['printed']:
        position=node('ShaderNodeNewGeometry',-1017,-96)
        noise=node('ShaderNodeTexNoise',-776,-121,'Paint / patina')
        noise.inputs['Scale'].default_value=23
        noise.inputs['Detail'].default_value=4.2
        link(position.outputs['Position'],noise.inputs['Vector'])
        ramp=node('ShaderNodeValToRGB',-490,-87)
        ramp.color_ramp.elements[0].position=.24
        ramp.color_ramp.elements[0].color=(.52,.465,.422,1.)
        ramp.color_ramp.elements[1].position=.62
        link(noise.outputs[0],ramp.inputs[0])
        color=multiply(color,ramp.outputs[0],-141,235,.55)
        bump=node('ShaderNodeBump',93,-210,'Finish')
        bump.inputs['Strength'].default_value=.125
        bump.inputs['Distance'].default_value=.00063
        link(noise.outputs[0],bump.inputs['Height']);link(bump.outputs[0],bs.inputs['Normal'])
    link(color,bs.inputs['Base Color'])
    return m

materials={int(i):surface(i,m) for i,m in doc['mats'].items()}
geo={}
for id,g in doc['geos'].items():
    pos=np.array(g['position'],dtype=np.float32).reshape(-1,3)
    norms=np.array(g['normal'],dtype=np.float32).reshape(-1,3)
    uv=np.array(g['uv'],dtype=np.float32).reshape(-1,2)
    faces=(np.asarray(g['indices'],dtype=np.int32) if g['indices'] else np.arange(len(pos),dtype=np.int32)).reshape(-1,3)
    geo[int(id)]=(pos,norms,uv,faces)
parts=defaultdict(lambda:defaultdict(list))
for b in doc['batches']:
    for category,part,col,mat in b['items']:
        parts[(category,part)][(b['geometry'],b['material'])].append((mat,col))
change=np.array([[1,0,0],[0,0,-1],[0,1,0]],dtype=np.float32)
total_faces=0
for (category,part),batches in sorted(parts.items()):
    verts=[];tris=[];tex=[];normals=[];tints=[];slots=[];material_slots=[]
    offset=0
    for (gid,mid),items in batches.items():
        pos,nrm,uv,faces=geo[gid]
        if mid not in material_slots:material_slots.append(mid)
        matrix=np.asarray([i[0] for i in items],dtype=np.float32).reshape(-1,4,4).transpose(0,2,1)
        xform=change@matrix[:,:3,:3]
        tr=matrix[:,:3,3]@change.T
        coords=pos[None,:,:]@xform.transpose(0,2,1)+tr[:,None,:]
        ns=nrm[None,:,:]@np.linalg.inv(xform)
        ns/=np.maximum(1e-8,np.linalg.norm(ns,axis=2,keepdims=True))
        count=len(matrix)
        f=(faces[None,:,:]+(np.arange(count,dtype=np.int32)*len(pos)+offset)[:,None,None]).reshape(-1,3)
        verts.append(coords.reshape(-1,3));normals.append(ns.reshape(-1,3))
        tris.append(f);tex.append(np.tile(uv,(count,1)))
        tint=np.ones((count,4),dtype=np.float32);tint[:,:3]=np.array([i[1] for i in items])
        tints.append(np.repeat(tint,len(pos),axis=0))
        slots.append(np.full(len(f),material_slots.index(mid),dtype=np.int32))
        offset+=len(pos)*count
    p=np.concatenate(verts);f=np.concatenate(tris)
    center=(p.min(axis=0)+p.max(axis=0))*.5
    mesh=bpy.data.meshes.new(part)
    mesh.vertices.add(len(p));mesh.vertices.foreach_set('co',(p-center).ravel())
    mesh.loops.add(f.size);mesh.loops.foreach_set('vertex_index',f.ravel())
    mesh.polygons.add(len(f));mesh.polygons.foreach_set('loop_start',np.arange(len(f),dtype=np.int32)*3)
    for mid in material_slots:mesh.materials.append(materials[mid])
    mesh.polygons.foreach_set('material_index',np.concatenate(slots))
    mesh.polygons.foreach_set('use_smooth',np.ones(len(f),dtype=np.bool_))
    mesh.update(calc_edges=True)
    uvmap=mesh.uv_layers.new(name='UVMap')
    uvmap.data.foreach_set('uv',np.concatenate(tex)[f.ravel()].ravel())
    colors=mesh.color_attributes.new(name='Tint',type='FLOAT_COLOR',domain='POINT')
    colors.data.foreach_set('color',np.concatenate(tints).ravel())
    mesh.normals_split_custom_set_from_vertices(np.concatenate(normals).tolist())
    obj=bpy.data.objects.new(part,mesh)
    bucket(category).objects.link(obj)
    obj.location=tuple(center)
    if category=='08 Express':obj.parent=rig
    obj.color=(*[float(v) for v in tints[0][0,:3]],1)
    total_faces+=len(f)
print('Geometry',len(parts),'components',total_faces,'triangles',flush=True)

lights=bucket('00 Lighting and cameras')
sun=Vector(change@np.array(doc['sun']))
sun_data=bpy.data.lights.new('17:45 · side light','SUN')
sun_data.energy=12.8
sun_data.color=(1.,.637,.354)
sun_data.angle=math.radians(.61)
key=bpy.data.objects.new('Sun · low western sky',sun_data)
lights.objects.link(key)
key.location=sun*75
key.rotation_euler=(-sun).to_track_quat('-Z','Y').to_euler()

# Aim the recorded sky at the key. Clamp the sun disc for lighting so it does
# not cast a second very bright shadow. The visible sky retains the full disc.
world=bpy.data.worlds.new('Qwantani · evening sky')
world.use_nodes=True
scene.world=world
nt=world.node_tree
nt.nodes.clear()
connect=nt.links.new
coords=place(nt,'ShaderNodeTexCoord',-1160,0)
mapping=place(nt,'ShaderNodeMapping',-920,0)
rotZ=-math.atan2(sun.y,sun.x)
# Align to +X, tilt the current sun vector down to the elevation of the HDR sun.
mapping.inputs['Rotation'].default_value[2]=rotZ
connect(coords.outputs['Generated'],mapping.inputs[0])
mapping2=place(nt,'ShaderNodeMapping',-681,0)
mapping2.inputs['Rotation'].default_value[1]=math.asin(sun.z)-.0384
mapping2.inputs['Rotation'].default_value[2]=-(.6003-.5)*2*math.pi
connect(mapping.outputs[0],mapping2.inputs[0])
environment=place(nt,'ShaderNodeTexEnvironment',-428,0)
environment.image=img(ASSET/'qwantani_sunrise_puresky_2k.hdr')
connect(mapping2.outputs[0],environment.inputs[0])
clip=place(nt,'ShaderNodeVectorMath',-107,-224)
clip.operation='MINIMUM';clip.inputs[1].default_value=(2.46,2.88,3.36)
connect(environment.outputs[0],clip.inputs[0])
ambient=place(nt,'ShaderNodeBackground',120,-168)
connect(clip.outputs[0],ambient.inputs[0])
ambient.inputs[1].default_value=.392
visible=place(nt,'ShaderNodeBackground',120,172)
connect(environment.outputs[0],visible.inputs[0])
visible.inputs[1].default_value=.48
lightpath=place(nt,'ShaderNodeLightPath',106,512)
mix=place(nt,'ShaderNodeMixShader',414,10)
connect(lightpath.outputs['Is Camera Ray'],mix.inputs[0])
connect(ambient.outputs[0],mix.inputs[1]);connect(visible.outputs[0],mix.inputs[2])
wo=place(nt,'ShaderNodeOutputWorld',658,29);connect(mix.outputs[0],wo.inputs[0])
# Shallow atmospheric perspective. Restrict scattering to the station district.
bpy.ops.mesh.primitive_cube_add(location=(0,0,10),scale=(107.,117.,34.))
mist=bpy.context.object
mist.name='Aerial perspective · switch off for inspection'
for col in list(mist.users_collection):col.objects.unlink(mist)
lights.objects.link(mist)
mist.display_type='WIRE';mist.hide_select=True
air=bpy.data.materials.new('Evening air');air.use_nodes=True
tree=air.node_tree;tree.nodes.clear()
fog=place(tree,'ShaderNodeVolumeScatter',-180,0)
fog.inputs['Color'].default_value=(.95,.879,.786,1.)
fog.inputs['Density'].default_value=.0038
fog.inputs['Anisotropy'].default_value=.419
sink=place(tree,'ShaderNodeOutputMaterial',54,0)
tree.links.new(fog.outputs[0],sink.inputs['Volume']);mist.data.materials.append(air)

for i,v in enumerate(doc['views']):
    title=f"{i+1:02d} · {v['name']}"
    data=bpy.data.cameras.new(title)
    cam=bpy.data.objects.new(title,data);lights.objects.link(cam)
    data.lens=data.sensor_width/(2*(16/9)*math.tan(math.radians(v['fov'])/2))
    data.clip_start=.05;data.clip_end=450.
    cam.location=(v['x'],-v['z'],v['y'])
    cam.rotation_euler=(math.pi/2+v['pitch'],0,v['yaw'])
    data.display_size=.23
    if i==0:scene.camera=cam
# The optional eighth camera contains editable keyframes for the same seven
# shots as the browser film. The first fixed camera is still the default.
path=json.loads((WORK/'tour.json').read_text(encoding='utf8'))
assert path['fps']==scene.render.fps
shot_names=['역명판','자판기','열차 진입','벤치','점자블록','출구 방향','석양']
for i,(f,label) in enumerate(zip(path['cuts'],shot_names)):
    scene.timeline_markers.new(f'{i+1:02d} · {label}',frame=f)
scene.timeline_markers.new('산책 끝',frame=901)
cam_data=bpy.data.cameras.new('08 · 산책 30초')
cam_data.clip_start=.05;cam_data.clip_end=450.;cam_data.display_size=.16
moving=bpy.data.objects.new(cam_data.name,cam_data);lights.objects.link(moving)
for f,v in enumerate(path['samples'],start=1):
    moving.location=(v['x'],-v['z'],v['y'])
    moving.rotation_euler=(math.pi/2+v['pitch'],0,v['yaw'])
    cam_data.lens=cam_data.sensor_width/(2*(16/9)*math.tan(math.radians(v['fov'])/2))
    moving.keyframe_insert(data_path='location',frame=f)
    moving.keyframe_insert(data_path='rotation_euler',frame=f)
    cam_data.keyframe_insert(data_path='lens',frame=f)
for owner in [moving,cam_data]:
    action=owner.animation_data.action
    try: curves=action.fcurves
    except AttributeError: curves=action.layers[0].strips[0].channelbags[0].fcurves
    for fc in curves:
        for k in fc.keyframe_points:
            k.interpolation='CONSTANT' if round(k.co[0])+1 in path['cuts'] else 'LINEAR'
scene.frame_set(1)
scene.use_nodes=True
nt=scene.node_tree
nt.nodes.clear()
image=place(nt,'CompositorNodeRLayers',-441,40)
bloom=place(nt,'CompositorNodeGlare',-78,40)
bloom.glare_type='FOG_GLOW'
bloom.quality='HIGH'
for key,val in [('Threshold',1.74),('Strength',.217),('Size',.57)]:
    if key in bloom.inputs:bloom.inputs[key].default_value=val
if 'Strength' not in bloom.inputs:bloom.mix=-.87
output=place(nt,'CompositorNodeComposite',278,40)
nt.links.new(image.outputs[0],bloom.inputs[0]);nt.links.new(bloom.outputs[0],output.inputs[0])
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.region_3d.view_perspective='CAMERA'
            space.region_3d.view_camera_zoom=11
            space.overlay.show_overlays=False
            space.shading.type='SOLID'
            space.shading.color_type='VERTEX'
            space.shading.show_cavity=True
            space.shading.cavity_type='WORLD'
            space.shading.show_shadows=True
            space.clip_end=480
            space.clip_start=.035
notes=bpy.data.texts.new('시작하기 · READ ME')
notes.write('유나기역 17:45  /  독립 3D 실습\n\nNumpad 0으로 카메라 전환, F12로 렌더합니다.\n'
            '00에는 고정 카메라 7대, 산책 카메라 1대, 태양과 대기가 있습니다. 컬렉션 01~10은 시설 종류별입니다.\n'
            '색은 각 메시의 Tint 속성, 글자와 사진 재질은 내장 이미지에 들어 있습니다.\n'
            '01 · 역명판에서 시작합니다. 04 · 통과 열차에서는 273프레임에 열차 머리가 보입니다.\n'
            '08 · 산책 30초를 선택하고 뷰포트에서 Ctrl + Numpad 0을 누르면 1~900프레임이 산책 경로입니다.\n'
            '웹판의 베이크와 화면 보정은 Cycles의 광선 추적과 약한 안개로 바꿨습니다.\n'
            '연구 원작 norio / tokyo-platform · 사진 재질 Poly Haven CC0. 전체 출처는 README.md를 참고하세요.')
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active=scene.camera
bpy.context.preferences.filepaths.save_version=0
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'Yunagi.blend'),compress=True)
print('Saved packed station',flush=True)
if '--preview' in ARGS:
    scene.render.resolution_x=1440;scene.render.resolution_y=810
    scene.cycles.samples=24
    scene.render.filepath=str(ROOT/'.work'/'cycles.png')
    bpy.ops.render.render(write_still=True)
