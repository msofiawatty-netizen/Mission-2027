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
  const scene=new THREE.Scene();scene.background=new THREE.Color('#d7d0bd');scene.fog=new THREE.Fog('#d7d0bd',92,170);
  const camera=new THREE.PerspectiveCamera(68,root.clientWidth/root.clientHeight,.1,140);camera.position.set(0,1.66,10);camera.rotation.order='YXZ';
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2.5));renderer.setSize(root.clientWidth,root.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=true;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;root.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight('#fff4dc','#655044',2.0));
  const sun=new THREE.DirectionalLight('#ffbd78',3.25);sun.position.set(-22,24,34);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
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
  // Exterior forecourt: a complete Deccan-inspired museum composition.
  // The approach is deliberately broad so the first view reads as a destination,
  // not as a close-up of a wall.
  floor(0,35,62,54,stone);
  floor(0,17,20,12,mat('#9d8c73'));
  floor(0,37,10,42,mat('#c7b18a'));
  const facadeStone=mat('#cbb99a'),facadeLight=mat('#e3d4b8'),roofTile=mat('#526d78',.46,.18);
  const frontZ=13.8;
  // Foundation, continuous plinth and layered cornices.
  box(0,.55,frontZ,47,1.1,1.5,stone);
  box(0,1.15,13.1,47,.22,1.85,brass);
  box(0,9.55,13.55,47,.55,1.55,facadeStone);
  box(0,10.0,13.52,47,.18,1.7,brass);
  box(0,10.35,13.55,47,.48,1.55,facadeLight);
  // Wings are composed as pilastered bays with real arched openings.
  for(const side of [-1,1]){
    for(const x of [side*7.2,side*16.2,side*23.0]){
      box(x,5.35,13.55,.62,8.2,1.35,facadeLight);
      box(x,9.55,13.45,1.02,.28,1.65,brass);
      box(x,1.45,13.45,1.05,.3,1.65,brass);
      cyl(x,1.9,12.85,.52,.52,.18,brass,16);
      cyl(x,9.1,12.85,.52,.52,.18,brass,16);
    }
    for(const x of [side*11.7,side*20.0]){
      // Recessed tall windows with a rounded arch, mullions and a sill.
      box(x,4.65,13.45,3.15,6.2,.55,wood);
      box(x,4.55,13.12,2.65,5.75,.12,roofTile);
      const archTop=new THREE.Mesh(new THREE.TorusGeometry(1.32,.13,12,48,Math.PI),brass);
      archTop.position.set(x,7.42,13.02);archTop.rotation.z=Math.PI;scene.add(archTop);
      box(x,1.65,13.0,3.1,.32,.8,facadeLight);
      box(x,4.5,13.0,.12,5.55,.14,brass,false);
      box(x,4.5,13.0,2.7,.12,.14,brass,false);
      box(x,4.5,12.96,.08,5.4,.1,brass,false);
      box(x,4.5,12.96,2.5,.08,.1,brass,false);
    }
    // End pavilions step forward to give the façade depth.
    box(side*25.0,4.8,13.25,3.3,8.9,2.25,facadeStone);
    box(side*25.0,9.35,12.98,4.0,.42,2.65,brass);
    box(side*25.0,1.25,12.98,4.0,.42,2.65,brass);
    const endArch=new THREE.Mesh(new THREE.TorusGeometry(1.12,.16,12,40,Math.PI),brass);
    endArch.position.set(side*25,7.55,12.0);endArch.rotation.z=Math.PI;scene.add(endArch);
    box(side*25,4.5,12.05,2.25,5.9,.18,roofTile);
  }
  // Central entrance pavilion: layered stone portal, open arch and timber doors.
  box(0,5.35,13.35,13.4,8.5,1.35,facadeStone);
  box(0,9.8,13.18,14.5,.42,2.05,brass);
  box(0,10.35,13.28,12.8,.48,1.75,facadeLight);
  for(const x of [-6.0,-4.8,4.8,6.0]){
    cyl(x,5.0,12.1,.43,.55,8.0,facadeLight,24);
    cyl(x,9.1,12.1,.68,.68,.3,brass,24);
    cyl(x,1.0,12.1,.7,.7,.3,brass,24);
    cyl(x,1.28,12.1,.55,.55,.25,facadeStone,24);
  }
  // Carved entrance arch with voussoirs around a dark recessed portal.
  const portalArch=new THREE.Mesh(new THREE.TorusGeometry(3.0,.28,14,64,Math.PI),brass);
  portalArch.position.set(0,6.0,14.18);portalArch.rotation.z=Math.PI;scene.add(portalArch);
  const portalInner=new THREE.Mesh(new THREE.TorusGeometry(2.62,.11,10,64,Math.PI),facadeLight);
  portalInner.position.set(0,5.98,14.12);portalInner.rotation.z=Math.PI;scene.add(portalInner);
  box(0,2.8,14.12,5.3,5.6,.22,darkWood);
  // Tall timber doors are hinged at the outer edges and open during the intro.
  const entryLeft=new THREE.Group(),entryRight=new THREE.Group();
  entryLeft.position.set(-2.65,0,14.32);entryRight.position.set(2.65,0,14.32);
  const doorL=new THREE.Mesh(new THREE.BoxGeometry(2.65,5.45,.28),wood),doorR=new THREE.Mesh(new THREE.BoxGeometry(2.65,5.45,.28),wood);
  doorL.position.set(1.325,2.72,0);doorR.position.set(-1.325,2.72,0);
  for(const [g,leaf] of [[entryLeft,doorL],[entryRight,doorR]] as [THREE.Group,THREE.Mesh][]){
    g.add(leaf);
    const panelMat=red;
    for(const y of [1.15,3.55]){
      const panel=new THREE.Mesh(new THREE.BoxGeometry(1.85,1.65,.08),panelMat);
      panel.position.set(leaf===doorL?1.325:-1.325,y,.19);g.add(panel);
      const inset=new THREE.Mesh(new THREE.BoxGeometry(1.55,1.35,.045),brass);
      inset.position.set(leaf===doorL?1.325:-1.325,y,.24);g.add(inset);
    }
    const handle=new THREE.Mesh(new THREE.SphereGeometry(.12,16,12),brass);
    handle.position.set(leaf===doorL?2.15:-2.15,2.65,.3);g.add(handle);
    scene.add(g);
  }
  // Monumental dome: drum, arched clerestory, ribbed copper-blue shell and lantern.
  cyl(0,11.15,13.2,7.25,7.25,1.65,facadeStone,64);
  cyl(0,12.05,13.2,7.55,7.55,.28,brass,64);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,x=Math.cos(a)*6.45,z=13.2+Math.sin(a)*6.45;
    const win=new THREE.Mesh(new THREE.BoxGeometry(1.0,1.2,.12),roofTile);
    win.position.set(x,11.25,z);win.lookAt(0,11.25,13.2);scene.add(win);
    // Individual raised ribs follow the dome curvature from the drum to the crown.
    const ribPoints:THREE.Vector3[]=[];
    for(let q=0;q<=18;q++){const phi=Math.PI/2-(q/18)*(Math.PI/2);ribPoints.push(new THREE.Vector3(Math.sin(phi)*7.12*Math.cos(a),12.12+Math.cos(phi)*7.12,13.2+Math.sin(phi)*7.12*Math.sin(a)))}
    const ribCurve=new THREE.CatmullRomCurve3(ribPoints);
    const rib=new THREE.Mesh(new THREE.TubeGeometry(ribCurve,40,.085,8,false),brass);rib.castShadow=true;scene.add(rib);
  }
  const dome=new THREE.Mesh(new THREE.SphereGeometry(7.1,64,32,0,Math.PI*2,0,Math.PI/2),roofTile);
  dome.position.set(0,12.12,13.2);dome.scale.y=1.05;dome.castShadow=true;scene.add(dome);
  const domeBand=new THREE.Mesh(new THREE.TorusGeometry(7.15,.22,12,64),brass);
  domeBand.position.set(0,12.2,13.2);domeBand.rotation.x=Math.PI/2;scene.add(domeBand);
  cyl(0,18.8,13.2,1.25,1.55,1.0,brass,32);
  const lanternDome=new THREE.Mesh(new THREE.SphereGeometry(1.25,32,20,0,Math.PI*2,0,Math.PI/2),facadeLight);
  lanternDome.position.set(0,19.3,13.2);scene.add(lanternDome);
  const finial=cyl(0,20.55,13.2,.12,.2,1.5,brass,12);
  const finialOrb=new THREE.Mesh(new THREE.SphereGeometry(.28,16,12),brass);finialOrb.position.set(0,21.35,13.2);scene.add(finialOrb);
  // A high-resolution illustrated sandstone skin gives the façade real surface detail.
  // The transparent openings preserve depth at the windows and the animated entrance.
  const facadeCanvas=document.createElement('canvas');facadeCanvas.width=2820;facadeCanvas.height=648;
  const fc=facadeCanvas.getContext('2d')!;
  const fw=facadeCanvas.width,fh=facadeCanvas.height;
  const seeded=(n:number)=>{let v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
  const stoneGrad=fc.createLinearGradient(0,0,0,fh);stoneGrad.addColorStop(0,'#e0d1b4');stoneGrad.addColorStop(.48,'#c9b696');stoneGrad.addColorStop(1,'#ad9979');
  fc.fillStyle=stoneGrad;fc.fillRect(0,0,fw,fh);
  // Subtle irregular stone courses and aged surface grain.
  for(let y=0;y<fh;y+=36){fc.strokeStyle='rgba(79,57,39,.19)';fc.lineWidth=2;fc.beginPath();fc.moveTo(0,y);fc.lineTo(fw,y);fc.stroke();
    for(let x=(Math.floor(y/36)%2)*58;x<fw;x+=116){fc.beginPath();fc.moveTo(x,y);fc.lineTo(x,y+36);fc.stroke()}}
  for(let i=0;i<10500;i++){const x=seeded(i)*fw,y=seeded(i+800)*fh,r=.5+seeded(i+1600)*2.2;fc.fillStyle=i%3?'rgba(75,55,35,.055)':'rgba(255,245,220,.12)';fc.beginPath();fc.arc(x,y,r,0,Math.PI*2);fc.fill()}
  // Carved horizontal bands and repeated floral/geometry motifs.
  for(const y of [34,76,570,610]){fc.fillStyle='#94784f';fc.fillRect(0,y,fw,5);fc.fillStyle='#f0dfbd';fc.fillRect(0,y+6,fw,3)}
  for(let x=22;x<fw;x+=58){fc.strokeStyle='rgba(116,82,48,.5)';fc.lineWidth=2;fc.beginPath();fc.arc(x,54,9,0,Math.PI*2);fc.stroke();fc.beginPath();fc.moveTo(x-6,54);fc.lineTo(x+6,54);fc.moveTo(x,48);fc.lineTo(x,60);fc.stroke()}
  // Pilaster panels with recessed borders and small carved capitals.
  for(const px of [430,770,1040,1780,2050,2390]){
    fc.fillStyle='#b6a07d';fc.fillRect(px-19,90,38,500);fc.fillStyle='#ead9b9';fc.fillRect(px-13,94,8,492);
    fc.fillStyle='#8f754f';fc.fillRect(px-29,94,58,10);fc.fillRect(px-29,570,58,10);
    fc.strokeStyle='rgba(90,62,38,.45)';fc.lineWidth=2;fc.strokeRect(px-10,112,20,440);
    for(let k=0;k<3;k++){fc.beginPath();fc.arc(px,104+k*4,5,0,Math.PI*2);fc.stroke()}
  }
  // Window surrounds, shadowed reveals, arched heads, and latticework are painted into the stone skin.
  const cutWindow=(cx:number)=>{const x=fw/2+cx*60,top=fh-92-5.8*60,w=2.62*60,h=5.65*60;
    fc.save();fc.globalCompositeOperation='destination-out';fc.beginPath();fc.moveTo(x-w/2,fh-92);fc.lineTo(x-w/2,top+55);fc.quadraticCurveTo(x-w/2,top,x,top);fc.quadraticCurveTo(x+w/2,top,x+w/2,top+55);fc.lineTo(x+w/2,fh-92);fc.closePath();fc.fill();fc.restore();
    fc.strokeStyle='#92754f';fc.lineWidth=13;fc.beginPath();fc.moveTo(x-w/2-8,fh-92);fc.lineTo(x-w/2-8,top+55);fc.quadraticCurveTo(x-w/2-8,top-9,x,top-9);fc.quadraticCurveTo(x+w/2+8,top-9,x+w/2+8,top+55);fc.lineTo(x+w/2+8,fh-92);fc.stroke();
    fc.strokeStyle='#e8d8b8';fc.lineWidth=5;fc.strokeRect(x-w/2-19,fh-98,w+38,12);
    fc.strokeStyle='rgba(128,96,58,.8)';fc.lineWidth=5;fc.beginPath();fc.moveTo(x,top+12);fc.lineTo(x,fh-92);fc.moveTo(x-w/2+8,top+170);fc.lineTo(x+w/2-8,top+170);fc.stroke();
    fc.strokeStyle='#a98759';fc.lineWidth=3;fc.beginPath();fc.arc(x,top+12,w/2,Math.PI,0);fc.stroke();
  };
  for(const cx of [-20,-11.7,11.7,20])cutWindow(cx);
  // The entrance is a transparent arched cut-out, so the actual hinged timber doors remain visible.
  fc.save();fc.globalCompositeOperation='destination-out';fc.beginPath();fc.moveTo(fw/2-194,fh-5);fc.lineTo(fw/2-194,fh-440);fc.quadraticCurveTo(fw/2-194,fh-520,fw/2,fh-520);fc.quadraticCurveTo(fw/2+194,fh-520,fw/2+194,fh-440);fc.lineTo(fw/2+194,fh-5);fc.closePath();fc.fill();fc.restore();
  // Deeply layered portal mouldings and a carved crest above the entrance.
  fc.strokeStyle='#8b704a';fc.lineWidth=17;fc.beginPath();fc.moveTo(fw/2-218,fh-8);fc.lineTo(fw/2-218,fh-438);fc.quadraticCurveTo(fw/2-218,fh-548,fw/2,fh-548);fc.quadraticCurveTo(fw/2+218,fh-548,fw/2+218,fh-438);fc.lineTo(fw/2+218,fh-8);fc.stroke();
  fc.strokeStyle='#f1dfbd';fc.lineWidth=7;fc.beginPath();fc.moveTo(fw/2-198,fh-8);fc.lineTo(fw/2-198,fh-438);fc.quadraticCurveTo(fw/2-198,fh-526,fw/2,fh-526);fc.quadraticCurveTo(fw/2+198,fh-526,fw/2+198,fh-438);fc.lineTo(fw/2+198,fh-8);fc.stroke();
  fc.fillStyle='#4d0e12';fc.fillRect(fw/2-182,78,364,62);fc.strokeStyle='#c3a16a';fc.lineWidth=5;fc.strokeRect(fw/2-182,78,364,62);
  fc.fillStyle='#f5efc6';fc.font='bold 31px Georgia';fc.textAlign='center';fc.textBaseline='middle';fc.fillText('THE HALL OF MEMORIES',fw/2,109);
  // Small medallions and carved corner rosettes complete the elevation.
  for(const x of [80,fw-80,560,fw-560]){fc.fillStyle='#9b7b4e';fc.beginPath();fc.arc(x,fh/2,20,0,Math.PI*2);fc.fill();fc.strokeStyle='#ead7b2';fc.lineWidth=4;fc.beginPath();fc.arc(x,fh/2,12,0,Math.PI*2);fc.stroke()}
  const facadeTexture=new THREE.CanvasTexture(facadeCanvas);facadeTexture.colorSpace=THREE.SRGBColorSpace;facadeTexture.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const facadeSkin=new THREE.Mesh(new THREE.PlaneGeometry(47,10.8),new THREE.MeshBasicMaterial({map:facadeTexture,transparent:true,side:THREE.DoubleSide,depthWrite:false}));
  facadeSkin.position.set(0,5.35,14.02);scene.add(facadeSkin);
  // Arched amber glazing and ironwork from the approved exterior reference.
  const windowGlass=new THREE.MeshStandardMaterial({color:'#e6a85f',emissive:'#d88739',emissiveIntensity:1.15,roughness:.22,metalness:.08,side:THREE.DoubleSide});
  const ironwork=mat('#34251d',.42,.55);
  const addArchedWindow=(x:number)=>{
    const sh=new THREE.Shape();sh.moveTo(-1.28,0);sh.lineTo(-1.28,4.15);sh.quadraticCurveTo(-1.28,5.55,0,5.55);sh.quadraticCurveTo(1.28,5.55,1.28,4.15);sh.lineTo(1.28,0);sh.closePath();
    const pane=new THREE.Mesh(new THREE.ShapeGeometry(sh,24),windowGlass);pane.position.set(x,1.75,13.04);scene.add(pane);
    for(const dx of [-.86,-.43,0,.43,.86])box(x+dx,4,12.99,.055,4,.07,ironwork,false);
    for(const y of [2.7,3.65,4.6])box(x,y,12.98,2.48,.055,.07,ironwork,false);
    const fan=new THREE.Mesh(new THREE.TorusGeometry(1.22,.055,8,40,Math.PI),brass);fan.position.set(x,5.9,12.98);fan.rotation.z=Math.PI;scene.add(fan);
    for(let k=0;k<=8;k++){const a=Math.PI-k*Math.PI/8;const spoke=box(x+Math.cos(a)*.63,5.9+Math.sin(a)*.63,12.96,.045,1.25,.06,ironwork,false);spoke.rotation.z=-a}
  };
  [-20,-11.7,11.7,20].forEach(addArchedWindow);
  // Glazed fanlight above the monumental entrance.
  const fanShape=new THREE.Shape();fanShape.moveTo(-2.7,0);fanShape.lineTo(-2.7,2.55);fanShape.quadraticCurveTo(-2.7,5.25,0,5.25);fanShape.quadraticCurveTo(2.7,5.25,2.7,2.55);fanShape.lineTo(2.7,0);fanShape.closePath();
  const fanGlass=new THREE.Mesh(new THREE.ShapeGeometry(fanShape,32),new THREE.MeshStandardMaterial({color:'#e8a85c',emissive:'#d9873b',emissiveIntensity:1.4,side:THREE.DoubleSide}));
  fanGlass.position.set(0,3.4,13.92);scene.add(fanGlass);
  for(let k=-5;k<=5;k++){const spoke=box(k*.48,5.45,13.88,.045,2,.055,ironwork,false);spoke.rotation.z=k*.19}
  // Compass rose emblems on the burgundy banners.
  for(const side of [-1,1]){
    const cx=side*8,cy=6.45;
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.43,.035,8,40),brass);ring.position.set(cx,cy,14.17);scene.add(ring);
    for(let k=0;k<8;k++){const a=k*Math.PI/4;const ray=new THREE.Mesh(new THREE.ConeGeometry(.075,.46,4),brass);ray.position.set(cx+Math.cos(a)*.34,cy+Math.sin(a)*.34,14.18);ray.rotation.z=-a-Math.PI/2;scene.add(ray)}
  }
  // Freestanding stone sign at the right edge of the arrival court.
  box(25.8,2.55,28.8,6.4,5.1,1.05,facadeStone);box(25.8,5.2,28.8,7,.3,1.4,brass);box(25.8,.2,28.8,7.2,.4,1.55,facadeLight);box(25.8,2.65,28.18,5.45,4,.16,red);
  const signCanvas=document.createElement('canvas');signCanvas.width=800;signCanvas.height=520;const signCtx=signCanvas.getContext('2d')!;
  signCtx.fillStyle='#4d0e12';signCtx.fillRect(0,0,800,520);signCtx.strokeStyle='#c5a36b';signCtx.lineWidth=8;signCtx.strokeRect(20,20,760,480);
  signCtx.textAlign='center';signCtx.fillStyle='#f5efc6';signCtx.font='bold 48px Georgia';signCtx.fillText('THE HALL',400,315);signCtx.fillText('OF MEMORIES',400,380);
  signCtx.strokeStyle='#c5a36b';signCtx.lineWidth=5;signCtx.beginPath();signCtx.arc(400,140,52,0,Math.PI*2);signCtx.stroke();signCtx.beginPath();signCtx.moveTo(400,68);signCtx.lineTo(400,212);signCtx.moveTo(328,140);signCtx.lineTo(472,140);signCtx.stroke();
  const signTex=new THREE.CanvasTexture(signCanvas);signTex.colorSpace=THREE.SRGBColorSpace;
  const signFace=new THREE.Mesh(new THREE.PlaneGeometry(5.3,3.7),new THREE.MeshBasicMaterial({map:signTex}));signFace.position.set(25.8,2.7,28.08);scene.add(signFace);
  // Polished courtyard paving catches the warm sunset and window glow.
  const reflectiveCourt=new THREE.Mesh(new THREE.PlaneGeometry(58,48),new THREE.MeshPhysicalMaterial({color:'#9d8b73',roughness:.23,metalness:.12,clearcoat:.85,clearcoatRoughness:.16}));
  reflectiveCourt.rotation.x=-Math.PI/2;reflectiveCourt.position.set(0,.045,38);reflectiveCourt.receiveShadow=true;scene.add(reflectiveCourt);
  // Mature trees frame the building with visible trunks, limbs and layered canopy.
  const branchMat=mat('#3b2a20'),canopyMat=mat('#34412d');
  for(const side of [-1,1]){
    const tx=side*31,tz=34;cyl(tx,7,tz,.52,.85,14,branchMat,12);
    for(let b=0;b<7;b++){const a=b/7*Math.PI*2;const limb=new THREE.Mesh(new THREE.CylinderGeometry(.09,.24,8,8),branchMat);limb.position.set(tx+Math.cos(a)*3.2,12,tz+Math.sin(a)*2.4);limb.rotation.z=-Math.cos(a)*.72;limb.rotation.x=Math.sin(a)*.6;scene.add(limb)}
    for(let n=0;n<24;n++){const a=n*2.399,rad=2.5+(n%5)*.82;const crown=new THREE.Mesh(new THREE.SphereGeometry(1.35+(n%3)*.3,10,8),canopyMat);crown.position.set(tx+Math.cos(a)*rad,12.2+(n%4)*1.12,tz+Math.sin(a)*rad*.68);crown.scale.set(1.25,.72,1);scene.add(crown)}
  }
  // Central name plaque and paired deep-red compass banners.
  box(0,8.35,14.16,5.8,1.15,.28,wood);
  plaque('THE HALL OF MEMORIES',0,8.38,14.0,5.35);
  for(const side of [-1,1]){
    const pole=cyl(side*8.0,7.4,14.12,.075,.075,5.4,brass,12);
    const banner=new THREE.Mesh(new THREE.PlaneGeometry(1.45,3.4),red);
    banner.position.set(side*8.0,6.3,14.1);banner.rotation.y=side===-1?-.12:.12;scene.add(banner);
    const point=new THREE.Mesh(new THREE.ConeGeometry(.72,.75,3),red);
    point.rotation.z=Math.PI;point.position.set(side*8.0,4.35,14.1);scene.add(point);
    const compass=new THREE.Mesh(new THREE.CircleGeometry(.38,8),brass);
    compass.position.set(side*8.0,6.7,14.08);scene.add(compass);
  }
  // A proper arrival stair, with broad landings and brass edge inlays.
  for(let i=0;i<7;i++){
    const width=8.5+i*1.4,depth=.72;
    box(0,.22+i*.22,15.0+i*.68,width,.44,depth,facadeLight);
    box(0,.44+i*.22,14.62+i*.68,width,.07,.08,brass,false);
  }
  // Formal garden paths, clipped hedges, flower beds, lanterns and a fountain.
  const hedge=mat('#53634c'),flower=mat('#9b5d58'),leafGreen=mat('#68765b');
  for(const side of [-1,1]){
    for(let z=23;z<=49;z+=7){
      box(side*16,.62,z,7.5,1.24,2.0,hedge);
      solid(side*16,z,7.7,2.2);
    }
    for(let z=24;z<=48;z+=8){
      cyl(side*9,.25,z,.88,.95,.5,stone,16);
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3,bloom=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),flower);
        bloom.position.set(side*9+Math.cos(a)*.38,.62,z+Math.sin(a)*.38);scene.add(bloom);
      }
    }
    for(let z=25;z<=45;z+=10){
      cyl(side*25,2.15,z,.15,.22,4.3,wood,12);
      const lantern=new THREE.Mesh(new THREE.BoxGeometry(.72,.95,.72),new THREE.MeshStandardMaterial({color:'#f1dba8',emissive:'#9a642e',emissiveIntensity:.85,transparent:true,opacity:.88}));
      lantern.position.set(side*25,4.55,z);scene.add(lantern);
      const glow=new THREE.PointLight('#f0c987',6,9);glow.position.set(side*25,4.5,z);scene.add(glow);
    }
  }
  // Symmetrical ornamental trees frame the building without hiding its dome.
  for(const [x,z] of [[-27,28],[27,28],[-27,47],[27,47]] as [number,number][]){
    cyl(x,2.5,z,.3,.48,5,wood,12);
    for(let j=0;j<3;j++){
      const crown=new THREE.Mesh(new THREE.SphereGeometry(2.15-j*.28,16,12),leafGreen);
      crown.position.set(x+(j-1)*.55,5.1+j*.72,z);crown.scale.set(1,.9,1);scene.add(crown);
    }
  }
  // Tiered fountain; the intro camera sweeps around its basin instead of through it.
  solid(0,34,7.9,7.9);cyl(0,.32,34,3.5,3.8,.64,stone,48);cyl(0,.7,34,3.08,3.3,.16,facadeLight,48);cyl(0,1,34,2.7,3,.45,brass,48);
  const fountainWater=new THREE.Mesh(new THREE.CircleGeometry(2.42,64),new THREE.MeshPhysicalMaterial({color:'#7897ad',roughness:.12,metalness:.18,transparent:true,opacity:.88}));fountainWater.rotation.x=-Math.PI/2;fountainWater.position.set(0,1.25,34);scene.add(fountainWater);
  const basinLip=new THREE.Mesh(new THREE.TorusGeometry(2.55,.13,12,64),facadeLight);basinLip.rotation.x=Math.PI/2;basinLip.position.set(0,1.27,34);scene.add(basinLip);cyl(0,1.75,34,.3,.42,.95,stone,24);cyl(0,2.32,34,1,.16,.28,brass,40);
  const upperBowl=new THREE.Mesh(new THREE.CylinderGeometry(1,.35,.2,40,1,true),facadeLight);upperBowl.position.set(0,2.48,34);scene.add(upperBowl);const fountainFinial=new THREE.Mesh(new THREE.SphereGeometry(.18,16,12),brass);fountainFinial.position.set(0,2.78,34);scene.add(fountainFinial);
  // Stone benches and low path bollards make the forecourt feel inhabited.
  for(const side of [-1,1]){
    for(const z of [29,43]){
      const seat=box(side*20,.8,z,3.1,.2,.72,wood);
      box(side*20,1.25,z-.28,3.1,.85,.16,facadeStone);
      for(const dx of [-1.2,1.2])box(side*20+dx,.4,z,.18,.8,.55,brass);
    }
    for(let z=20;z<=50;z+=6){solid(side*11,z,.72,.72);cyl(side*11,.5,z,.22,.28,1,facadeStone,16);cyl(side*11,1.05,z,.3,.3,.16,brass,16)}
  }
  // GRAND LOBBY — built as a single architectural room matching the supplied interior reference.
  // Checkerboard marble floor with a polished clearcoat and a large compass inlay.
  const marbleA=new THREE.MeshPhysicalMaterial({color:'#c9bda8',roughness:.19,metalness:.08,clearcoat:1,clearcoatRoughness:.12});
  const marbleB=new THREE.MeshPhysicalMaterial({color:'#6b5140',roughness:.22,metalness:.08,clearcoat:.9,clearcoatRoughness:.14});
  for(let ix=-8;ix<=8;ix++)for(let iz=-4;iz<=5;iz++){
    const tile=new THREE.Mesh(new THREE.BoxGeometry(2.05,.045,2.05),(ix+iz)%2===0?marbleA:marbleB);
    tile.position.set(ix*2.05,.055,iz*2.05-1.5);tile.receiveShadow=true;scene.add(tile);
  }
  // Broad circular compass rose inlaid into the marble.
  const compassBase=new THREE.Mesh(new THREE.CircleGeometry(4.35,96),mat('#b59b70',.25,.35));compassBase.rotation.x=-Math.PI/2;compassBase.position.set(0,.095,-1.2);scene.add(compassBase);
  const compassRing=new THREE.Mesh(new THREE.RingGeometry(3.95,4.12,96),brass);compassRing.rotation.x=-Math.PI/2;compassRing.position.set(0,.12,-1.2);scene.add(compassRing);
  for(let k=0;k<8;k++){const a=k*Math.PI/4;const ray=new THREE.Mesh(new THREE.ConeGeometry(.34,2.65,4),k%2?wood:brass);ray.rotation.x=Math.PI/2;ray.rotation.z=-a;ray.position.set(Math.sin(a)*1.12,.14,-1.2+Math.cos(a)*1.12);scene.add(ray)}
  const compassHub=new THREE.Mesh(new THREE.CircleGeometry(.42,48),red);compassHub.rotation.x=-Math.PI/2;compassHub.position.set(0,.16,-1.2);scene.add(compassHub);
  // Central armillary globe: open brass meridians, equatorial rings and a detailed pedestal.
  cyl(0,.48,-2.1,2.55,2.8,.82,wood,64);cyl(0,.94,-2.1,2.42,2.42,.18,brass,64);cyl(0,1.12,-2.1,2.18,2.18,.2,darkWood,64);
  cyl(0,1.38,-2.1,1.12,1.38,.38,brass,48);cyl(0,1.68,-2.1,.78,1.08,.28,wood,48);
  const globe=new THREE.Group();globe.position.set(0,4.25,-2.1);
  const globeSphere=new THREE.Mesh(new THREE.SphereGeometry(1.68,48,32),new THREE.MeshStandardMaterial({color:'#7f684d',roughness:.38,metalness:.34,wireframe:true}));globe.add(globeSphere);
  for(let k=0;k<3;k++){const ring=new THREE.Mesh(new THREE.TorusGeometry(1.88-k*.12,.075,12,96),brass);ring.rotation.set(k*.72,.25+k*.85,.35+k*.45);globe.add(ring)}
  const equator=new THREE.Mesh(new THREE.TorusGeometry(1.98,.105,12,96),wood);equator.rotation.x=Math.PI/2;globe.add(equator);
  const axis=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,4.5,16),brass);axis.rotation.z=.28;globe.add(axis);
  for(let k=0;k<8;k++){const a=k*Math.PI/4;const star=new THREE.Mesh(new THREE.ConeGeometry(.12,.42,4),brass);star.position.set(Math.cos(a)*1.7,Math.sin(a)*1.7,.05);star.rotation.z=-a-Math.PI/2;globe.add(star)}
  scene.add(globe);
  // Low circular brass balustrade around the globe's plinth.
  const railRadius=3.05;
  for(let k=0;k<28;k++){const a=k*Math.PI*2/28,x=Math.cos(a)*railRadius,z=-2.1+Math.sin(a)*railRadius;
    cyl(x,.72,z,.055,.075,1.15,brass,10);cyl(x,1.32,z,.09,.09,.12,brass,10);
  }
  for(let y of [.38,1.24]){const rail=new THREE.Mesh(new THREE.TorusGeometry(railRadius,.075,10,96),brass);rail.position.set(0,y,-2.1);rail.rotation.x=Math.PI/2;scene.add(rail)}
  // Two-storey rear arcade: deep arches, engaged columns, capitals and a continuous upper gallery.
  const lobbyStone=mat('#d8c6a6',.68),lobbyHighlight=mat('#f0dfc2',.52),lobbyShadow=mat('#80684e',.78);
  for(let x=-14;x<=14;x+=4.65){
    box(x,4.15,-14.05,.72,8.3,.9,lobbyStone);
    cyl(x,1.1,-13.48,.58,.58,.34,brass,24);cyl(x,7.95,-13.48,.78,.78,.32,brass,24);
    box(x,8.35,-13.85,1.25,.28,1.2,lobbyHighlight);
    const capital=new THREE.Mesh(new THREE.BoxGeometry(1.45,.34,1.35),brass);capital.position.set(x,7.85,-13.48);scene.add(capital);
  }
  for(let x=-11.7;x<=11.7;x+=4.65){
    const archCurve=new THREE.Mesh(new THREE.TorusGeometry(2.15,.22,14,48,Math.PI),lobbyHighlight);
    archCurve.position.set(x,4.75,-13.45);archCurve.rotation.z=Math.PI;scene.add(archCurve);
    const inner=new THREE.Mesh(new THREE.TorusGeometry(1.86,.07,10,48,Math.PI),brass);
    inner.position.set(x,4.72,-13.38);inner.rotation.z=Math.PI;scene.add(inner);
    box(x,2.25,-13.42,3.95,4.5,.22,lobbyShadow);
    const warmPane=new THREE.Mesh(new THREE.PlaneGeometry(3.55,3.9),new THREE.MeshBasicMaterial({color:'#8a5837'}));warmPane.position.set(x,2.28,-13.28);scene.add(warmPane);
    for(let dx of [-1.12,0,1.12])box(x+dx,2.3,-13.18,.075,3.9,.08,brass,false);
    box(x,3.55,-13.16,3.45,.075,.08,brass,false);
  }
  // Upper gallery balcony wraps the rear and both sides; carved balusters are individually modelled.
  box(0,6.65,-10.9,32,.42,5.9,wood);box(0,6.98,-8.0,32,.16,.2,brass);
  for(let x=-15.2;x<=15.2;x+=.62){
    const spindle=new THREE.Mesh(new THREE.CylinderGeometry(.045,.075,.95,8),brass);spindle.position.set(x,7.35,-8.05);scene.add(spindle);
    const bead=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),brass);bead.position.set(x,7.85,-8.05);scene.add(bead);
  }
  box(0,7.93,-8.05,32,.18,.22,wood);
  for(const side of [-1,1]){
    box(side*15.9,6.65,-2.8,.42,.42,17,wood);
    for(let z=-10.7;z<=5;z+=.62){const spindle=new THREE.Mesh(new THREE.CylinderGeometry(.045,.075,.95,8),brass);spindle.position.set(side*15.68,7.35,z);scene.add(spindle)}
    box(side*15.68,7.93,-2.8,.22,.18,17,wood);
  }
  // Upper arcade columns and arched openings rise behind the balcony.
  for(let x=-14;x<=14;x+=4.65){
    cyl(x,9.0,-13.1,.31,.42,3.7,lobbyHighlight,20);
    cyl(x,10.85,-13.1,.56,.56,.24,brass,20);
    box(x,11.1,-13.1,1.1,.22,1.0,lobbyStone);
  }
  // Grand glazed dome roof above the atrium, with warm segmented panes and a metal radial grid.
  const domeGlass=new THREE.MeshPhysicalMaterial({color:'#e5b77c',emissive:'#9d6030',emissiveIntensity:.22,roughness:.18,metalness:.08,transparent:true,opacity:.38,side:THREE.DoubleSide});
  const roofDome=new THREE.Mesh(new THREE.SphereGeometry(17.2,72,36,0,Math.PI*2,0,Math.PI/2),domeGlass);roofDome.position.set(0,7.3,-2.0);roofDome.scale.y=.78;scene.add(roofDome);
  const domeRim=new THREE.Mesh(new THREE.TorusGeometry(17.15,.32,16,128),brass);domeRim.position.set(0,7.35,-2);domeRim.rotation.x=Math.PI/2;scene.add(domeRim);
  for(let k=0;k<24;k++){
    const a=k*Math.PI*2/24,pts=[];
    for(let q=0;q<=30;q++){const phi=(q/30)*Math.PI/2;pts.push(new THREE.Vector3(Math.sin(phi)*17.05*Math.cos(a),7.3+Math.cos(phi)*13.35,-2+Math.sin(phi)*17.05*Math.sin(a)))}
    const curve=new THREE.CatmullRomCurve3(pts);const rib=new THREE.Mesh(new THREE.TubeGeometry(curve,48,.095,8,false),brass);scene.add(rib);
  }
  for(let ring=1;ring<=5;ring++){const r=ring*2.7;const y=7.3+Math.sqrt(Math.max(0,1-(r/17.2)**2))*13.2;const hoop=new THREE.Mesh(new THREE.TorusGeometry(r,.065,8,96),brass);hoop.position.set(0,y,-2);hoop.rotation.x=Math.PI/2;scene.add(hoop)}
  // Monumental staircase on the right, with curved landings, carved newel posts and a brass handrail.
  for(let i=0;i<16;i++){
    const stepMesh=new THREE.Mesh(new THREE.BoxGeometry(5.2,.24,.68),lobbyHighlight);
    stepMesh.position.set(10.6+i*.23,.12+i*.31,-7.2-i*.48);stepMesh.rotation.y=-.16;scene.add(stepMesh);
    box(10.6+i*.23,.28+i*.31,-7.55-i*.48,5.35,.07,.12,brass,false);
  }
  const stairCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(8.05,1.0,-7.0),new THREE.Vector3(9.4,2.4,-9.4),new THREE.Vector3(11.0,4.5,-12.3),new THREE.Vector3(13.4,6.0,-15.0)]);
  const stairRailTube=new THREE.Mesh(new THREE.TubeGeometry(stairCurve,60,.11,10,false),brass);scene.add(stairRailTube);
  for(let i=0;i<12;i++){const t=i/11,x=8.2+5.0*t,y=1.05+4.8*t,z=-7.1-7.6*t;const post=new THREE.Mesh(new THREE.CylinderGeometry(.045,.07,1.0,8),brass);post.position.set(x,y-.45,z);scene.add(post)}
  // Carved hanging burgundy banners echo the entrance identity.
  const bannerTexture=(label:string)=>{const c=document.createElement('canvas');c.width=256;c.height=768;const ctx=c.getContext('2d')!;ctx.fillStyle='#4d0e12';ctx.fillRect(0,0,256,768);ctx.strokeStyle='#b58c50';ctx.lineWidth=7;ctx.strokeRect(12,12,232,744);ctx.strokeStyle='#c7a56b';ctx.lineWidth=5;ctx.beginPath();ctx.arc(128,275,75,0,Math.PI*2);ctx.stroke();for(let k=0;k<8;k++){const a=k*Math.PI/4;ctx.beginPath();ctx.moveTo(128,275);ctx.lineTo(128+Math.cos(a)*105,275+Math.sin(a)*105);ctx.stroke()}ctx.fillStyle='#f5efc6';ctx.font='bold 25px Georgia';ctx.textAlign='center';ctx.fillText(label,128,680);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
  for(const x of [-14.8,-7.4,7.4,14.8]){
    const banner=new THREE.Mesh(new THREE.PlaneGeometry(1.9,4.8),new THREE.MeshStandardMaterial({map:bannerTexture('THE HALL'),side:THREE.DoubleSide,roughness:.8}));banner.position.set(x,8.6,-12.35);banner.rotation.y=x<0?.08:-.08;scene.add(banner);
  }
  // Large carved wall lanterns and warm practical lights.
  const lantern=(x:number,y:number,z:number,scale=1)=>{
    const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(scale);
    const cage= new THREE.Mesh(new THREE.BoxGeometry(.48,.72,.42),new THREE.MeshPhysicalMaterial({color:'#d9a75f',emissive:'#d98739',emissiveIntensity:1.15,transparent:true,opacity:.78,roughness:.22}));g.add(cage);
    for(let dx of [-.27,.27])for(let dz of [-.23,.23]){const rod=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.9,8),brass);rod.position.set(dx,0,dz);g.add(rod)}
    const cap=new THREE.Mesh(new THREE.ConeGeometry(.38,.3,4),brass);cap.position.y=.52;g.add(cap);
    const bulb=new THREE.PointLight('#ffca7a',7,10);bulb.position.y=-.05;g.add(bulb);scene.add(g);
  };
  for(let x=-15;x<=15;x+=5){lantern(x,5.2,-12.5,.9);lantern(x,9.1,-12.1,.62)}
  // Ivy cascades from the balcony and arch capitals.
  for(const x of [-14,-9,9,14])for(let strand=0;strand<5;strand++){
    const vine=new THREE.Group();const vx=x+(strand-2)*.2;
    for(let n=0;n<14;n++){const leaf=new THREE.Mesh(new THREE.SphereGeometry(.11,8,6),green);leaf.scale.set(.7,1.3,.35);leaf.position.set(vx+Math.sin(n*.5+strand)*.24,10.5-n*.42,-12.9+(strand%2)*.35);leaf.rotation.z=.35*Math.sin(n);vine.add(leaf)}
    scene.add(vine);
  }
  // Side alcoves, framed oil paintings and marble busts.
  const lobbyArt=(x:number,y:number,z:number,turn:number,palette:string)=>{
    const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=turn;
    const frame=new THREE.Mesh(new THREE.BoxGeometry(1.9,2.55,.2),brass);g.add(frame);
    const inner=new THREE.Mesh(new THREE.BoxGeometry(1.62,2.28,.08),wood);inner.position.z=.13;g.add(inner);
    const canvas=new THREE.Mesh(new THREE.PlaneGeometry(1.42,2.08),new THREE.MeshBasicMaterial({color:palette}));canvas.position.z=.19;g.add(canvas);
    const motif=new THREE.Mesh(new THREE.TorusGeometry(.42,.08,8,32),brass);motif.position.set(0,.12,.24);g.add(motif);
    scene.add(g);
  };
  lobbyArt(-16.55,4.4,-5,Math.PI/2,'#6f4b39');lobbyArt(-16.55,4.4,2,Math.PI/2,'#8b6a43');
  lobbyArt(16.55,4.4,-5,-Math.PI/2,'#6a5142');lobbyArt(16.55,4.4,2,-Math.PI/2,'#80624b');
  // Marble busts and leafy planters at the foot of the gallery piers.
  for(const x of [-12.2,-5.5,5.5,12.2]){
    cyl(x,.65,-8.4,.58,.72,1.3,brass,24);
    const bust=new THREE.Group();bust.position.set(x,1.35,-8.4);
    const shoulders=new THREE.Mesh(new THREE.SphereGeometry(.48,18,14),lobbyHighlight);shoulders.scale.set(1,.7,.72);bust.add(shoulders);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.28,18,14),lobbyHighlight);head.position.y=.58;bust.add(head);
    scene.add(bust);
    const pot=cyl(x<0?x-1:x+1,.5,-7.7,.55,.62,1,mat('#7b5238'),24);
    for(let j=0;j<8;j++){const a=j*Math.PI/4;const leaf=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),green);leaf.scale.set(.55,2.3,.34);leaf.position.set((x<0?x-1:x+1)+Math.cos(a)*.4,1.7,-7.7+Math.sin(a)*.4);leaf.rotation.z=Math.cos(a)*.55;scene.add(leaf)}
  }
  // Left foreground ticket desk and right foreground glass artefact case frame the central atrium.
  box(-12.2,1.0,5.8,7.2,1.35,1.55,wood);box(-12.2,1.72,5.8,7.5,.14,1.75,brass);
  for(let x=-15.4;x<=-9.0;x+=.42){box(x,1.3,5.0,.065,.7,.08,brass,false)}
  box(-12.2,2.05,5.0,7.0,.12,.12,wood);plaque('THE BUREAU',-12.2,2.45,4.98,3.0);
  box(12.8,.62,5.4,7.4,.22,2.25,wood);box(12.8,.82,5.4,7.25,.14,2.18,brass);
  const showcaseGlass=new THREE.MeshPhysicalMaterial({color:'#e5e6dc',transparent:true,opacity:.16,roughness:.08,metalness:.04,depthWrite:false});
  const showcase=new THREE.Mesh(new THREE.BoxGeometry(7.0,1.55,2.0),showcaseGlass);showcase.position.set(12.8,1.7,5.4);scene.add(showcase);
  box(12.8,2.5,5.4,7.35,.12,2.2,wood);box(12.8,2.58,5.4,7.1,.05,2.0,brass,false);
  const openBook=new THREE.Group();openBook.position.set(12.8,2.65,5.4);
  const bookL=new THREE.Mesh(new THREE.BoxGeometry(1.45,.09,1.0),mat('#e8ddc6'));bookL.rotation.z=.08;bookL.position.x=-.72;openBook.add(bookL);
  const bookR=new THREE.Mesh(new THREE.BoxGeometry(1.45,.09,1.0),mat('#e8ddc6'));bookR.rotation.z=-.08;bookR.position.x=.72;openBook.add(bookR);scene.add(openBook);
  // Warm amber light pools and soft reflected glow under the glass dome.
  for(const [x,z] of [[-11,-4],[0,-7],[11,-4],[-5,3],[6,3]] as [number,number][]){const glow=new THREE.PointLight('#ffbf70',12,16);glow.position.set(x,6.8,z);scene.add(glow)}
  //  // Ticket counter: timber desk, brass grille, ticket rolls, bell and a little queue rail.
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
   for(const px of [-1.02,1.02]){const foot=new THREE.Mesh(new THREE.BoxGeometry(.34,.12,.72),brass);foot.position.set(px,.12,0);g.add(foot);const standard=new THREE.Mesh(new THREE.BoxGeometry(.2,.78,.22),wood);standard.position.set(px,.48,-.16);g.add(standard);const finial=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),brass);finial.position.set(px,1.02,-.16);g.add(finial);const arm=new THREE.Mesh(new THREE.BoxGeometry(.24,.16,.82),wood);arm.position.set(px,.88,.02);g.add(arm)}
   for(let i=0;i<4;i++){const slat=new THREE.Mesh(new THREE.BoxGeometry(1.92,.12,.14),i%2?darkWood:wood);slat.position.set(0,.72,-.25+i*.17);g.add(slat)}
   const back=new THREE.Mesh(new THREE.BoxGeometry(1.86,.72,.12),red);back.position.set(0,1.28,-.32);g.add(back);for(let y of [1.02,1.52]){const rail=new THREE.Mesh(new THREE.BoxGeometry(1.95,.09,.16),brass);rail.position.set(0,y,-.32);g.add(rail)}for(let px of [-.55,0,.55]){const spindle=new THREE.Mesh(new THREE.CylinderGeometry(.035,.055,.38,8),brass);spindle.position.set(px,1.28,-.32);g.add(spindle)}
   scene.add(g);solid(x,z,rot%Math.PI===0?2.7:1.05,rot%Math.PI===0?1.05:2.7);return g};
  bench(0,9,Math.PI);bench(-13,-11,Math.PI/2);bench(13,-34,-Math.PI/2);bench(-13,-53,Math.PI/2);
  const plant=(x:number,z:number)=>{solid(x,z,1.7,1.7);cyl(x,.38,z,.65,.48,.72,mat('#9b7654'),20);cyl(x,.78,z,.55,.55,.12,brass,20);for(let i=0;i<9;i++){const a=i*Math.PI*2/9,leaf=new THREE.Mesh(new THREE.SphereGeometry(.18,12,10),green);leaf.scale.set(.52,2.25,.3);leaf.position.set(x+Math.cos(a)*.38,1.5+Math.sin(i*1.7)*.16,z+Math.sin(a)*.38);leaf.rotation.z=Math.cos(a)*.58;scene.add(leaf)}for(let i=0;i<5;i++){const bud=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),mat('#a77e68'));bud.position.set(x+Math.cos(i*1.25)*.22,1.9+i%2*.12,z+Math.sin(i*1.25)*.22);scene.add(bud)}cyl(x,1.12,z,.12,.12,.8,wood,10)};
  // Wall-mounted artworks, textile panels and carved display niches.
  const painting=(x:number,y:number,z:number,rot:number,color:string,idx:number)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rot;
   const frame=new THREE.Mesh(new THREE.BoxGeometry(2.35,3.05,.18),brass);g.add(frame);
   const backing=new THREE.Mesh(new THREE.BoxGeometry(2.12,2.82,.12),wood);backing.position.z=.12;g.add(backing);
   const canvas=new THREE.Mesh(new THREE.PlaneGeometry(1.84,2.5),mat(color,.95));canvas.position.z=.2;g.add(canvas);
   const motif=new THREE.Mesh(idx%2?new THREE.TorusGeometry(.48,.1,10,40):new THREE.CircleGeometry(.52,32),idx%2?brass:blueTile);motif.position.set(0,.08,.28);g.add(motif);
   const line=new THREE.Mesh(new THREE.BoxGeometry(1.1,.045,.03),brass);line.position.set(0,-.8,.3);g.add(line);scene.add(g);return g};
  painting(-16.65,3.4,-8,Math.PI/2,'#a5bcd6',0);painting(16.65,3.4,-8,-Math.PI/2,'#8f4b3f',1);painting(-16.65,3.4,-31,Math.PI/2,'#b78d57',2);painting(16.65,3.4,-31,-Math.PI/2,'#71816d',3);
  // Glass display cabinets, plinths and labelled artefacts.
  const cabinet=(x:number,z:number)=>{solid(x,z,3.25,1.8);box(x,.48,z,3.05,.16,1.62,darkWood);box(x,.65,z,2.92,.22,1.5,brass);box(x,.82,z,2.82,.12,1.42,wood);
    for(const dx of [-1.42,1.42])for(const dz of [-.69,.69]){box(x+dx,1.47,z+dz,.09,1.25,.09,brass,false);cyl(x+dx,2.13,z+dz,.075,.075,.1,brass,10)}
    const glassMat=new THREE.MeshPhysicalMaterial({color:'#dbe6e1',transparent:true,opacity:.11,roughness:.08,metalness:.08,depthWrite:false});const glass=new THREE.Mesh(new THREE.BoxGeometry(2.78,1.12,1.34),glassMat);glass.position.set(x,1.55,z);scene.add(glass);
    box(x,2.13,z,2.98,.09,1.56,brass,false);box(x,2.2,z,2.68,.035,1.28,wood,false);
    const plinth=new THREE.Mesh(new THREE.CylinderGeometry(.48,.58,.18,32),brass);plinth.position.set(x,1,z);scene.add(plinth);
    const artifact=new THREE.Mesh(new THREE.TorusKnotGeometry(.27,.075,96,12),mat('#b58c50',.28,.62));artifact.position.set(x,1.38,z);artifact.rotation.set(.3,.2,.1);scene.add(artifact);
    const jewel=new THREE.Mesh(new THREE.OctahedronGeometry(.16,1),blueTile);jewel.position.set(x-.72,1.22,z+.18);scene.add(jewel);const relic=new THREE.Mesh(new THREE.DodecahedronGeometry(.19,0),red);relic.position.set(x+.72,1.22,z-.18);scene.add(relic);plaque('COLLECTION',x,1.02,z-.94,1.6)};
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
   const bag=new THREE.Mesh(new THREE.BoxGeometry(.28,.34,.12),wood);bag.position.set(.28,1.05,.16);g.add(bag);scene.add(g);solid(x,z,.8,.8);return g};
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
  const openingShot=document.createElement('img');
  openingShot.src='/Mission-2027/museum-opening.jpg';openingShot.alt='The Hall of Memories at golden hour';
  openingShot.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center center;z-index:4;opacity:1;transform:scale(1);transform-origin:50% 57%;transition:transform 7.8s cubic-bezier(.2,.68,.22,1),opacity 1.1s ease;pointer-events:none;';
  const wrapper=root.parentElement;
  if(wrapper){
    wrapper.style.perspective='1200px';wrapper.style.perspectiveOrigin='50% 58%';wrapper.style.transformStyle='preserve-3d';
    wrapper.appendChild(openingShot);
  }
  // Extract the two visible entrance leaves from the approved reference image.
  // They remain image pixels (not replacement 3D doors) and swing outward at the end
  // of the approach, so the doors the visitor sees opening are the doors in the image.
  const imageDoor=(side:'left'|'right')=>{
    const leaf=document.createElement('div');
    leaf.setAttribute('aria-hidden','true');
    leaf.style.cssText=[
      'position:absolute','inset:0','z-index:5','pointer-events:none',
      "background-image:url('/Mission-2027/museum-opening.jpg')",
      'background-size:cover','background-position:center center',
      side==='left'
        ? 'clip-path:polygon(42.8% 45.8%,50% 45.8%,50% 73.8%,42.8% 73.8%)'
        : 'clip-path:polygon(50% 45.8%,57.2% 45.8%,57.2% 73.8%,50% 73.8%)',
      'transform:scale(1)','transform-origin:'+(side==='left'?'42.8% 59.75%':'57.2% 59.75%'),
      'transform-style:preserve-3d','backface-visibility:hidden','will-change:transform',
      'transition:transform 1.9s cubic-bezier(.22,.72,.18,1),opacity .6s ease'
    ].join(';');
    wrapper?.appendChild(leaf);
    return leaf;
  };
  const leftImageDoor=imageDoor('left');
  const rightImageDoor=imageDoor('right');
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
  const collides=(x:number,z:number)=>solids.some(o=>Math.abs(x-o.x)<o.w/2+.42&&Math.abs(z-o.z)<o.d/2+.42);
  const walk=(f:number,s:number)=>{const dx=Math.sin(yaw)*f+Math.cos(yaw)*s,dz=-Math.cos(yaw)*f+Math.sin(yaw)*s;const nx=THREE.MathUtils.clamp(camera.position.x+dx,-27.2,27.2),nz=THREE.MathUtils.clamp(camera.position.z+dz,-70,18);if(!collides(nx,camera.position.z))camera.position.x=nx;if(!collides(camera.position.x,nz))camera.position.z=nz};
  const step=(e:Event)=>{if(!introDone)return;const k=(e as CustomEvent).detail?.key;if(k==='w')walk(.95,0);if(k==='s')walk(-.95,0);if(k==='a')walk(0,-.95);if(k==='d')walk(0,.95)};
  const animate=()=>{raf=requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),v=4.5*dt;let f=0,s=0;
   if(keys.has('w')||keys.has('arrowup'))f+=v;if(keys.has('s')||keys.has('arrowdown'))f-=v;if(keys.has('a')||keys.has('arrowleft'))s-=v;if(keys.has('d')||keys.has('arrowright'))s+=v;
   const j=joystick.current;if(Math.abs(j.y)>.08)f+=-j.y*v;if(Math.abs(j.x)>.08)s+=j.x*v;
   if(introDone&&(f||s)){const len=Math.hypot(f,s);if(len>v){f=f/len*v;s=s/len*v}walk(f,s)}
   if(!introDone){
    const elapsed=(performance.now()-introStart)/1000;
    // Keep the approved reference visible for the entire exterior approach.
    // A slow push-in toward the entrance creates the cinematic arrival; only reveal
    // the live 3D lobby once the camera has reached the doorway.
    if(elapsed>.18&&openingShot.style.transform!=='scale(1.58)'){
      openingShot.style.transform='scale(1.58)';
      leftImageDoor.style.transform='scale(1.58)';
      rightImageDoor.style.transform='scale(1.58)';
    }
    // At the doorway, swing the actual image-derived door leaves apart.
    if(elapsed>7.15){
      leftImageDoor.style.transform='scale(1.58) perspective(1100px) rotateY(-76deg)';
      rightImageDoor.style.transform='scale(1.58) perspective(1100px) rotateY(76deg)';
    }
    if(elapsed>8.45&&openingShot.style.opacity!=='0')openingShot.style.opacity='0';
    if(elapsed>9.7){
      if(openingShot.parentElement)openingShot.remove();
      leftImageDoor.style.opacity='0';rightImageDoor.style.opacity='0';
      leftImageDoor.remove();rightImageDoor.remove();
    }
    // The 3D camera travels behind the image and arrives inside as the image doors open.
    const open=THREE.MathUtils.smoothstep(elapsed,2.6,4.15);
    entryLeft.rotation.y=-open*1.18;entryRight.rotation.y=open*1.18;
    const travel=THREE.MathUtils.smoothstep(elapsed,2.2,8.8);
    camera.position.z=48-38*travel;
    camera.position.x=-7.2*Math.sin(Math.PI*travel);
    if(elapsed>8.8){introDone=true;camera.position.set(0,1.66,10)}
   }
   camera.rotation.set(pitch,yaw,0,'YXZ');
   people.forEach((p,i)=>{p.position.y=Math.sin(clock.elapsedTime*.8+i)*.025});
   renderer.render(scene,camera)};
  const resize=()=>{if(!root.clientWidth||!root.clientHeight)return;camera.aspect=root.clientWidth/root.clientHeight;camera.updateProjectionMatrix();renderer.setSize(root.clientWidth,root.clientHeight)};
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);document.addEventListener('mousemove',mouse);document.addEventListener('pointerlockchange',lock);renderer.domElement.addEventListener('click',click);window.addEventListener('resize',resize);window.addEventListener('gallery-look',touchLook);window.addEventListener('gallery-interact',interact);window.addEventListener('gallery-step',step);animate();
  return()=>{openingShot.remove();leftImageDoor.remove();rightImageDoor.remove();cancelAnimationFrame(raf);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);document.removeEventListener('mousemove',mouse);document.removeEventListener('pointerlockchange',lock);renderer.domElement.removeEventListener('click',click);window.removeEventListener('resize',resize);window.removeEventListener('gallery-look',touchLook);window.removeEventListener('gallery-interact',interact);window.removeEventListener('gallery-step',step);if(document.pointerLockElement===renderer.domElement)document.exitPointerLock();renderer.dispose();root.removeChild(renderer.domElement);scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const m=o.material;if(Array.isArray(m))m.forEach(v=>v.dispose());else m.dispose()}})};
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
