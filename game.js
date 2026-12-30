import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $=(s)=>document.querySelector(s);
const game=$('#game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x91b6c5);
scene.fog=new THREE.FogExp2(0x91b6c5,.0017);

const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,1100);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
renderer.useLegacyLights=false;
game.appendChild(renderer.domElement);

// Soft procedural studio reflection for PBR response on metal, glass and skin.
const pmrem=new THREE.PMREMGenerator(renderer);const envScene=new THREE.Scene();envScene.background=new THREE.Color(0xc8dde5);
const envKey=new THREE.Mesh(new THREE.SphereGeometry(20,32,16),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.BackSide}));envKey.position.set(-35,28,20);envScene.add(envKey);
scene.environment=pmrem.fromScene(envScene,.045).texture;

scene.add(new THREE.HemisphereLight(0xd9efff,0x4b5358,2.1));
const sun=new THREE.DirectionalLight(0xffe1af,3.2);sun.position.set(-110,190,80);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=sun.shadow.camera.bottom=-180;
sun.shadow.camera.right=sun.shadow.camera.top=180;sun.shadow.bias=-.0002;scene.add(sun);

const mat=(color,rough=.7,metal=0,clearcoat=0)=>new THREE.MeshPhysicalMaterial({color,roughness:rough,metalness:metal,clearcoat,clearcoatRoughness:.18,envMapIntensity:.9});
const mats={road:mat(0x252b31,.95),side:mat(0x9da19a,.95),glass:new THREE.MeshPhysicalMaterial({color:0x284453,roughness:.12,metalness:.18,clearcoat:1,clearcoatRoughness:.08,transmission:.12,transparent:true,opacity:.92,envMapIntensity:1.4}),dark:mat(0x141e27,.65,.32),red:mat(0x9d2027,.28,.72,.32),gold:mat(0xd7a946,.27,.72,.18),skin:mat(0xb78569,.52,.02,.12),pants:mat(0x252d34,.74),shoe:mat(0x111519,.52),glow:new THREE.MeshBasicMaterial({color:0x8ff8ff}),redGlow:new THREE.MeshBasicMaterial({color:0xff594c})};
function box(parent,x,y,z,w,h,d,material,cast=false){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m}

box(scene,0,-.48,0,600,1,600,mat(0x687579));
for(let i=-5;i<=5;i++){const p=i*48;box(scene,p,-.39,0,12,.15,600,mats.road);box(scene,0,-.39,p,600,.15,12,mats.road);
for(let j=-11;j<=11;j++){box(scene,p+7,-.36,j*24,.18,.03,3.2,mat(0xc6b989));box(scene,j*24,-.36,p+7,3.2,.03,.18,mat(0xc6b989))}
box(scene,p+8,-.27,0,3,.3,600,mats.side);box(scene,p-8,-.27,0,3,.3,600,mats.side);box(scene,0,-.27,p+8,600,.3,3,mats.side);box(scene,0,-.27,p-8,600,.3,3,mats.side)}
box(scene,0,-.55,285,600,.22,80,mat(0x477b8d,.23,.37));box(scene,0,-.24,244,600,.28,5,mats.side);

const landmarks=[
 {name:'STARK TOWER',x:0,z:0,kind:'tower'},
 {name:'STARK MANSION',x:-142,z:125,kind:'mansion'},
 {name:'AVENGERS HEADQUARTERS',x:142,z:-131,kind:'hq'},
 {name:'IRON MAN GARAGE',x:-103,z:-84,kind:'garage'},
 {name:'EAST RIVER BEACON',x:172,z:126,kind:'beacon'}
];
const reserved=(x,z)=>landmarks.some(l=>Math.abs(x-l.x)<26&&Math.abs(z-l.z)<25);
for(let gx=-240;gx<=240;gx+=24)for(let gz=-240;gz<=240;gz+=24){if(reserved(gx,gz)||Math.abs(gx)<24&&Math.abs(gz)<24)continue;
const w=12+Math.random()*6,d=12+Math.random()*6,h=12+Math.random()*53;
const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mats.glass);b.position.set(gx+(Math.random()-.5)*4,h/2-.15,gz+(Math.random()-.5)*4);b.castShadow=true;b.receiveShadow=true;scene.add(b);
box(scene,b.position.x,h+.15,b.position.z,w+.35,.35,d+.35,mat(0x596266,.82));}

const tower=new THREE.Group();scene.add(tower);
box(tower,0,22,0,30,44,30,mat(0x31505d,.5,.3),true);box(tower,0,70,0,21,47,21,mat(0x31505d,.5,.3),true);box(tower,0,118,0,15,42,15,mat(0x31505d,.5,.3),true);
const spire=new THREE.Mesh(new THREE.ConeGeometry(4,32,8),mats.gold);spire.position.y=159;tower.add(spire);

for(const l of landmarks){if(l.kind==='tower')continue;const root=new THREE.Group();root.position.set(l.x,0,l.z);scene.add(root);
if(l.kind==='garage'){box(root,0,2.5,0,32,5,29,mat(0x252e35),true);box(root,0,5.2,0,34,.5,31,mats.gold,true);
for(const x of [-10,0,10]){box(root,x,2,14.7,8,3.7,.3,mats.dark);box(root,x,1.6,14.9,6,.08,.1,mats.glow)}l.door=box(root,0,2.5,15.2,22,5,.3,mat(0x1a252c,.45,.5),true);}
else if(l.kind==='hq'){box(root,0,10,0,34,20,28,mat(0x77878a),true);box(root,0,30,0,23,19,19,mat(0x63767d),true);}
else if(l.kind==='mansion'){box(root,0,4,0,30,8,22,mat(0xe6e0d0),true);box(root,0,12,0,20,7,18,mat(0xe2dccc),true);}
else{box(root,0,.2,0,18,.3,18,mat(0x313d40));l.beacon=new THREE.Mesh(new THREE.OctahedronGeometry(2,1),mats.redGlow);l.beacon.position.y=11;root.add(l.beacon)}
const ring=new THREE.Mesh(new THREE.TorusGeometry(7,.14,8,48),l.kind==='beacon'?mats.redGlow:mats.glow);ring.rotation.x=Math.PI/2;ring.position.set(l.x,.08,l.z);scene.add(ring);}

// Park
box(scene,-144,-.22,-5,35,.25,49,mat(0x607967));
for(let i=0;i<13;i++){const x=-158+Math.random()*28,z=-25+Math.random()*39;const tr=new THREE.Mesh(new THREE.CylinderGeometry(.28,.4,3.7,7),mat(0x594632));tr.position.set(x,1.7,z);scene.add(tr);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(2.5,1),mat(0x496d4c));crown.position.set(x,4.6,z);crown.castShadow=true;scene.add(crown)}

// Player and armor
const player={x:0,y:0,z:22,vy:0,flying:false,armored:false,energy:100,mission:0,heading:0};
const actor=new THREE.Group();scene.add(actor);const body=new THREE.Group();actor.add(body);
const civilian=new THREE.Group();body.add(civilian);
box(civilian,0,1.55,0,.63,.78,.34,mat(0x31404a,.55,.18),true);box(civilian,0,1.05,0,.48,.26,.31,mats.pants,true);
const head=new THREE.Mesh(new THREE.SphereGeometry(.22,32,24),mats.skin);head.position.y=2.15;head.scale.set(.88,1.15,.87);head.castShadow=true;civilian.add(head);
const eyeMat=new THREE.MeshPhysicalMaterial({color:0xe9f1f2,roughness:.18,clearcoat:1,clearcoatRoughness:.05});
for(const side of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.028,12,8),eyeMat);eye.position.set(side*.075,2.18,-.205);eye.scale.set(1.15,.7,.45);civilian.add(eye);const iris=new THREE.Mesh(new THREE.SphereGeometry(.012,10,8),new THREE.MeshPhysicalMaterial({color:0x6c8fa4,roughness:.2,clearcoat:1}));iris.position.set(side*.075,2.18,-.232);civilian.add(iris);const brow=box(civilian,side*.078,2.29,-.205,.09,.012,.012,mat(0x2b1d18,.75));brow.rotation.z=side*.09}
const mouth=new THREE.Mesh(new THREE.TorusGeometry(.038,.006,6,16,Math.PI),new THREE.MeshStandardMaterial({color:0x7d3f3f,roughness:.5}));mouth.position.set(0,2.055,-.209);mouth.rotation.z=Math.PI;mouth.rotation.x=Math.PI/2;civilian.add(mouth);
const beard=box(civilian,0,2.02,-.205,.12,.018,.012,mat(0x3b2a22,.82));beard.rotation.z=.02;
for(const side of [-1,1]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.115,.29,5,8),mats.skin);arm.position.set(side*.42,1.52,0);civilian.add(arm);const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.28,5,8),mats.pants);leg.position.set(side*.17,.57,0);civilian.add(leg)}

const armorRed=mat(0x9b171e,.23,.82),armorGold=mat(0xe1b64e,.2,.84);
const suit=new THREE.Group();body.add(suit);
function armorMesh(x,y,z,w,h,d,m,round=false){const g=round?new THREE.SphereGeometry(1,16,12):new THREE.BoxGeometry(w,h,d);const o=new THREE.Mesh(g,m);if(round)o.scale.set(w/2,h/2,d/2);o.position.set(x,y,z);o.castShadow=true;suit.add(o);return o}
armorMesh(0,1.55,0,.7,.79,.39,armorRed);armorMesh(0,1.19,0,.52,.22,.34,armorRed);armorMesh(0,1.81,-.205,.36,.22,.025,armorGold);
for(const side of [-1,1]){armorMesh(side*.42,1.79,0,.31,.28,.38,armorGold,true);armorMesh(side*.43,1.51,0,.26,.42,.31,armorRed,true);armorMesh(side*.17,.82,0,.31,.43,.34,armorRed,true);armorMesh(side*.17,.39,0,.3,.38,.32,armorGold,true)}
const helmet=armorMesh(0,2.16,0,.5,.5,.5,armorRed,true);const faceplate=armorMesh(0,2.16,-.205,.29,.16,.06,armorGold);
const eyeGlow=new THREE.MeshPhysicalMaterial({color:0xb9fbff,emissive:0x58dce8,emissiveIntensity:2.8,roughness:.12,clearcoat:1});
for(const side of [-1,1]){const eye=new THREE.Mesh(new THREE.BoxGeometry(.075,.018,.012),eyeGlow);eye.position.set(side*.075,2.18,-.47);eye.rotation.z=side*-.08;suit.add(eye)}
const mouthLine=new THREE.Mesh(new THREE.BoxGeometry(.11,.012,.012),mat(0x6f1518,.3,.45));mouthLine.position.set(0,2.07,-.47);suit.add(mouthLine);
const chestArc=new THREE.Mesh(new THREE.CircleGeometry(.15,32),mats.glow);chestArc.position.set(0,1.58,-.208);suit.add(chestArc);suit.visible=false;

// Moving NPCs
const npcs=[];
for(let i=0;i<18;i++){const g=new THREE.Group();const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.2,.43,4,7),mat([0x344c59,0x85705a,0x555665,0x415446][i%4]));torso.position.y=.65;g.add(torso);const hd=new THREE.Mesh(new THREE.SphereGeometry(.15,10,8),mats.skin);hd.position.y=1.18;g.add(hd);
const road=Math.random()>.5;(g.position.set((Math.floor(Math.random()*9)-4)*48+(road?10:-10),0,Math.random()*450-225));scene.add(g);npcs.push({g,heading:Math.random()*Math.PI*2,speed:1+Math.random()*1.2,turn:Math.random()*8})}

// Traffic
const traffic=[];for(let i=0;i<24;i++){const g=new THREE.Group();box(g,0,.65,0,2.3,.8,4.2,mat([0x253b49,0xb5b4aa,0x8d2825,0x344c5c][i%4],.32,.55),true);box(g,0,1.12,-.1,1.8,.65,2,mats.glass);const horizontal=i%2===0;const lane=(Math.floor(Math.random()*9)-4)*48+(Math.random()>.5?3:-3);g.position.set(horizontal?Math.random()*460-230:lane,0,horizontal?lane:Math.random()*460-230);if(!horizontal)g.rotation.y=Math.PI/2;scene.add(g);traffic.push({g,horizontal,dir:Math.random()>.5?1:-1,speed:4+Math.random()*7})}

// Mission beacon
const beacon=new THREE.Group();beacon.position.set(172,0,126);scene.add(beacon);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(.5,3,28,24,1,true),new THREE.MeshBasicMaterial({color:0xff6355,transparent:true,opacity:.075,side:THREE.DoubleSide,depthWrite:false}));beam.position.y=14;beacon.add(beam);

const keys={};let yaw=0,pitch=.28,started=false,garageOpen=false,interact=false;
function toggleSuit(){if(player.flying&&!player.armored)return;player.armored=!player.armored;suit.visible=player.armored;civilian.visible=!player.armored;if(player.armored)toast('MARK 85 ARMOR DEPLOYED');else toast('ARMOR RETURNING TO GARAGE');updateHud();}
window.toggleSuit=toggleSuit;
function toast(text){const t=$('#toast');t.textContent=text;t.classList.add('show');clearTimeout(t.timer);t.timer=setTimeout(()=>t.classList.remove('show'),2200)}

function interactNow(){const garage=landmarks[3];const garageDist=Math.hypot(player.x-garage.x,player.z-garage.z);
if(garageDist<18){garageOpen=!garageOpen;garage.door.visible=!garageOpen;toast(garageOpen?'GARAGE BAY OPEN':'GARAGE BAY CLOSED');return}
if(player.mission===0&&Math.hypot(player.x-172,player.z-126)<12){player.mission=1;$('#missionTitle').textContent='REPORT TO AVENGERS HQ';$('#missionText').textContent='The beacon signal is secured. Return to Avengers Headquarters.';$('#objectiveText').textContent='Reach Avengers Headquarters';toast('BEACON SECURED — REPORT TO HQ');updateHud();return}
if(player.mission===1&&Math.hypot(player.x-142,player.z+131)<18){player.mission=2;$('#missionTitle').textContent='MISSION COMPLETE';$('#missionText').textContent='Avengers Headquarters has received your report.';$('#objectiveText').textContent='Directive fulfilled';toast('MISSION COMPLETE');}
}

function updateHud(){const energy=$('#energyValue');if(energy)energy.textContent=Math.round(player.energy)+'%';const fill=$('#energyFill');if(fill)fill.style.width=player.energy+'%';$('#modeName').textContent=player.armored?'IRON MAN':'TONY STARK';$('#modeSub').textContent=player.armored?'ARMOR ONLINE':'CIVILIAN';$('#statusLabel').textContent=player.armored?(player.flying?'FLIGHT ACTIVE':'ARMOR DEPLOYED'):'ARMOR STANDBY';$('#suitButtonText').textContent=player.armored?'RETRACT ARMOR':'DEPLOY ARMOR';}

function isBlocked(nx,nz){if(nz>238&&nz<330)return true;if(Math.abs(nx)>295||Math.abs(nz)>295)return true;
for(const l of landmarks){if(l.kind==='garage'&&Math.hypot(nx-l.x,nz-l.z)<15&&!garageOpen)return true;if(l.kind==='tower'&&Math.hypot(nx-l.x,nz-l.z)<20)return true}return false}

function saveGame(){localStorage.setItem('stark-legacy-save',JSON.stringify({x:player.x,y:player.y,z:player.z,armored:player.armored,mission:player.mission,energy:player.energy}));toast('GAME SAVED')}
function loadGame(){const raw=localStorage.getItem('stark-legacy-save');if(!raw)return toast('NO SAVE DATA');try{const s=JSON.parse(raw);player.x=s.x??0;player.y=s.y??0;player.z=s.z??22;player.armored=!!s.armored;player.energy=s.energy??100;player.mission=s.mission??0;suit.visible=player.armored;civilian.visible=!player.armored;toast('GAME LOADED')}catch(e){toast('SAVE DATA CORRUPTED')}}

$('#beginBtn').onclick=()=>{started=true;$('#intro').classList.add('hidden');renderer.domElement.requestPointerLock?.();};
$('#suitBtn').onclick=toggleSuit;$('#touchSuit').onclick=toggleSuit;$('#touchInteract').onclick=()=>interactNow();$('#touchFly').onclick=()=>{if(player.armored){player.flying=!player.flying;player.vy=player.flying?2:0;toast(player.flying?'FLIGHT ENABLED':'HOVER DISENGAGED')}};
$('#settingsBtn').onclick=()=>$('#settings').classList.add('open');$('#closeSettings').onclick=()=>$('#settings').classList.remove('open');
$('#closeModal').onclick=()=>$('#interactionModal').classList.remove('open');

window.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyQ')toggleSuit();if(e.code==='KeyE')interactNow();if(e.code==='KeyP')saveGame();if(e.code==='KeyL')loadGame();if(e.code==='Escape')document.exitPointerLock?.();});
window.addEventListener('keyup',e=>keys[e.code]=false);
let cameraSensitivity=5;
$('#sensitivity')?.addEventListener('input',e=>{cameraSensitivity=+e.target.value});
$('#quality')?.addEventListener('change',e=>applyGraphicsQuality(e.target.value));
function applyGraphicsQuality(value){const mobile=matchMedia('(max-width:800px)').matches;let preset={pixelRatio:1.25,mapSize:1024,shadows:THREE.PCFShadowMap,exposure:1.08};
 if(value==='Medium')preset={pixelRatio:1.5,mapSize:1536,shadows:THREE.PCFSoftShadowMap,exposure:1.1};
 if(value==='High'||value==='Auto')preset={pixelRatio:mobile?1.5:1.7,mapSize:2048,shadows:THREE.PCFSoftShadowMap,exposure:1.12};
 if(value==='Ultra')preset={pixelRatio:2,mapSize:4096,shadows:THREE.VSMShadowMap,exposure:1.14};
 renderer.setPixelRatio(Math.min(devicePixelRatio,preset.pixelRatio));renderer.shadowMap.type=preset.shadows;renderer.shadowMap.needsUpdate=true;renderer.toneMappingExposure=preset.exposure;sun.shadow.mapSize.set(preset.mapSize,preset.mapSize);sun.shadow.map?.dispose?.();toast(value+' GRAPHICS ENABLED')}
applyGraphicsQuality('High');
window.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){const s=.00155+(cameraSensitivity*.00019);yaw-=e.movementX*s;pitch=Math.max(-.25,Math.min(.9,pitch-e.movementY*s))}});

for(const b of document.querySelectorAll('.touch-pad button')){const code={'w':'KeyW','a':'KeyA','s':'KeyS','d':'KeyD'}[b.dataset.key];const down=e=>{e.preventDefault();keys[code]=true};const up=e=>{e.preventDefault();keys[code]=false};b.addEventListener('touchstart',down,{passive:false});b.addEventListener('touchend',up);b.addEventListener('mousedown',down);b.addEventListener('mouseup',up)}
let lookTouch=null;$('#lookPad').addEventListener('touchstart',e=>lookTouch=e.touches[0]);$('#lookPad').addEventListener('touchmove',e=>{if(!lookTouch)return;const t=e.touches[0];yaw-=((t.clientX-lookTouch.clientX)*.007);pitch=Math.max(-.25,Math.min(.9,pitch-(t.clientY-lookTouch.clientY)*.005));lookTouch=t},{passive:true});

// Phone UI
const phone=$('#phone');
if(!phone){const p=document.createElement('div');p.id='phone';p.className='phone glass';p.innerHTML='<button id="phoneClose">×</button><div class="phone-time">09:42</div><strong>STARK OS</strong><button id="saveBtn">SAVE GAME</button><button id="loadBtn">LOAD GAME</button><div id="phoneMission">ACTIVE: Reach the emergency beacon</div>';document.body.appendChild(p);}
window.addEventListener('keydown',e=>{if(e.code==='Tab'){e.prevent;$('#phone').classList.toggle('open')}});
$('#saveBtn')?.addEventListener('click',saveGame);$('#loadBtn')?.addEventListener('click',loadGame);
$('#phoneClose')?.addEventListener('click',()=>$('#phone').classList.remove('open'));window.addEventListener('keydown',e=>{if(e.code==='KeyI')$('#phone').classList.toggle('open')});

function animate(){requestAnimationFrame(animate);const dt=Math.min(.033, (animate.last?performance.now()-animate.last:16)/1000);animate.last=performance.now();if(!started){renderer.render(scene,camera);return}
let dx=0,dz=0;if(keys.KeyW)dz+=1;if(keys.KeyS)dz-=1;if(keys.KeyA)dx-=1;if(keys.KeyD)dx+=1;
if(dx||dz){const len=Math.hypot(dx,dz);dx/=len;dz/=len;const speed=(keys.ShiftLeft||keys.ShiftRight)?11:6;if(player.armored)speed=8+(keys.ShiftLeft||keys.ShiftRight?7:0);const sin=Math.sin(yaw),cos=Math.cos(yaw);const nx=player.x+(dx*cos-dz*sin)*speed*dt,nz=player.z+(dz*cos+dx*sin)*speed*dt;if(!isBlocked(nx,player.z))player.x=nx;if(!isBlocked(player.x,nz))player.z=nz;player.heading=Math.atan2(dx,dz)+yaw}
actor.position.set(player.x,player.y,player.z);actor.rotation.y=player.heading;
if(player.flying&&player.armored){if(keys.Space){player.y+=9*dt;player.vy=0}else if(keys.ControlLeft||keys.ControlLeft){player.y-=7*dt}else if(player.y>0){player.vy-=9*dt;player.y=Math.max(0,player.y+player.vy*dt)};player.energy=Math.max(0,player.energy-(keys.Space||dx||dz?5*dt:1*dt));if(player.energy===0){player.flying=false;player.vy=-2}}
else{if(keys.Space&&player.y===0&&Math.abs(player.vy)<.01)player.vy=6.5;player.vy-=16*dt;player.y+=player.vy*dt;if(player.y<0){player.y=0;player.vy=0}}

for(const n of npcs){n.turn-=dt;if(n.turn<0){n.turn=2+Math.random()*5;n.heading+= (Math.random()-.5)*2}n.g.position.x+=Math.cos(n.heading)*n.speed*dt;n.g.position.z+=Math.sin(n.heading)*n.speed*dt;if(Math.abs(n.g.position.x)>260||Math.abs(n.g.position.z)>260)n.heading+=Math.PI;n.g.rotation.y=n.heading}
for(const c of traffic){if(c.horizontal)c.g.position.x+=c.dir*c.speed*dt;if(!c.horizontal)c.g.position.z+=c.dir*c.speed*dt;if(c.g.position.x>260)c.g.position.x=-260;if(c.g.position.x<-260)c.g.position.x=260;if(c.g.position.z>260)c.g.position.z=-260;if(c.g.position.z<-260)c.g.position.z=260}

if(player.mission===0){beacon.visible=true;const d=Math.hypot(player.x-172,player.z-126);$('#distance').textContent=d<1000?(d*12).toFixed(0)+' M':'1.2 KM'}else if(player.mission===1){beacon.visible=false;const d=Math.hypot(player.x-142,player.z+131);$('#distance').textContent=d<1000?(d*12).toFixed(0)+' M':'1.2 KM'}else beacon.visible=false;

const target=new THREE.Vector3(player.x,player.y+2.2,player.z);const dist=player.flying?9:7;camera.position.set(target.x-Math.sin(yaw)*dist*Math.cos(pitch),target.y+dist*Math.sin(pitch)+2,target.z-Math.cos(yaw)*dist*Math.cos(pitch));camera.lookAt(target);
updateHud();renderer.render(scene,camera)}
updateHud();animate();
