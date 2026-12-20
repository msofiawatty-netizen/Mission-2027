import {useEffect,useRef} from 'react';
import * as THREE from 'three';
type Props={months:string[];unlocked:(i:number)=>boolean;onMonth:(i:number)=>void;onDiscovery:(i:number)=>void};
export default function Gallery3D({months,unlocked,onMonth,onDiscovery}:Props){
 const host=useRef<HTMLDivElement>(null);
 const callbacks=useRef({onMonth,onDiscovery});callbacks.current={onMonth,onDiscovery};
 useEffect(()=>{
  const root=host.current;if(!root)return;
  const scene=new THREE.Scene();scene.background=new THREE.Color('#231815');scene.fog=new THREE.Fog('#231815',20,62);
  const camera=new THREE.PerspectiveCamera(68,root.clientWidth/root.clientHeight,.1,100);camera.position.set(0,1.65,6);camera.rotation.order='YXZ';
  const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.8));renderer.setSize(root.clientWidth,root.clientHeight);renderer.shadowMap.enabled=true;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;root.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight('#fff0d3','#3b2721',2));
  const keyLight=new THREE.PointLight('#ffd49a',65,40);keyLight.position.set(0,5,-12);scene.add(keyLight);
  const blueLight=new THREE.PointLight('#a5bcd6',35,35);blueLight.position.set(-5,4,-35);scene.add(blueLight);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(18,68),new THREE.MeshStandardMaterial({color:'#59443a',roughness:.85}));floor.rotation.x=-Math.PI/2;floor.position.set(0,0,-26);floor.receiveShadow=true;scene.add(floor);
  const ceiling=new THREE.Mesh(new THREE.PlaneGeometry(18,68),new THREE.MeshStandardMaterial({color:'#30221f',side:THREE.DoubleSide}));ceiling.rotation.x=Math.PI/2;ceiling.position.set(0,7,-26);scene.add(ceiling);
  const wallMat=new THREE.MeshStandardMaterial({color:'#704f42',roughness:.9});
  [-9,9].forEach(x=>{const w=new THREE.Mesh(new THREE.BoxGeometry(.5,7,68),wallMat);w.position.set(x,3.5,-26);w.receiveShadow=true;scene.add(w);});
  const trim=new THREE.MeshStandardMaterial({color:'#c49b68',metalness:.25,roughness:.5});
  for(let z=-2;z>-59;z-=9){const beam=new THREE.Mesh(new THREE.BoxGeometry(18,.13,.16),trim);beam.position.set(0,6.8,z);scene.add(beam);}
  const colors=['#a5bcd6','#b46b52','#d6b77a','#6d8068','#9d7b91','#d0b8a0'];
  const clickable:THREE.Object3D[]=[];
  const labelMat=(text:string)=>{const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d')!;ctx.fillStyle='#f5efc6';ctx.font='bold 46px Georgia';ctx.textAlign='center';ctx.fillText(text,256,78);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide});};
  months.forEach((name,i)=>{
   const side=i%2===0?-1:1;const z=-3-Math.floor(i/2)*9;const g=new THREE.Group();g.position.set(side*8.72,3.5,z);g.rotation.y=side===-1?Math.PI/2:-Math.PI/2;
   const frame=new THREE.Mesh(new THREE.BoxGeometry(3.1,3.5,.25),new THREE.MeshStandardMaterial({color:'#b18a5c',metalness:.25,roughness:.5}));g.add(frame);
   const art=new THREE.Mesh(new THREE.PlaneGeometry(2.78,3.18),new THREE.MeshStandardMaterial({color:unlocked(i)?colors[i%6]:'#51433d',roughness:.85}));art.position.z=.14;g.add(art);
   const motif=new THREE.Mesh(new THREE.CircleGeometry(.72,48),new THREE.MeshStandardMaterial({color:unlocked(i)?colors[(i+2)%6]:'#352c2a',roughness:.7}));motif.position.set(0,.12,.17);g.add(motif);
   const plaque=new THREE.Mesh(new THREE.PlaneGeometry(2.65,.5),labelMat(unlocked(i)?name.toUpperCase():'LOCKED'));plaque.position.set(0,-1.92,.2);g.add(plaque);
   g.userData={kind:'month',index:i};scene.add(g);clickable.push(g);
   const spot=new THREE.SpotLight('#ffdfae',24,14,Math.PI/5,.65,1.5);spot.position.set(side*6.6,6.4,z+1);spot.target.position.set(side*8.5,3.4,z);scene.add(spot,spot.target);
  });
  const discoveryNames=['THE QUESTION ROOM','THE TINY MUSEUM','A LETTER FROM LATER','THE OTHER PATH'];
  discoveryNames.forEach((name,i)=>{const x=i%2===0?-4.8:4.8;const z=-8-Math.floor(i/2)*20;const base=new THREE.Mesh(new THREE.CylinderGeometry(.8,1,.9,8),new THREE.MeshStandardMaterial({color:'#8b6449'}));base.position.set(x,.45,z);base.castShadow=true;scene.add(base);
   const geo=i%2===0?new THREE.IcosahedronGeometry(.72,1):new THREE.TorusKnotGeometry(.48,.16,90,12);const obj=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:colors[i+1],metalness:.25,roughness:.3,emissive:colors[i+1],emissiveIntensity:.12}));obj.position.set(x,1.55,z);obj.castShadow=true;obj.userData={kind:'discovery',index:i};scene.add(obj);clickable.push(obj);
   const sign=new THREE.Mesh(new THREE.PlaneGeometry(2.8,.42),labelMat(name));sign.position.set(x,2.75,z);sign.lookAt(camera.position);scene.add(sign);
  });
  const archMat=new THREE.MeshStandardMaterial({color:'#b18a5c',metalness:.25});
  [-2.5,2.5].forEach(x=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.28,4,.32),archMat);p.position.set(x,2,4);scene.add(p);});
  const lintel=new THREE.Mesh(new THREE.BoxGeometry(5.3,.3,.35),archMat);lintel.position.set(0,4,4);scene.add(lintel);
  [-5,0,5].forEach(x=>{const bulb=new THREE.Mesh(new THREE.SphereGeometry(.17,16,12),new THREE.MeshStandardMaterial({color:'#ffe0a0',emissive:'#ffb85e',emissiveIntensity:1.8}));bulb.position.set(x,5.5,-5);scene.add(bulb);const l=new THREE.PointLight('#ffcc88',12,11);l.position.copy(bulb.position);scene.add(l);});
  const keys=new Set<string>();let yaw=0,pitch=0,locked=false;const clock=new THREE.Clock();let raf=0;
  const down=(e:KeyboardEvent)=>{const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys.add(k);e.preventDefault();}};
  const up=(e:KeyboardEvent)=>keys.delete(e.key.toLowerCase());
  const mouse=(e:MouseEvent)=>{if(!locked)return;yaw-=e.movementX*.0022;pitch=THREE.MathUtils.clamp(pitch-e.movementY*.0018,-.7,.7);camera.rotation.set(pitch,yaw,0,'YXZ');};
  const lock=()=>{locked=document.pointerLockElement===renderer.domElement;};
  const ray=new THREE.Raycaster();
  const click=(e:MouseEvent)=>{const r=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);const hits=ray.intersectObjects(clickable,true);let obj:THREE.Object3D|null=null;for(const h of hits){let p:THREE.Object3D|null=h.object;while(p&&!p.userData.kind)p=p.parent;if(p){obj=p;break;}}if(obj){if(obj.userData.kind==='month')callbacks.current.onMonth(obj.userData.index);else callbacks.current.onDiscovery(obj.userData.index);}else if(!locked)renderer.domElement.requestPointerLock?.();};
  const walk=(f:number,s:number)=>{const dx=Math.sin(yaw)*f+Math.cos(yaw)*s;const dz=-Math.cos(yaw)*f+Math.sin(yaw)*s;camera.position.x=THREE.MathUtils.clamp(camera.position.x+dx,-7.4,7.4);camera.position.z=THREE.MathUtils.clamp(camera.position.z+dz,-57,5.5);};
  const animate=()=>{raf=requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),v=5*dt;let f=0,s=0;if(keys.has('w')||keys.has('arrowup'))f+=v;if(keys.has('s')||keys.has('arrowdown'))f-=v;if(keys.has('a'))s-=v;if(keys.has('d'))s+=v;if(keys.has('arrowleft'))yaw+=dt*1.7;if(keys.has('arrowright'))yaw-=dt*1.7;if(f||s)walk(f,s);camera.rotation.set(pitch,yaw,0,'YXZ');renderer.render(scene,camera);};
  const resize=()=>{if(!root.clientWidth||!root.clientHeight)return;camera.aspect=root.clientWidth/root.clientHeight;camera.updateProjectionMatrix();renderer.setSize(root.clientWidth,root.clientHeight);};
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);document.addEventListener('mousemove',mouse);document.addEventListener('pointerlockchange',lock);renderer.domElement.addEventListener('click',click);window.addEventListener('resize',resize);animate();
  return()=>{cancelAnimationFrame(raf);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);document.removeEventListener('mousemove',mouse);document.removeEventListener('pointerlockchange',lock);renderer.domElement.removeEventListener('click',click);window.removeEventListener('resize',resize);if(document.pointerLockElement===renderer.domElement)document.exitPointerLock();renderer.dispose();root.removeChild(renderer.domElement);scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const m=o.material;if(Array.isArray(m))m.forEach(v=>v.dispose());else m.dispose();}});};
 },[months]);
 const tap=(key:string)=>{window.dispatchEvent(new KeyboardEvent('keydown',{key}));window.setTimeout(()=>window.dispatchEvent(new KeyboardEvent('keyup',{key})),220);};
 return <div className="gallery3d-wrap"><div className="gallery3d-scene" ref={host}/><div className="gallery3d-overlay"><span>MISSION ARCHIVE</span><span>WASD / ARROWS · CLICK TO LOOK AROUND</span></div><div className="gallery3d-pad"><button onClick={()=>tap('w')}>↑</button><div><button onClick={()=>tap('a')}>←</button><button onClick={()=>tap('d')}>→</button></div><button onClick={()=>tap('s')}>↓</button></div><div className="gallery3d-hint">Click an artwork or sculpture to explore it</div></div>;
}