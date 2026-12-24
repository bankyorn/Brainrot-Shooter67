"""Light the relief four ways in Blender Cycles (pip install bpy). Each pass is one lamp on a satin grey surface;
the browser multiplies the photograph by a mix of them.

usage: python light_passes.py WORK      reads WORK/geo.npz, writes WORK/p/{ring,key,left,top}.png
"""
import bpy, math, os, sys, time
import numpy as np
from mathutils import Vector
work = sys.argv[1]; out = os.path.join(work, 'p'); scale, spp = .5, 24
jobs = {
    'ring': [('r', (.02, .12, .20), .30, 20)],
    'key': [('a', (1.7, -.7, 1.1), (.6, 1.2), 26)],
    'left': [('a', (-1.7, -.9, .5), (.6, 1.4), 22)],
    'top': [('a', (.1, -.7, 1.9), (1.0, .6), 24)],
}
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
g=np.load(os.path.join(work,'geo.npz'));Z,A=g['z'],g['a'];st=2;Z2=Z[::st,::st];h,w=Z2.shape;H=1536;W=1312
xs=(np.arange(w)*st/H-W/H/2);ys=(.5-np.arange(h)*st/H)
v=np.stack([np.repeat(xs[None],h,0),-Z2,np.repeat(ys[:,None],w,1)],-1).reshape(-1,3)
idx=np.arange(h*w).reshape(h,w);m=A[::st,::st]>.12
q=np.stack([idx[:-1,:-1],idx[1:,:-1],idx[1:,1:],idx[:-1,1:]],-1)[m[:-1,:-1]&m[1:,1:]&m[1:,:-1]&m[:-1,1:]]
me=bpy.data.meshes.new('b');me.vertices.add(len(v));me.vertices.foreach_set('co',v.ravel().astype(np.float32))
me.loops.add(q.size);me.loops.foreach_set('vertex_index',q.ravel().astype(np.int32));me.polygons.add(len(q))
me.polygons.foreach_set('loop_start',np.arange(0,q.size,4,dtype=np.int32));me.update();me.polygons.foreach_set('use_smooth',np.ones(len(q),bool))
uv=me.uv_layers.new(name='uv');u=np.stack([v[:,0]/(W/H)+.5,v[:,2]+.5],-1)[q.ravel()];uv.data.foreach_set('uv',u.ravel().astype(np.float32))
o=bpy.data.objects.new('b',me);sc.collection.objects.link(o)
mat=bpy.data.materials.new('bronze');mat.use_nodes=True;n=mat.node_tree;b=n.nodes['Principled BSDF']
b.inputs['Base Color'].default_value=(.62,.62,.62,1);b.inputs['Metallic'].default_value=.45;b.inputs['Roughness'].default_value=.40
nz=n.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=9;nz.inputs['Detail'].default_value=8
mr=n.nodes.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=.46;mr.inputs['To Max'].default_value=.56
n.links.new(nz.outputs[0],mr.inputs['Value']);n.links.new(mr.outputs[0],b.inputs['Roughness'])
me.materials.append(mat)
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=1;co=bpy.data.objects.new('c',cam);co.location=(0,-4,0);co.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(co);sc.camera=co
sc.render.engine='CYCLES';cy=sc.cycles;cy.samples=spp;cy.use_denoising=True;cy.max_bounces=4;cy.sample_clamp_indirect=4
sc.render.film_transparent=True;sc.render.resolution_x=round(W*scale);sc.render.resolution_y=round(H*scale);
sc.view_settings.view_transform='Standard';sc.render.image_settings.file_format='PNG'
def aim(ob,to):ob.rotation_euler=(Vector(to)-ob.location).to_track_quat('-Z','Y').to_euler()
def clear():
    for x in [x for x in sc.objects if x.name.startswith('L')]:bpy.data.objects.remove(x)
def area(loc,size,e,col=(1,1,1),to=(0,-.2,.12)):
    l=bpy.data.lights.new('L','AREA');l.shape='RECTANGLE';l.size,l.size_y=size;l.energy=e;l.color=col;x=bpy.data.objects.new('L',l);x.location=loc;sc.collection.objects.link(x);aim(x,to)
def ring(c,r,e,col=(1,1,1),th=.014):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=th,major_segments=96,minor_segments=12,location=c,rotation=(math.pi/2,0,0));x=bpy.context.object;x.name='Lring';x.visible_camera=False
    k=bpy.data.materials.new('e');k.use_nodes=True;t=k.node_tree;t.nodes.clear();em=t.nodes.new('ShaderNodeEmission');em.inputs[0].default_value=(*col,1);em.inputs[1].default_value=e;ou=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(em.outputs[0],ou.inputs[0]);x.data.materials.append(k)
for name,L in jobs.items():
    clear();t=time.time()
    for l in L:
        if l[0]=='a':area(*l[1:])
        else:ring(*l[1:])
    sc.render.filepath=f'{out}/{name}';bpy.ops.render.render(write_still=True);print('OK',name,round(time.time()-t,1),flush=True)
