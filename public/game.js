import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const socket = io();
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91b7d0);
scene.fog = new THREE.FogExp2(0x91b7d0, 0.0034);
const camera = new THREE.PerspectiveCamera(65, innerWidth/innerHeight, .1, 500);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:"high-performance"});
renderer.setSize(innerWidth,innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
document.body.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd5edff,0x33415b,2.0));
const sun = new THREE.DirectionalLight(0xffe5c2,3.0); sun.position.set(-55,90,35); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-130;sun.shadow.camera.right=130;sun.shadow.camera.top=130;sun.shadow.camera.bottom=-130;scene.add(sun);

const mat=(color,rough=.8,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const groundMat=mat(0x526b62), roadMat=mat(0x202b38), sidewalkMat=mat(0x78858a), white=mat(0xe7edf0), glass= new THREE.MeshStandardMaterial({color:0x1a3851,metalness:.65,roughness:.22});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(260,260),groundMat);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
function box(w,h,d,material,x,y,z,shadow=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m}
function road(x,z,w,d){box(w,.12,d,roadMat,x,.07,z,false);if(w>d){for(let p=-w/2+4;p<w/2-2;p+=9)box(3,.025,.13,white,x+p,.14,z,false)}else{for(let p=-d/2+4;p<d/2-2;p+=9)box(.13,.025,3,white,x,.14,z+p,false)}}
road(0,0,250,13);road(0,0,13,250);road(0,48,250,10);road(0,-48,250,10);road(48,0,10,250);road(-48,0,10,250);
for(let i=-5;i<=5;i++){if(i===0)continue;road(i*22,0,7,250);road(0,i*22,250,7)}
// City blocks and lit windows
const palette=[0x344b65,0x45576c,0x5b6574,0x354e58,0x4a526c,0x655d68];
for(let gx=-5;gx<=5;gx++)for(let gz=-5;gz<=5;gz++){
 if(gx===0||gz===0||gx===2||gz===-2)continue;
 const x=gx*22+(Math.random()-.5)*4,z=gz*22+(Math.random()-.5)*4;
 const w=8+Math.random()*6,d=8+Math.random()*6,h=8+Math.random()*29;
 const b=box(w,h,d,mat(palette[Math.floor(Math.random()*palette.length)],.72,.12),x,h/2,z);
 // roof accents
 box(w*.65,.25,d*.65,mat(0x182c3c,.5,.3),x,h+.12,z,false);
 const winMat=new THREE.MeshStandardMaterial({color:0x76dfff,emissive:0x164b69,emissiveIntensity:.7,roughness:.25});
 for(let yy=2.5;yy<h-1;yy+=3.4)for(let xx=-w/2+1.3;xx<w/2-1;xx+=2.6){
  for(const side of [-1,1]){const win=new THREE.Mesh(new THREE.BoxGeometry(.85,1.25,.07),winMat);win.position.set(x+xx,yy,z+side*(d/2+.045));scene.add(win)}
 }
}
// Trees, street lamps, park props
function tree(x,z){const trunk=mat(0x59412e),leaf=mat(0x236b55);const t=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,2,7),trunk);t.position.set(x,1,z);scene.add(t);const c=new THREE.Mesh(new THREE.IcosahedronGeometry(1.35,1),leaf);c.position.set(x,2.8,z);c.castShadow=true;scene.add(c)}
for(let i=0;i<110;i++){let x=(Math.random()-.5)*220,z=(Math.random()-.5)*220;if(Math.abs(x%22)<8||Math.abs(z%22)<8)continue;tree(x,z)}
const lampMat=new THREE.MeshStandardMaterial({color:0x283747,metalness:.8,roughness:.3});
for(let i=-5;i<=5;i++)for(let s of [-1,1]){let x=i*22+s*7.8,z=7.8;const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,5,8),lampMat);pole.position.set(x,2.5,z);scene.add(pole);const glow=new THREE.PointLight(0x70dfff,1.1,12);glow.position.set(x,5,z);scene.add(glow)}
// Fountain in central plaza
const water=new THREE.Mesh(new THREE.CylinderGeometry(5,5,.35,32),new THREE.MeshStandardMaterial({color:0x1b9dbb,metalness:.55,roughness:.2}));water.position.set(0,.3,18);scene.add(water);
const rim=new THREE.Mesh(new THREE.TorusGeometry(5,.28,10,48),mat(0xb7c9d2,.25,.65));rim.rotation.x=Math.PI/2;rim.position.set(0,.55,18);scene.add(rim);

function makeAvatar(color=0x35dfff){const g=new THREE.Group();const c=typeof color==="string"?new THREE.Color(color):new THREE.Color(color);
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.75,5,10),new THREE.MeshStandardMaterial({color:c,roughness:.45,metalness:.1}));body.position.y=1.15;body.castShadow=true;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.36,16,12),mat(0xf0c9a6));head.position.y=2.05;head.castShadow=true;g.add(head);
 const visor=new THREE.Mesh(new THREE.BoxGeometry(.48,.13,.1),new THREE.MeshStandardMaterial({color:0x101c2b,metalness:.6,roughness:.2,emissive:0x0b3850}));visor.position.set(0,2.08,.31);g.add(visor);
 const legMat=mat(0x182b42);for(let x of [-.2,.2]){let l=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.55,4,8),legMat);l.position.set(x,.42,0);g.add(l)}return g}
const local=makeAvatar("#30dfff");scene.add(local);let myId=null;const others=new Map();
function addOther(p){if(p.id===myId)return;if(others.has(p.id))return;const g=makeAvatar(p.color);g.position.set(p.x,0,p.z);scene.add(g);others.set(p.id,g)}
socket.on("welcome",d=>{myId=d.id;d.players.forEach(addOther);document.querySelector("#status").textContent="CONNECTED";hideLoad()});
socket.on("playerJoined",p=>{addOther(p);toast(p.name+" joined the city")});
socket.on("playerMoved",p=>{const g=others.get(p.id);if(g){g.position.set(p.x,0,p.z);g.rotation.y=p.rot}});
socket.on("playerLeft",id=>{const g=others.get(id);if(g){scene.remove(g);others.delete(id)}});
socket.on("connect",()=>document.querySelector("#status").textContent="CONNECTED");
socket.on("disconnect",()=>document.querySelector("#status").textContent="RECONNECTING");
function hideLoad(){const el=document.querySelector("#loading");el.style.opacity=0;setTimeout(()=>el.remove(),750)}
setTimeout(hideLoad,5000);
function updateCount(){document.querySelector("#count").textContent=others.size+1}setInterval(updateCount,1000);
function toast(t){const d=document.createElement("div");d.className="msg";d.textContent=t;document.querySelector("#chatlog").append(d);setTimeout(()=>d.remove(),3500)}
socket.on("chat",m=>{const d=document.createElement("div");d.className="msg";const b=document.createElement("b");b.textContent=m.name+": ";d.append(b,document.createTextNode(m.text));document.querySelector("#chatlog").append(d);while(document.querySelector("#chatlog").children.length>5)document.querySelector("#chatlog").firstChild.remove()});
function sendChat(){const i=document.querySelector("#chatinput");if(i.value.trim())socket.emit("chat",i.value.trim());i.value=""}
document.querySelector("#send").onclick=sendChat;document.querySelector("#chatinput").addEventListener("keydown",e=>{if(e.key==="Enter")sendChat()});

const keys={};addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true});addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
let joy={x:0,y:0},yaw=0,camDist=7,camHeight=4.1,lastSend=0;
const joyEl=document.querySelector("#joystick"),stick=document.querySelector("#stick");let joyActive=false;
function setJoy(e){const r=joyEl.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const len=Math.hypot(dx,dy),max=38;if(len>max){dx=dx/len*max;dy=dy/len*max}joy.x=dx/max;joy.y=dy/max;stick.style.transform=`translate(${dx}px,${dy}px)`}
joyEl.addEventListener("pointerdown",e=>{joyActive=true;joyEl.setPointerCapture(e.pointerId);setJoy(e)});joyEl.addEventListener("pointermove",e=>{if(joyActive)setJoy(e)});function endJoy(){joyActive=false;joy.x=joy.y=0;stick.style.transform="translate(0,0)"}joyEl.addEventListener("pointerup",endJoy);joyEl.addEventListener("pointercancel",endJoy);
let lookOn=false,lastX=0;const look=document.querySelector("#lookzone");
look.addEventListener("pointerdown",e=>{lookOn=true;lastX=e.clientX;look.setPointerCapture(e.pointerId)});look.addEventListener("pointermove",e=>{if(lookOn){yaw-=(e.clientX-lastX)*.008;lastX=e.clientX}});look.addEventListener("pointerup",()=>lookOn=false);
let mouseOn=false;renderer.domElement.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"){mouseOn=true;lastX=e.clientX}});addEventListener("pointerup",()=>mouseOn=false);addEventListener("pointermove",e=>{if(mouseOn){yaw-=(e.clientX-lastX)*.006;lastX=e.clientX}});
const clock=new THREE.Clock();let sendTimer=0;
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 let f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-joy.y;
 let side=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x;
 const mag=Math.hypot(f,side);if(mag>1){f/=mag;side/=mag}
 const speed=(keys.shift?13:7.5);
 const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
 local.position.addScaledVector(forward,f*speed*dt);local.position.addScaledVector(right,side*speed*dt);
 local.position.x=THREE.MathUtils.clamp(local.position.x,-120,120);local.position.z=THREE.MathUtils.clamp(local.position.z,-120,120);
 if(mag>.05)local.rotation.y=yaw+Math.atan2(side,f);
 const target=new THREE.Vector3(local.position.x,1.2,local.position.z);
 const offset=new THREE.Vector3(Math.sin(yaw)*camDist,camHeight,Math.cos(yaw)*camDist);
 camera.position.lerp(target.clone().add(offset),1-Math.pow(.001,dt));camera.lookAt(target);
 sendTimer+=dt;if(sendTimer>.06&&socket.connected){socket.emit("move",{x:local.position.x,z:local.position.z,rot:local.rotation.y});sendTimer=0}
 renderer.render(scene,camera);
}
animate();
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
