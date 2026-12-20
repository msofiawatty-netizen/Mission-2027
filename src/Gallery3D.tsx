import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';

type Props={months:string[];unlocked:(i:number)=>boolean;onMonth:(i:number)=>void;onDiscovery:(i:number)=>void};

export default function Gallery3D({months,unlocked,onMonth,onDiscovery}:Props){
 const host=useRef<HTMLDivElement>(null),joystick=useRef({x:0,y:0});
 const [stick,setStick]=useState({x:0,y:0});
 const joyPointer=useRef<number|null>(null),lookPointer=useRef<number|null>(null),lookLast=useRef({x:0,y:0});
 const callbacks=useRef({onMonth,onDiscovery});callbacks.current={onMonth,onDiscovery};
 const updateStick=(e:React.PointerEvent<HTMLDivElement>)=>{const r=e.currentTarget.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),max=r.width*.34,len=Math.hypot(dx,dy)||1,k=Math.min(1,max/len),v={x:dx*k/max,y:dy*k/max};joystick.current=v;setStick(v)};
 const startStick=(e:React.PointerEvent<HTMLDivElement>)=>{joyPointer.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);updateStick(e)};
 const moveStick=(e:React.PointerEvent<HTMLDivElement>)=>{if(joyPointer.current===e.pointerId)updateStick(e)};
 const stopStick=(e:React.PointerEvent<HTMLDivElement>)=>{if(joyPointer.current===e.pointerId){joyPointer.current=null;joystick.current={x:0,y:0};setStick({x:0,y:0})}};
 const startLook=(e:React.PointerEvent<HTMLDivElement>)=>{lookPointer.current=e.pointerId;lookLast.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)};
 const moveLook=(e:React.PointerEvent<HTMLDivElement>)=>{if(lookPointer.current!==e.pointerId)return;const dx=e.clientX-lookLast.current.x,dy=e.clientY-lookLast.current.y;lookLast.current={x:e.clientX,y:e.clientY};window.dispatchEvent(new CustomEvent('gallery-look',{detail:{dx,dy}}))};
 const stopLook=(e:React.PointerEvent<HTMLDivElement>)=>{if(lookPointer.current===e.pointerId)lookPointer.current=null};

 useEffect(()=>{
  const root=host.current;if(!root)return;
  const scene=new THREE.Scene();scene.background=new THREE.Color('#d7d0bd');scene.fog=new THREE.Fog('#d7d0bd',48,105);
  const camera=new THREE.PerspectiveCamera(68,root.clientWidth/root.clientHeight,.1,140);camera.position.set(0,1.66,10);camera.rotation.order='YXZ';
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.7));renderer.setSize(root.clientWidth,root.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;root.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight('#fff4dc','#655044',2.0));
  const sun=new THREE.DirectionalLight('#fff0d0',2.5);sun.position.set(-12,20,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
  const warm=new THREE.PointLight('#ffe0a6',42,34);warm.position.set(0,6,3);scene.add(warm);
  const blue=new THREE.PointLight('#a5bcd6',16,24);blue.position.set(15,5,-25);scene.add(blue);
  const redLight=new THREE.PointLight('#a34a3e',12,22);redLight.position.set(-16,4,-38);scene.add(redLight);

  const mat=(color:string,roughness=.78,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const plaster=mat('#d7c7a8'),pale=mat('#e8ddc6'),wood=mat('#4a2e27',.58),darkWood=mat('#231815',.62),red=mat('#4d0e12',.65),brass=mat('#b58c50',.38,.55),blueTile=mat('#7897ad',.42,.18),stone=mat('#b5a58b',.84),green=mat('#68765b');
  const solids:{x:number;z:number;w:number;d:number}[]=[];
  const solid=(x:number,z:number,w:number,d:number)=>solids.push({x,z,w,d});
  const add=(g:THREE.Object3D)=>{scene.add(g);return g};
  const box=(x:number,y:number,z:number,w:number,h:number,d:number,m:THREE.Material,cast=true)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;scene.add(o);return o};
  const cyl=(x:number,y:number,z:number,r1:number,r2:number,h:number,m:THREE.Material,seg=16)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m);o.position.set(x,y,z);o.castShadow=true;scene.add(o);return o};
  const floor=(x:number,z:number,w:number,d:number,m:THREE.Material)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set(x,.015,z);o.receiveShadow=true;scene.add(o);return o};
  const textTexture=(label:string,small=false)=>{
   const c=document.createElement('canvas');c.width=1024;c.height=small?160:220;const ctx=c.getContext('2d')!;ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle='#f5efc6';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=small?'bold 58px Georgia':'bold 42px Georgia';ctx.fillText(label,512,c.height/2,970);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
  };
  const plaque=(label:string,x:number,y:number,z:number,w=2.3)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,.42),new THREE.MeshBasicMaterial({map:textTexture(label,true),transparent:true,side:THREE.DoubleSide}));p.position.set(x,y,z);scene.add(p);return p};
  const wall=(x:number,y:number,z:number,w:number,h:number,d:number,m:THREE.Material=plaster)=>box(x,y,z,w,h,d,m);

  // A restored Deccan wada-inspired museum: courtyard, verandah, galleries and a quieter rear wing.
  floor(0,2,34,30,stone);floor(0,-25,17,28,stone);floor(-19,-18,20,24,stone);floor(19,-18,20,24,stone);floor(-19,-47,20,27,stone);floor(19,-47,20,27,stone);floor(0,-66,28,13,stone);
  // patterned threshold bands and inlaid floor medallions
  for(let z of [13,-12,-39,-60]){box(0,.035,z,30,.035,.16,brass,false);for(let x=-13;x<=13;x+=2.6)cyl(x,.045,z, .055,.055,.025,blueTile,8)}
  const med=new THREE.Mesh(new THREE.CircleGeometry(4.6,64),mat('#c9ad78',.55,.12));med.rotation.x=-Math.PI/2;med.position.set(0,.04,1);scene.add(med);
  const med2=new THREE.Mesh(new THREE.RingGeometry(5.0,5.35,64),brass);med2.rotation.x=-Math.PI/2;med2.position.set(0,.05,1);scene.add(med2);
  // Outer walls are broken by deep portals, so rooms read as connected places rather than boxes.
  wall(-17,4,-1,.55,8,27);wall(17,4,-1,.55,8,27);solid(-17,-1,.7,27);solid(17,-1,.7,27);
  wall(-8.5,4,-14,17,.5,.55);wall(8.5,4,-14,17,.5,.55);
  wall(-28.5,4,-20,.5,8,22);wall(28.5,4,-20,.5,8,22);wall(-28.5,4,-48,.5,8,25);wall(28.5,4,-48,.5,8,25);solid(-28.5,-20,.7,22);solid(28.5,-20,.7,22);solid(-28.5,-48,.7,25);solid(28.5,-48,.7,25);
  wall(-8.5,4,-59,17,.5,.5);wall(8.5,4,-59,17,.5,.5);
  // Partial partitions and arch piers create changing sightlines and side rooms.
  for(const side of [-1,1]){wall(side*8.5,2.3,-25,.28,4.6,13);wall(side*8.5,2.3,-45,.28,4.6,11);wall(side*23.5,3.8,-32,.35,7.6,22);solid(side*8.5,-25,.45,13);solid(side*8.5,-45,.45,11);solid(side*23.5,-32,.5,22)}
  const arch=(x:number,z:number,w:number=5,h:number=5.5,rot=0)=>{
   const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;
   for(const px of [-w/2,w/2]){const p=new THREE.Mesh(new THREE.BoxGeometry(.55,h,.72),plaster);p.position.set(px,h/2,0);p.castShadow=true;g.add(p);const cap=new THREE.Mesh(new THREE.BoxGeometry(.78,.22,.9),brass);cap.position.set(px,h+.05,0);g.add(cap)}
   const lintel=new THREE.Mesh(new THREE.BoxGeometry(w+.65,.6,.72),wood);lintel.position.y=h;g.add(lintel);
   const curve=new THREE.Mesh(new THREE.TorusGeometry(w/2,.28,10,32,Math.PI),brass);curve.position.set(0,h,0);curve.rotation.z=Math.PI;g.add(curve);scene.add(g);return g;
  };
  arch(0,13,12,6);
  // Exterior forecourt: the visitor begins outside, facing the whole museum.
  floor(0,34,54,48,stone);floor(0,18,18,10,mat('#9d8c73'));floor(0,34,8,42,mat('#c7b18a'));
  // Broad front wings frame a tall central entrance pavilion.
  wall(-12.5,5.1,13.8,9,10.2,.8,plaster);wall(12.5,5.1,13.8,9,10.2,.8,plaster);
  wall(-22,4.4,13.8,10,8.8,.8,stone);wall(22,4.4,13.8,10,8.8,.8,stone);
  box(0,9.2,13.55,13,.65,1.25,wood);box(0,10.15,13.55,11.8,.22,1.35,brass);
  const pediment=new THREE.Mesh(new THREE.ConeGeometry(7.2,3.5,4),plaster);pediment.rotation.y=Math.PI/4;pediment.scale.set(1,.72,.18);pediment.position.set(0,11.1,13.45);scene.add(pediment);
  for(const x of [-5.5,-3.7,3.7,5.5]){cyl(x,4.6,12.2,.34,.42,9.2,stone,16);cyl(x,9.25,12.2,.62,.62,.28,brass,16);cyl(x,.18,12.2,.62,.62,.3,stone,16)}
  // Tall windows, carved roofline and a brass-and-glass crest.
  for(const side of [-1,1])for(const x of [side*12.5,side*19.2]){
   box(x,5.2,13.28,2.5,4.8,.16,wood);
   const pane=box(x,5.2,13.17,1.95,4.15,.05,blueTile,false);
   pane.material=new THREE.MeshStandardMaterial({color:'#9db7c0',roughness:.25,metalness:.12,transparent:true,opacity:.7});
   box(x,5.2,13.08,.12,4.35,.08,brass,false);box(x,5.2,13.08,2.1,.12,.08,brass,false);
  }
  box(-17,9.1,13.35,10,.35,1.05,wood);box(17,9.1,13.35,10,.35,1.05,wood);
  for(let x=-25;x<=25;x+=2.5)box(x,9.55,13.35,.16,.55,.5,brass,false);
  const crest=new THREE.Group();crest.position.set(0,8.25,12.85);
  crest.add(new THREE.Mesh(new THREE.TorusGeometry(.85,.1,12,48),brass));
  const crestOrb=new THREE.Mesh(new THREE.SphereGeometry(.38,24,18),blueTile);crestOrb.position.z=.02;crest.add(crestOrb);scene.add(crest);
  // Formal garden: clipped hedges, planted beds, lanterns and a central fountain.
  const hedge=mat('#53634c'),flower=mat('#9b5d58');
  for(const side of [-1,1]){
   for(let z=22;z<=46;z+=8){box(side*14,.65,z,7,1.3,2.1,hedge);solid(side*14,z,7.2,2.2)}
   for(let z=22;z<=46;z+=8){cyl(side*8,.25,z,.8,.9,.5,stone,12);for(let j=0;j<5;j++){const a=j*Math.PI*2/5;const bloom=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),flower);bloom.position.set(side*8+Math.cos(a)*.35,.65,z+Math.sin(a)*.35);scene.add(bloom)}}
   for(let z=24;z<=44;z+=10){cyl(side*23,2.2,z,.16,.2,4.4,wood,10);const lantern=new THREE.Mesh(new THREE.BoxGeometry(.62,.82,.62),new THREE.MeshStandardMaterial({color:'#e8c98b',emissive:'#8e5b25',emissiveIntensity:.7,transparent:true,opacity:.8}));lantern.position.set(side*23,4.6,z);scene.add(lantern);const glow=new THREE.PointLight('#f0c987',5,8);glow.position.set(side*23,4.5,z);scene.add(glow)}
  }
  cyl(0,.32,31,3.3,3.6,.64,stone,32);cyl(0,1.05,31,2.5,2.8,.45,brass,32);
  const fountainWater=new THREE.Mesh(new THREE.CircleGeometry(2.25,40),new THREE.MeshPhysicalMaterial({color:'#7897ad',roughness:.16,metalness:.22,transparent:true,opacity:.82}));fountainWater.rotation.x=-Math.PI/2;fountainWater.position.set(0,1.3,31);scene.add(fountainWater);
  cyl(0,1.8,31,.28,.42,.95,stone,16);cyl(0,2.35,31,.95,.15,.28,brass,24);
  for(const [x,z] of [[-24,27],[24,27],[-24,43],[24,43]] as [number,number][]){cyl(x,2.8,z,.32,.52,5.6,wood,12);for(let j=0;j<3;j++){const crown=new THREE.Mesh(new THREE.SphereGeometry(2.1-j*.22,14,12),green);crown.position.set(x+(j-1)*.65,5.2+j*.6,z);crown.scale.set(1,.82,1);scene.add(crown)}}
  // The doors sit in the central opening; the facade frames them without blocking them.
  // Visitors first see the closed timber entrance; the doors swing wide before the camera glides in.
  const entryLeft=new THREE.Group(),entryRight=new THREE.Group();entryLeft.position.set(-1.325,0,13.15);entryRight.position.set(1.325,0,13.15);
  const doorL=new THREE.Mesh(new THREE.BoxGeometry(2.65,4.85,.24),wood),doorR=new THREE.Mesh(new THREE.BoxGeometry(2.65,4.85,.24),wood);doorL.position.set(1.325,2.42,0);doorR.position.set(-1.325,2.42,0);entryLeft.add(doorL);entryRight.add(doorR);
  for(const [g,x] of [[entryLeft,1.325],[entryRight,-1.325]] as [THREE.Group,number][]){const inset=new THREE.Mesh(new THREE.BoxGeometry(2.25,4.35,.06),red);inset.position.set(x,2.42,.16);g.add(inset);const rail=new THREE.Mesh(new THREE.BoxGeometry(.12,3.8,.07),brass);rail.position.set(x,2.4,.22);g.add(rail);scene.add(g)}
  arch(-8.5,-17,5,5.4,Math.PI/2);arch(8.5,-17,5,5.4,-Math.PI/2);arch(-8.5,-47,5,5.4,Math.PI/2);arch(8.5,-47,5,5.4,-Math.PI/2);arch(0,-60,12,6);
  // Timber columns and a shaded verandah around the central court.
  for(let z=10;z>-57;z-=8){for(const x of [-14.8,14.8]){cyl(x,3.2,z,.27,.34,6.4,wood,12);cyl(x,6.42,z,.48,.48,.24,brass,12);cyl(x,.22,z,.52,.52,.34,stone,12)}}
  // Courtyard skylight ribs and hanging artwork.
  for(let x=-8;x<=8;x+=2.7){box(x,7.7,1,.12,.12,22,wood);box(x,7.62,1,.045,.035,22,brass,false)}
  const hanging=new THREE.Group();hanging.position.set(0,5.5,1);
  for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(1.15+i*.48,.07,12,72),i%2?blueTile:brass);r.rotation.set(.3+i*.25,.5+i*.32,.2);hanging.add(r)}add(hanging);
  // A low water court and garden at the back.
  const pool=new THREE.Mesh(new THREE.CircleGeometry(3.8,48),new THREE.MeshPhysicalMaterial({color:'#7897ad',metalness:.28,roughness:.18,transparent:true,opacity:.82,clearcoat:1}));pool.rotation.x=-Math.PI/2;pool.position.set(0,.08,-66);scene.add(pool);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;cyl(Math.cos(a)*5,.12,-66+Math.sin(a)*5,.38,.48,.2,brass,6)}
  // Ticket counter: timber desk, brass grille, ticket rolls, bell and a little queue rail.
  box(-8.4,1.05,8,5.5,1.35,1.35,wood);solid(-8.4,8,5.9,1.8);box(-8.4,1.78,8,5.7,.12,1.55,brass);box(-8.4,1.46,7.25,5.2,.12,.08,red);
  for(let x=-10.6;x<=-6.2;x+=.55){box(x,2.15,7.35,.045,.62,.06,brass,false)}
  box(-8.4,2.05,7.28,5.4,.12,.08,wood);cyl(-6.3,1.9,7.2,.13,.13,.1,brass);cyl(-10.6,1.9,7.15,.12,.12,.16,brass);
  box(-8.4,2.55,7.1,2.5,.9,.08,red);plaque('TICKETS',-8.4,2.58,7.04,2);
  box(-11.8,.48,8,1.15,.12,.7,wood);for(let i=0;i<3;i++)box(-12.1+i*.28,.58,8,.18,.08,.35,mat('#d7c7a8'),false);
  // Reception desk and museum map stand.
  box(8.1,.9,7.8,4.4,1.1,1.25,wood);solid(8.1,7.8,4.8,1.7);box(8.1,1.5,7.8,4.5,.12,1.35,brass);box(8.1,1.65,7.12,2.4,.52,.06,red);plaque('INFORMATION',8.1,1.68,7.08,2.2);
  const mapStand=new THREE.Group();mapStand.position.set(11.6,0,4.5);solid(11.6,4.5,1.25,.8);box(11.6,.95,4.5,.9,1.8,.12,wood);box(11.6,1.88,4.42,1.1,.08,.18,brass);const map=new THREE.Mesh(new THREE.PlaneGeometry(.68,.85),new THREE.MeshBasicMaterial({color:'#e8ddc6',side:THREE.DoubleSide}));map.position.set(11.6,1.42,4.36);mapStand.add(map);add(mapStand);
  // Benches, chairs, side tables and plants are placed as public furniture, not decoration clutter.
  const bench=(x:number,z:number,rot=0)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;
   const seat=new THREE.Mesh(new THREE.BoxGeometry(2.4,.18,.68),wood);seat.position.y=.72;g.add(seat);
   const back=new THREE.Mesh(new THREE.BoxGeometry(2.4,.9,.16),red);back.position.set(0,1.16,-.25);g.add(back);
   for(const px of [-.92,.92]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.16,.72,.55),brass);leg.position.set(px,.36,0);g.add(leg)}
   scene.add(g);solid(x,z,2.65,.95);return g};
  bench(0,9,Math.PI);bench(-13,-11,Math.PI/2);bench(13,-34,-Math.PI/2);bench(-13,-53,Math.PI/2);
  const plant=(x:number,z:number)=>{solid(x,z,1.5,1.5);cyl(x,.38,z,.65,.48,.72,mat('#9b7654'),16);cyl(x,.78,z,.55,.55,.12,brass,16);
   for(let i=0;i<7;i++){const a=i*Math.PI*2/7,leaf=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),green);leaf.scale.set(.65,1.9,.55);leaf.position.set(x+Math.cos(a)*.35,1.45+Math.sin(i*2)*.18,z+Math.sin(a)*.35);leaf.rotation.z=Math.cos(a)*.55;scene.add(leaf)}cyl(x,1.15,z,.12,.12,.9,wood,8)};
  plant(-13,7);plant(13,7);plant(-25,-17);plant(25,-19);plant(-24,-50);plant(24,-50);
  // Wall-mounted artworks, textile panels and carved display niches.
  const painting=(x:number,y:number,z:number,rot:number,color:string,idx:number)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rot;
   const frame=new THREE.Mesh(new THREE.BoxGeometry(2.35,3.05,.18),brass);g.add(frame);
   const backing=new THREE.Mesh(new THREE.BoxGeometry(2.12,2.82,.12),wood);backing.position.z=.12;g.add(backing);
   const canvas=new THREE.Mesh(new THREE.PlaneGeometry(1.84,2.5),mat(color,.95));canvas.position.z=.2;g.add(canvas);
   const motif=new THREE.Mesh(idx%2?new THREE.TorusGeometry(.48,.1,10,40):new THREE.CircleGeometry(.52,32),idx%2?brass:blueTile);motif.position.set(0,.08,.28);g.add(motif);
   const line=new THREE.Mesh(new THREE.BoxGeometry(1.1,.045,.03),brass);line.position.set(0,-.8,.3);g.add(line);scene.add(g);return g};
  painting(-16.65,3.4,-8,Math.PI/2,'#a5bcd6',0);painting(16.65,3.4,-8,-Math.PI/2,'#8f4b3f',1);painting(-16.65,3.4,-31,Math.PI/2,'#b78d57',2);painting(16.65,3.4,-31,-Math.PI/2,'#71816d',3);
  // Glass display cabinets, plinths and labelled artefacts.
  const cabinet=(x:number,z:number)=>{solid(x,z,3.1,1.5);box(x,.65,z,2.8,1.25,1.15,wood);box(x,1.31,z,2.92,.1,1.25,brass);
   const glass=new THREE.Mesh(new THREE.BoxGeometry(2.7,1.05,1.08),new THREE.MeshPhysicalMaterial({color:'#dbe6e1',transparent:true,opacity:.16,roughness:.12,metalness:.1}));glass.position.set(x,1.9,z);scene.add(glass);
   cyl(x,1.48,z,.3,.38,.16,brass,12);const artifact=new THREE.Mesh(new THREE.TorusKnotGeometry(.26,.07,60,10),mat('#b58c50',.3,.5));artifact.position.set(x,1.78,z);scene.add(artifact);plaque('COLLECTION',x,1.02,z-.64,1.6)};
  cabinet(-20,-19);cabinet(20,-19);cabinet(-20,-43);cabinet(20,-43);
  // Souvenir shop: counter, open shelving, postcards and small boxed objects.
  box(21.2,1,-56,7.2,1.15,1.4,wood);solid(21.2,-56,7.6,1.8);box(21.2,1.62,-56,7.35,.12,1.5,brass);plaque('MUSEUM SHOP',21.2,2.05,-56.72,3);
  for(let y of [2.3,3.35]){box(21.2,y,-53.8,7,.12,.35,wood);for(let x=18.3;x<=24.1;x+=1.15){box(x,y+.32,-53.85,.65,.58,.22,red);box(x,y+.65,-53.85,.68,.08,.25,brass,false)}}
  // A stair hall and visible upper gallery balcony. The upper floor is a destination, not a flat ceiling.
  for(let i=0;i<11;i++){const step=new THREE.Mesh(new THREE.BoxGeometry(4.8,.28,.72),stone);step.position.set(-11.5+i*.18,.14+i*.29,-51+i*.7);step.rotation.y=.0;scene.add(step)}
  const stairRail=new THREE.Mesh(new THREE.BoxGeometry(.12,3.2,8),brass);stairRail.position.set(-13.8,2.1,-47.5);stairRail.rotation.x=-.38;scene.add(stairRail);
  box(-11,6.1,-43,9,.25,12,wood);box(-11,5.95,-37.1,9,.18,.2,brass);box(-11,5.95,-49,9,.18,.2,brass);
  for(let x=-14.7;x<=-7.3;x+=1.8){cyl(x,3.1,-43,.16,.22,6.2,wood,12);cyl(x,6.25,-43,.3,.3,.2,brass,12)}
  // Clock, noticeboard, guestbook and water station.
  const clockFace=new THREE.Mesh(new THREE.CircleGeometry(.78,48),mat('#e8ddc6'));clockFace.position.set(0,5.1,-13.65);scene.add(clockFace);
  const clockRim=new THREE.Mesh(new THREE.TorusGeometry(.86,.1,10,48),brass);clockRim.position.set(0,5.1,-13.58);scene.add(clockRim);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;const dot=cyl(Math.sin(a)*.61,5.1+Math.cos(a)*.61,-13.52,.035,.035,.025,red,8)}
  box(13,1.4,-11,2.8,2.5,.18,wood);solid(13,-11,3.1,.55);box(13,1.4,-10.88,2.55,2.2,.04,mat('#d6c39d'));plaque('TODAY AT THE MUSEUM',13,2.25,-10.83,2.35);
  for(let i=0;i<3;i++){const note=box(12.3+i*.68,1.35,-10.78,.48,.68,.04,[red,blueTile,brass][i]);note.rotation.z=(i-1)*.08}
  box(14,.65,-5,1.1,1.3,.8,wood);cyl(14,1.45,-5,.24,.24,.28,brass);cyl(14,1.8,-5,.18,.18,.35,blueTile);
  // Small human visitors: varied silhouettes placed in groups, not cloned crowd sprites.
  const visitor=(x:number,z:number,coat:string,turn=0)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=turn;
   const body=new THREE.Mesh(new THREE.CapsuleGeometry(.25,.78,4,8),mat(coat));body.position.y=1.12;g.add(body);
   const head=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),mat('#b88968'));head.position.y=1.82;g.add(head);
   const legs=mat('#3b302b');for(const dx of [-.12,.12]){const l=new THREE.Mesh(new THREE.CapsuleGeometry(.085,.55,3,6),legs);l.position.set(dx,.37,0);g.add(l)}
   const bag=new THREE.Mesh(new THREE.BoxGeometry(.28,.34,.12),wood);bag.position.set(.28,1.05,.16);g.add(bag);scene.add(g);return g};
  const people=[visitor(-3,4,'#526b78',.4),visitor(-1.8,3.4,'#8a5947',-.2),visitor(10,-18,'#69745d',2.5),visitor(11,-19,'#a5bcd6',2.1),visitor(-21,-35,'#6d4d3c',1.5),visitor(22,-42,'#8d6b4d',-1.4),visitor(2,-56,'#705a74',.5)];
  // Month portals are integrated into the side galleries; each one is individually numbered.
  const clickable:THREE.Object3D[]=[];
  const doorGold=brass,monthWood=red,monthColors=['#a5bcd6','#c18b67','#d0b77f','#728878','#a77e91','#d0b8a0'];
  months.forEach((name,i)=>{
   const side=i%2===0?-1:1,z=-17-Math.floor(i/2)*7.4;
   const g=new THREE.Group();g.position.set(side*8.15,0,z);g.rotation.y=side===-1?Math.PI/2:-Math.PI/2;
   const outer=new THREE.Mesh(new THREE.BoxGeometry(3.65,5.1,.32),doorGold);outer.position.y=2.55;g.add(outer);
   const slab=new THREE.Mesh(new THREE.BoxGeometry(3.35,4.8,.28),monthWood);slab.position.set(0,2.52,.2);g.add(slab);
   const panel=new THREE.Mesh(new THREE.BoxGeometry(2.85,4.22,.08),mat(unlocked(i)?monthColors[i%6]:'#382c28'));panel.position.set(0,2.55,.37);g.add(panel);
   const medallion=new THREE.Mesh(new THREE.CircleGeometry(.42,40),mat(unlocked(i)?monthColors[(i+2)%6]:'#2c2421',.35,.2));medallion.position.set(0,3.45,.44);g.add(medallion);
   const knob=new THREE.Mesh(new THREE.SphereGeometry(.1,16,12),brass);knob.position.set(side===-1?1:-1,2.3,.5);g.add(knob);
   const sign=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.55),new THREE.MeshBasicMaterial({map:textTexture(unlocked(i)?name.toUpperCase():'SEALED',true),transparent:true,side:THREE.DoubleSide}));sign.position.set(0,.72,.48);g.add(sign);
   const num=new THREE.Mesh(new THREE.PlaneGeometry(.5,.36),new THREE.MeshBasicMaterial({map:textTexture(String(i+1).padStart(2,'0'),true),transparent:true,side:THREE.DoubleSide}));num.position.set(0,4.48,.48);g.add(num);
   g.userData={kind:'month',index:i};scene.add(g);clickable.push(g);
   const lamp=new THREE.PointLight(unlocked(i)?'#f2d5a0':'#75675a',unlocked(i)?7:2.5,6);lamp.position.set(side*7.1,4.2,z);scene.add(lamp);
  });
  // Everyday objects hide small discoveries. They look ordinary until examined closely.
  const hidden=(g:THREE.Object3D,index:number)=>{g.userData={kind:'discovery',index};clickable.push(g);return g};
  const ticketClue=new THREE.Group();ticketClue.position.set(-8.4,0,7.25);const ticket=new THREE.Mesh(new THREE.BoxGeometry(.32,.025,.52),mat('#f5efc6'));ticket.position.set(.9,1.88,0);ticket.rotation.y=-.18;ticketClue.add(ticket);add(ticketClue);hidden(ticketClue,0);
  const mapClue=new THREE.Group();mapClue.position.set(11.6,1.42,4.34);const pin=new THREE.Mesh(new THREE.SphereGeometry(.09,12,10),red);pin.position.set(.12,.1,.03);mapClue.add(pin);add(mapClue);hidden(mapClue,1);
  const benchClue=new THREE.Group();benchClue.position.set(0,.68,8.55);const postcard=new THREE.Mesh(new THREE.BoxGeometry(.42,.025,.28),mat('#a5bcd6'));postcard.position.y=.08;benchClue.add(postcard);add(benchClue);hidden(benchClue,2);
  const artClue=new THREE.Group();artClue.position.set(-16.45,3.4,-8);const tinyMark=new THREE.Mesh(new THREE.CircleGeometry(.09,16),red);tinyMark.position.set(0,.35,.31);artClue.add(tinyMark);add(artClue);hidden(artClue,3);
  const plantClue=new THREE.Group();plantClue.position.set(-13,1.35,7);const token=new THREE.Mesh(new THREE.TorusGeometry(.16,.045,8,20),brass);token.position.set(.25,.08,.12);plantClue.add(token);add(plantClue);hidden(plantClue,4);
  const boardClue=new THREE.Group();boardClue.position.set(13,1.4,-10.7);const folded=new THREE.Mesh(new THREE.BoxGeometry(.25,.38,.06),mat('#f5efc6'));folded.position.set(.55,-.25,.08);boardClue.add(folded);add(boardClue);hidden(boardClue,5);
  const shopClue=new THREE.Group();shopClue.position.set(21.2,2.65,-53.65);const boxGift=new THREE.Mesh(new THREE.BoxGeometry(.48,.48,.48),blueTile);boxGift.position.set(-2.1,0,0);shopClue.add(boxGift);add(shopClue);hidden(shopClue,6);
  const clockClue=new THREE.Group();clockClue.position.set(0,5.1,-13.45);const hand=new THREE.Mesh(new THREE.BoxGeometry(.045,.52,.035),red);hand.position.set(.12,.12,0);hand.rotation.z=-.7;clockClue.add(hand);add(clockClue);hidden(clockClue,7);

  // Subtle architectural ornament: carved bands, tile panels, lintels and gallery lights.
  for(const side of [-1,1]){for(let z=-8;z>-58;z-=8){box(side*16.55,6.3,z,.12,.18,6,brass,false);box(side*16.5,1.05,z,.1,.12,6,blueTile,false)}}
  for(let z=-8;z>-58;z-=10){const lamp=new THREE.Mesh(new THREE.SphereGeometry(.12,12,10),mat('#f5efc6',.25,.1));lamp.position.set(0,7.15,z);scene.add(lamp);const glow=new THREE.PointLight('#f2d8a4',6,10);glow.position.copy(lamp.position);scene.add(glow)}
  const keys=new Set<string>();let yaw=0,pitch=0,locked=false;const clock=new THREE.Clock();let raf=0;const introStart=performance.now();let introDone=false;camera.position.set(0,1.66,48);yaw=0;
  const down=(e:KeyboardEvent)=>{const target=e.target as HTMLElement|null;if(target&&(['INPUT','TEXTAREA','SELECT'].includes(target.tagName)||target.isContentEditable))return;const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys.add(k);e.preventDefault()}};
  const up=(e:KeyboardEvent)=>keys.delete(e.key.toLowerCase());
  const mouse=(e:MouseEvent)=>{if(!locked)return;yaw-=e.movementX*.0022;pitch=THREE.MathUtils.clamp(pitch-e.movementY*.0018,-.72,.72)};
  const touchLook=(e:Event)=>{const d=(e as CustomEvent).detail;yaw-=d.dx*.004;pitch=THREE.MathUtils.clamp(pitch-d.dy*.003,-.85,.85)};
  const lock=()=>{locked=document.pointerLockElement===renderer.domElement};
  const ray=new THREE.Raycaster();
  const activateAt=(x:number,y:number)=>{ray.setFromCamera(new THREE.Vector2(x,y),camera);const hits=ray.intersectObjects(clickable,true);for(const h of hits){let p:THREE.Object3D|null=h.object;while(p&&!p.userData.kind)p=p.parent;if(p){if(p.userData.kind==='month')callbacks.current.onMonth(p.userData.index);else callbacks.current.onDiscovery(p.userData.index);return true}}return false};
  const click=(e:MouseEvent)=>{if(!introDone)return;const r=renderer.domElement.getBoundingClientRect();if(!activateAt((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1)&&!locked)renderer.domElement.requestPointerLock?.()};
  const interact=()=>activateAt(0,0);
  const collides=(x:number,z:number)=>solids.some(o=>Math.abs(x-o.x)<o.w/2+.34&&Math.abs(z-o.z)<o.d/2+.34);
  const walk=(f:number,s:number)=>{const dx=Math.sin(yaw)*f+Math.cos(yaw)*s,dz=-Math.cos(yaw)*f+Math.sin(yaw)*s;const nx=THREE.MathUtils.clamp(camera.position.x+dx,-27.2,27.2),nz=THREE.MathUtils.clamp(camera.position.z+dz,-70,18);if(!collides(nx,camera.position.z))camera.position.x=nx;if(!collides(camera.position.x,nz))camera.position.z=nz};
  const step=(e:Event)=>{if(!introDone)return;const k=(e as CustomEvent).detail?.key;if(k==='w')walk(.95,0);if(k==='s')walk(-.95,0);if(k==='a')walk(0,-.95);if(k==='d')walk(0,.95)};
  const animate=()=>{raf=requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),v=4.5*dt;let f=0,s=0;
   if(keys.has('w')||keys.has('arrowup'))f+=v;if(keys.has('s')||keys.has('arrowdown'))f-=v;if(keys.has('a')||keys.has('arrowleft'))s-=v;if(keys.has('d')||keys.has('arrowright'))s+=v;
   const j=joystick.current;if(Math.abs(j.y)>.08)f+=-j.y*v;if(Math.abs(j.x)>.08)s+=j.x*v;
   if(introDone&&(f||s)){const len=Math.hypot(f,s);if(len>v){f=f/len*v;s=s/len*v}walk(f,s)}
   if(!introDone){
    const elapsed=(performance.now()-introStart)/1000;
    // Hold on the exterior, swing the doors open, then glide into the lobby.
    const open=THREE.MathUtils.smoothstep(elapsed,2.6,4.15);
    entryLeft.rotation.y=-open*1.18;entryRight.rotation.y=open*1.18;
    const travel=THREE.MathUtils.smoothstep(elapsed,2.2,8.8);
    camera.position.z=48-38*travel;
    if(elapsed>8.8){introDone=true;camera.position.z=10}
   }
   camera.rotation.set(pitch,yaw,0,'YXZ');hanging.rotation.y+=dt*.035;
   people.forEach((p,i)=>{p.position.y=Math.sin(clock.elapsedTime*.8+i)*.025});
   renderer.render(scene,camera)};
  const resize=()=>{if(!root.clientWidth||!root.clientHeight)return;camera.aspect=root.clientWidth/root.clientHeight;camera.updateProjectionMatrix();renderer.setSize(root.clientWidth,root.clientHeight)};
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);document.addEventListener('mousemove',mouse);document.addEventListener('pointerlockchange',lock);renderer.domElement.addEventListener('click',click);window.addEventListener('resize',resize);window.addEventListener('gallery-look',touchLook);window.addEventListener('gallery-interact',interact);window.addEventListener('gallery-step',step);animate();
  return()=>{cancelAnimationFrame(raf);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);document.removeEventListener('mousemove',mouse);document.removeEventListener('pointerlockchange',lock);renderer.domElement.removeEventListener('click',click);window.removeEventListener('resize',resize);window.removeEventListener('gallery-look',touchLook);window.removeEventListener('gallery-interact',interact);window.removeEventListener('gallery-step',step);if(document.pointerLockElement===renderer.domElement)document.exitPointerLock();renderer.dispose();root.removeChild(renderer.domElement);scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const m=o.material;if(Array.isArray(m))m.forEach(v=>v.dispose());else m.dispose()}})};
 },[months.join('|')]);
 const tap=(key:string)=>window.dispatchEvent(new CustomEvent('gallery-step',{detail:{key}}));
 return <div className="gallery3d-wrap">
  <div className="gallery3d-scene" ref={host}/>
  <div className="gallery3d-overlay"><span>THE MISSION MUSEUM</span><span>WASD / ARROWS TO MOVE · MOUSE TO LOOK · CLICK TO INSPECT</span></div>
  <div className="gallery3d-hint">Take your time. Some ordinary things have something to tell you.</div>
  <div className="gallery3d-pad"><button onClick={()=>tap('w')}>↑</button><div><button onClick={()=>tap('a')}>←</button><button onClick={()=>tap('d')}>→</button></div><button onClick={()=>tap('s')}>↓</button></div>
  <div className="gallery3d-joystick" onPointerDown={startStick} onPointerMove={moveStick} onPointerUp={stopStick} onPointerCancel={stopStick}><div className="gallery3d-stick" style={{transform:`translate(${stick.x*35}px,${stick.y*35}px)`}}/></div>
  <div className="gallery3d-look" onPointerDown={startLook} onPointerMove={moveLook} onPointerUp={stopLook} onPointerCancel={stopLook}>DRAG TO LOOK</div>
  <button className="gallery3d-interact" onClick={()=>window.dispatchEvent(new Event('gallery-interact'))}>INTERACT</button>
 </div>;
}
