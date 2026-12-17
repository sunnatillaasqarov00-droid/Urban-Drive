
import * as THREE from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import './style.css';

const app=document.querySelector('#app');
app.innerHTML=`
<div id="game"></div>
<section class="screen" id="home"><div class="hero">
<div class="brand">URBAN<span> DRIVE</span> / 01</div><div class="eyebrow">Open city driving experience</div>
<h1>OWN THE<br><em>STREETS.</em></h1>
<p class="lead">Two icons. One huge city. No limits. Take the wheel, explore the streets and find your own line through the city.</p>
<div class="menu-actions"><button class="btn primary" id="single">Single player&nbsp; →</button><button class="btn" id="multi">Multiplayer&nbsp; ◇</button><button class="btn" id="settings">Settings</button></div>
<div class="hint">WASD / ARROWS TO DRIVE &nbsp; • &nbsp; SPACE HANDBRAKE &nbsp; • &nbsp; C CAMERA</div>
</div></section>
<div class="panel" id="garage"><div class="panel-card"><div class="panel-head"><div><div class="eyebrow">Choose your machine</div><h2>THE GARAGE</h2></div><button class="close" id="garageClose">✕</button></div>
<div class="cars"><div class="car-card active" data-car="agera"><div class="tag">01 / HYPERCAR</div><h3>KOENIGSEGG AGERA</h3><p>Lightweight. Relentless acceleration. Razor-sharp response.</p><div class="swatch"></div></div><div class="car-card" data-car="mustang"><div class="tag">02 / MUSCLE</div><h3>FORD MUSTANG</h3><p>Big V8 attitude. Long slides. Pure rear-wheel drive energy.</p><div class="swatch" style="background:linear-gradient(90deg,#b9c5d1,#202a39)"></div></div></div>
<div style="display:flex;justify-content:flex-end;margin-top:24px"><button class="btn primary" id="start">START ENGINE&nbsp; →</button></div></div></div>
<div class="panel" id="settingsPanel"><div class="panel-card" style="max-width:560px"><div class="panel-head"><div><div class="eyebrow">Tune your experience</div><h2>SETTINGS</h2></div><button class="close" id="settingsClose">✕</button></div>
<div class="settings-row">Graphics quality <select id="quality"><option value="high">High</option><option value="medium">Medium</option><option value="low">Low / performance</option></select></div>
<div class="settings-row">Camera shake <input type="checkbox" id="shake" checked></div><div class="settings-row">Show minimap <input type="checkbox" id="showMap" checked></div><div class="settings-row">Mouse look <input type="checkbox" id="mouseLook"></div></div></div>
<div class="hud" id="hud"><div class="hud-top"><div class="hud-pill">URBAN DRIVE <b> / FREE ROAM</b><br><span id="carName">KOENIGSEGG AGERA</span></div><div class="minimap" id="minimap"><div class="map-inner"></div></div></div><button class="pause" id="pause">Ⅱ &nbsp; PAUSE</button>
<div class="bottom-left">ENGINE <span id="rpm">850 RPM</span><div class="bar"><i id="rpmBar"></i></div><br>WASD DRIVE · SPACE HANDBRAKE · C CAMERA · ESC PAUSE</div>
<div class="speed-wrap"><div class="speed"><span id="speed">000</span><small>KM/H</small></div><div class="gear"><span id="gear">N</span><small>GEAR</small></div></div>
<div class="mobile-controls"><button data-key="a">◀</button><button data-key="s">▼</button><button data-key="w">▲</button><button data-key="d">▶</button></div></div>
<div class="toast" id="toast"></div>`;
const $=s=>document.querySelector(s), game=$('#game');
let scene,camera,renderer,clock,carRoot,carMesh,city,carType='agera',started=false,paused=false,cameraMode=0;
let velocity=0,steer=0,yaw=0,heading=0,boost=100,position=new THREE.Vector3(0,1,0),lastPos=new THREE.Vector3();
const keys={};let quality='high';
const configs={agera:{name:'KOENIGSEGG AGERA',path:'/models/cars/agera/agera.obj',color:0xd9dfe8,max:105,accel:46,brake:68,steer:1.8,scaleLength:4.7},mustang:{name:'FORD MUSTANG',path:'/models/cars/mustang/mustang.obj',color:0x9aa8b8,max:76,accel:31,brake:58,steer:1.45,scaleLength:4.8}};
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600)}
function init(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0x8aa6bb);scene.fog=new THREE.Fog(0x8aa6bb,180,1000);
 camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,3000);camera.position.set(0,8,-15);
 renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,quality==='low'?1:1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;game.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xc8e4ff,0x38402e,2));
 const sun=new THREE.DirectionalLight(0xffe3c0,3.2);sun.position.set(-100,180,90);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-250;sun.shadow.camera.right=250;sun.shadow.camera.top=250;sun.shadow.camera.bottom=-250;scene.add(sun);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(4000,4000),new THREE.MeshStandardMaterial({color:0x59645e,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.08;ground.receiveShadow=true;scene.add(ground);
 const grid=new THREE.GridHelper(1800,90,0x66736c,0x64716a);grid.position.y=-.06;grid.material.opacity=.18;grid.material.transparent=true;scene.add(grid);
 createRoads();loadCity();createCar();
 clock=new THREE.Clock();window.addEventListener('resize',resize);renderer.setAnimationLoop(loop);
}
function createRoads(){
 const mat=new THREE.MeshStandardMaterial({color:0x252c32,roughness:.94});
 for(let i=-8;i<=8;i++){const road=new THREE.Mesh(new THREE.PlaneGeometry(1800,17),mat);road.rotation.x=-Math.PI/2;road.position.set(0,.005,i*100);scene.add(road);
 const road2=new THREE.Mesh(new THREE.PlaneGeometry(17,1800),mat);road2.rotation.x=-Math.PI/2;road2.position.set(i*100,.006,0);scene.add(road2);
 for(let j=-8;j<=8;j++){const dash=new THREE.Mesh(new THREE.PlaneGeometry(5,.22),new THREE.MeshBasicMaterial({color:0xd8c99c}));dash.rotation.x=-Math.PI/2;dash.position.set(j*25,.012,i*100);scene.add(dash);}
 }
}
function loadCity(){
 const loader=new OBJLoader();toast('Loading Castelia City 3D environment…');
 loader.load('/models/city/Castelia City.obj',obj=>{
  city=obj;const box=new THREE.Box3().setFromObject(city),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
  city.position.set(-center.x*.0254,-box.min.y*.0254,-center.z*.0254);city.scale.setScalar(.0254);
  city.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.material=new THREE.MeshStandardMaterial({color:0x9ba5a9,roughness:.92,metalness:.02});}});
  scene.add(city);toast('Castelia City loaded. Enjoy the streets!');
 },undefined,err=>{console.warn('City OBJ could not be loaded',err);toast('City model unavailable — procedural city active');makeFallbackCity();});
}
function makeFallbackCity(){
 for(let x=-7;x<=7;x++)for(let z=-7;z<=7;z++){if(Math.abs(x)%2===0&&Math.abs(z)%2===0){const h=12+Math.random()*65,w=15+Math.random()*20;const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),new THREE.MeshStandardMaterial({color:new THREE.Color().setHSL(.56+Math.random()*.07,.12,.25+Math.random()*.2)}));m.position.set(x*100,h/2,z*100);m.castShadow=true;scene.add(m);}}
}
function createCar(){
 if(carRoot)scene.remove(carRoot);carRoot=new THREE.Group();carRoot.position.copy(position);scene.add(carRoot);
 const cfg=configs[carType];new OBJLoader().load(cfg.path,obj=>{
  const b=new THREE.Box3().setFromObject(obj),sz=b.getSize(new THREE.Vector3()),center=b.getCenter(new THREE.Vector3());
  obj.position.sub(center);const length=Math.max(sz.x,sz.z);obj.scale.setScalar(cfg.scaleLength/length);
  obj.traverse(o=>{if(o.isMesh){o.material=new THREE.MeshStandardMaterial({color:cfg.color,metalness:.72,roughness:.27});o.castShadow=true;o.receiveShadow=true;}});
  carMesh=obj;carRoot.add(obj);
  // Add wheel-like visual hubs as a subtle fallback if the source mesh has no wheel materials.
 },undefined,err=>{console.error(err);createPrimitiveCar();toast('Car model failed to load; using fallback vehicle');});
}
function createPrimitiveCar(){const body=new THREE.Mesh(new THREE.BoxGeometry(2,0.7,4.5),new THREE.MeshStandardMaterial({color:configs[carType].color,metalness:.7,roughness:.25}));body.position.y=.75;body.castShadow=true;carRoot.add(body);const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.6,.65,1.9),new THREE.MeshStandardMaterial({color:0x172a3c,metalness:.5,roughness:.15}));cabin.position.set(0,1.35,-.2);carRoot.add(cabin);}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}
function loop(){
 const dt=Math.min(clock.getDelta(),.04);if(started&&!paused)updateCar(dt);updateCamera(dt);renderer.render(scene,camera);
}
function updateCar(dt){
 const cfg=configs[carType],forward=keys.w||keys.arrowup,back=keys.s||keys.arrowdown,left=keys.a||keys.arrowleft,right=keys.d||keys.arrowright,hand=keys[' ']||keys.shift;
 if(forward)velocity+=cfg.accel*dt;if(back)velocity-=cfg.brake*dt;
 const drag=hand?2.6:0.38;velocity-=velocity*drag*dt;velocity=THREE.MathUtils.clamp(velocity,-cfg.max*.32,cfg.max);
 const target=(left?1:0)-(right?1:0);steer=THREE.MathUtils.damp(steer,target,5.5,dt);
 const speedFactor=Math.min(Math.abs(velocity)/14,1);yaw+=steer*cfg.steer*speedFactor*Math.sign(velocity||1)*dt*(hand?1.35:1);
 const dir=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));position.addScaledVector(dir,velocity*dt*.42);
 carRoot.position.copy(position);carRoot.rotation.y=yaw;
 const kmh=Math.abs(velocity)*3.6;$('#speed').textContent=String(Math.round(kmh)).padStart(3,'0');$('#rpm').textContent=Math.round(850+kmh*68)+' RPM';$('#rpmBar').style.width=(Math.min(100,kmh/cfg.max/3.6*100))+'%';$('#gear').textContent=velocity<-.5?'R':kmh<2?'N':String(Math.min(7,Math.max(1,Math.floor(kmh/42)+1)));
 const moved=position.distanceTo(lastPos);if(moved>.1){lastPos.copy(position);$('#minimap .map-inner').style.backgroundPosition=`${-position.x*.08}px ${position.z*.08}px`;}
}
function updateCamera(dt){
 if(!carRoot)return;const dir=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));
 let targetPos;if(cameraMode===0)targetPos=carRoot.position.clone().add(new THREE.Vector3(-dir.x*11,5.4,-dir.z*11));else if(cameraMode===1)targetPos=carRoot.position.clone().add(new THREE.Vector3(0,2.3,0)).addScaledVector(dir,-.5);else targetPos=carRoot.position.clone().add(new THREE.Vector3(-dir.x*22,13,-dir.z*22));
 camera.position.lerp(targetPos,1-Math.exp(-4*dt));const look=carRoot.position.clone().addScaledVector(dir, cameraMode===1?15:4);look.y+=cameraMode===1?1.5:1.2;camera.lookAt(look);
}
function startGame(){started=true;paused=false;$('#home').classList.add('hidden');$('#garage').classList.remove('show');$('#hud').classList.add('show');$('#carName').textContent=configs[carType].name;position.set(0,0.5,0);velocity=0;yaw=0;createCar();}
function pauseGame(){paused=!paused;$('#pause').textContent=paused?'▶  RESUME':'Ⅱ  PAUSE';if(paused)toast('Paused · press Resume or ESC');}
init();
$('#single').onclick=()=>$('#garage').classList.add('show');
$('#multi').onclick=()=>toast('Online multiplayer is planned — this build is single-player free roam.');
$('#settings').onclick=()=>$('#settingsPanel').classList.add('show');
$('#settingsClose').onclick=()=>$('#settingsPanel').classList.remove('show');
$('#garageClose').onclick=()=>$('#garage').classList.remove('show');
$('#start').onclick=startGame;
document.querySelectorAll('.car-card').forEach(card=>card.onclick=()=>{document.querySelectorAll('.car-card').forEach(c=>c.classList.remove('active'));card.classList.add('active');carType=card.dataset.car;});
$('#pause').onclick=pauseGame;
$('#quality').onchange=e=>{quality=e.target.value;renderer.setPixelRatio(Math.min(devicePixelRatio,quality==='low'?1:quality==='medium'?1.3:1.7));toast('Graphics setting updated');};
$('#showMap').onchange=e=>$('#minimap').style.display=e.target.checked?'block':'none';
window.addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase()))e.preventDefault();if(e.key.toLowerCase()==='c')cameraMode=(cameraMode+1)%3;if(e.key==='Escape'&&started)pauseGame();});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll('.mobile-controls button').forEach(b=>{const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false));});
