import bpy as b, math, os, random
from math import *
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
random.seed(11)
mats={}
def mat(name,h,metal=0,glow=0):
 m=b.data.materials.new(name);m.use_nodes=True
 col=tuple((v/255)**2.2 for v in bytes.fromhex(h))+(1,)
 m.diffuse_color=col
 n=m.node_tree.nodes['Principled BSDF'].inputs
 n['Base Color'].default_value=col;n['Metallic'].default_value=metal;n['Roughness'].default_value=.34
 if glow:n['Emission Color'].default_value=col;n['Emission Strength'].default_value=glow
 mats[name]=m
for args in [('peach','ffceb7'),('blush','ff8189'),('berry','be2367'),('silk','db407e'),('floss','ff88bb'),('rose','ff327a'),('shine','ffbbdb'),('cream','fff4df'),('pupil','370e39'),('mouth','591330'),('iris','ff22ad',0,1.3),('light','fffaff',0,2),('jade','59eadc'),('gold','d78a34',.48),('steel','423957',.6),('black','261932',.38),('blue','2deaff',.2,2),('ruby','ff1455',.25,.4),('violet','9056fa'),('lemon','ffbf32',0,.6)]:mat(*args)
def finish(o,k,name):
 o.name=name;o.data.materials.append(mats[k])
 for p in o.data.polygons:p.use_smooth=True
 return o
def mesh(name,v,f,k):
 data=b.data.meshes.new(name);data.from_pydata(v,[],f);data.update();o=b.data.objects.new(name,data);b.context.collection.objects.link(o);return finish(o,k,name)
def orb(k,x,y,z,a,d=None,h=None,tilt=0,name='Pearl',n=16):
 import bmesh
 data=b.data.meshes.new(name);bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=n,v_segments=n//2+1,radius=1);bm.to_mesh(data);bm.free()
 o=b.data.objects.new(name,data);b.context.collection.objects.link(o);o.location=(x,y,z);o.scale=(a,d or a,h or a);o.rotation_euler[1]=tilt
 return finish(o,k,name)
def rod(k,u,v,r,r2=None,name='Joint',n=16):
 a=Vector(u);d=Vector(v)-a
 import bmesh
 data=b.data.meshes.new(name);bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2==None else r2,depth=d.length);bm.to_mesh(data);bm.free()
 o=b.data.objects.new(name,data);b.context.collection.objects.link(o);o.location=a+d/2;o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
 finish(o,k,name)
 for p in o.data.polygons:
  if len(p.vertices)>4:p.use_smooth=False
 return o
def path(k,pts,rs,name='Lock',flat=.72,N=8,steps=4):
 v=[];f=[];P=[Vector(p) for p in pts];P=[P[0]]+P+[P[-1]];R=[rs[0]]+rs+[rs[-1]]
 def at(A,i,t):
  a,d,e,h=A[i:i+4];return d+.5*t*((e-a)+t*((2*a-5*d+4*e-h)+t*(3*(d-e)+h-a)))
 for j in range((len(pts)-1)*steps+1):
  i=min(j//steps,len(pts)-2);t=j/steps-i;q=at(P,i,t);r=max(.001,at(R,i,t));w=(at(P,i,t+.001)-at(P,i,t-.001)).normalized()
  u=w.cross(Vector((0,1,0))).normalized() if not j else (u-w*u.dot(w)).normalized();l=w.cross(u)
  for s in range(N):
   a=s*tau/N;v.append(q+r*(cos(a)*u+sin(a)*l*flat));idx=j*N+s;h=j*N+(s+1)%N
   if j:f.append((idx-N,h-N,h,idx))
 return mesh(name,v,f,k)
def badge(k,x,y,z,r,star=False,name='Charm'):
 v=[];f=[];n=10 if star else 30
 for j,(dep,size) in enumerate([(0,1),(-.18,.94),(-.38,.04),(.04,.03)]):
  for i in range(n):
   t=tau*i/n
   if star:a,d=sin(t)*(1 if i%2==0 else .48),cos(t)*(1 if i%2==0 else .48)
   else:a,d=sin(t)**3,(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))/16
   v.append((x+r*a*size,y+dep*r,z+r*d*size))
   if j:
    h=i+j*n;l=(i+1)%n+j*n
    if j<3:f.append((h-n,h,l,l-n))
    else:f.append((i,(i+1)%n,l,h))
 o=mesh(name,v,f,k)
 b.context.view_layer.objects.active=o;o.select_set(True)
 b.ops.object.mode_set(mode='EDIT');b.ops.mesh.select_all(action='SELECT');b.ops.mesh.normals_make_consistent(inside=False);b.ops.object.mode_set(mode='OBJECT');o.select_set(False)
 return o
def group(name,loc=(0,0,0)):
 b.ops.object.empty_add(type='PLAIN_AXES',location=loc);o=b.context.object;o.name=name;o.empty_display_size=.12;return o
root=group('小芒果er')
def bind(parent):
 for o in list(b.context.scene.objects):
  if o.type=='MESH' and not o.parent:o.parent=parent;o.location-=parent.location
for i in [-1,1]:
 x=i*.205
 rod('peach',(x,0,.27),(x,0,.86),.108,.145)
 rod('cream',(x,0,.16),(x,0,.57),.126,.135)
 rod('rose',(x,0,.51),(x,0,.56),.138)
 orb('black',x,-.055,.15,.164,.228,.144);orb('berry',x,-.065,.105,.171,.236,.07)
 orb('rose',x,-.09,.21,.162,.195,.092);badge('gold',x,-.271,.228,.062,True)
 leg=group('BootL' if i<0 else 'BootR',(x,0,.78));bind(leg);leg.parent=root
mat('Knit','de548a');mat('Cable','ff8eb5');mat('Sage','8eae80');mat('Lace','ffe8ce');mat('Hem','bf456d')
orb('Knit',0,0,1.114,.412,.318,.412,n=32)
for j in range(3):
 v=[];f=[]
 for s in range(10):
  u=s/9
  for l in range(144):
   a=tau*l/144;r=.293+u*(.364-j*.042)+(.013+.031*u)*sin(18*a)
   v.append((r*cos(a),r*.87*sin(a),1.094-.455*u+.064*j+.021*sin(18*a)*u))
   if s:
    h=s*144+l;m=s*144+(l+1)%144;f.append((h-144,h,m,m-144))
 o=mesh('Box pleat',v,f,['Lace','Sage','Knit'][j]);o.modifiers.new('Lining','SOLIDIFY').thickness=.016
for j in range(54):
 a=j*tau/54;r=.605+.045*sin(18*a)
 orb('Cable',r*cos(a),r*.87*sin(a),.796+.02*sin(a*18),.037,.033,.059,n=8)
for i in [-1,1]:
 path('Cable',[(i*.055,-.255,1.396),(i*.032,-.338,1.16),(i*.043,-.374,1.01),(i*.113,-.514,.791)],[.021,.023,.021,.026],'Placket')
 for j in range(8):
  a=j*.206;orb('Sage',i*.357*sin(a),-.318*cos(a),1.325+.082*sin(a),.061,.052,.067,n=10)
 orb('Lace',i*.163,-.237,1.375,.174,.083,.104,i*.32)
 path('Knit',[(i*.304,0,1.263),(i*.488,-.12,1.121),(i*.556,-.311,1.06),(i*.51,-.564,1.112)],[.199,.207,.196,.166],'Knitted sleeve',1,14)
 for j in range(18):
  a=tau*j/18;x=cos(a);z=sin(a)
  path('Cable' if j%3==0 else 'Hem',[(i*.391+.164*x,-.027,1.224+.18*z),(i*.507+.188*x,-.172,1.108+.203*z),(i*.541+.196*x,-.326,1.076+.193*z),(i*.514+.154*x,-.501,1.109+.162*z)],[.004,.01,.009,.005],'Cable knit',1,5,3)
  rod('Cable',(i*.514+.16*x,-.468,1.097+.165*z),(i*.498+.147*x,-.607,1.12+.145*z),.022,.018,n=8)
 rod('Knit',(i*.519,-.465,1.095),(i*.5,-.611,1.12),.168,.15)
 orb('peach',i*.493,-.685,1.113,.135,.114,.119)
 for j in range(4):orb('peach',i*(.417+j*.048),-.768,1.107,.038,.061,.071,n=12)
 orb('peach',i*.416,-.712,1.188,.065,.067,.049)
for j in range(4):orb('gold',0,-.341-.028*j,1.262-.115*j,.034,.019,.034)
bind(root)
rod('peach',(0,0,1.254),(0,0,1.775),.161,.187)
for i in range(14):
 a=i*tau/14;orb('cream',.232*cos(a),.207*sin(a),1.403,.094,.082,.079)
mat('Wine','73133f');mat('Plum','a1175d');mat('Petal','d33380');mat('Ribbon','f562a2');mat('Glint','ffa4cf',.14,.19)
mat('Porcelain','f4aa9d');mat('Lid','bc596d');mat('Socket','872847');mat('Sclera','ffe7f7');mat('IrisEdge','b813c4',0,.5);mat('IrisCore','fa47fd',0,1.7);mat('Lens','ffbaff',0,2.3);mat('Ink','230c22');mat('Velvet','370921');mat('Tongue','ed5376');mat('Enamel','fff6f4')
# Sculpt horizontal facial sections with recessed orbits and cavity
rows=[(-135,5,.411,.004),(-130,36,.483,.058),(-118,75,.542,.119),(-103,98,.595,.182),(-85,118,.639,.27),(-64,137,.671,.353),(-37,150,.684,.41),(0,159,.696,.446),(43,171,.682,.47),(85,179,.665,.51),(138,181,.636,.52),(196,166,.557,.51),(245,123,.43,.39),(278,48,.25,.21),(280,4,.172,.082)]
def face(x,z):
 for q in range(len(rows)-1):
  a=rows[q];bb=rows[q+1]
  if a[0]<=z<=bb[0]:break
 r,front,depth=[a[t]+(bb[t]-a[t])*(z-a[0])/(bb[0]-a[0]) for t in range(1,4)]
 def G(u,v,w,h):return exp(-((abs(x)-u)/w)**2-((z-v)/h)**2)
 y=-front+depth*(1-sqrt(max(0,1-(x/r)**2)))
 y+=.152*G(74,0,50,38)-.048*G(91,-39,42,27)-.062*G(0,-32,14,12)-.025*G(0,-17,15,27)-.024*G(71,39,47,15)
 return (x*.00386,y,2.002+z*.00386)
v=[];f=[];N=96
for j in range(101):
 z=-135+415*j/100
 for q in range(len(rows)-1):
  a=rows[q];bb=rows[q+1]
  if a[0]<=z<=bb[0]:break
 r=a[1]+(bb[1]-a[1])*(z-a[0])/(bb[0]-a[0])
 for l in range(N+1):
  x=r*sin(-pi/2+pi*l/N);X,y,Z=face(x,z)
  m=((abs(x)/55)**2.35+(abs(z+82)/33)**2.65)
  if m<1.15:y+=.182*min(1,(1.15-m)*3.6)
  v.append((X,y,Z));h=j*(N+1)+l
  if j and l:f.append((h-N-2,h-N-1,h,h-1))
o=mesh('SculptedFace',v,f,'Porcelain')
sub=o.modifiers.new('Facial continuity','SUBSURF');sub.levels=1;sub.render_levels=1
def loop(k,x,y,z,r,w,name):
 b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=w,major_segments=40,minor_segments=6,location=(x,y,z),rotation=(pi/2,0,0));return finish(b.context.object,k,name)
for i in [-1,1]:
 before=set(b.data.objects);x=i*.275
 orb('Socket',x,-.554,1.997,.206,.103,.168,name='Orbital rim',n=32)
 orb('Sclera',x,-.567,1.994,.193,.149,.153,name='Eye globe',n=36)
 orb('IrisEdge',x,-.692,1.997,.115,.042,.124,name='Iris',n=32)
 orb('IrisCore',x,-.706,1.996,.103,.037,.11,name='Iris bloom',n=32)
 for r,y,w,k in [(.093,-.723,.005,'Lens'),(.075,-.733,.007,'IrisEdge'),(.047,-.741,.005,'Lens')]:loop(k,x,y,1.997,r,w,'Concentric iris')
 for j in range(16):
  a=j*pi/8;rod('Lens' if j%2 else 'IrisEdge',(x+.062*sin(a),-.738,1.997+.062*cos(a)),(x+.092*sin(a),-.728,1.997+.092*cos(a)),.003,n=6)
 orb('IrisEdge',x,-.741,1.997,.039,.01,.042,name='Pupil');orb('light',x,-.752,1.997,.018)
 orb('light',x-.053,-.749,2.062,.018,.008,.014);orb('light',x+.059,-.745,1.953,.008)
 for elem in set(b.data.objects)-before:
  elem.location.y+=.033;elem.location.z-=.012
  elem['orbital']=i
 pts=[(i*.078,-.68,2.035),(i*.164,-.679,2.089),(i*.309,-.628,2.133),(i*.433,-.543,2.097),(i*.487,-.475,2.023)]
 path('Ink',pts,[.004,.017,.026,.022,.006],'Upper lashes',1,10)
 path('Lid',[(a,bb+.012,c+.028) for a,bb,c in pts],[0,.009,.014,.011,0],'Lid fold')
 for j in range(4):
  a,bb,c=pts[2+j//2];d=.044*(j%2)
  path('Ink',[(a+i*d,bb,c),(a+i*(d+.042),bb-.012,c+.016),(a+i*(d+.072),bb-.016,c+.055-j*.012)],[.013,.009,0],'Lash',1,6)
 path('berry',[(i*.025,-.692,2.12),(i*.092,-.697,2.135),(i*.282,-.657,2.224),(i*.417,-.556,2.257)],[.007,.021,.015,0],'Brow')
 path('Lid',[(i*.134,-.657,1.897),(i*.29,-.643,1.842),(i*.423,-.575,1.879),(i*.478,-.53,1.94)],[0,.008,.009,0],'Lower lid')
 for j in range(6):
  a,bb,c=face(i*(82+j*6),-49+4*sin(j));rod('blush',(a,bb-.005,c),(a+i*.017,bb-.003,c+.029),.004,.002,n=6)
 for j in range(3):
  a,bb,c=face(i*(95+j*10),-42+5*sin(j));orb('cream',a,bb-.008,c,.007,n=8)
orb('cream',0,-.768,1.888,.015,.005,.008)
# recessed mouth, upper arch, lower lip and four fangs
orb('Velvet',0,-.525,1.688,.222,.072,.144,name='Oral cavity',n=36)
path('Enamel',[(-.18,-.604,1.758),(-.11,-.628,1.761),(0,-.641,1.747),(.11,-.628,1.761),(.18,-.604,1.758)],[.009,.023,.021,.023,.009],'Smile',1,10)
orb('Tongue',0,-.589,1.604,.133,.034,.043,name='Tongue',n=24)
path('Lid',[(-.191,-.578,1.633),(-.105,-.597,1.565),(0,-.596,1.546),(.105,-.597,1.565),(.191,-.578,1.633)],[0,.009,.012,.009,0],'Lip')
for i in [-1,1]:
 path('Enamel',[(i*.14,-.617,1.775),(i*.135,-.633,1.748),(i*.12,-.639,1.699)],[.019,.025,.002],'Canine',1,12)
 rod('Enamel',(i*.121,-.595,1.591),(i*.111,-.608,1.631),.017,.001)
# Swept layered fringe 
for j in range(-6,7):
 x=.102*j;a=abs(j)/6;z=2.119+.141*a+.044*sin(j*2.4);y=-.738+.285*a*a
 pts=[(.066+x*.13,-.061,3.213),(.092+x*.545,-.445+.079*a,3.011),(.12+x*.849,y+.109,2.707),(.054+x,y,2.404+.072*a),(x-.013,y-.024,z+.094),(x-.09,y-.052,z)]
 path(['Petal','Ribbon','Petal'][j%3],pts,[.035,.127,.13,.103,.055,0],'Fringe',.78,12,6)
 for h in range(4):
  v=(h-1.5)*.033
  path(['Plum','Ribbon','Glint','Petal'][h],[(a+v,bb-d,c+.011) for (a,bb,c),d in zip(pts,[.03,.085,.097,.078,.042,.004])],[.002,.008,.006,.004,.002,0],'Silk strand',.74,5)
for x,y,z,r in [(.513,-.659,2.57,.193),(.617,-.593,2.221,.087)]:
 for l in range(2):
  for j in range(6):
   a=tau*j/6+.37*l;u=r*(.72-.31*l);orb(['jade','steel','jade','gold','steel','jade'][j] if l==0 else 'rose',x+u*sin(a),y-.055*l,z+u*cos(a),u*.45,.031,u*.657,a,'Flower petal')
 orb('gold',x,y-.101,z,.22*r)
orb('Wine',0,.102,2.348,.788,.737,.835,n=40)
orb('Porcelain',0,-.14,1.98,.569,.33,.451,n=28)
for i in [-1,1]:
 orb('blush',i*.572,-.215,1.79,.115,.085,.136)
 rod('gold',(i*.594,-.25,1.746),(i*.632,-.312,1.576),.012)
 badge('gold',i*.636,-.326,1.534,.102,True)
 rod('gold',(i*.318,-.124,3.048),(i*.476,-.176,3.386),.012)
 badge('ruby',i*.48,-.187,3.407,.149);orb('shine',i*.479-.066,-.227,3.47,.029,.013,.012,-.56)
head=group('Head',(0,0,1.53));bind(head);head.parent=root
mat('Sakura','ea468a');mat('ShellPink','f05194');mat('Azalea','d9367a');mat('ShadowPink','b12964')
def lock(name,k,pts,width,thick):
 v=[];f=[];N=10;P=[Vector(p) for p in pts];P=[P[0]]+P+[P[-1]]
 R=[width[0]]+width+[width[-1]]
 def at(A,i,t):
  a,d,e,h=A[i:i+4];return d+.5*t*((e-a)+t*((2*a-5*d+4*e-h)+t*(3*(d-e)+h-a)))
 for j in range((len(pts)-1)*4+1):
  i=min(j//4,len(pts)-2);t=j/4-i;q=at(P,i,t);r=max(.0006,at(R,i,t))
  tangent=(at(P,i,t+.001)-at(P,i,t-.001)).normalized()
  side=Vector((cos(angle),-sin(angle),0));side=(side-tangent*side.dot(tangent)).normalized()
  out=tangent.cross(side)
  for s in range(N):
   a=s*tau/N;v.append(q+r*(cos(a)*side+thick*sin(a)*out));idx=j*N+s;h=j*N+(s+1)%N
   if j:f.append((idx-N,h-N,h,idx))
 return mesh(name,v,f,k)
for j in range(39):
 angle=(j-19)*.109
 x=sin(angle);y=cos(angle);side=abs(angle)/2.071
 tip=1.11+.19*side+.068*sin(j*2.56)+.034*cos(4*j)
 if side>.91:tip+=.32*(side-.91)/.09
 pts=[(.05+.03*x,.028+.045*y,3.204),(.394*x,.077+.391*y,3.132),(.665*x,.082+.659*y,2.881),(.79*x,.074+.77*y,2.523),(.815*x,.051+.792*y,2.09),(.787*x,.048+.757*y,1.841),(.766*x,.028+.71*y,(1.84+tip)/2),(.799*x+.029*sin(j),.674*y-.023,tip+.074),(.76*x+.046*sin(j),.616*y-.063,tip)]
 w=.083+.008*cos(j);tag='Tress%02d'%j
 lock(tag+'Layer',['Sakura','Petal','ShellPink','Sakura','Azalea'][j%5],pts,[.016,.049,.076,.087,w,.081,.074,.042,.001],.57)
 for l in [-1,1]:
  fine=[]
  for n,(u,v,z) in enumerate(pts):
   d=[.006,.025,.04,.047,.047,.045,.039,.021,0][n];o=l*d*.55+.007*sin(n+j)
   fine.append((u+x*d+y*o,v+y*d-x*o,z+(.013 if n<3 else 0)))
  lock(tag+'Fiber',['Glint','Ribbon','Petal','Ribbon'][int(j+l)%4],fine,[.001,.004,.006,.004,.005,.004,.003,.002,.0004],.62)
 if j%3==0:
  thin=[(u+x*.07*sin(n*pi/8),v+y*.07*sin(n*pi/8),z-.033*n/8) for n,(u,v,z) in enumerate(pts)]
  lock(tag+'Loose','Ribbon',thin,[.001,.003,.006,.008,.007,.005,.005,.003,.0006],.76)
tail=group('CascadeHair',(0,0,1.53));bind(tail);tail.parent=root
mat('Obsidian','1d1831',.73);mat('Gunmetal','453a58',.72);mat('Edge','a07294',.78);mat('Barrel','333158',.8);mat('Brass','ce8d4b',.72);mat('Neon','ff2375',.38,.32)
def tube(k,a,d,r,x=0,z=1.056):rod(k,(x,-a,z),(x,-d,z),r,n=24)
tube('Obsidian',.486,1.646,.344)
for j in range(28):
 a=j*tau/28;x=.345*cos(a);z=1.056+.345*sin(a)
 tube('Gunmetal',.511,1.642,.026,x,z)
 for u in [.575,1.466]:tube('Edge',u,u+.05,.014,x*1.1,1.056+(z-1.056)*1.1)
for j in [.51,.616,.824,1.318,1.446,1.553]:
 tube('Gunmetal',j,j+.084,.383);tube('Edge',j+.06,j+.075,.388);tube('Obsidian',j+.013,j+.027,.39)
for i in [-1,1]:
 rod('Obsidian',(i*.28,-.72,1.123),(i*.58,-.72,1.123),.046)
 rod('Gunmetal',(i*.192,-.858,1.297),(i*.192,-.974,1.536),.03)
 for k,x,r in [('Edge',.369,.229),('Obsidian',.381,.207),('Neon',.432,.157),('ruby',.468,.132)]:
  o=badge(k,0,0,0,r)
  o.rotation_euler[2]=i*pi/2;o.location=(i*x,-1.078,1.076)
rod('Obsidian',(-.248,-.974,1.536),(.248,-.974,1.536),.043)
for i in [-1,1]:
 for j in range(10):
  a=j*.278;x=i*(.261+.151*sin(a));z=.854-.728*sin(a*.67)
  tube('Obsidian',.93,.99,.056,x,z);tube('Brass',.887,1.153,.044,x,z);tube('Gunmetal',.946,1.06,.05,x,z);tube('Neon',1.124,1.143,.047,x,z)
  rod('Brass',(x,-1.153,z),(x,-1.208,z),.043,.008,n=10)
bind(root)
tube('Obsidian',1.523,2.612,.152)
for i in range(6):
 a=tau*i/6;x=.264*cos(a);z=1.056+.264*sin(a)
 for k,u,v,r in [('Barrel',1.54,2.731,.109),('Gunmetal',1.651,1.92,.12),('blue',1.92,1.951,.113),('Obsidian',2.43,2.61,.113),('Gunmetal',2.678,2.761,.116),('Edge',2.744,2.777,.11),('Obsidian',2.778,2.781,.093),('blue',2.782,2.784,.072),('black',2.785,2.787,.06)]:tube(k,u,v,r,x,z)
for j in [1.729,2.289]:
 tube('Obsidian',j,j+.162,.41);tube('Edge',j,j+.018,.416);tube('Gunmetal',j+.025,j+.119,.421);tube('Edge',j+.122,j+.144,.416)
 for i in range(20):
  a=tau*i/20;tube('Gunmetal',j+.017,j+.14,.023,.418*cos(a),1.056+.418*sin(a))
  tube('Edge',j+.136,j+.161,.013,.418*cos(a),1.056+.418*sin(a))
barrel=group('Rotor',(0,-1.52,1.056));bind(barrel);barrel.parent=root
for j,title in enumerate(['Imp','Wisp','Queen']):
 k=['violet','jade','berry'][j]
 orb(k,0,0,.51,.518,.413,.479,n=12)
 orb('black',0,-.242,.502,.47,.235,.335,n=12)
 for i in [-1,1]:
  orb('lemon' if j!=1 else 'blue',i*.187,-.454,.533,.066,.038,.117,-i*.437,n=8)
  rod('gold' if j==2 else k,(i*.26,0,.741),(i*.472,0,1.16),.147,.005,n=8)
  orb(k,i*.27,-.02,.144,.14,.192,.12,n=8)
  if j!=1:
   path(k,[(i*.376,0,.521),(i*.68,.048,.764),(i*.94,0,.832)],[.076,.17,0],'Wing',.42,6,2)
   rod(k,(i*.59,0,.69),(i*.71,0,.36),.14,.005,n=6)
 if j==2:
  rod('gold',(0,0,.9),(0,0,1.225),.255,.334)
  for i in range(6):
   x=.269*cos(tau*i/6);y=.269*sin(tau*i/6);rod('gold',(x,y,1.18),(x*1.24,y*1.24,1.527),.13,0)
  badge('ruby',0,-.344,1.189,.154)
 else:badge('ruby',0,-.34,.808,.093)
 obj=group(title);bind(obj);obj.location.x=(j-1)*2.2;obj.location.y=3.5
b.ops.object.select_all(action='DESELECT')
for o in b.context.scene.objects:
 if o.type=='MESH':o.select_set(True)
b.ops.object.transform_apply(location=False,rotation=True,scale=True)
for elem in b.context.scene.objects:
 if 'orbital' in elem:
  i=elem['orbital']
  for vertex in elem.data.vertices:
   x,y,z=vertex.co+elem.location
   vertex.co.y+=.026+.29*(i*x-.275)-.32*(y+.641)
   vertex.co.x-=i*.008
  elem.data.update()
b.ops.object.select_all(action='DESELECT')
for a in b.context.screen.areas:
 if a.type=='VIEW_3D':
  a.spaces.active.shading.color_type='MATERIAL';a.spaces.active.overlay.show_overlays=False;a.spaces.active.overlay.show_overlays=False;a.spaces.active.region_3d.view_distance=6;a.spaces.active.region_3d.view_location=(0,0,1.46);a.spaces.active.region_3d.view_rotation=(.79,.59,0,.16)
b.context.preferences.filepaths.save_version=0

b.ops.export_scene.gltf(filepath=os.path.abspath('actors.glb'),export_format='GLB',export_yup=True)

# A looping preview for Blender. Browser applies its own spring simulation to the rest pose.
scene=b.context.scene
scene.frame_start=1;scene.frame_end=96;scene.render.fps=24
for obj in tail.children:
 if not obj.name.startswith("Tress"):continue
 j=int(obj.name[5:7]);a=(j-19)*.109
 obj.shape_key_add(name='Basis')
 for axis in [0,1]:
  key=obj.shape_key_add(name=['Sway','Lift'][axis]);key.slider_min=-1
  for pt in key.data:
   x,y,z=pt.co;w=min(1,max(0,(.74-z)/1.1))**2
   if axis==0:pt.co.x+=w*(.164+.023*cos(2.56*j));pt.co.y-=.07*w*sin(a)
   else:pt.co.y+=.17*w;pt.co.z+=.063*w
  for frame in range(1,98,3):
   u=tau*(frame-1)/96
   key.value=.79*sin(2*u+.32*a)+.18*sin(4*u+a) if not axis else .46-.44*cos(2*u+.6*a)
   key.keyframe_insert(data_path='value',frame=frame)
scene.frame_set(1)
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('小芒果er.blend'),compress=True)

