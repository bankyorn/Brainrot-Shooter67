"""Timber cross on a stony rise in Blender Cycles, lit from behind by the ring. Transparent, so the ring itself stays live.

usage: python cross.py cross.png 1600 900 14
"""
import bpy,math,sys,time,random
from mathutils import Vector,noise
out,W,H,spp=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
def fbm(p,o=5):
    s=0;a=1
    for i in range(o):s+=a*noise.noise(p);p=p*2.03+Vector((3.1,1.7,9.2));a*=.5
    return s
def mat(name,col,scale,stretch,bump):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree;L=n.links.new;b=n.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.8;b.inputs['Specular IOR Level'].default_value=.3
    g=n.nodes.new('ShaderNodeTexCoord');mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch;L(g.outputs['Object'],mp.inputs[0])
    a=n.nodes.new('ShaderNodeTexNoise');a.inputs['Scale'].default_value=scale;a.inputs['Detail'].default_value=12;a.inputs['Roughness'].default_value=.68;L(mp.outputs[0],a.inputs['Vector'])
    r=n.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.35;r.color_ramp.elements[0].color=(*[c*.3 for c in col],1);r.color_ramp.elements[1].position=.68;r.color_ramp.elements[1].color=(*col,1);L(a.outputs[0],r.inputs[0]);L(r.outputs[0],b.inputs['Base Color'])
    p=n.nodes.new('ShaderNodeBump');p.inputs['Strength'].default_value=bump;p.inputs['Distance'].default_value=.04;L(a.outputs[0],p.inputs['Height']);L(p.outputs[0],b.inputs['Normal']);return m
WOOD=mat('w',(.30,.21,.14),7,(5,5,.55),.9);WOODH=mat('wh',(.30,.21,.14),7,(.55,5,5),.9);ROCK=mat('r',(.26,.24,.21),3,(1,1,1),.9)
def beam(cx,cz,lx,lz,d,m,seed):
    n=90;v=[];f=[];long=max(lx,lz);nl=130;nc=28;horiz=lx>lz;w=min(lx,lz)
    for i in range(nl+1):
        t=i/nl-.5
        for k in range(nc):
            a=k/nc*2*math.pi;c,s=math.cos(a),math.sin(a);q=max(abs(c),abs(s))**.86;u,y=c/q*w/2,s/q*d/2
            e=1+.10*noise.noise(Vector((t*long*1.6,u*4+seed,y*4)))+.05*noise.noise(Vector((t*long*6,a*1.4,seed)));u*=e;y*=e;off=.018*noise.noise(Vector((t*3,seed,0)))
            v.append((cx+t*long,y,cz+u+off) if horiz else (cx+u+off,y,cz+t*long))
    for i in range(nl):
        for k in range(nc):f.append((i*nc+k,i*nc+(k+1)%nc,(i+1)*nc+(k+1)%nc,(i+1)*nc+k))
    f.append(tuple(range(nc))[::-1]);f.append(tuple(nl*nc+k for k in range(nc)))
    me=bpy.data.meshes.new('b');me.from_pydata(v,[],f);me.polygons.foreach_set('use_smooth',[True]*len(f));me.materials.append(m);o=bpy.data.objects.new('b',me);sc.collection.objects.link(o);return o
beam(0,1.55,.21,3.9,.17,WOOD,1);b=beam(0,2.52,1.95,.19,.15,WOODH,5);b.location.y=-.13;b.rotation_euler=(0,math.radians(.8),0)
# rope at the joint
for k in range(5):
    bpy.ops.mesh.primitive_torus_add(major_radius=.165,minor_radius=.013,location=(0,-.07,2.52),rotation=(math.pi/2+.1*k-.2,math.radians(45 if k%2 else -45),0));o=bpy.context.object;o.scale=(1,1.25,1);o.data.materials.append(WOOD)
nx,ny=340,200;v=[];f=[]
for j in range(ny+1):
    for i in range(nx+1):
        x=-7+14*i/nx;y=4-9*j/ny;h=-.12*(abs(x)*.55)**1.55-.05*(y-.5)**2*(1 if y<.5 else .25)+.12*abs(fbm(Vector((x*.9,y*.9,2)),6))+.03*fbm(Vector((x*5,y*5,7)),3)
        v.append((x,y,h-.08))
for j in range(ny):
    for i in range(nx):
        a=j*(nx+1)+i;f.append((a,a+nx+1,a+nx+2,a+1))
me=bpy.data.meshes.new('g');me.from_pydata(v,[],f);me.polygons.foreach_set('use_smooth',[True]*len(f));me.materials.append(ROCK);sc.collection.objects.link(bpy.data.objects.new('g',me))
for k in range(60):
    random.seed(k+9);x,y=random.uniform(-3.6,3.6),random.uniform(-1.8,.8);s=random.uniform(.03,.13)*(1.6 if k<8 else 1);h=-.12*(abs(x)*.55)**1.55-.05*(y-.5)**2*(1 if y<.5 else .25)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=s,location=(x,y,h));o=bpy.context.object
    for q in o.data.vertices:q.co*=1+.55*fbm(q.co/s*.9+Vector((k,0,0)),3)
    o.scale=(1.3,1,.7);o.data.materials.append(ROCK);bpy.ops.object.shade_smooth()
bpy.ops.mesh.primitive_torus_add(major_radius=.95,minor_radius=.05,major_segments=128,location=(0,.75,2.52),rotation=(math.pi/2,0,0));x=bpy.context.object;x.visible_camera=False
k=bpy.data.materials.new('e');k.use_nodes=True;t=k.node_tree;t.nodes.clear();em=t.nodes.new('ShaderNodeEmission');em.inputs[0].default_value=(1,.80,.58,1);em.inputs[1].default_value=95;ou=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(em.outputs[0],ou.inputs[0]);x.data.materials.append(k)
def area(loc,size,e,col,to):
    l=bpy.data.lights.new('L','AREA');l.shape='RECTANGLE';l.size,l.size_y=size;l.energy=e;l.color=col;x=bpy.data.objects.new('L',l);x.location=loc;x.rotation_euler=(Vector(to)-x.location).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(x);x.visible_camera=False
area((4.5,-3.0,4.2),(1.0,1.0),30,(.62,.75,1),(0,0,1.7))
cam=bpy.data.cameras.new('c');cam.lens=50;cam.sensor_width=36;co=bpy.data.objects.new('c',cam);co.location=(-2.15,-11.6,.95);co.rotation_euler=(Vector((-2.15,0,1.72))-co.location).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(co);sc.camera=co
sc.render.engine='CYCLES';cy=sc.cycles;cy.samples=spp;cy.use_denoising=True;cy.max_bounces=4;cy.sample_clamp_indirect=5
sc.render.film_transparent=True;sc.render.resolution_x=W;sc.render.resolution_y=H;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
from bpy_extras.object_utils import world_to_camera_view as w2c
bpy.context.view_layer.update();print('RING',[round(q,4) for q in w2c(sc,co,Vector((0,.75,2.52)))[:2]],[round(q,4) for q in w2c(sc,co,Vector((.95,.75,2.52)))[:2]])
sc.render.filepath=out;t=time.time();bpy.ops.render.render(write_still=True);print('OK',round(time.time()-t,1))
