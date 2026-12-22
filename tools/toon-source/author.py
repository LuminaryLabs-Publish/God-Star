"""Build editable stages through the pinned Luminary Blender Kit command runner."""
import json, pathlib, subprocess, sys
here=pathlib.Path(__file__).resolve().parent
kit=pathlib.Path(sys.argv[1]).resolve()
root=kit/'out'/sys.argv[2]
root.mkdir(parents=True,exist_ok=False)
spec=json.loads((here/'stages.json').read_text())
def at(x,y,z):return [(x-640)/100,z/100,(720-y)/100]
def rgb(v):return [int(v[i:i+2],16)/255 for i in (0,2,4)]
def build(scene,proof=False):
 key=scene['key'];out=root/key;out.mkdir()
 a=[];names=[]
 def add(act, name=None, **kw):
  a.append({'action':act,**({'name':name} if name else {}),'params':kw})
 add('scene.reset')
 for name in ('stone','dark','trim','haze'):
  add('material.create',name,base_color=rgb(scene[name])+[1],roughness=.74,metallic=.1 if name=='trim' else 0)
 def obj(kind,name,mat,**kw):
  add(kind,name,**kw);add('material.assign',name,material=mat);names.append(name)
 def box(name,mat,x,y,z,w,h,d,rot=0):
  obj('object.create',name,mat,shape='box',location=at(x,y,z),dimensions=[w/100,d/100,h/100],rotation_degrees=[0,rot,0])
 def col(name,mat,x,y,z,r,h,n=10):
  obj('object.create',name,mat,shape='cylinder',location=at(x,y,z),radius=r/100,depth=h/100,vertices=n)
 def arch(name,mat,x,y,z,w,h,t,d):
  obj('mesh.arch_frame',name,mat,location=at(x,y,z),width=w/100,height=h/100,thickness=t/100,depth=d/100,segments=13)
  add('mesh.recalculate_normals',name)
 if key=='lobby':
  col('world_dais_base','dark',640,566,100,435,56,48)
  col('world_dais_band','trim',640,536,100,417,7,48)
  col('world_dais_top','stone',640,532,100,408,9,48)
  col('world_inlay_center','dark',640,526,100,235,3,32)
  col('world_inlay_mark','trim',640,523,100,110,3,20)
  box('world_foundation_bridge','dark',640,621,426,1130,102,170)
  box('world_foundation_edge','stone',640,572,362,1114,11,38)
  for i,x in enumerate([140,282,998,1140]):
   col('world_lobby_relic'+str(i),'haze',x,498,375,50,184,8)
   col('world_lobby_cap'+str(i),'trim',x,404,375,52,8,8)
   col('world_lobby_foot'+str(i),'stone',x,580,375,63,41,8)
   col('world_lobby_footline'+str(i),'trim',x,559,375,53,4,8)
  arch('world_lobby_arch','haze',640,445,495,460,370,23,29)
 else:
  box('world_bedrock','dark',640,717,575,1400,158,159)
  for j,x in enumerate([118,374,640,906,1162]):
   box('world_foundation_'+str(j),'haze',x,660,498,197,80,118,(j-2)*3)
  for i,(x0,x1,y) in enumerate(scene['tiles']):
   pre='tile_'+str(i)+'_';w=x1-x0; x=(x0+x1)/2;h=52 if i==0 else 29;depth=140 if i==0 else 83
   box(pre+'mass','stone',x,y+h/2,depth/2,w,h,depth)
   box(pre+'collision_lip','trim',x,y+2,7,w,4,14)
   box(pre+'shadow_course','dark',x,y+h-6,7,w-7,7,14)
   box(pre+'rear_inlay','trim',x,y+.8,depth-6,w-16,1.6,8)
   for j in range(max(3,min(10,round(w/94)))):
    xx=x0+(j+.5)*w/max(3,min(10,round(w/94)))
    box(pre+'front_buttress_'+str(j),'dark',xx,y+h*.66,4,15,h*.40,12)
  if key=='sun-court':
   for j in range(4):
    x=150+326*j
    arch('world_sun_arch'+str(j),'haze',x,450,454,225,228,21,35)
    for k in (-1,1): col('world_sun_pedestal'+str(j)+str(k),'dark',x+k*99,578,431,27,43,10)
   for j in range(6):box('world_sun_tier'+str(j),'haze',84+226*j,650,443,178,61,80)
  if key=='azure-spire':
   for j,(x,h) in enumerate([(86,203),(202,156),(328,246),(644,178),(946,232),(1082,164),(1194,220)]):
    z=444+(j%3)*31
    col('world_spire_body'+str(j),'haze',x,610-h/2,z,38,h,7)
    col('world_spire_cap'+str(j),'dark',x,607-h,z,47,20,7)
    box('world_spire_fin'+str(j),'trim',x,583-h,z,7,36,8,7)
   for j,x in enumerate([251,1029]):arch('world_spire_arch'+str(j),'dark',x,520,504,137,183,17,18)
  if key=='blood-gate':
   for j,x in enumerate([132,285,995,1148]):
    box('world_gate_plinth'+str(j),'haze',x,620,470,172,138,104)
    box('world_gate_monolith'+str(j),'dark',x,457,462,61,254,50,(-1 if j<2 else 1)*9)
    box('world_gate_seam'+str(j),'trim',x,477,436,5,136,5,(-1 if j<2 else 1)*9)
   arch('world_gate','haze',640,484,550,462,344,31,62)
 add('studio.create',camera=[9,-13,8],focus=[0,2.7,2.4],ortho_scale=15)
 add('file.save',filename='stage.blend');add('scene.inspect');add('export.glb',filename='stage.glb',objects=names)
 add('render.image',filename='kit-preview.png',width=560,height=315,samples=8,engine='CYCLES',device='CPU')
 job={'version':'1.0','sourceRevision':'Luminary Blender Kit 6f3ea7122b70ee825773a204bedf6dda5920d66a','output_dir':str(out),'commands':a}
 f=out/'build-job.json';f.write_text(json.dumps(job,indent=2)+'\n')
 subprocess.run([sys.executable,str(kit/'blender_kit.py'),'check',str(f)],check=True)
 with (out/'kit.log').open('w') as log:subprocess.run([sys.executable,str(kit/'blender_kit.py'),'run',str(f)],stdout=log,stderr=subprocess.STDOUT,check=True)
 assert (out/'stage.blend').stat().st_size>1000 and (out/'stage.glb').stat().st_size>1000 and (out/'kit-preview.png').stat().st_size>1000
 print('BLENDER KIT',key,len(names),flush=True)
if '--proof' in sys.argv:build(spec['arenas'][0],True)
else:
 for s in [spec['lobby'],*spec['arenas']]:build(s)
