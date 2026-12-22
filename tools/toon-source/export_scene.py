"""Run inside Blender after the Blender Kit build; emit flat-shaded GPU meshes with protected collision anchors."""
import base64,json,pathlib,struct,sys,bpy
here=pathlib.Path(__file__).resolve().parent
root=pathlib.Path(sys.argv[sys.argv.index('--')+1]);dest=pathlib.Path(sys.argv[sys.argv.index('--')+2])
spec=json.loads((here/'stages.json').read_text())
def rgba(o):
 m=o.data.materials[0] if o.data.materials else None
 if not m:return [.4,.4,.5,0]
 c=m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value
 return [round(float(c[i]),4) for i in range(3)]+[.48 if m.name=='trim' else 0.]
def mesh(scene):
 key=scene['key'];p=root/key/'stage.blend';bpy.ops.wm.open_mainfile(filepath=str(p),load_ui=False,use_scripts=False)
 groups={};mass={};total=0
 for o in sorted(bpy.context.scene.objects,key=lambda o:o.name):
  if o.type!='MESH':continue
  g='world'
  if o.name.startswith('tile_'):g='_'.join(o.name.split('_')[:2])
  vs=groups.setdefault(g,[]);m=o.matrix_world;n=m.to_3x3().inverted().transposed();c=rgba(o)
  o.data.calc_loop_triangles()
  for t in o.data.loop_triangles:
   no=(n@t.normal).normalized()
   for j in t.vertices:
    xyz=m@o.data.vertices[j].co
    vs.extend([round(640+100*xyz.x,4),round(720-100*xyz.z,4),round(100*xyz.y,4),no.x,-no.z,no.y,*c])
   total+=1
  if o.name.endswith('_mass'):
   coords=[m@v.co for v in o.data.vertices]
   mass[g]=[round(640+100*min(p.x for p in coords),3),round(640+100*max(p.x for p in coords),3),round(720-100*max(p.z for p in coords),3)]
 expected={f'tile_{i}':tile for i,tile in enumerate(scene.get('tiles',[]))}
 assert mass==expected,(key,mass,expected)
 assert total<4500,total
 return {'id':scene['id'],'key':key,'groups':{k:base64.b64encode(struct.pack('<'+'f'*len(v),*v)).decode() for k,v in groups.items()},'anchors':list(expected.values()),'triangles':total}
result={'format':'godstar-toon-stage/1','blenderKitRevision':'6f3ea7122b70ee825773a204bedf6dda5920d66a','blender':bpy.app.version_string,'stride':10,'stages':[mesh(spec['lobby'])]+[mesh(s) for s in spec['arenas']]}
dest.write_text(json.dumps(result,separators=(',',':'))+'\n')
print([(x['key'],x['triangles'],x['anchors']) for x in result['stages']])
