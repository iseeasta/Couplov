import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const mount = document.querySelector('#scene');
const loading = document.querySelector('#loading');
const viewLabel = document.querySelector('#viewLabel');
const toast = document.querySelector('#toast');

const scene = new THREE.Scene();
scene.background = new THREE.Color('#cbd9c0');
scene.fog = new THREE.Fog('#cbd9c0', 16, 34);

const camera = new THREE.OrthographicCamera(-8, 8, 8, -8, 0.1, 100);
camera.position.set(12, 13, 14);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
mount.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.enablePan = true;
controls.minZoom = 0.75;
controls.maxZoom = 2.0;
controls.maxPolarAngle = Math.PI * 0.48;
controls.target.set(0, 0.5, 0);

scene.add(new THREE.HemisphereLight('#fff4df', '#829477', 2.0));
const sun = new THREE.DirectionalLight('#fff0d5', 2.3);
sun.position.set(-7, 12, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -12; sun.shadow.camera.right = 12;
sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -12;
scene.add(sun);

const mats = {};
function mat(name, color, roughness=0.9) {
  if (!mats[name]) mats[name] = new THREE.MeshStandardMaterial({color, roughness});
  return mats[name];
}
const colors = {
  grass: mat('grass','#9fb68f'), grass2: mat('grass2','#b5c99f'),
  floor: mat('floor','#b98963'), floorLight: mat('floorLight','#d4ae83'),
  wall: mat('wall','#f3dfc8'), wallPink: mat('wallPink','#e8c6b3'),
  trim: mat('trim','#fff0dd'), wood: mat('wood','#986d50'),
  darkWood: mat('darkWood','#72513f'), cream: mat('cream','#f8ead6'),
  sage: mat('sage','#a9b99b'), peach: mat('peach','#dba88d'),
  blue: mat('blue','#a9c1c5'), white: mat('white','#fff7e9'),
  green: mat('green','#718b69'), soil: mat('soil','#8d765d'),
  metal: mat('metal','#b7aaa0'), glass: new THREE.MeshStandardMaterial({color:'#b9d6d4',roughness:.25,metalness:.05})
};

const world = new THREE.Group(); scene.add(world);
const house = new THREE.Group(); world.add(house);
const clickable = [];
const roomTargets = {};
function box(parent, name, x,y,z, sx,sy,sz, material, opts={}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz), material);
  mesh.position.set(x,y,z);
  mesh.castShadow = opts.castShadow !== false;
  mesh.receiveShadow = true;
  mesh.userData = {label:name, room:opts.room || null, kind:opts.kind || 'object'};
  parent.add(mesh);
  if (opts.clickable) clickable.push(mesh);
  return mesh;
}
function cylinder(parent,name,x,y,z,rt,rb,h,material,segments=12,opts={}) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),material);
  mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true;
  mesh.userData={label:name,room:opts.room||null,kind:opts.kind||'object'};
  parent.add(mesh); if(opts.clickable)clickable.push(mesh); return mesh;
}
function sphere(parent,name,x,y,z,sx,sy,sz,material,opts={}) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1,12,10),material);
  mesh.position.set(x,y,z); mesh.scale.set(sx,sy,sz); mesh.castShadow=true;
  mesh.userData={label:name,room:opts.room||null,kind:opts.kind||'object'};
  parent.add(mesh); if(opts.clickable)clickable.push(mesh); return mesh;
}
function roomFloor(name,x,z,w,d,material) {
  box(house, name+' floor',x,.12,z,w,.24,d,material,{room:name,kind:'room',clickable:true});
  roomTargets[name] = new THREE.Vector3(x,0.4,z);
}
function wall(name,x,y,z,sx,sy,sz,room) {
  return box(house,name,x,y,z,sx,sy,sz,mats.wall,{room,kind:'wall'});
}
function plant(parent,x,z,scale=1) {
  cylinder(parent,'Plant pot',x,.28,z,.22,.27,.38,mats.peach,10);
  cylinder(parent,'Plant stem',x,.67,z,.035,.035,.55,mats.green,7);
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5;
    sphere(parent,'Leaf',x+Math.cos(a)*.2,.72+Math.sin(i*3)*.05,z+Math.sin(a)*.2,.12*scale,.22*scale,.09*scale,mats.green);
  }
}
function rug(x,z,w,d,material,room){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,.035,d),material);m.position.set(x,.26,z);m.receiveShadow=true;m.userData={label:'Soft rug',room,kind:'decoration'};house.add(m);clickable.push(m);
}
function buildLiving(){
  const r='living'; roomFloor(r,-2.25,-1.75,4.5,3.5,mats.floorLight);
  rug(-2.3,-1.8,2.4,1.7,mats.cream,r);
  box(house,'Sofa',-2.65,.65,-2.65,2.0,.65,.72,mats.sage,{room:r,clickable:true});
  box(house,'Sofa back',-2.65,1.05,-2.98,2,.65,.22,mats.sage,{room:r,clickable:true});
  box(house,'Coffee table',-1.85,.48,-1.55,1.25,.18,.72,mats.wood,{room:r,clickable:true});
  cylinder(house,'Plant pot',-3.85,.35,-.45,.22,.25,.35,mats.peach,10,{room:r,clickable:true});
  sphere(house,'Plant leaves',-3.85,.85,-.45,.4,.6,.4,mats.green,{room:r});
  box(house,'TV console',-.55,.48,-2.95,1.1,.45,.35,mats.wood,{room:r,clickable:true});
  box(house,'Television',-.55,1.0,-2.98,.85,.55,.08,mats.darkWood,{room:r,clickable:true});
  roomTargets[r].set(-2.2,.4,-1.8);
}
function buildKitchen(){
  const r='kitchen'; roomFloor(r,1.55,-1.75,3.1,3.5,mats.floor);
  box(house,'Kitchen counter',1.45,.62,-2.9,2.45,.65,.65,mats.cream,{room:r,clickable:true});
  box(house,'Countertop',1.45,1.0,-2.9,2.55,.12,.72,mats.white,{room:r});
  box(house,'Refrigerator',2.72,1.0,-1.0,.72,1.75,.72,mats.white,{room:r,clickable:true});
  box(house,'Dining table',.95,.72,-.85,1.25,.18,.85,mats.wood,{room:r,clickable:true});
  for(const [x,z] of [[.55,-.55],[1.35,-.55],[.55,-1.15],[1.35,-1.15]]){
    box(house,'Dining chair',x,.48,z,.28,.5,.28,mats.sage,{room:r,clickable:true});
  }
  roomTargets[r].set(1.55,.4,-1.75);
}
function buildBedroom(){
  const r='bedroom'; roomFloor(r,-2.25,1.8,4.5,3.1,mats.floor);
  rug(-2.2,1.85,2.5,1.7,mats.cream,r);
  box(house,'Double bed base',-2.25,.52,1.85,2.15,.42,1.55,mats.wood,{room:r,clickable:true});
  box(house,'Mattress',-2.25,.79,1.85,2.05,.22,1.48,mats.white,{room:r,clickable:true});
  box(house,'Peach blanket',-2.25,.94,2.25,2.0,.12,.72,mats.peach,{room:r,clickable:true});
  box(house,'Headboard',-2.25,1.15,1.0,2.2,.9,.18,mats.darkWood,{room:r});
  box(house,'Wardrobe',-3.95,1.1,2.55,.65,1.7,1.0,mats.cream,{room:r,clickable:true});
  box(house,'Bedside table',-.85,.58,1.0,.55,.65,.55,mats.wood,{room:r,clickable:true});
  cylinder(house,'Bedside lamp',-.85,1.1,1.0,.16,.16,.35,mats.peach,10,{room:r});
  roomTargets[r].set(-2.2,.4,1.8);
}
function buildBathroom(){
  const r='bathroom'; roomFloor(r,1.55,1.8,3.1,3.1,mats.cream);
  box(house,'Bathtub',2.1,.48,2.55,1.55,.48,.85,mats.white,{room:r,clickable:true});
  box(house,'Vanity',.45,.65,.85,.75,.75,.55,mats.wood,{room:r,clickable:true});
  sphere(house,'Sink',.45,1.08,.85,.28,.09,.22,mats.white,{room:r});
  box(house,'Mirror',.45,1.65,.53,.65,.75,.08,mats.glass,{room:r});
  cylinder(house,'Toilet base',2.55,.4,.95,.27,.32,.48,mats.white,12,{room:r,clickable:true});
  sphere(house,'Toilet seat',2.55,.68,.95,.32,.1,.32,mats.white,{room:r});
  roomTargets[r].set(1.55,.4,1.8);
}
function buildNursery(){
  const r='nursery'; roomFloor(r,0,4.65,3.1,2.6,mats.floorLight);
  rug(0,4.7,2.15,1.6,mats.cream,r);
  box(house,'Baby crib',-.55,.68,4.65,1.35,.78,.85,mats.white,{room:r,clickable:true});
  box(house,'Crib mattress',-.55,1.05,4.65,1.18,.12,.7,mats.peach,{room:r});
  for(const x of [-1.18,-.95,-.72,-.49,-.26,-.03]){
    box(house,'Crib rail',x,.88,4.65,.045,.55,.045,mats.wood,{room:r});
  }
  box(house,'Nursery bookshelf',1.1,.85,5.4,.65,1.3,.35,mats.white,{room:r,clickable:true});
  box(house,'Rocking chair',.9,.55,4.0,.72,.65,.7,mats.peach,{room:r,clickable:true});
  sphere(house,'Teddy bear',-.55,1.25,4.55,.17,.2,.15,mats.wood,{room:r,clickable:true});
  plant(house,1.25,4.0,.8);
  roomTargets[r].set(0,.4,4.65);
}
function buildHouse(){
  // garden base
  box(world,'Garden',0,-.12,.6,13,.18,12,mats.grass,{kind:'environment'});
  // foundation
  box(house,'House foundation',-.25,.0,.55,8.1,.22,8.0,mats.trim);
  buildLiving();buildKitchen();buildBedroom();buildBathroom();buildNursery();
  // Exterior walls are segmented to preserve cutaway dollhouse look.
  const h=2.25,t=.16;
  wall('Back wall',-.25,1.25,4.55,8.0,h,t,'');
  wall('Left wall',-4.25,1.25,.55,t,h,8.0,'');
  wall('Front left wall',-2.4,1.25,-3.45,3.7,h,t,'');
  wall('Front right wall',2.0,1.25,-3.45,4.5,h,t,'');
  wall('Right wall',3.75,1.25,.55,t,h,8.0,'');
  wall('Bedroom divider',-.25,1.15,.15, .14,2.0,3.0,'bedroom');
  wall('Kitchen divider',0,1.15,-1.75,.14,2.0,3.4,'kitchen');
  wall('Bathroom divider',0,1.15,1.85,.14,2.0,3.1,'bathroom');
  wall('Nursery divider',0,1.15,3.3,3.1,2.0,.14,'nursery');
  // roof-free windows
  box(house,'Front window frame',-2.8,1.4,-3.38,1.15,1.0,.09,mats.wood);
  box(house,'Front window glass',-2.8,1.4,-3.31,1.0,.82,.035,mats.glass);
  // garden details
  for(let i=0;i<18;i++){
    const x=-6+Math.random()*12,z=-5+Math.random()*11;
    if(Math.abs(x)<4.5&&Math.abs(z)<4.5)continue;
    sphere(world,'Garden shrub',x,.12,z,.18+Math.random()*.15,.12,.18+Math.random()*.15,mats.grass2);
  }
  for(const [x,z] of [[-5,-3.8],[-5,4.2],[5,-3.8],[5,4.2],[4.8,1.5]]){
    cylinder(world,'Tree trunk',x,.85,z,.16,.2,1.7,mats.wood,8);
    sphere(world,'Tree crown',x,2.0,z,.9,1.0,.9,mats.green);
    sphere(world,'Tree crown',x+.35,2.2,z-.1,.65,.7,.65,mats.sage);
  }
  // path stepping stones
  for(let i=0;i<5;i++)box(world,'Garden stepping stone',-1.3+i*.55,-.005,-4.9,.38,.08,.32,mats.cream);
}
buildHouse();

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let down = null;
renderer.domElement.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};});
renderer.domElement.addEventListener('pointerup',e=>{
  if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>8){down=null;return;}
  const rect=renderer.domElement.getBoundingClientRect();
  pointer.x=((e.clientX-rect.left)/rect.width)*2-1;
  pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
  raycaster.setFromCamera(pointer,camera);
  const hits=raycaster.intersectObjects(clickable,false);
  if(hits.length){
    const obj=hits[0].object;
    if(obj.userData.room && roomTargets[obj.userData.room]) selectRoom(obj.userData.room);
    else showToast(obj.userData.label || 'A little detail in your home');
  }
  down=null;
});

let currentRoom='home';
let anim=null;
function setCamera(target,zoom,label){
  const endPos=target.clone().add(new THREE.Vector3(9,10,10));
  anim={start:performance.now(),duration:850,fromPos:camera.position.clone(),toPos:endPos,fromTarget:controls.target.clone(),toTarget:target.clone(),fromZoom:camera.zoom,toZoom:zoom};
  viewLabel.textContent=label.toUpperCase();
}
function selectRoom(room){
  currentRoom=room;
  document.querySelectorAll('.room-card').forEach(b=>b.classList.toggle('active',b.dataset.room===room));
  if(room==='home'){setCamera(new THREE.Vector3(0,.4,.5),1.0,'Whole house');document.getElementById('roomView').classList.remove('chosen');}
  else {setCamera(roomTargets[room]||new THREE.Vector3(0,.4,0),1.65,room+' room');}
}
document.querySelectorAll('.room-card').forEach(b=>b.addEventListener('click',()=>selectRoom(b.dataset.room)));
document.getElementById('homeView').addEventListener('click',()=>selectRoom('home'));
document.getElementById('roomView').addEventListener('click',()=>{
  if(currentRoom==='home')selectRoom('living');else selectRoom(currentRoom);
});
document.getElementById('resetView').addEventListener('click',()=>selectRoom('home'));

function showToast(msg){
  toast.textContent=msg;toast.classList.add('show');
  clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove('show'),1900);
}
document.getElementById('helpButton').addEventListener('click',()=>showToast('Choose a room below, then drag or pinch to explore your home.'));
document.querySelectorAll('[data-soon]').forEach(b=>b.addEventListener('click',()=>showToast(b.dataset.soon+' is coming in a future update.')));

function resize(){
  const w=mount.clientWidth,h=mount.clientHeight;
  renderer.setSize(w,h,false);
  const aspect=w/h,frustum=8;
  camera.left=-frustum*aspect/2;camera.right=frustum*aspect/2;
  camera.top=frustum/2;camera.bottom=-frustum/2;camera.updateProjectionMatrix();
}
const observer=new ResizeObserver(resize);observer.observe(mount);resize();

function animate(now){
  requestAnimationFrame(animate);
  if(anim){
    const t=Math.min(1,(now-anim.start)/anim.duration);
    const ease=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
    camera.position.lerpVectors(anim.fromPos,anim.toPos,ease);
    controls.target.lerpVectors(anim.fromTarget,anim.toTarget,ease);
    camera.zoom=THREE.MathUtils.lerp(anim.fromZoom,anim.toZoom,ease);
    camera.updateProjectionMatrix();
    if(t>=1)anim=null;
  }
  controls.update();
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);
loading.style.display='none';

if('serviceWorker' in navigator && location.protocol.startsWith('http')){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}
