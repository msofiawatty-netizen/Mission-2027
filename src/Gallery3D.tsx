import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';

type Props={months:string[];unlocked:(i:number)=>boolean;onMonth:(i:number)=>void;onDiscovery:(i:number)=>void};

export default function Gallery3D({months,unlocked,onMonth,onDiscovery}:Props){
 const host=useRef<HTMLDivElement>(null);
 const joystick=useRef({x:0,y:0});
 const [stick,setStick]=useState({x:0,y:0});
 const joyPointer=useRef<number|null>(null);
 const lookPointer=useRef<number|null>(null);
 const lookLast=useRef({x:0,y:0});
 const callbacks=useRef({onMonth,onDiscovery});
 callbacks.current={onMonth,onDiscovery};

 const updateStick=(e:React.PointerEvent<HTMLDivElement>)=>{
  const r=e.currentTarget.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),max=r.width*.34,len=Math.hypot(dx,dy)||1,k=Math.min(1,max/len);
  const v={x:dx*k/max,y:dy*k/max};joystick.current=v;setStick(v);
 };
 const startStick=(e:React.PointerEvent<HTMLDivElement>)=>{joyPointer.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);updateStick(e)};
 const moveStick=(e:React.PointerEvent<HTMLDivElement>)=>{if(joyPointer.current===e.pointerId)updateStick(e)};
 const stopStick=(e:React.PointerEvent<HTMLDivElement>)=>{if(joyPointer.current===e.pointerId){joyPointer.current=null;joystick.current={x:0,y:0};setStick({x:0,y:0})}};
 const startLook=(e:React.PointerEvent<HTMLDivElement>)=>{lookPointer.current=e.pointerId;lookLast.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)};
 const moveLook=(e:React.PointerEvent<HTMLDivElement>)=>{if(lookPointer.current!==e.pointerId)return;const dx=e.clientX-lookLast.current.x,dy=e.clientY-lookLast.current.y;lookLast.current={x:e.clientX,y:e.clientY};window.dispatchEvent(new CustomEvent('gallery-look',{detail:{dx,dy}}))};
 const stopLook=(e:React.PointerEvent<HTMLDivElement>)=>{if(lookPointer.current===e.pointerId)lookPointer.current=null};

 useEffect(()=>{
  const root=host.current;if(!root)return;
  const scene=new THREE.Scene();scene.background=new THREE.Color('#dce6e7');scene.fog=null;
  const camera=new THREE.PerspectiveCamera(68,root.clientWidth/root.clientHeight,.1,120);camera.position.set(0,1.66,8);camera.rotation.order='YXZ';
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.7));renderer.setSize(root.clientWidth,root.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;root.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight('#ffffff','#9b8f7e',2.8));
  const daylight=new THREE.DirectionalLight('#fff4dc',2.4);daylight.position.set(-8,18,10);daylight.castShadow=true;scene.add(daylight);
  const entranceLight=new THREE.PointLight('#fff1d6',70,38);entranceLight.position.set(0,6,1);scene.add(entranceLight);
  const longLight=new THREE.PointLight('#d8eaff',38,55);longLight.position.set(0,5,-30);scene.add(longLight);
  const redLight=new THREE.PointLight('#d7b6a4',12,24);redLight.position.set(-7,3,-12);scene.add(redLight);

  // A museum plan with a circular entrance rotunda, branching galleries and an open court.
  const floorMat=new THREE.MeshStandardMaterial({color:'#c8bca8',roughness:.8});
  const floorPatch=(x:number,z:number,w:number,d:number)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),floorMat);m.rotation.x=-Math.PI/2;m.position.set(x,.015,z);m.receiveShadow=true;scene.add(m);return m};
  floorPatch(0,1,28,27);             // grand entrance hall
  floorPatch(0,-29,15,42);            // central spine
  floorPatch(-17,-20,19,20);          // west gallery
  floorPatch(17,-20,19,20);           // east gallery
  floorPatch(-17,-49,19,21);          // west lower gallery
  floorPatch(17,-49,19,21);           // east lower gallery
  floorPatch(0,-65,25,13);            // far sculpture court
  const rotunda=new THREE.Mesh(new THREE.RingGeometry(10.8,13.8,96),new THREE.MeshStandardMaterial({color:'#d5c4a4',metalness:.22,roughness:.58,side:THREE.DoubleSide}));
  rotunda.rotation.x=-Math.PI/2;rotunda.position.set(0,.035,1);scene.add(rotunda);
  const centralInlay=new THREE.Mesh(new THREE.CircleGeometry(5.8,80),new THREE.MeshStandardMaterial({color:'#a5bcd6',roughness:.55,metalness:.18}));
  centralInlay.rotation.x=-Math.PI/2;centralInlay.position.set(0,.045,1);scene.add(centralInlay);
  const wallMat=new THREE.MeshStandardMaterial({color:'#e4ded1',roughness:.9});
  const makeWall=(x:number,y:number,z:number,w:number,h:number,d:number,material=wallMat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m};
  const archMat=new THREE.MeshStandardMaterial({color:'#b69a70',metalness:.24,roughness:.48});
  const makePortal=(x:number,z:number,width:number=5,height:number=6,rot=0)=>{
   const group=new THREE.Group();group.position.set(x,0,z);group.rotation.y=rot;
   [-width/2,width/2].forEach(px=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.42,height,.5),archMat);p.position.set(px,height/2,0);p.castShadow=true;group.add(p)});
   const top=new THREE.Mesh(new THREE.BoxGeometry(width+.42,.42,.5),archMat);top.position.y=height;group.add(top);scene.add(group);
  };
  // Outer walls are deliberately interrupted by openings, passages and side galleries.
  makeWall(-14,4,-1,.5,8,24);makeWall(14,4,-1,.5,8,24);
  makeWall(-7,4,-13,14,.5,.5);makeWall(7,4,-13,14,.5,.5);
  makeWall(-7,4,-45,14,.5,.5);makeWall(7,4,-45,14,.5,.5);
  makeWall(-26.5,4,-20,.5,8,20);makeWall(26.5,4,-20,.5,8,20);
  makeWall(-26.5,4,-49,.5,8,21);makeWall(26.5,4,-49,.5,8,21);
  // Low partitions define spaces but keep sightlines open.
  makeWall(-7.5,2.5,-22,.28,5,13);makeWall(7.5,2.5,-22,.28,5,13);
  makeWall(-7.5,2.5,-39,.28,5,10);makeWall(7.5,2.5,-39,.28,5,10);
  [-31.4,-47.8,-56].forEach(z=>{makeWall(-7.5,2.5,z,.28,5,5.5);makeWall(7.5,2.5,z,.28,5,5.5)});
  makePortal(-7.5,-20,5,5,Math.PI/2);makePortal(7.5,-20,5,5,-Math.PI/2);
  makePortal(-7.5,-49,5,5,Math.PI/2);makePortal(7.5,-49,5,5,-Math.PI/2);
  makePortal(0,-62,13,6);
  // A glass-roofed rotunda with a floating upper ring and a suspended artwork.
  const ringWalk=new THREE.Mesh(new THREE.TorusGeometry(8.2,.18,12,96),archMat);ringWalk.position.set(0,6.5,1);scene.add(ringWalk);
  const upperRails=new THREE.Mesh(new THREE.TorusGeometry(8.2,.07,8,96),new THREE.MeshStandardMaterial({color:'#a5bcd6',metalness:.45,roughness:.3}));upperRails.position.set(0,7.05,1);scene.add(upperRails);
  for(let i=0;i<16;i++){const a=i*Math.PI/8;const col=new THREE.Mesh(new THREE.CylinderGeometry(.17,.23,6.6,12),archMat);col.position.set(Math.cos(a)*11.9,3.3,1+Math.sin(a)*11.9);col.castShadow=true;scene.add(col)}
  const skylight=new THREE.Mesh(new THREE.CylinderGeometry(9.2,9.2,.12,64,1,true),new THREE.MeshStandardMaterial({color:'#a5bcd6',transparent:true,opacity:.14,metalness:.2,roughness:.2,side:THREE.DoubleSide}));skylight.position.set(0,8,1);scene.add(skylight);
  // Entrance portal and a suspended, slowly turning ring sculpture.
  makePortal(0,13,11,6);
  const suspended=new THREE.Group();suspended.position.set(0,4.9,1);
  for(let i=0;i<3;i++){const torus=new THREE.Mesh(new THREE.TorusGeometry(1.6+i*.65,.075,12,80),new THREE.MeshStandardMaterial({color:i===1?'#a5bcd6':'#c4a77a',metalness:.62,roughness:.25}));torus.rotation.set(.35+i*.5,.25+i*.6,.2);suspended.add(torus)}
  scene.add(suspended);
  // A shallow reflecting pool and stepping stones in the far court.
  const pool=new THREE.Mesh(new THREE.CircleGeometry(4.3,64),new THREE.MeshPhysicalMaterial({color:'#8faeb2',metalness:.55,roughness:.12,transparent:true,opacity:.82,clearcoat:1}));pool.rotation.x=-Math.PI/2;pool.position.set(0,.08,-66);scene.add(pool);
  for(let i=0;i<7;i++){const stone=new THREE.Mesh(new THREE.CylinderGeometry(.48,.58,.16,6),new THREE.MeshStandardMaterial({color:'#b18d62',roughness:.65}));const a=i*.8-2.4;stone.position.set(Math.sin(a)*5,.14,-66+Math.cos(a)*5);scene.add(stone)}
  // Side galleries have their own scale, portals and framed wall bays.
  for(const side of [-1,1]){
   for(const z of [-15,-24,-44,-54]){
    const x=side*25.9;const frame=new THREE.Mesh(new THREE.BoxGeometry(.16,4.4,3.6),archMat);frame.position.set(x,3.4,z);scene.add(frame);
    const inset=new THREE.Mesh(new THREE.BoxGeometry(.08,3.8,3),new THREE.MeshStandardMaterial({color:'#b9b3a7',roughness:.8}));inset.position.set(x-side*.12,3.4,z);scene.add(inset);
   }
   for(const z of [-16,-31,-47,-60]){
    const lamp=new THREE.PointLight(side===-1?'#d7a978':'#a5bcd6',18,13);lamp.position.set(side*19,5,z);scene.add(lamp);
   }
  }
  // Ceiling is high and varied; the central rotunda remains visually open.
  const ceilingMat=new THREE.MeshStandardMaterial({color:'#e8e3d8',side:THREE.DoubleSide,roughness:1});
  const ceiling=new THREE.Mesh(new THREE.PlaneGeometry(15,42),ceilingMat);ceiling.rotation.x=Math.PI/2;ceiling.position.set(0,8,-29);scene.add(ceiling);
  const ceilingWing=new THREE.Mesh(new THREE.PlaneGeometry(38,20),ceilingMat);ceilingWing.rotation.x=Math.PI/2;ceilingWing.position.set(0,8,-20);scene.add(ceilingWing);
  for(let z=-12;z>-61;z-=9){const beam=new THREE.Mesh(new THREE.BoxGeometry(15,.16,.22),archMat);beam.position.set(0,7.78,z);scene.add(beam)}
  const floorLine=new THREE.Mesh(new THREE.BoxGeometry(.08,.025,48),new THREE.MeshStandardMaterial({color:'#b69a70',metalness:.2,roughness:.6}));floorLine.position.set(0,.04,-36);scene.add(floorLine);

  // Twelve individual doors set into the walls of the main museum.
  const clickable:THREE.Object3D[]=[];
  const doorWood=new THREE.MeshStandardMaterial({color:'#4d0e12',roughness:.68,metalness:.12});
  const doorInset=new THREE.MeshStandardMaterial({color:'#8b5148',roughness:.7});
  const doorGold=new THREE.MeshStandardMaterial({color:'#b99a6b',metalness:.48,roughness:.38});
  const monthColors=['#a5bcd6','#c18b67','#d0b77f','#728878','#a77e91','#d0b8a0'];
  months.forEach((name,i)=>{
   const side=i%2===0?-1:1,z=-15-Math.floor(i/2)*8.2;
   const door=new THREE.Group();door.position.set(side*7.35,0,z);door.rotation.y=side===-1?Math.PI/2:-Math.PI/2;
   const outer=new THREE.Mesh(new THREE.BoxGeometry(3.7,5.15,.34),doorGold);outer.position.y=2.58;outer.castShadow=true;door.add(outer);
   const slab=new THREE.Mesh(new THREE.BoxGeometry(3.38,4.85,.28),doorWood);slab.position.set(0,2.55,.2);slab.castShadow=true;door.add(slab);
   const panel=new THREE.Mesh(new THREE.BoxGeometry(2.82,4.18,.08),doorInset);panel.position.set(0,2.56,.37);door.add(panel);
   const inner=new THREE.Mesh(new THREE.BoxGeometry(2.45,3.75,.035),new THREE.MeshStandardMaterial({color:unlocked(i)?monthColors[i%6]:'#40312c',roughness:.86,emissive:unlocked(i)?monthColors[i%6]:'#231815',emissiveIntensity:unlocked(i)?.12:.02}));inner.position.set(0,2.58,.43);door.add(inner);
   const medallion=new THREE.Mesh(new THREE.CircleGeometry(.48,48),new THREE.MeshStandardMaterial({color:unlocked(i)?monthColors[(i+2)%6]:'#29211e',metalness:.2,roughness:.45}));medallion.position.set(0,3.35,.47);door.add(medallion);
   const knob=new THREE.Mesh(new THREE.SphereGeometry(.095,18,14),doorGold);knob.position.set(side===-1?1.05:-1.05,2.35,.53);door.add(knob);
   const plaque=new THREE.Mesh(new THREE.PlaneGeometry(2.65,.62),new THREE.MeshBasicMaterial({map:makeText(unlocked(i)?name.toUpperCase():'SEALED'),transparent:true,side:THREE.DoubleSide}));plaque.position.set(0,.7,.5);door.add(plaque);
   const number=new THREE.Mesh(new THREE.PlaneGeometry(.55,.42),new THREE.MeshBasicMaterial({map:makeText(String(i+1).padStart(2,'0'),true),transparent:true,side:THREE.DoubleSide}));number.position.set(0,4.45,.5);door.add(number);
   door.userData={kind:'month',index:i};scene.add(door);clickable.push(door);
   const sconce=new THREE.PointLight(unlocked(i)?'#e7c994':'#806d5b',unlocked(i)?10:4,7);sconce.position.set(side*6.4,4.8,z);scene.add(sconce);
  });

  // Eight independent installations live in the shared museum, not in a separate room.
  const installations=[
   {name:'THE QUESTION WITH NO LABEL',x:-4.8,z:1,kind:0},
   {name:'THE OBJECT THAT REMEMBERS',x:4.8,z:1,kind:1},
   {name:'A DIFFERENT POINT OF VIEW',x:-17,z:-16,kind:2},
   {name:'THE UNFINISHED THOUGHT',x:17,z:-16,kind:3},
   {name:'THE TINY MUSEUM',x:-17,z:-44,kind:4},
   {name:'A LETTER FROM LATER',x:17,z:-44,kind:5},
   {name:'THE OTHER PATH',x:-5,z:-65,kind:6},
   {name:'SOMETHING TO NOTICE',x:5,z:-65,kind:7}
  ];
  const sculptureMats=['#a5bcd6','#c8a77b','#8f4d45','#7d8a79','#d2c39d','#a77e91','#6c8798','#c08c65'];
  const plinthMat=new THREE.MeshStandardMaterial({color:'#b8aa96',roughness:.6,metalness:.16});
  const ringMat=new THREE.MeshStandardMaterial({color:'#c4a77a',metalness:.62,roughness:.28});
  const animated:THREE.Object3D[]=[];
  installations.forEach((item,i)=>{
   const group=new THREE.Group();group.position.set(item.x,0,item.z);
   const plinth=new THREE.Mesh(new THREE.CylinderGeometry(.85,1.05,.72,8),plinthMat);plinth.position.y=.36;plinth.castShadow=true;plinth.receiveShadow=true;group.add(plinth);
   const material=new THREE.MeshStandardMaterial({color:sculptureMats[i],metalness:.32,roughness:.32,emissive:sculptureMats[i],emissiveIntensity:.1});
   let sculpture:THREE.Object3D;
   if(i%4===0){const mesh=new THREE.Mesh(new THREE.TorusKnotGeometry(.52,.14,100,14),material);mesh.position.y=1.55;mesh.castShadow=true;group.add(mesh);sculpture=mesh}
   else if(i%4===1){const mesh=new THREE.Mesh(new THREE.IcosahedronGeometry(.72,1),material);mesh.position.y=1.55;mesh.castShadow=true;group.add(mesh);sculpture=mesh}
   else if(i%4===2){const mesh=new THREE.Mesh(new THREE.TorusGeometry(.72,.12,18,64),material);mesh.position.y=1.65;mesh.rotation.x=.7;mesh.castShadow=true;group.add(mesh);sculpture=mesh}
   else{const mesh=new THREE.Mesh(new THREE.OctahedronGeometry(.8,0),material);mesh.position.y=1.55;mesh.rotation.set(.35,.4,.2);mesh.castShadow=true;group.add(mesh);sculpture=mesh}
   animated.push(sculpture);
   const label=new THREE.Mesh(new THREE.PlaneGeometry(3.1,.52),new THREE.MeshBasicMaterial({map:makeText(item.name),transparent:true,side:THREE.DoubleSide}));label.position.set(0,2.9,0);label.rotation.y=Math.atan2(-item.x,Math.max(1,Math.abs(item.z)));group.add(label);
   group.userData={kind:'discovery',index:i};scene.add(group);clickable.push(group);
   const spot=new THREE.PointLight(sculptureMats[i],13,10);spot.position.set(item.x,4,item.z);scene.add(spot);
  });

  // Quiet architectural details make the space feel inhabited without cluttering it.
  const columnMat=new THREE.MeshStandardMaterial({color:'#c5bba9',roughness:.78});
  for(let z=1;z>-61;z-=9){
   [-10.9,10.9].forEach(x=>{const col=new THREE.Mesh(new THREE.CylinderGeometry(.32,.42,6.6,12),columnMat);col.position.set(x,3.3,z);col.castShadow=true;scene.add(col);const cap=new THREE.Mesh(new THREE.CylinderGeometry(.52,.52,.18,12),archMat);cap.position.set(x,6.55,z);scene.add(cap)});
   const lamp=new THREE.Mesh(new THREE.SphereGeometry(.12,16,12),new THREE.MeshStandardMaterial({color:'#e9d4a7',emissive:'#d2a56d',emissiveIntensity:1.2}));lamp.position.set(0,7.15,z-3);scene.add(lamp);const glow=new THREE.PointLight('#d9b98c',7,9);glow.position.copy(lamp.position);scene.add(glow);
  }

  const keys=new Set<string>();let yaw=0,pitch=0,locked=false;const clock=new THREE.Clock();let raf=0;
  const down=(e:KeyboardEvent)=>{const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys.add(k);e.preventDefault()}};
  const up=(e:KeyboardEvent)=>keys.delete(e.key.toLowerCase());
  const mouse=(e:MouseEvent)=>{if(!locked)return;yaw-=e.movementX*.0022;pitch=THREE.MathUtils.clamp(pitch-e.movementY*.0018,-.72,.72)};
  const touchLook=(e:Event)=>{const d=(e as CustomEvent).detail;yaw-=d.dx*.004;pitch=THREE.MathUtils.clamp(pitch-d.dy*.003,-.85,.85)};
  const lock=()=>{locked=document.pointerLockElement===renderer.domElement};
  const ray=new THREE.Raycaster();
  const activateAt=(x:number,y:number)=>{
   ray.setFromCamera(new THREE.Vector2(x,y),camera);const hits=ray.intersectObjects(clickable,true);
   for(const h of hits){let p:THREE.Object3D|null=h.object;while(p&&!p.userData.kind)p=p.parent;if(p){if(p.userData.kind==='month')callbacks.current.onMonth(p.userData.index);else callbacks.current.onDiscovery(p.userData.index);return true}}
   return false;
  };
  const click=(e:MouseEvent)=>{const r=renderer.domElement.getBoundingClientRect();if(!activateAt((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1)&&!locked)renderer.domElement.requestPointerLock?.()};
  const interact=()=>{activateAt(0,0)};
  const walk=(f:number,s:number)=>{const dx=Math.sin(yaw)*f+Math.cos(yaw)*s,dz=-Math.cos(yaw)*f+Math.sin(yaw)*s;camera.position.x=THREE.MathUtils.clamp(camera.position.x+dx,-24.5,24.5);camera.position.z=THREE.MathUtils.clamp(camera.position.z+dz,-71,14)};
  const step=(e:Event)=>{const key=(e as CustomEvent).detail?.key;const amount=.95;if(key==='w')walk(amount,0);if(key==='s')walk(-amount,0);if(key==='a')walk(0,-amount);if(key==='d')walk(0,amount)};
  const animate=()=>{
   raf=requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),v=5.2*dt;let f=0,s=0;
   if(keys.has('w')||keys.has('arrowup'))f+=v;if(keys.has('s')||keys.has('arrowdown'))f-=v;if(keys.has('a'))s-=v;if(keys.has('d'))s+=v;
   const j=joystick.current;if(Math.abs(j.y)>.08)f+=-j.y*v;if(Math.abs(j.x)>.08)s+=j.x*v;
   if(keys.has('arrowleft'))yaw+=dt*1.7;if(keys.has('arrowright'))yaw-=dt*1.7;if(f||s)walk(f,s);
   camera.rotation.set(pitch,yaw,0,'YXZ');
   animated.forEach((o,i)=>{o.rotation.y+=dt*(i%2?.38:.22);o.position.y=1.55+Math.sin(clock.elapsedTime*.7+i)*.07});
   renderer.render(scene,camera);
  };
  const resize=()=>{if(!root.clientWidth||!root.clientHeight)return;camera.aspect=root.clientWidth/root.clientHeight;camera.updateProjectionMatrix();renderer.setSize(root.clientWidth,root.clientHeight)};
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);document.addEventListener('mousemove',mouse);document.addEventListener('pointerlockchange',lock);renderer.domElement.addEventListener('click',click);window.addEventListener('resize',resize);window.addEventListener('gallery-look',touchLook);window.addEventListener('gallery-interact',interact);window.addEventListener('gallery-step',step);animate();
  return()=>{
   cancelAnimationFrame(raf);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);document.removeEventListener('mousemove',mouse);document.removeEventListener('pointerlockchange',lock);renderer.domElement.removeEventListener('click',click);window.removeEventListener('resize',resize);window.removeEventListener('gallery-look',touchLook);window.removeEventListener('gallery-interact',interact);window.removeEventListener('gallery-step',step);
   if(document.pointerLockElement===renderer.domElement)document.exitPointerLock();renderer.dispose();root.removeChild(renderer.domElement);
   scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const m=o.material;if(Array.isArray(m))m.forEach(v=>v.dispose());else m.dispose()}});
  };
 },[months.join('|')]);

 function makeText(label:string,small=false){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=small?180:220;const ctx=canvas.getContext('2d')!;ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#f5efc6';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=small?'bold 74px Georgia':'bold 42px Georgia';ctx.fillText(label,512,canvas.height/2,980);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
 }
 const tap=(key:string)=>window.dispatchEvent(new CustomEvent('gallery-step',{detail:{key}}));
 return <div className="gallery3d-wrap">
  <div className="gallery3d-scene" ref={host}/>
  <div className="gallery3d-overlay"><span>THE MISSION MUSEUM</span><span>WASD TO WALK · ARROWS TO TURN · CLICK TO INSPECT</span></div>
  <div className="gallery3d-pad"><button onClick={()=>tap('w')}>↑</button><div><button onClick={()=>tap('a')}>←</button><button onClick={()=>tap('d')}>→</button></div><button onClick={()=>tap('s')}>↓</button></div>
  <div className="gallery3d-hint">Wander freely. Approach a door or installation and click it.</div>
  <div className="gallery3d-joystick" onPointerDown={startStick} onPointerMove={moveStick} onPointerUp={stopStick} onPointerCancel={stopStick}><div className="gallery3d-stick" style={{transform:`translate(${stick.x*35}px,${stick.y*35}px)`}}/></div>
  <div className="gallery3d-look" onPointerDown={startLook} onPointerMove={moveLook} onPointerUp={stopLook} onPointerCancel={stopLook}>DRAG TO LOOK</div>
  <button className="gallery3d-interact" onClick={()=>window.dispatchEvent(new Event('gallery-interact'))}>INTERACT</button>
 </div>;
}
