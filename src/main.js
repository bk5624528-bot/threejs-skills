import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import './style.css';

const container = document.querySelector('#scene');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
container.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, .1, 100);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 10;
controls.maxDistance = 28;
controls.minPolarAngle = .45;
controls.maxPolarAngle = Math.PI / 2.05;
controls.autoRotate = true;
controls.autoRotateSpeed = .35;
const target = new THREE.Vector3(0, 3.7, 0);
controls.target.copy(target);
function resetView() { camera.position.set(10, 9, 16); controls.target.copy(target); controls.update(); }
resetView();
document.querySelector('#reset').addEventListener('click', resetView);
scene.add(new THREE.HemisphereLight(0xf5fff1, 0x588b80, 2.1));
const sun = new THREE.DirectionalLight(0xfff6d6, 3.2); sun.position.set(-6, 12, 8); scene.add(sun);
const fill = new THREE.DirectionalLight(0xb2e8dc, 1.1); fill.position.set(6, 4, -8); scene.add(fill);
const mat = (color, extra={}) => new THREE.MeshStandardMaterial({color, roughness: .86, flatShading:true, ...extra});
const grass = mat(0x80b769), grassLight = mat(0x9bc978), earth = mat(0xa87850), sand = mat(0xe1cc90), trunkMat = mat(0x896343), trunkLight = mat(0xa77b50);
const greens = [0x4b8f61,0x5ca46a,0x70b674,0x83c180,0x97ca88,0x65aa70].map(c=>mat(c));
const world = new THREE.Group(); scene.add(world);
function mesh(geometry, material, x=0,y=0,z=0, parent=world) { const m=new THREE.Mesh(geometry,material); m.position.set(x,y,z); parent.add(m); return m; }
function coneBetween(a,b,r1,r2,material,segments=7) { const dir=new THREE.Vector3().subVectors(b,a); const m=mesh(new THREE.CylinderGeometry(r2,r1,dir.length(),segments),material); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize()); return m; }
// A little floating ocean, built in layers like a miniature diorama.
const waterMat=mat(0x70c6bd,{metalness:.05,roughness:.45});
mesh(new THREE.CylinderGeometry(5.6,5.35,.32,96),mat(0x6bb8b1),0,-.30,0);
mesh(new THREE.CylinderGeometry(5.6,5.6,.08,96),waterMat,0,-.11,0);
const waterEdge=mesh(new THREE.TorusGeometry(5.48,.035,6,96),mat(0xace2cf),0,-.045,0); waterEdge.rotation.x=Math.PI/2;
// Sand and grassy, low-poly island.
mesh(new THREE.CylinderGeometry(2.18,2.35,.34,13),sand,0,.08,0);
mesh(new THREE.CylinderGeometry(1.92,2.17,.38,13),earth,0,.34,0);
mesh(new THREE.CylinderGeometry(1.94,1.94,.14,13),grass,0,.59,0);
mesh(new THREE.CylinderGeometry(1.75,1.9,.12,13),grassLight,0,.69,0);
// Root flares and trunk: curving upwards and branching into a wide crown.
const rootBase=new THREE.Vector3(0,.72,0);
for(let i=0;i<7;i++){let a=i*Math.PI*2/7; coneBetween(new THREE.Vector3(Math.cos(a)*.9,.72,Math.sin(a)*.9),new THREE.Vector3(Math.cos(a)*.25,1.42,Math.sin(a)*.25),.13,.3,trunkMat,5)}
const points=[rootBase,new THREE.Vector3(.05,2.0,0),new THREE.Vector3(-.08,3.4,.03),new THREE.Vector3(.12,4.8,0),new THREE.Vector3(.05,6.15,.02),new THREE.Vector3(.15,7.3,0)];
const radii=[.53,.43,.35,.27,.18,.07];
for(let i=0;i<points.length-1;i++) coneBetween(points[i],points[i+1],radii[i],radii[i+1],i%2?trunkLight:trunkMat,9);
const branches=[[[0,3.35,0],[-1.4,5.55,.15],.24,.09],[[0,4.2,0],[1.65,6.15,.1],.23,.08],[[0,4.8,0],[-1.2,6.75,-.35],.18,.06],[[.05,5.2,0],[1,7.25,-.45],.16,.05],[[0,3.8,.1],[.35,5.8,1.25],.2,.06],[[0,4.5,-.05],[-.4,6.35,-1.35],.18,.06]];
branches.forEach(([a,b,r1,r2])=>coneBetween(new THREE.Vector3(...a),new THREE.Vector3(...b),r1,r2,trunkMat));
// Clusters create the silhouette of an enormous leafy tree, not a perfect sphere.
const crown=new THREE.Group(); world.add(crown);
const clusters=[[-1.48,5.75,.05,1.12],[-.8,6.45,.75,1.18],[.35,6.25,1.15,1.12],[1.45,6.25,.35,1.12],[1.15,7.03,-.5,1.17],[.1,7.52,.1,1.28],[-1.05,7.17,-.5,1.12],[-.1,6.5,-1.05,1.12],[.2,8.13,-.1,.85],[-1.9,6.45,-.25,.75],[1.9,6.85,-.1,.75]];
clusters.forEach(([x,y,z,r],i)=>{const m=mesh(new THREE.IcosahedronGeometry(r,2),greens[i%greens.length],x,y,z,crown);m.scale.set(1.12,.76,1);});
// Seeded details make the tiny island feel lived in.
let seed=22; const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const flowerMats=[mat(0xfff0be),mat(0xf7c3a9),mat(0xfff5dc)];
for(let i=0;i<45;i++){const a=rand()*Math.PI*2, r=.85+rand()*.92, x=Math.cos(a)*r,z=Math.sin(a)*r; if(i<18){const blade=mesh(new THREE.ConeGeometry(.07,.25,4),grass,x,.84,z);blade.rotation.z=(rand()-.5)*.5;}else{const stem=mesh(new THREE.CylinderGeometry(.012,.012,.17,4),mat(0x5b9662),x,.84,z);const flower=mesh(new THREE.IcosahedronGeometry(.055,0),flowerMats[i%3],x,.95,z);}}
for(let i=0;i<7;i++){let a=rand()*Math.PI*2,r=1.65+rand()*.28;const rock=mesh(new THREE.IcosahedronGeometry(.12+rand()*.13,0),mat(i%2?0xb9bba0:0xd2c9a7),Math.cos(a)*r,.78,Math.sin(a)*r);rock.scale.y=.6;}
// Thin pale ripples on the ocean surface.
const rippleMat=new THREE.MeshBasicMaterial({color:0xc5eee0,transparent:true,opacity:.65,side:THREE.DoubleSide});
const ripples=[];
for(let i=0;i<12;i++){const a=rand()*Math.PI*2,r=2.65+rand()*2.35;const arc=mesh(new THREE.RingGeometry(.17,.195,24,1,0,Math.PI*(.55+rand()*.7)),rippleMat,Math.cos(a)*r,-.052,Math.sin(a)*r);arc.rotation.x=-Math.PI/2;arc.rotation.z=rand()*6; ripples.push(arc);}
// Tiny boat drifting beside the island.
const boat=new THREE.Group(); world.add(boat); boat.position.set(2.9,.08,1.55); boat.rotation.y=-.65;
const hull=mesh(new THREE.CylinderGeometry(.25,.13,.22,3),mat(0x9a694d),0,.06,0,boat);hull.rotation.y=Math.PI/2;hull.scale.set(.75,1,1.9);
mesh(new THREE.CylinderGeometry(.022,.022,.75,6),trunkMat,0,.49,0,boat);
const sailShape=new THREE.Shape();sailShape.moveTo(.03,.1);sailShape.lineTo(.03,.72);sailShape.lineTo(.46,.13);sailShape.closePath();
mesh(new THREE.ShapeGeometry(sailShape),mat(0xfff4d9,{side:THREE.DoubleSide}),0,.18,0,boat);
// A couple of birds, drawn as delicate curved silhouettes.
const birds=[];
function bird(x,y,z,s){const group=new THREE.Group();group.position.set(x,y,z);group.scale.setScalar(s);scene.add(group);birds.push({group, x, y});for(let side of [-1,1]){const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,0,0),new THREE.Vector3(side*.2,.15,0),new THREE.Vector3(side*.4,.03,0));const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(12)),new THREE.LineBasicMaterial({color:0x719d8c}));group.add(line)}}
bird(-3.1,7.5,-1,.7);bird(-2.5,8.05,-2,.45);bird(3.4,8.4,-2,.55);
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight); if(innerWidth<700){camera.setViewOffset(innerWidth,innerHeight,-innerWidth*.04,-innerHeight*.10,innerWidth,innerHeight)}else{camera.setViewOffset(innerWidth,innerHeight,-innerWidth*.10,0,innerWidth,innerHeight)}}
resize(); window.addEventListener('resize',resize);
const timer=new THREE.Timer(); timer.connect(document);
let playing=true, sceneTime=0;
const playButton=document.querySelector('#play-pause');
playButton.addEventListener('click',()=>{
  playing=!playing;
  controls.autoRotate=playing;
  playButton.innerHTML=playing?'❚❚ <span>PAUSE</span>':'▶ <span>PLAY</span>';
  playButton.setAttribute('aria-label',playing?'Pause animation':'Play animation');
});

// Record the animated scene, without the interface, to a locally downloadable WebM.
const recordButton=document.querySelector('#record');
const status=document.querySelector('#record-status');
let recorder=null, recordTimer=null;
const setStatus=(message)=>{status.textContent=message;status.classList.toggle('visible',!!message)};
if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
  recordButton.disabled=true;
  recordButton.title='Video recording is not supported by this browser';
}
recordButton.addEventListener('click',()=>{
  if (recorder && recorder.state !== 'inactive') { recorder.stop(); return; }
  const mimeType=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(type=>MediaRecorder.isTypeSupported(type));
  if (!mimeType) { setStatus('WebM recording is not supported in this browser.'); return; }
  try {
    // A second canvas adds the soft sky gradient behind the transparent 3D scene.
    const canvas=document.createElement('canvas');
    canvas.width=renderer.domElement.width; canvas.height=renderer.domElement.height;
    const ctx=canvas.getContext('2d');
    const stream=canvas.captureStream(30);
    recorder=new MediaRecorder(stream,{mimeType, videoBitsPerSecond:5000000});
    const chunks=[];
    recorder.ondataavailable=(event)=>{if(event.data.size) chunks.push(event.data)};
    recorder.onstop=()=>{
      clearTimeout(recordTimer);
      stream.getTracks().forEach(track=>track.stop());
      recordButton.classList.remove('recording');
      recordButton.innerHTML='● <span>SAVE VIDEO</span>';
      if(chunks.length){
        const url=URL.createObjectURL(new Blob(chunks,{type:mimeType}));
        const link=document.createElement('a');link.href=url;link.download='little-world.webm';link.click();
        setTimeout(()=>URL.revokeObjectURL(url),60000);
        setStatus('Your video has been saved.');
      } else setStatus('No video was captured. Please try again.');
      setTimeout(()=>setStatus(''),4000);
    };
    recorder.onerror=()=>setStatus('Recording failed in this browser.');
    recorder.start();
    recordButton.classList.add('recording');
    recordButton.innerHTML='■ <span>STOP & SAVE</span>';
    setStatus('Recording 15 seconds · click stop to save early');
    const capture=()=>{
      if(!recorder || recorder.state !== 'recording') return;
      const gradient=ctx.createLinearGradient(0,0,0,canvas.height);
      gradient.addColorStop(0,'#c8e8df');gradient.addColorStop(.6,'#dff0dd');gradient.addColorStop(1,'#eaf1dd');
      ctx.fillStyle=gradient;ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(renderer.domElement,0,0,canvas.width,canvas.height);
      requestAnimationFrame(capture);
    };
    capture();
    recordTimer=setTimeout(()=>{if(recorder && recorder.state==='recording')recorder.stop()},15000);
  } catch (error) { setStatus('Could not start recording in this browser.'); console.error(error); }
});
renderer.setAnimationLoop(()=>{
  timer.update(); const delta=Math.min(timer.getDelta(),.1);
  if(playing) sceneTime+=delta;
  controls.update(delta);
  boat.position.y=.08+Math.sin(sceneTime*1.3)*.035;
  boat.rotation.z=Math.sin(sceneTime*1.1)*.035;
  crown.rotation.z=Math.sin(sceneTime*.55)*.008;
  ripples.forEach((arc,i)=>{const scale=1+.15*Math.sin(sceneTime*1.1+i);arc.scale.setScalar(scale)});
  birds.forEach(({group,x,y},i)=>{group.position.x=x+Math.sin(sceneTime*.35+i)*.3;group.position.y=y+Math.sin(sceneTime*.7+i)*.08});
  renderer.render(scene,camera);
});
document.querySelector('#loading').classList.add('done');
