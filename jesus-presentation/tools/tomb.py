"""Rock-cut tomb in Blender Cycles: limestone wall, a low square door, a millstone-like stone in its channel, a lamp inside.

usage: python tomb.py W H SAMPLES JOBS   JOBS is JSON: [[file, how far the stone has rolled, lamp, daylight, left crop], ...]
the plates: 1600 900 16 [["open.png",1.72,1,1,0],["closed.png",0,1,1,0],["leak.png",0,1,0,0]]
the roll:   1120 630 12 [["f00.png",0,1,1,0.42], ... ["f36.png",1.72,1,1,0.42]]
"""
import json,bpy,math,sys,time,random
from mathutils import Vector,noise
W,H,spp,jobs=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),json.loads(sys.argv[4]);roll,inner,ext=0,1,1
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
def N(*a):return noise.noise(Vector(a))
def fbm(p,o=5):
    s=0;a=1
    for i in range(o):s+=a*noise.noise(p);p=p*2.03+Vector((3.1,1.7,9.2));a*=.5
    return s
def rock(name,col,rough,scale,bump):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree;L=n.links.new;b=n.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=rough;b.inputs['Specular IOR Level'].default_value=.25
    g=n.nodes.new('ShaderNodeNewGeometry');a=n.nodes.new('ShaderNodeTexNoise');a.inputs['Scale'].default_value=scale;a.inputs['Detail'].default_value=12;a.inputs['Roughness'].default_value=.62;L(g.outputs['Position'],a.inputs['Vector'])
    r=n.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.32;r.color_ramp.elements[0].color=(*[c*.45 for c in col],1);r.color_ramp.elements[1].position=.70;r.color_ramp.elements[1].color=(*col,1);L(a.outputs[0],r.inputs[0]);L(r.outputs[0],b.inputs['Base Color'])
    f=n.nodes.new('ShaderNodeTexNoise');f.inputs['Scale'].default_value=scale*7;f.inputs['Detail'].default_value=10;f.inputs['Roughness'].default_value=.7;L(g.outputs['Position'],f.inputs['Vector'])
    v=n.nodes.new('ShaderNodeTexVoronoi');v.feature='DISTANCE_TO_EDGE';v.inputs['Scale'].default_value=scale*2.2;L(g.outputs['Position'],v.inputs['Vector'])
    k=n.nodes.new('ShaderNodeMath');k.operation='MULTIPLY_ADD';L(f.outputs[0],k.inputs[0]);k.inputs[1].default_value=1;mm=n.nodes.new('ShaderNodeMath');mm.operation='MINIMUM';L(v.outputs[0],mm.inputs[0]);mm.inputs[1].default_value=.05;L(mm.outputs[0],k.inputs[2])
    p=n.nodes.new('ShaderNodeBump');p.inputs['Strength'].default_value=bump;p.inputs['Distance'].default_value=.05;L(k.outputs[0],p.inputs['Height']);L(p.outputs[0],b.inputs['Normal']);return m
R=rock('rock',(.36,.31,.25),.92,1.5,.75);D=rock('disc',(.42,.37,.30),.86,2.4,.6)
def mesh(name,v,f,m):
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.polygons.foreach_set('use_smooth',[True]*len(f));me.materials.append(m);o=bpy.data.objects.new(name,me);sc.collection.objects.link(o);return o
# door: x in [-.62,.62], z in [0,1.55]
def inside(x,z):return max(abs(x+.03*N(z*2.2,1,0))-.62,z-(1.52-.10*(x/.62)**2+.03*N(x*3,5,0)))
nx,nz=440,250;v=[];f=[];X0,X1,Z0,Z1=-6,6,-.35,6.4
for j in range(nz+1):
    for i in range(nx+1):
        x=X0+(X1-X0)*i/nx;z=Z0+(Z1-Z0)*j/nz;d=inside(x,z);e=min(1,max(0,d/.5));smooth=.25+.75*min(1,max(0,(abs(x-.9)-2.3)/1.2,(z-2.35)/.8))
        p=Vector((x*.55,z*.55,0));y=-.55*abs(fbm(p,6))*smooth-.10*fbm(p*4,4)*smooth+.02*fbm(p*14,3)
        y-=.25*max(0,z-2.4)*.5+.12*max(0,abs(x)-3)
        y*=(.35+.65*e)
        if d<0:y=min(2.6,-d*60)
        v.append((x,y,z))
for j in range(nz):
    for i in range(nx):
        a=j*(nx+1)+i;f.append((a,a+1,a+nx+2,a+nx+1))
mesh('wall',v,f,R)
# floor with a cut channel for the disc
v=[];f=[];n1,n2=300,150
for j in range(n2+1):
    for i in range(n1+1):
        x=-6+12*i/n1;y=3-8*j/n2;h=.05*fbm(Vector((x*.8,y*.8,4)),5)+.015*fbm(Vector((x*5,y*5,4)),3)
        if -.60<y<-.10:h-=.13
        v.append((x,y,h))
for j in range(n2):
    for i in range(n1):
        a=j*(n1+1)+i;f.append((a,a+n1+1,a+n1+2,a+1))
mesh('floor',v,f,R)
for k in range(46):
    random.seed(k);x,y=random.uniform(-3.4,3.8),random.uniform(-2.6,-.7);s=random.uniform(.015,.07);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=s,location=(x,y,s*.4));o=bpy.context.object
    for q in o.data.vertices:q.co*=1+.5*N(*(q.co/s*1.1+Vector((k,0,0))))
    o.scale=(1.3,1,.65);o.data.materials.append(R);bpy.ops.object.shade_smooth()
# disc
r0,t=.98,.30;seg,rad=220,46;v=[];f=[]
def dv(a,rr,y):
    c,s=math.cos(a),math.sin(a);e=1+.022*fbm(Vector((c*2.2,s*2.2,y*2)),5);bevel=0
    return (c*rr*e,y+.022*fbm(Vector((c*rr*2.4,s*rr*2.4,y*5+3)),5),s*rr*e)
prof=[(r0*i/rad,-t/2) for i in range(1,rad-1)]+[(r0*.985,-t/2+.012),(r0,-t/2+.04),(r0,-t/6),(r0,t/6),(r0,t/2-.04),(r0*.985,t/2-.012)]+[(r0*i/rad,t/2) for i in range(rad-2,0,-1)]
for a in range(seg):
    for rr,y in prof:v.append(dv(a/seg*2*math.pi,rr,y))
m=len(prof)
cf=len(v);v.append((0,-t/2,0));v.append((0,t/2,0))
for a in range(seg):
    b=(a+1)%seg;f.append((cf,a*m,b*m));f.append((cf+1,b*m+m-1,a*m+m-1))
    for i in range(m-1):f.append((a*m+i,a*m+i+1,b*m+i+1,b*m+i))
o=mesh('disc',v,f,D);o.location=(roll,-.36,r0-.10);o.rotation_euler=(math.radians(-1.5),roll/r0,0)
# back chamber glow
def area(loc,size,e,col,to,vis=False):
    l=bpy.data.lights.new('L','AREA');l.shape='RECTANGLE';l.size,l.size_y=size;l.energy=e;l.color=col;x=bpy.data.objects.new('L',l);x.location=loc;x.rotation_euler=(Vector(to)-x.location).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(x);x.visible_camera=vis
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.004,.005,.008,1)
cam=bpy.data.cameras.new('c');cam.lens=38;cam.sensor_width=36;co=bpy.data.objects.new('c',cam);co.location=(-.98,-7.2,1.40);co.rotation_euler=(Vector((-.98,0,1.34))-co.location).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(co);sc.camera=co;cam.shift_x=0
sc.render.engine='CYCLES';cy=sc.cycles;cy.samples=spp;cy.use_denoising=True;cy.max_bounces=5;cy.diffuse_bounces=4;cy.volume_bounces=0;cy.use_adaptive_sampling=True;cy.adaptive_threshold=.05;cy.sample_clamp_indirect=5;sc.render.threads_mode='AUTO'
sc.render.resolution_x=W;sc.render.resolution_y=H;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=0
def lights(inner,ext):
    for x in [x for x in sc.objects if x.type=='LIGHT']:bpy.data.objects.remove(x)
    if inner>0:
        area((0,2.35,.80),(1.05,1.1),1100*inner,(1,.55,.22),(0,-3,.42))
        area((0,1.0,1.36),(.9,1.3),150*inner,(1,.62,.30),(0,1.0,0))
    area((-5.0,-5.5,5.5),(1.6,1.6),230*ext,(.56,.71,1),(1.5,0,.6))
    area((5.5,-2.6,3.4),(.6,2.0),190*ext,(.62,.76,1),(1.4,0,.8))
o=bpy.data.objects['disc'];last=None;sc.render.use_persistent_data=True
for file,roll,inner,ext,cut in jobs:
    if (inner,ext)!=last:lights(inner,ext);last=(inner,ext)
    o.location.x=roll;o.rotation_euler.y=roll/r0+.4
    sc.render.use_border=cut>0;sc.render.use_crop_to_border=cut>0;sc.render.border_min_x=cut;sc.render.border_max_x=1;sc.render.border_min_y=0;sc.render.border_max_y=1
    sc.render.filepath=file;t=time.time();bpy.ops.render.render(write_still=True);print('OK',file,round(time.time()-t,1),flush=True)
