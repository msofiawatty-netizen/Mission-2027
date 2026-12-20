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
  const scene=new THREE.Scene();scene.background=new THREE.Color('#231815');scene.fog=new THREE.FogExp2('#231815',.012);
  const camera=new THREE.PerspectiveCamera(68,root.clientWidth/root.clientHeight,.1,120);camera.position.set(0,1.66,8);camera.rotation.order='YXZ';
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.7));renderer.setSize(root.clientWidth,root.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;root.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight('#f5e8cf','#261815',2.1));
  const entranceLight=new THREE.PointLight('#f5d9a4',95,34);entranceLight.position.set(0,6,1);scene.add(entranceLight);
  const longLight=new THREE.PointLight('#a5bcd6',58,48);longLight.position.set(0,5,-30);scene.add(longLight);
  const redLight=new THREE.PointLight('#8b3430',32,24);redLight.position.set(-7,3,-12);scene.add(redLight);

  const floorMat=new THREE.MeshStandardMaterial({color:'#4a332b',roughness:.82});
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(24,92),floorMat);floor.rotation.x=-Math.PI/2;floor.position.set(0,0,-35);floor.receiveShadow=true;scene.add(floor);
  const ceiling=new THREE.Mesh(new THREE.PlaneGeometry(24,92),new THREE.MeshStandardMaterial({color:'#2c1d19',side:THREE.DoubleSide,roughness:1}));ceiling.rotation.x=Math.PI/2;ceiling.position.set(0,8,-35);scene.add(ceiling);
  const wallMat=new THREE.MeshStandardMaterial({color:'#51392f',roughness:.92});
  [-12,12].forEach(x=>{const w=new THREE.Mesh(new THREE.BoxGeometry(.55,8,92),wallMat);w.position.set(x,4,-35);w.receiveShadow=true;scene.add(w)});
  const baseboard=new THREE.MeshStandardMaterial({color:'#a17e58',metalness:.2,roughness:.6});
  [-11.68,11.68].forEach(x=>{const rail=new THREE.Mesh(new THREE.BoxGeometry(.12,.22,91),baseboard);rail.position.set(x,.24,-35);scene.add(rail)});
  const ceilingTrim=new THREE.MeshStandardMaterial({color:'#8d6a4e',metalness:.2,roughness:.55});
  for(let z=7;z>-78;z-=9){const beam=new THREE.Mesh(new THREE.BoxGeometry(24,.16,.22),ceilingTrim);beam.position.set(0,7.78,z);scene.add(beam)}
  const floorLine=new THREE.Mesh(new THREE.BoxGeometry(.08,.025,84),new THREE.MeshStandardMaterial({color:'#b69a70',metalness:.2,roughness:.6}));floorLine.position.set(0,.025,-34);scene.add(floorLine);

  // Entrance architecture and a wide, open foyer.
  const archMat=new THREE.MeshStandardMaterial({color:'#b18d62',metalness:.22,roughness:.5});
  const makeArch=(z:number,width:number,height:number)=>{
   const group=new THREE.Group();group.position.z=z;
   [-width/2,width/2].forEach(x=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.38,height,.42),archMat);p.position.set(x,height/2,0);p.castShadow=true;group.add(p)});
   const top=new THREE.Mesh(new THREE.BoxGeometry(width+.38,.38,.42),archMat);top.position.set(0,height,0);group.add(top);scene.add(group);
  };
  makeArch(5.2,10,5.8);makeArch(-62,15,6.5);
  const entranceSign=new THREE.Mesh(new THREE.PlaneGeometry(5.8,.85),new THREE.MeshBasicMaterial({map:makeText('THE MISSION MUSEUM'),transparent:true,side:THREE.DoubleSide}));entranceSign.position.set(0,6.65,5.08);scene.add(entranceSign);

  // Twelve individual doors set into the walls of the main museum.
  const clickable:THREE.Object3D[]=[];
  const doorWood=new THREE.MeshStandardMaterial({color:'#321f1b',roughness:.68,metalness:.12});
  const doorInset=new THREE.MeshStandardMaterial({color:'#5b3029',roughness:.7});
  const doorGold=new THREE.MeshStandardMaterial({color:'#b99a6b',metalness:.48,roughness:.38});
  const monthColors=['#a5bcd6','#c18b67','#d0b77f','#728878','#a77e91','#d0b8a0'];
  months.forEach((name,i)=>{
   const side=i%2===0?-1:1,z=-7-Math.floor(i/2)*9.2;
   const door=new THREE.Group();door.position.set(side*11.62,0,z);door.rotation.y=side===-1?Math.PI/2:-Math.PI/2;
   const outer=new THREE.Mesh(new THREE.BoxGeometry(3.7,5.15,.34),doorGold);outer.position.y=2.58;outer.castShadow=true;door.add(outer);
   const slab=new THREE.Mesh(new THREE.BoxGeometry(3.38,4.85,.28),doorWood);slab.position.set(0,2.55,.2);slab.castShadow=true;door.add(slab);
   const panel=new THREE.Mesh(new THREE.BoxGeometry(2.82,4.18,.08),doorInset);panel.position.set(0,2.56,.37);door.add(panel);
   const inner=new THREE.Mesh(new THREE.BoxGeometry(2.45,3.75,.035),new THREE.MeshStandardMaterial({color:unlocked(i)?monthColors[i%6]:'#40312c',roughness:.86,emissive:unlocked(i)?monthColors[i%6]:'#231815',emissiveIntensity:unlocked(i)?.12:.02}));inner.position.set(0,2.58,.43);door.add(inner);
   const medallion=new THREE.Mesh(new THREE.CircleGeometry(.48,48),new THREE.MeshStandardMaterial({color:unlocked(i)?monthColors[(i+2)%6]:'#29211e',metalness:.2,roughness:.45}));medallion.position.set(0,3.35,.47);door.add(medallion);
   const knob=new THREE.Mesh(new THREE.SphereGeometry(.095,18,14),doorGold);knob.position.set(side===-1?1.05:-1.05,2.35,.53);door.add(knob);
   const plaque=new THREE.Mesh(new THREE.PlaneGeometry(2.65,.62),new THREE.MeshBasicMaterial({map:makeText(unlocked(i)?name.toUpperCase():'SEALED'),transparent:true,side:THREE.DoubleSide}));plaque.position.set(0,.7,.5);door.add(plaque);
   const number=new THREE.Mesh(new THREE.PlaneGeometry(.55,.42),new THREE.MeshBasicMaterial({map:makeText(String(i+1).padStart(2,'0'),true),transparent:true,side:THREE.DoubleSide}));number.position.set(0,4.45,.5);door.add(number);
   door.userData={kind:'month',index:i};scene.add(door);clickable.push(door);
   const sconce=new THREE.PointLight(unlocked(i)?'#e7c994':'#806d5b',unlocked(i)?10:4,7);sconce.position.set(side*10.2,4.8,z);scene.add(sconce);
  });

  // Eight independent installations live in the shared museum, not in a separate room.
  const installations=[
   {name:'THE QUESTION WITH NO LABEL',x:-4.5,z:2,kind:0},
   {name:'THE OBJECT THAT REMEMBERS',x:4.4,z:-1,kind:1},
   {name:'A DIFFERENT POINT OF VIEW',x:-5.1,z:-17,kind:2},
   {name:'THE UNFINISHED THOUGHT',x:5.1,z:-23,kind:3},
   {name:'THE TINY MUSEUM',x:-4.8,z:-35,kind:4},
   {name:'A LETTER FROM LATER',x:4.8,z:-41,kind:5},
   {name:'THE OTHER PATH',x:-4.8,z:-51,kind:6},
   {name:'SOMETHING TO NOTICE',x:4.8,z:-55,kind:7}
  ];
  const sculptureMats=['#a5bcd6','#c8a77b','#8f4d45','#7d8a79','#d2c39d','#a77e91','#6c8798','#c08c65'];
  const plinthMat=new THREE.MeshStandardMaterial({color:'#2a1b17',roughness:.6,metalness:.16});
  const ringMat=new THREE.MeshStandardMaterial({color:'#c4a77a',metalness:.62,roughness:.28});
  const animated:THREE.Object3D[]=[];
  installations.forEach((item,i)=>{
   const group=new THREE.Group();group.position.set(item.x,0,item.z);
   const plinth=new THREE.Mesh(new THREE.CylinderGeometry(.85,1.05,.72,8),plinthMat);plinth.position.y=.36;plinth.castShadow=true;plinth.receiveShadow=true;group.add(plinth);
   const material=new THREE.MeshStandardMaterial({color:sculptureMats[i],metalness:.32,roughness:.32,emissive:sculptureMats[i],emissiveIntensity:.1});
   let sculpture:THREE.Object3D;
   if(i%4===0){sculpture=new THREE.TorusKnotGeometry(.52,.14,100,14) as unknown as THREE.Object3D;const mesh=new THREE.Mesh(sculpture as THREE.BufferGeometry,material);mesh.position.y=1.55;mesh.castShadow=true;group.add(mesh);sculpture=mesh}
   else if(i%4===1){const mesh=new THREE.Mesh(new THREE.IcosahedronGeometry(.72,1),material);mesh.position.y=1.55;mesh.castShadow=true;group.add(mesh);sculpture=mesh}
   else if(i%4===2){const mesh=new THREE.Mesh(new THREE.TorusGeometry(.72,.12,18,64),material);mesh.position.y=1.65;mesh.rotation.x=.7;mesh.castShadow=true;group.add(mesh);sculpture=mesh}
   else{const mesh=new THREE.Mesh(new THREE.OctahedronGeometry(.8,0),material);mesh.position.y=1.55;mesh.rotation.set(.35,.4,.2);mesh.castShadow=true;group.add(mesh);sculpture=mesh}
   animated.push(sculpture);
   const label=new THREE.Mesh(new THREE.PlaneGeometry(3.1,.52),new THREE.MeshBasicMaterial({map:makeText(item.name),transparent:true,side:THREE.DoubleSide}));label.position.set(0,2.9,0);label.rotation.y=Math.atan2(-item.x,Math.max(1,Math.abs(item.z)));group.add(label);
   group.userData={kind:'discovery',index:i};scene.add(group);clickable.push(group);
   const spot=new THREE.PointLight(sculptureMats[i],13,10);spot.position.set(item.x,4,item.z);scene.add(spot);
  });

  // Quiet architectural details make the space feel inhabited without cluttering it.
  const columnMat=new THREE.MeshStandardMaterial({color:'#6b4a3b',roughness:.78});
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
  const walk=(f:number,s:number)=>{const dx=Math.sin(yaw)*f+Math.cos(yaw)*s,dz=-Math.cos(yaw)*f+Math.sin(yaw)*s;camera.position.x=THREE.MathUtils.clamp(camera.position.x+dx,-10.1,10.1);camera.position.z=THREE.MathUtils.clamp(camera.position.z+dz,-63,10)};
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
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);document.addEventListener('mousemove',mouse);document.addEventListener('pointerlockchange',lock);renderer.domElement.addEventListener('click',click);window.addEventListener('resize',resize);window.addEventListener('gallery-look',touchLook);window.addEventListener('gallery-interact',interact);animate();
  return()=>{
   cancelAnimationFrame(raf);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);document.removeEventListener('mousemove',mouse);document.removeEventListener('pointerlockchange',lock);renderer.domElement.removeEventListener('click',click);window.removeEventListener('resize',resize);window.removeEventListener('gallery-look',touchLook);window.removeEventListener('gallery-interact',interact);
   if(document.pointerLockElement===renderer.domElement)document.exitPointerLock();renderer.dispose();root.removeChild(renderer.domElement);
   scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const m=o.material;if(Array.isArray(m))m.forEach(v=>v.dispose());else m.dispose()}});
  };
 },[months,unlocked]);

 function makeText(label:string,small=false){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=small?180:220;const ctx=canvas.getContext('2d')!;ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#f5efc6';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=small?'bold 74px Georgia':'bold 42px Georgia';ctx.fillText(label,512,canvas.height/2,980);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
 }
 const tap=(key:string)=>{window.dispatchEvent(new KeyboardEvent('keydown',{key}));window.setTimeout(()=>window.dispatchEvent(new KeyboardEvent('keyup',{key})),220)};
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
