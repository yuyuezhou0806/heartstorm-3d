import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const $=id=>document.getElementById(id),c=$('arena'),{PI:pi,cos:C,sin:S,hypot:D,random:R,abs:A,min,max}=Math,tau=2*pi,touch=matchMedia('(pointer:coarse)').matches
let mode='home',keys={},stick,held=false,mouse,ac,mute=false,best=0
try{best=Number(localStorage.candy3d)||0}catch{}
function record(){$('record').textContent='★  最高击破  '+String(best).padStart(5,'0')}record()

function tone(f,l=.08,v=.04,end=f,type='sine'){if(!ac||mute)return;let o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+l);a.gain.value=v;a.gain.exponentialRampToValueAtTime(.0001,t+l);o.connect(a).connect(ac.destination);o.start();o.stop(t+l)}
function audio(){ac??=new AudioContext();ac.resume()}
$('sound').onclick=()=>{audio();mute=!mute;$('sound').textContent=mute?'×':'♫';tone(700)}

let scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.1,130),renderer=new T.WebGLRenderer({canvas:c,antialias:true,alpha:false,powerPreference:'high-performance'})
renderer.setPixelRatio(min(devicePixelRatio,1.6));renderer.setClearColor(0x22133e)
scene.fog=new T.FogExp2(0x4a306e,.023)
const V=(...a)=>new T.Vector3(...a),col=k=>new T.Color(k)
function put(o,x=0,y=0,z=0,par=scene){o.position.set(x,y,z);par.add(o);return o}
const sun=put(new T.DirectionalLight(0xffebda,1.72),5,11,7),rim=put(new T.DirectionalLight(0xff78ce,2.1),-3,4,-6)
put(new T.HemisphereLight(0xfff3ff,0xb4a0ff,1.22))
const std=(k,m=.12)=>new T.MeshStandardMaterial({color:k,metalness:m,roughness:.47}),flat=k=>new T.MeshBasicMaterial({color:k}),mesh=(geo,mat,...a)=>put(new T.Mesh(geo,mat),...a)
function texture(n,fn){let b=document.createElement('canvas');b.width=b.height=n;fn(b.getContext('2d'),n);let t=new T.CanvasTexture(b);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const soft=texture(128,g=>{let a=g.createRadialGradient(64,64,0,64,64,64);for(let [s,k] of [[0,1],[.22,.55],[.6,.13],[1,0]])a.addColorStop(s,'rgba(255,255,255,'+k+')');g.fillStyle=a;g.fillRect(0,0,128,128)})
function batch(geo,mat,n,parent=scene){
 let o=put(new T.InstancedMesh(geo,mat,n),0,0,0,parent),tmp=new T.Object3D()
 o.frustumCulled=false;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage)
 o.p=(x,y,z,w,h=w,d=w,ry=0,rz=0,rx=0,color)=>{if(o.count>=n)return;tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.updateMatrix();if(color!==undefined)o.setColorAt(o.count,col(color));o.setMatrixAt(o.count++,tmp.matrix)}
 o.flush=()=>{o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}
 return o
}
let floorTex=texture(1024,(g,n)=>{
 g.fillStyle='#151630';g.fillRect(0,0,n,n)
 for(let x=0;x<n;x+=256)for(let y=0;y<n;y+=256){
 g.fillStyle=['#4a486a','#434664','#434262','#3b405f'][R()*4|0];g.beginPath();g.roundRect(x+2,y+2,252,252,15);g.fill()
 g.strokeStyle='#8382a150';g.lineWidth=3;g.stroke();g.strokeStyle='#25223f75';g.strokeRect(x+13,y+13,230,230)
 for(let j=0;j<4;j++){g.save();g.translate(x+128,y+128);g.rotate(pi*.5*j);g.fillStyle='#a798b7a0';g.beginPath();g.moveTo(95,101);g.lineTo(102,93);g.lineTo(109,101);g.lineTo(102,109);g.fill();g.restore()}
 }
 for(let i=0;i<80000;i++){g.fillStyle=R()<.5?'#0000000c':'#ffffff0b';g.fillRect(R()*n,R()*n,R()*4,2)}
})
floorTex.wrapS=floorTex.wrapT=T.RepeatWrapping;floorTex.repeat.set(9,9)
let floor=mesh(new T.PlaneGeometry(72,72),new T.MeshStandardMaterial({map:floorTex}),0,0,0);floor.rotation.x=-pi/2
let sigil=texture(1024,(g,n)=>{
 g.translate(512,512);g.strokeStyle='#ebbb80';g.fillStyle='#eeb585';g.lineWidth=3
 for(let r of [213,226,370,395,460,475]){g.beginPath();g.arc(0,0,r,0,tau);g.stroke()}
 for(let j=0;j<24;j++){g.rotate(pi/12);g.beginPath();g.moveTo(0,228);g.quadraticCurveTo(-92,300,0,370);g.quadraticCurveTo(92,300,0,228);g.stroke();g.font='48px serif';g.textAlign='center';g.fillText(j%3?'✦':'♥',0,445)}
 g.font='270px serif';g.fillText('♥',0,94)
})
for(let x of [-22,0,22])for(let z of [-22,0,22]){
 let o=mesh(new T.PlaneGeometry(13,13),new T.MeshBasicMaterial({map:sigil,transparent:true,opacity:.53,depthWrite:false}),x,.008,z);o.rotation.x=-pi/2
}
const cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),disc=new T.PlaneGeometry().rotateX(-pi/2),orb=new T.SphereGeometry(.5,10,8)
const shine=new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
const wall=batch(cube,std(0x383154),200),gilt=batch(cube,std(0xefab57,.45),350),shrubs=batch(new T.IcosahedronGeometry(.5,0),std(0xffffff),1300),lamps=batch(gem,flat(0xff79c0),100),light=batch(disc,shine,250)
for(let j=0;j<4;j++)for(let i=-6;i<=6;i++){
 let u=C(j*pi/2),v=S(j*pi/2),x=31*u+i*5*v,z=31*v-i*5*u
 wall.p(x,.38,z,1,.8,5,j*pi/2);wall.p(x,1,z,1.32,2,1.32);gilt.p(x,2.05,z,1.42,.14,1.42);gilt.p(x,1.76,z,1.34,.1,1.34);gilt.p(x,.81,z,1,.06,5,j*pi/2)
 lamps.p(x,2.77,z,.49,.74,.49);light.p(x,.03,z,10,1,10,0,0,0,0xff4789)
 for(let l=0;l<17;l++)shrubs.p(x+u*R()*3+v*R()*5,R()*1.3,z+v*R()*3-u*R()*5,1+R()*2,2,2,R(),0,0,[0x662458,0x37295a,0x8f3265][l%3])
}
let flowers=batch(gem,std(0xffffff),2100)
for(let j=0;j<36;j++){
 let a=tau*j/36,r=j%2?26:15,x=r*C(a),z=r*S(a)
 for(let l=0;l<26;l++){let u=x+R()*2-1,v=z+R()*2-1;flowers.p(u,.16,v,.13,.13+R()*.36,.14,0,R()-.5,0,l%4?0x378885:0xff4c95)}
 light.p(x,.015,z,4,1,4,0,0,0,0x532246)
}
for(let i=0;i<950;i++)flowers.p(R()*60-30,.023,R()*60-30,.04,.016,.09,R()*6,0,0,i%2?0xf97cae:0xffcd9f)
for(let o of [wall,gilt,shrubs,lamps,light,flowers])o.flush()
let hero,head,hair,boots,rotor,foes=[],viewAngle=.55,viewZoom=5.5
const shadow=batch(disc,new T.MeshBasicMaterial({map:soft,color:0x09011b,transparent:true,opacity:.96,depthWrite:false}),500)
const aura=batch(disc,shine,1200),gems=batch(gem,flat(0x6bfff6),700),trails=batch(cube,flat(0xe4ffff),800),spark=batch(gem,flat(0xffffff),1600),rings=batch(new T.RingGeometry(.97,1,64).rotateX(-pi/2),new T.MeshBasicMaterial({color:0xff83bc,transparent:true,opacity:.7}),40)
const muzzle=put(new T.PointLight(0x3bdcff,0,4))
renderer.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-3,right:3,top:4,bottom:-3,near:1,far:24});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.014;sun.shadow.bias=-.00028;floor.receiveShadow=true
let data=Uint8Array.from(atob('MODEL'),q=>q.charCodeAt(0))
new GLTFLoader().parse(data.buffer,'',({scene:s})=>{
 hero=s.children.find(o=>o.getObjectByName('Head'));scene.add(hero);head=hero.getObjectByName('Head');hair=hero.getObjectByName('CascadeHair');boots=['BootL','BootR'].map(n=>hero.getObjectByName(n));rotor=hero.getObjectByName('Rotor')
for(let group of [hero,head,hair,rotor,...boots]){
 let parts=new Map()
 for(let o of [...group.children])if(o.isMesh){
 let list=parts.get(o.material)||[];o.updateMatrix();let geo=o.geometry.clone();geo.deleteAttribute("uv");geo.applyMatrix4(o.matrix);if(group===hair){const id=Number(o.name.slice(5,7));geo.setAttribute('tress',new T.BufferAttribute(new Uint8Array(geo.attributes.position.count).fill(id),1))}list.push(geo);parts.set(o.material,list);group.remove(o)}
 for(let [m,geos] of parts){let o=new T.Mesh(mergeGeometries(geos),m);o.castShadow=o.receiveShadow=true;group.add(o)}
}
 prepareHair();for(let name of ['Imp','Wisp','Queen']){
 let l=s.getObjectByName(name),arr=[]
 l.updateMatrixWorld(true)
 l.traverse(o=>{if(!o.isMesh)return
 let a=o.geometry.toNonIndexed();a.applyMatrix4(o.matrix);for(let k of Object.keys(a.attributes))if(k!=='normal'&&k!=='position')a.deleteAttribute(k)
 let rgb=o.material.color.clone().add(o.material.emissive),v=new Float32Array(a.attributes.position.count*3)
 for(let i=0;i<v.length;i+=3)rgb.toArray(v,i)
 a.setAttribute('color',new T.BufferAttribute(v,3));arr.push(a)})
 let merged=mergeGeometries(arr);foes.push(batch(merged,new T.MeshStandardMaterial({vertexColors:true}),220))
 }
 $('start').disabled=$('viewer').disabled=false;$('start').textContent='▶  开始战斗'
},e=>{console.error(e);$('start').textContent='加载失败'})

// Secondary motion in character-local space, with separate springs for mid-lengths and ends.
const locks=Array.from({length:39},(_,i)=>({a:(i-19)*.109,k:118+28*C(2.56*i),mid:V(),tip:V(),vm:V(),vt:V()}))
let lastYaw,lastMode
function prepareHair(){
 for(let o of hair.children){
  let pos=o.geometry.attributes.position
  o.rest=pos.array.slice();pos.setUsage(T.DynamicDrawUsage);o.frustumCulled=false
 }
}
function spring(q,v,x,y,z,k,h){
 let damp=1.47*Math.sqrt(k)
 v.x+=((x-q.x)*k-v.x*damp)*h;v.y+=((y-q.y)*k-v.y*damp)*h;v.z+=((z-q.z)*k-v.z*damp)*h
 q.addScaledVector(v,h)
}
function sway(dt,t,view,run){
 let yaw=hero.rotation.y,d=yaw-(lastYaw??yaw),turn=Math.tanh(Math.atan2(S(d),C(d))/max(.001,dt)*.13)
 if(lastMode!==view){for(let l of locks)for(let v of [l.mid,l.tip,l.vm,l.vt])v.set(0,0,0);turn=0}
 lastMode=view;lastYaw=yaw
 let stride=view?0:p.dash>1.29?.37:run?.175:0,dir=view?0:p.dir-yaw
 let n=max(1,Math.ceil(dt*120)),h=dt/n
 for(let l of locks){
  let a=l.a,s=S(a),c=C(a),wave=.023*S(t*2.6+a*2)+.011*S(4.3*t-a*4)+(run?.065*S(step*.63+a):0)
  let dx=turn*.26*c+wave-stride*S(dir),dz=turn*.26*s-stride*C(dir)
  let inward=min(0,dx*s-dz*c)
  dx-=s*inward*.84;dz+=c*inward*.84
  for(let j=0;j<n;j++){
   spring(l.mid,l.vm,dx,.02+stride*.28,dz,l.k*1.9,h)
   spring(l.tip,l.vt,l.mid.x*1.09+.02*C(3*t+a*3),l.mid.y+.4*(dx*dx+dz*dz),l.mid.z*1.09+.018*S(3*t+a),l.k,h)
  }
 }
 head.updateMatrix();let e=head.matrix.elements
 for(let o of hair.children){
  let pos=o.geometry.attributes.position,u=o.rest,v=pos.array,ids=o.geometry.attributes.tress.array
  for(let i=0,j=0;i<u.length;i+=3,j++){
   let x=u[i],y=u[i+1],z=u[i+2],l=locks[ids[j]],w=max(0,min(1,(.74-y)/1.1)),b=w*w,m=2*w*(1-w),root=1-.83*b*(3-2*w)
   v[i]=x+root*((e[0]-1)*x+e[4]*y+e[8]*z)+l.mid.x*m+l.tip.x*b
   v[i+1]=y+root*(e[1]*x+(e[5]-1)*y+e[9]*z)+l.mid.y*m+l.tip.y*b
   v[i+2]=z+root*(e[2]*x+e[6]*y+(e[10]-1)*z)+l.mid.z*m+l.tip.z*b
  }
  pos.needsUpdate=true
 }
}

let p,en,bul,loot,fx,time,kills,boss,won,angle,walk,step,shake,stage,magnet,notice,until,viewT=0
function state(m){
 mode=m;keys={};stick=null;held=false
 $('intro').hidden=m!=='home';$('hud').hidden=$('pause').hidden=m!=='play';$('show').hidden=m!=='view';$('dash').hidden=m!=='play'||!touch;$('overlay').hidden=!['pause','upgrade','end'].includes(m)
}
function menu(m,title,d,opts){state(m);$('heading').textContent=title;$('desc').textContent=d;$('choices').replaceChildren();for(let [s,cb] of opts){let el=document.createElement('button');if(m==='upgrade')el.className='upgrade';el.innerHTML=s;el.onclick=cb;$('choices').append(el)}}
function pause(){if(mode==='play')menu('pause','战斗暂停','收集青色晶石升级，撑到两分钟后击败女王。',[['继续战斗',()=>state('play')],['重新开始',start],['返回标题',home]]);else if(mode==='pause')state('play');else if(mode==='view')home()}
function home(){if(gray)$('gray').click();state('home')}
$('pause').onclick=pause;onblur=()=>{if(mode==='play')pause()}
$('back').onclick=home
$('viewer').onclick=()=>{viewAngle=-.77;viewZoom=6.3;state('view')}
function note(s,t=2){notice=s;until=time+t}
const clamp=x=>max(-29.6,min(29.6,x)),dist=(a,b)=>D(a.x-b.x,a.z-b.z),aim=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
function move(o,a,v){o.x+=S(a)*v;o.z+=C(a)*v}
function start(){audio();state('play')
 p={x:0,z:0,hp:8,max:8,xp:0,lv:1,need:7,inv:0,cd:0,dash:0,dir:0,rate:.112,damage:2,n:1,speed:7,pierce:0,range:4,orbit:0,pulse:0,blast:0,chain:0}
 en=[];bul=[];loot=[];fx=[];time=kills=angle=walk=step=shake=stage=magnet=0;boss=null;won=false
 for(let i=0;i<19;i++)spawn(i*tau/19,8+R()*7,0)
 note('拾取晶石升级　·　生存 2 分钟，击败女王',3.3)
}
$('start').onclick=start
function finish(){best=max(kills,best);try{localStorage.candy3d=best}catch{}record();tone(won?520:220,.83,.15,won?1200:38);menu('end',won?'女王已击破':'战斗结束',clock()+'　·　等级 '+p.lv+'　·　击破 '+kills,[['再来一局',start],['返回标题',home]])}
function dash(){if(mode==='play'&&p.dash<=0){p.dash=1.45;p.inv=.39;if(!walk)p.dir=angle;tone(880,.16,.08,165)}}
$('dash').onpointerdown=dash
onkeydown=e=>{keys[e.code]=1;if(!e.repeat){if(e.code==='Escape'||e.code==='KeyP')pause();if(e.code==='Space'){e.preventDefault();dash()}}}
onkeyup=e=>keys[e.code]=0
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);stick={x:e.clientX,y:e.clientY,u:0,v:0,id:e.pointerId}}
c.onpointermove=e=>{if(stick?.id===e.pointerId){if(mode==='view'){viewAngle+=(e.clientX-stick.x)*.012;stick.x=e.clientX}else{stick.u=e.clientX-stick.x;stick.v=e.clientY-stick.y}}}
c.onpointercancel=c.onpointerup=e=>{stick=null}
c.onwheel=e=>{if(mode==='view')viewZoom=max(3.1,min(9,viewZoom+e.deltaY*.004))}
function upgrade(){
 p.xp-=p.need;p.lv++;p.need=5+p.lv*p.lv;p.hp=min(p.max,p.hp+1);tone(550,.42,.095,1250)
 let list=[
 ['✦','多重弹幕','额外发射一束子弹',()=>p.n++,p.n<6],
 ['➷','钨芯弹','子弹多穿透 1 个目标',()=>p.pierce++,p.pierce<5],
 ['♦','高爆弹头','每发伤害增加 2',()=>p.damage+=2,true],
 ['ϟ','枪管过载','射速提升 25%',()=>p.rate/=1.25,p.rate>.041],
 ['♥','爱心卫星','增加一颗环绕攻击的卫星',()=>p.orbit++,p.orbit<6],
 ['◎','脉冲力场','周期性震退并伤害附近敌人',()=>p.pulse++,p.pulse<5],
 ['✚','甜心补给','生命上限 +2，额外回复 3 点',()=>{p.max+=2;p.hp=min(p.max,p.hp+3)},p.max<16],
 ['✧','引力靴','吸取范围 +2，移速 +12%',()=>{p.range+=2;p.speed*=1.12},p.range<10],
 ['↯','连锁雷击','命中时有概率电击附近敌人',()=>p.chain++,p.chain<4]
 ].filter(t=>t[4]),opts=[]
 while(opts.length<3&&list.length){let [icon,title,d,cb]=list.splice(R()*list.length|0,1)[0];opts.push(['<strong>'+icon+'</strong>'+title+'<small>'+d+'</small>',()=>{cb();state('play');p.inv=.65}])}
 menu('upgrade','等级 '+p.lv,'选择强化　·　生命回复 1 点',opts)
}
function spawn(a,r,type){
 let x=p.x+S(a)*r,z=p.z+C(a)*r;if(A(x)>30)x=p.x-S(a)*r;if(A(z)>30)z=p.z-C(a)*r
 let hp=type===2?4300:type===1?7+Math.floor(time/8):2+Math.floor(time/11)
 let e={x,z,type,hp,max:hp,r:[.58,.79,1.95][type],v:[1.65+time*.012+R()*.73,1.57,2.36][type],cd:1+R()*2,hit:0,burn:0,id:R()*tau}
 if(type===2)boss=e;en.push(e)
}
function burst(o,k,n){for(let i=0;i<n;i++)fx.push({x:o.x,z:o.z,y:.6,a:R()*tau,v:2+R()*6,life:.19+R()*.26,k})}
function damage(e,d){
 if(e.hp<=0)return;e.hp-=d;e.hit=.08
 if(e.hp<=0){kills++;burst(e,e.type===1?0x75ffdd:0xff438b,7);if(e===boss)won=true
 loot.push({x:e.x,z:e.z,xp:e.type===1?3:1});if(loot.length>500){let o=loot.shift();loot[0].xp+=o.xp}
 if(kills%45===0){magnet=2.8;note('全场吸附',1.2)}
 }}
function hurt(){if(p.inv>0)return;p.inv=1;p.hp--;shake=.36;burst(p,0xff1151,18);tone(190,.21,.13,47,'triangle')}
function satellite(i){let a=time*3.5+tau*i/p.orbit;return {x:p.x+S(a)*3.35,z:p.z+C(a)*3.35}}
function tick(dt){
 time+=dt;p.inv-=dt;p.dash-=dt;p.cd-=dt;shake=max(0,shake-2*dt);magnet-=dt
 let u=stick?stick.u:+!!(keys.KeyD||keys.ArrowRight)-!!(keys.KeyA||keys.ArrowLeft),v=stick?stick.v:+!!(keys.KeyS||keys.ArrowDown)-!!(keys.KeyW||keys.ArrowUp)
 walk=+(D(u,v)>(stick?5:0));if(p.dash>1.29){move(p,p.dir,dt*31);burst(p,0x4feeff,2)}else if(walk){p.dir=Math.atan2(u,v);move(p,p.dir,dt*p.speed);step+=dt*16}
 p.x=clamp(p.x);p.z=clamp(p.z)
 stage-=dt;if(stage<=0&&en.length<155){stage=max(.098,.36-time*.0026);let a=R()*tau
 for(let j=0;j<2+Math.floor(time/42);j++)spawn(a+j*.23,14+R()*4,time>15&&R()<.135?1:0)}
 if(!boss&&time>=120){spawn(pi,10,2);note('荆棘女王降临',2)}
 let target=null,near=12
 for(let i=0;i<en.length;i++){
 let e=en[i],d=dist(e,p),a=aim(e,p);e.hit-=dt;e.burn-=dt
 if(d>36&&e.type!==2){e.x=p.x;e.z=p.z;move(e,R()*tau,15);continue}
 if(e.type!==1||d>8)move(e,a,dt*e.v)
 for(let j=0;j<i;j++){let b=en[j],x=e.x-b.x,z=e.z-b.z,l=(b.r+e.r)*.82;if(A(x)>l||A(z)>l)continue;let m=D(x,z)||.01;if(m<l){let h=(l-m)*.33/m;e.x+=x*h;b.x-=x*h;e.z+=z*h;b.z-=z*h}}
 if(e.type&&d<17&&(e.cd-=dt)<0){e.cd=e.type===2?1.65:4.1;let n=e.type===2?16:1
 for(let j=0;j<n;j++)bul.push({x:e.x,z:e.z,a:a+tau*j/n,v:5.2,bad:true,life:4})}
 if(d<e.r+.41)hurt()
 if(e===boss&&d<11){target=e;near=0}else if(d<near){target=e;near=d}
 if(d<6&&e.burn<=0)for(let j=0;j<p.orbit;j++)if(dist(e,satellite(j))<e.r+.55){damage(e,8+p.lv*.42);e.burn=.22;break}
 }
 if(target){let a=aim(p,target),da=a-angle;angle+=Math.atan2(S(da),C(da))*min(1,dt*25)
 if(p.cd<=0){p.cd=max(-dt,p.cd)+p.rate;for(let i=0;i<p.n;i++){let s={x:p.x,z:p.z,a:a+(i-(p.n-1)/2)*.129,v:36,life:.71,passed:[]};move(s,s.a,min(2.35,near*.67));bul.push(s)}
 tone(380,.072,.035,58,'triangle')}}
 if(p.pulse&&(p.blast-=dt)<=0){p.blast=3-.29*p.pulse;fx.push({x:p.x,z:p.z,ring:true,life:.4});tone(110,.38,.08,560)
 for(let e of en)if(dist(e,p)<7){damage(e,6*p.pulse);if(!e.type)move(e,aim(p,e),3)}}
 bul=bul.filter(s=>{
 move(s,s.a,s.v*dt);if((s.life-=dt)<0)return false
 if(s.bad){if(dist(s,p)<.73){hurt();return false}}
 else for(let e of en){if(e.hp<=0||A(s.x-e.x)>e.r+.32||dist(e,s)>e.r+.32||s.passed.includes(e))continue
 damage(e,p.damage);burst(s,0x58ebff,2)
 if(p.chain&&R()<.27){let count=0;for(let b of en)if(b!==e&&b.hp>0&&dist(e,b)<5){damage(b,5*p.chain);fx.push({x:e.x,z:e.z,line:b,life:.125});if(++count>=p.chain+1)break}}
 s.passed.push(e);if(s.passed.length>p.pierce)return false}
 return true})
 en=en.filter(e=>e.hp>0)
 fx=fx.filter(f=>{if(f.v){move(f,f.a,f.v*dt);f.y+=dt*2}return (f.life-=dt)>0})
 loot=loot.filter(o=>{let d=dist(p,o);if(d<.85){p.xp+=o.xp;tone(900+R()*430,.08,.017,1660);return false}if(d<p.range||magnet>0)o.pull=true;if(o.pull)move(o,aim(o,p),min(d,dt*22));return true})
 if(won||p.hp<=0)finish();else if(p.xp>=p.need)upgrade()
}

function clock(){return String(time/60|0).padStart(2,'0')+':'+String(time%60|0).padStart(2,'0')}
const dynamicObjects=[shadow,aura,gems,trails,spark,rings]
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}
onresize=resize;resize()
function draw(dt){let dyn=[...foes,...dynamicObjects]
 let view=mode==='view',x=view?0:p.x,z=view?0:p.z,t=view?viewT:time,run=!view&&walk,fire=!view&&p.cd>0
 for(let b of dyn)b.count=0
 hero.position.set(x,.05+.035*S(t*4)+(run?.115*A(S(step)):0),z);hero.rotation.y=view?viewAngle:angle
 renderer.shadowMap.enabled=view;head.rotation.y=view?.32:0;head.rotation.x=view?-.12:-.456;head.rotation.z=-.142+.045*S(3*t)
 sway(dt,t,view,run)
 for(let i=0;i<2;i++)boots[i].rotation.x=run?.72*S(step)*(i?-1:1):0
 rotor.rotation.z+=dt*(fire?23:1.2)
 shadow.p(x,.024,z,4,1,3.2);muzzle.intensity=0
 if(view){cam.position.set(0,2.86,viewZoom*max(1,.92/cam.aspect));cam.lookAt(0,1.66,0);scene.fog.density=.045}
 else{
 scene.fog.density=.011
 let d=23*max(1,.84/cam.aspect)
 cam.position.set(x+(R()-.5)*shake,d*.792,z+d*.61);cam.lookAt(x,.63,z)
 if(p.inv>0)rings.p(x,.05,z,1.26,1,1.26)
 if(fire){let u=x+S(angle)*2.87,v=z+C(angle)*2.87
 muzzle.position.set(u,1.24,v);muzzle.intensity=2+R()*4
 aura.p(u,1.16,v,2.4,1,2.4,0,0,0,0x16caff)
 spark.p(u,1.1,v,.26,.29,.44,angle,0,0,0x72ffff)}
 for(let e of en){
 let k=e.type,w=e.r*2,h=.08+.13*S(t*7+e.id)+(k===1?.55:0),a=aim(e,p)
 foes[k].p(e.x,h,e.z,w,w*(e.hit>0?.83:1),w,a,.135*S(t*6+e.id),0,e.hit>0?0xff6655:0xffffff)
 shadow.p(e.x,.022,e.z,w*2,1,w*1.65)
 if(k===2)rings.p(e.x,.048,e.z,2.38,1,2.38)}
 for(let o of loot){let r=o.xp>1?.264:.168;gems.p(o.x,.38+.081*S(4*t+o.z),o.z,r,r*1.6,r,4*t);aura.p(o.x,.04,o.z,1.32,1,1.32,0,0,0,0x15e6fb)}
 for(let s of bul){
 let k=s.bad?0xff3021:0x12cfff
 if(s.bad)spark.p(s.x,.76,s.z,.29,.29,.29,t,0,0,0xff5319)
 else trails.p(s.x,.93,s.z,.099,.1,.97,s.a)
 aura.p(s.x,.87,s.z,s.bad?2.1:.93,1,2.15,s.a,0,0,k)}
 for(let j=0;j<p.orbit;j++){let o=satellite(j);spark.p(o.x,1,o.z,.52,.52,.52,t*6,0,0,0xff2684);aura.p(o.x,.46,o.z,3,1,3,0,0,0,0xff2684)}
 for(let f of fx){if(f.ring){let r=7*(1-f.life/.4);rings.p(f.x,.07,f.z,r,1,r)}
 else if(f.line){let b=f.line;trails.p((f.x+b.x)/2,1,(f.z+b.z)/2,.09,.09,dist(f,b),aim(f,b))}
 else spark.p(f.x,f.y,f.z,f.life*.41,f.life*.33,f.life*.58,f.a,0,0,f.k)}
 $('xpbar').style.width=min(100,p.xp/p.need*100)+'%';$('status').textContent='Lv.'+p.lv+'  '+(p.max>10?'♥ '+p.hp+'/'+p.max:'♥'.repeat(max(0,p.hp))+'♡'.repeat(p.max-p.hp))
 $('count').textContent='击破  '+kills;$('clock').textContent=clock();$('cd').style.width=min(100,100-p.dash/1.45*100)+'%'
 $('gear').textContent='加特林 ×'+p.n+'　伤害 '+p.damage+(p.orbit?'　卫星 '+p.orbit:'')+(p.chain?'　雷击 '+p.chain:'')+(p.pulse?'　脉冲 '+p.pulse:'')+'　/　冲刺'
 $('boss').hidden=!boss;if(boss)$('bh').style.width=max(0,boss.hp/boss.max*100)+'%'
 $('note').textContent=time<until?notice:''
 if(touch)$('dash').textContent=p.dash>0?p.dash.toFixed(1):'冲刺'
 }
 for(let b of dyn)b.flush()
 renderer.render(scene,cam)
}
let last=0
function frame(t){
 let dt=min(.1,(t-last)/1000);last=t
 if(mode==='view'){viewT+=dt;draw(dt)}
 else if(mode==='play'){let n=Math.ceil(dt*60);for(let j=0;j<n&&mode==='play';j++)tick(dt/n);draw(dt)}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

let gray=false
const clay=new T.MeshStandardMaterial({color:0xc6c0bb,roughness:.7})
$('gray').onclick=()=>{gray=!gray;$('gray').textContent=gray?'恢复颜色':'查看灰模';hero.traverse(o=>{if(o.isMesh){o.original??=o.material;o.material=gray?clay:o.original}})}

