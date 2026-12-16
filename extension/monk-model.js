import * as THREE from "./vendor/three.module.js";

const PALETTES = {
  "amber-cream": { robe:0xd99432, robeLight:0xf1bd62, robeDark:0x9b5523, halo:0xf3c86d, leaf:0x9a9a4e, bg:0xf7edda },
  terracotta: { robe:0xb96646, robeLight:0xd58b68, robeDark:0x7d3f32, halo:0xd98c6b, leaf:0x87916b, bg:0xf2e3d9 },
  "cobalt-glass": { robe:0x7189aa, robeLight:0xa7bdd7, robeDark:0x425a7c, halo:0x9abce7, leaf:0x8caeaa, bg:0xe7edf4 },
  "sage-sanctuary": { robe:0x8b9b70, robeLight:0xb7c69a, robeDark:0x566747, halo:0xb8c991, leaf:0x82966a, bg:0xe9eddf }
};
const mat = (color, roughness=.78, extra={}) => new THREE.MeshStandardMaterial({color, roughness, ...extra});
const sphereGeo = new THREE.SphereGeometry(1,40,28);
function ellipsoid(parent, name, pos, scale, material) {
  const m=new THREE.Mesh(sphereGeo,material);m.name=name;m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function tube(parent, points, radius, material, segments=48) {
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,segments,radius,10,false),material);mesh.castShadow=true;parent.add(mesh);return mesh;
}
function limb(parent,a,b,r1,r2,material) {
  const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
  const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(r1,Math.max(.01,delta.length()-r1*2),8,16),material);
  mesh.position.copy(start).add(end).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());mesh.castShadow=true;parent.add(mesh);return mesh;
}
function buildCharacter(scene) {
  const root=new THREE.Group();root.name="DayWrapMonk_RigRoot";scene.add(root);
  const robe=mat(PALETTES["amber-cream"].robe), robeLight=mat(PALETTES["amber-cream"].robeLight),robeDark=mat(PALETTES["amber-cream"].robeDark);
  const skin=mat(0xe9a77f,.68),skinLight=mat(0xf4c29e,.62),skinShade=mat(0xc77d5d,.82);
  const ink=mat(0x553321,.5),eyeWhite=mat(0xfff5e9,.3),iris=mat(0x4b3024,.32),mouthMat=mat(0x69372e,.55);
  const body=new THREE.Group();body.position.y=1.38;root.add(body);
  const torso=ellipsoid(body,"torso",[0,.1,0],[.76,.86,.48],robe);
  ellipsoid(body,"robe_lower",[0,-.43,.04],[.9,.48,.57],robe);
  // Crossed seated legs and feet, deliberately broad and soft to match the reference silhouette.
  const legs=new THREE.Group();legs.name="hipRig";root.add(legs);
  const leftLeg=ellipsoid(legs,"left_crossed_leg",[-.48,.48,.06],[.78,.31,.48],robe);
  leftLeg.rotation.z=-.12;
  const rightLeg=ellipsoid(legs,"right_crossed_leg",[.48,.48,.08],[.78,.31,.48],robe);
  rightLeg.rotation.z=.12;
  ellipsoid(legs,"left_foot",[-.38,.57,.48],[.42,.14,.22],skinLight).rotation.z=-.08;
  ellipsoid(legs,"right_foot",[.38,.57,.48],[.42,.14,.22],skinLight).rotation.z=.08;
  // Robe overlapping panels.
  tube(body,[[-.52,.78,.36],[-.3,.48,.51],[.02,.12,.53],[.48,-.26,.43],[.58,-.57,.28]],.105,robeLight,56);
  tube(body,[[.52,.78,.36],[.28,.48,.53],[-.04,.12,.55],[-.46,-.27,.44],[-.56,-.56,.28]],.105,robeDark,56);
  tube(body,[[-.56,-.46,.39],[-.3,-.58,.49],[0,-.61,.5],[.35,-.55,.43],[.56,-.43,.32]],.055,robeLight,40);
  // Arms, cuffs and hands resting together in lap.
  const arms=new THREE.Group();arms.name="shoulderRig";body.add(arms);
  const armPivots=[],handRigs=[];
  for(const side of [-1,1]){
    const pivot=new THREE.Group();pivot.name=side===1?"rightShoulderPivot":"leftShoulderPivot";
    pivot.position.set(side*.58,.48,.04);arms.add(pivot);armPivots.push({side,pivot,rest:0});
    const elbow=[side*.14,-.50,.31],wrist=[-side*.31,-.97,.61];
    limb(pivot,[0,0,0],elbow,.23,.23,robe);
    limb(pivot,elbow,wrist,.19,.19,robeLight);
    const wristRig=new THREE.Group();wristRig.name="wrist_"+side;wristRig.position.set(-side*.34,-1.02,.64);pivot.add(wristRig);
    const hand=new THREE.Group();hand.name="hand_"+side;wristRig.add(hand);
    ellipsoid(hand,"palm",[0,0,0],[.22,.115,.16],skinLight);
    const fingers=[];
    for(let finger=0;finger<4;finger++){
      const x=(finger-1.5)*.082;
      const length=.105+(1-Math.abs(finger-1.5)/2)*.035;
      const joint=new THREE.Group();joint.name="finger_"+finger;joint.position.set(x,-.035,.105);hand.add(joint);
      tube(joint,[[0,0,0],[0,-length*.58,.04],[0,-length,.015]],.022,skin,12);
      ellipsoid(joint,"finger_tip",[0,-length,.015],[.022,.027,.022],skinLight);
      fingers.push(joint);
    }
    const thumb=new THREE.Group();thumb.name="thumb";thumb.position.set(side*.15,.015,.055);hand.add(thumb);
    tube(thumb,[[0,0,0],[side*.08,-.03,.055],[side*.07,-.105,.045]],.027,skinLight,12);
    handRigs.push({side,wristRig,fingers,thumb});
  }
  ellipsoid(body,"sash_knot",[0,-.34,.62],[.16,.12,.09],robeDark);
  // Head pivot enables natural nods and turns.
  const headPivot=new THREE.Group();headPivot.name="headRig";headPivot.position.set(0,2.22,0);root.add(headPivot);
  const head=ellipsoid(headPivot,"head",[0,.22,0],[.82,.91,.69],skin);
  ellipsoid(headPivot,"scalp",[0,.72,-.015],[.79,.48,.67],skinLight);
  for(const s of [-1,1]){
    ellipsoid(headPivot,"ear_"+s,[s*.79,.05,-.015],[.22,.34,.19],skin);
    ellipsoid(headPivot,"ear_inner_"+s,[s*.82,.05,.135],[.105,.21,.045],skinShade);
    ellipsoid(headPivot,"cheek_"+s,[s*.39,-.04,.55],[.22,.18,.12],skinLight);
  }
  ellipsoid(headPivot,"nose",[0,.02,.665],[.105,.09,.11],skinLight);
  // Glasses: two rounded rings and bridge, placed on the face plane.
  const frameMat=mat(0x603b27,.36,{metalness:.16});
  for(const s of [-1,1]){
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.34,.027,12,64),frameMat);
    ring.position.set(s*.36,.18,.625);headPivot.add(ring);
    const lens=new THREE.Mesh(new THREE.CircleGeometry(.305,48),new THREE.MeshBasicMaterial({color:0xf9e6cf,transparent:true,opacity:.12,side:THREE.DoubleSide}));
    lens.position.set(s*.36,.18,.619);headPivot.add(lens);
    tube(headPivot,[[s*.68,.24,.61],[s*.79,.31,.45],[s*.87,.29,.22]],.022,frameMat,16);
  }
  tube(headPivot,[[-.06,.18,.66],[0,.21,.69],[.06,.18,.66]],.025,frameMat,16);
  // Eye controls: open eyes plus lids/closed-eye curves. Open-eye meshes are scaled by expression controller.
  const eyes=[];
  for(const s of [-1,1]){
    const eye=ellipsoid(headPivot,"eye_"+s,[s*.36,.17,.59],[.205,.16,.075],eyeWhite);eye.scale.y=.026;
    const pupil=ellipsoid(headPivot,"pupil_"+s,[s*.36,.15,.66],[.072,.09,.025],iris);pupil.scale.y=.011;
    ellipsoid(headPivot,"eye_glint_"+s,[s*.36-.022,.19,.683],[.024,.027,.012],mat(0xffffff,.15,{emissive:0x777777}));
    const closed=tube(headPivot,[[s*.55,.12,.685],[s*.42,.075,.704],[s*.28,.12,.685]],.024,ink,18);
    const brow=tube(headPivot,[[s*.55,.42,.60],[s*.38,.48,.65],[s*.22,.43,.61]],.035,ink,18);
    eyes.push({eye,pupil,closed,brow,eyeOpenY:.16,pupilOpenY:.09,pupilX:s*.36,pupilY:.15,browY:.42,browZ:0});
  }
  const mouthGroup=new THREE.Group();mouthGroup.position.set(0,-.22,.665);headPivot.add(mouthGroup);
  const mouth=ellipsoid(mouthGroup,"mouth_open",[0,0,0],[.16,.045,.025],mouthMat);
  const smile=tube(headPivot,[[-.22,-.27,.65],[-.11,-.32,.69],[0,-.34,.70],[.11,-.32,.69],[.22,-.27,.65]],.022,ink,28);
  const lowerLip=tube(headPivot,[[-.12,-.35,.67],[0,-.38,.69],[.12,-.35,.67]],.014,skinShade,16);
  // Halo is a group attached behind the head pivot.
  const halo=new THREE.Group();halo.name="headHalo";halo.position.set(0,.25,-.34);headPivot.add(halo);
  // A single continuous luminous disc edge: broad additive bloom beneath a crisp, bright circumference.
  const haloBloom=new THREE.Mesh(new THREE.TorusGeometry(1.02,.075,16,192),new THREE.MeshBasicMaterial({color:PALETTES["amber-cream"].halo,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false}));
  halo.add(haloBloom);
  const haloCore=new THREE.Mesh(new THREE.TorusGeometry(1.02,.027,16,192),new THREE.MeshBasicMaterial({color:0xfff0c7,transparent:true,opacity:.98}));
  halo.add(haloCore);
  const haloEdge=new THREE.Mesh(new THREE.TorusGeometry(1.02,.009,10,192),new THREE.MeshBasicMaterial({color:PALETTES["amber-cream"].halo}));
  halo.add(haloEdge);
  const haloSparkles=[];
  for(let i=0;i<10;i++){
    const angle=(i/10)*Math.PI*2;
    const sparkle=new THREE.Mesh(new THREE.OctahedronGeometry(i%3===0?.027:.016,0),new THREE.MeshBasicMaterial({color:0xfff4d5,transparent:true,opacity:.78,blending:THREE.AdditiveBlending,depthWrite:false}));
    sparkle.position.set(Math.cos(angle)*1.02,Math.sin(angle)*1.02,.018);
    sparkle.rotation.set(.3+i*.17,.2+i*.31,angle);
    halo.add(sparkle);haloSparkles.push({mesh:sparkle,phase:i*1.91,baseOpacity:.48+(i%3)*.16});
  }
  const haloLight=new THREE.PointLight(PALETTES["amber-cream"].halo,1.35,4);haloLight.position.set(0,0,-.12);halo.add(haloLight);
  // Ambient leaves, independently animated.
  const leaves=[];
  for(let i=0;i<4;i++){
    const g=new THREE.Group();g.position.set((i%2?1:-1)*(.98+(i%2)*.18),.7+(i-1.5)*.58,-.12);g.rotation.z=(i%2?-.7:.7);root.add(g);
    const leaf=new THREE.Mesh(new THREE.SphereGeometry(.24,20,12),mat(PALETTES["amber-cream"].leaf));
    leaf.scale.set(.48,1,.07);g.add(leaf);
    tube(g,[[0,-.22,.025],[0,0,.075],[0,.22,.025]],.009,robeDark,12);
    leaves.push({group:g,phase:i*1.7});
  }
  return {root,body,torso,arms,armPivots,handRigs,headPivot,head,eyes,mouth,smile,lowerLip,halo,haloCore,haloBloom,haloEdge,haloSparkles,haloLight,leaves,robe,robeLight,robeDark,skin,skinLight,skinShade,frameMat,eyeWhite,iris,ink,mouthMat,legs};
}
export function mountDayWrapMonk(canvas, fallback) {
  if(!canvas||!canvas.parentElement)return null;
  const host=canvas.parentElement;
  let renderer;
  try {
    renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  } catch(error){console.warn("DayWrap 3D renderer unavailable",error);return null;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.setSize(host.clientWidth||320,host.clientHeight||360,false);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
  const scene=new THREE.Scene();
  scene.fog=new THREE.Fog(0xf7edda,8,16);
  const camera=new THREE.PerspectiveCamera(31,(host.clientWidth||320)/(host.clientHeight||360),.1,40);
  camera.position.set(0,1.92,7.5);camera.lookAt(0,1.8,0);
  scene.add(new THREE.HemisphereLight(0xfff2dd,0x8c6248,2.0));
  const key=new THREE.DirectionalLight(0xffe1b5,3.0);key.position.set(-3,6,5);key.castShadow=true;scene.add(key);
  const fill=new THREE.DirectionalLight(0xfff4df,1.25);fill.position.set(4,3,4);scene.add(fill);
  const rim=new THREE.DirectionalLight(0xf4bd68,2.2);rim.position.set(0,4,-4);scene.add(rim);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(3,64),mat(0xe9d5b4));floor.rotation.x=-Math.PI/2;floor.position.y=.12;floor.position.z=-.2;floor.receiveShadow=true;scene.add(floor);
  const model=buildCharacter(scene);
  let theme="amber-cream",raf=0,last=0,visible=true,reduce=matchMedia("(prefers-reduced-motion: reduce)").matches,speechLevel=0,mouthWide=0,mouthRound=0,gestureState=null,emotion="calm",blink=0,nextBlink=2.5;
  const clock=new THREE.Clock();
  function applyTheme(id){
    theme=PALETTES[id]?id:"amber-cream";const p=PALETTES[theme];
    model.robe.color.setHex(p.robe);model.robeLight.color.setHex(p.robeLight);model.robeDark.color.setHex(p.robeDark);
    model.haloBloom.material.color.setHex(p.halo);model.haloCore.material.color.setHex(0xfff0c7);model.haloEdge.material.color.setHex(p.halo);model.haloSparkles.forEach(x=>x.mesh.material.color.setHex(0xfff4d5));model.haloLight.color.setHex(p.halo);model.haloLight.intensity=1.35;
    model.leaves.forEach(x=>x.group.children[0].material.color.setHex(p.leaf));
    scene.fog.color.setHex(p.bg);floor.material.color.setHex(p.bg);
    host.dataset.theme=theme;document.body.dataset.monkTheme=theme;
  }
  function setEmotion(name){
    emotion=name;blink=0;
    const happy=name==="happy"||name==="welcome";
    const curious=name==="curious",thoughtful=name==="thoughtful";
    const resting=name==="sleepy"||name==="meditating";
    model.smile.scale.y=happy?1.55:thoughtful?.72:curious?1.12:1;
    model.smile.scale.x=happy?1.08:thoughtful?.86:1;
    model.lowerLip.visible=!resting;
    model.headPivot.rotation.z=curious?.09:thoughtful?-.025:0;
    model.eyes.forEach((e,i)=>{
      e.eye.scale.y=e.eyeOpenY*(resting?.12:curious?1.16:thoughtful?.82:1);
      e.pupil.scale.y=e.pupilOpenY*(resting?.12:1);
      e.closed.visible=resting;
      e.brow.position.y=e.browY+(curious?.045:thoughtful?-.025:happy?.018:0);
      e.brow.rotation.z=(i===0?-1:1)*(curious?.10:thoughtful?-.07:happy?-.035:0);
    });
  }
  function setGaze(x=0,y=0){const gx=Math.max(-1,Math.min(1,Number(x)||0))*.055,gy=Math.max(-1,Math.min(1,Number(y)||0))*.035;model.eyes.forEach(e=>{e.pupil.position.x=e.pupilX+gx;e.pupil.position.y=e.pupilY+gy;});}
  function setView(angle=0){model.root.rotation.y=Math.max(-1.1,Math.min(1.1,Number(angle)||0));}
  function resize(){const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  function render(){
    raf=0;if(!visible||document.hidden)return;
    const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
    if(!reduce){
      model.body.position.y=1.38+Math.sin(t*1.35)*.018;
      model.torso.scale.y=.86+Math.sin(t*1.35)*.012;
      model.headPivot.rotation.y=Math.sin(t*.38)*.045;
      model.headPivot.rotation.x=Math.sin(t*.57)*.018;
      model.headPivot.rotation.z=Math.sin(t*.29)*.012+(emotion==="curious"?.055:emotion==="thoughtful"?-.025:0);
      model.halo.rotation.z=Math.sin(t*.16)*.012;
      const haloPulse=1+Math.sin(t*.8)*.006;model.halo.scale.setScalar(haloPulse);model.haloBloom.material.opacity=.13+(.035*(.5+.5*Math.sin(t*1.15)));model.haloSparkles.forEach(x=>{const pulse=.5+.5*Math.sin(t*2.1+x.phase);x.mesh.material.opacity=x.baseOpacity*(.18+.82*pulse);const size=.72+pulse*.55;x.mesh.scale.setScalar(size);x.mesh.rotation.z+=dt*(.22+pulse*.2);});
      model.leaves.forEach(x=>{x.group.rotation.z+=Math.sin(t*.55+x.phase)*dt*.035;x.group.position.y+=Math.sin(t*.7+x.phase)*dt*.025;});
      const restingEyes=emotion==="sleepy"||emotion==="meditating";if(restingEyes){blink=0;model.eyes.forEach(e=>{e.eye.scale.y=e.eyeOpenY*.12;e.pupil.scale.y=e.pupilOpenY*.12;e.closed.visible=true;});}else{nextBlink-=dt;if(nextBlink<=0){blink=.16;nextBlink=2.1+Math.random()*3.4;}}
      if(blink>0){blink=Math.max(0,blink-dt);const close=1-Math.min(1,blink/.16);const openFactor=.08+.92*close;model.eyes.forEach(e=>{e.eye.scale.y=e.eyeOpenY*openFactor;e.pupil.scale.y=e.pupilOpenY*openFactor;e.closed.visible=close<.55;});}
      let gestureProgress=0,wavePhase=0;
      if(gestureState){
        gestureState.elapsed+=dt;
        const p=Math.min(1,gestureState.elapsed/gestureState.duration);
        gestureProgress=Math.sin(p*Math.PI);
        wavePhase=gestureState.type==="wave"?Math.sin(gestureState.elapsed*12)*gestureProgress:0;
        if(p>=1)gestureState=null;
      }
      model.armPivots.forEach(({side,pivot})=>{
        const active=side===1?gestureProgress:gestureProgress*.12;
        const target=side===1?active*(gestureState?.type==="wave"?1.38:1.48):active*.16;
        pivot.rotation.z+=(target-pivot.rotation.z)*Math.min(1,dt*8);
        pivot.rotation.x+=((side===1?active*.12:0)-pivot.rotation.x)*Math.min(1,dt*7);
      });
      model.handRigs.forEach(({side,wristRig,fingers,thumb})=>{
        const raised=side===1?gestureProgress:gestureProgress*.15;
        const wave=side===1?wavePhase:0;
        wristRig.rotation.z+=(wave*.34-raised*.12-wristRig.rotation.z)*Math.min(1,dt*10);
        wristRig.rotation.x+=(-raised*.12-wristRig.rotation.x)*Math.min(1,dt*8);
        fingers.forEach((finger,i)=>{
          const spread=(i-1.5)*.055*raised;
          const curl=raised*(gestureState?.type==="wave" ? 0.08 : 0.025);
          finger.rotation.z+=(spread-finger.rotation.z)*Math.min(1,dt*9);
          finger.rotation.x+=(curl-finger.rotation.x)*Math.min(1,dt*9);
        });
        thumb.rotation.z+=((side===1?raised*.16:0)-thumb.rotation.z)*Math.min(1,dt*8);
      });
    }
    // Speech animation is functional even when ambient motion is reduced.
    speechUpdate?.();
    model.mouth.scale.set(.16*(1+mouthWide*.28-mouthRound*.22),Math.max(.045,.045+speechLevel*.20),.025*(1+mouthRound*.2));
    renderer.render(scene,camera);raf=requestAnimationFrame(render);
  }
  function start(){if(raf||!visible||document.hidden)return;clock.start();raf=requestAnimationFrame(render);}
  function stop(){if(raf)cancelAnimationFrame(raf);raf=0;}
  function setVisible(v){visible=!!v;if(visible)start();else stop();}
  function setMouthShape(open=0,wide=0,round=0){speechLevel=Math.max(0,Math.min(1,Number(open)||0));mouthWide=Math.max(0,Math.min(1,Number(wide)||0));mouthRound=Math.max(0,Math.min(1,Number(round)||0));}
  function speakLevel(v){setMouthShape(v,0,0);}
  let boundSpeech=null,speechUpdate=null;
  function bindSpeech(audioElement,visemeTrack=[]){
    if(!audioElement||!Array.isArray(visemeTrack))return ()=>{};
    const track=visemeTrack.slice().filter(x=>Number.isFinite(x.time)&&Number.isFinite(x.open)).map(x=>({time:Math.max(0,x.time),open:Math.max(0,Math.min(1,x.open)),wide:Math.max(0,Math.min(1,Number(x.wide)||0)),round:Math.max(0,Math.min(1,Number(x.round)||0))})).sort((a,b)=>a.time-b.time);
    const update=()=>{const t=audioElement.currentTime||0;if(!track.length){setMouthShape(0);return;}let a=track[0],b=track[track.length-1];for(let i=0;i<track.length-1;i++){if(t>=track[i].time&&t<=track[i+1].time){a=track[i];b=track[i+1];break;}if(t<track[0].time){a=b=track[0];break;}if(t>track[track.length-1].time){a=b=track[track.length-1];break;}}const span=b.time-a.time,k=span>0?Math.max(0,Math.min(1,(t-a.time)/span)):0;setMouthShape(a.open+(b.open-a.open)*k,a.wide+(b.wide-a.wide)*k,a.round+(b.round-a.round)*k);};
    const clear=()=>speakLevel(0);
    speechUpdate=update;audioElement.addEventListener("timeupdate",update);audioElement.addEventListener("seeked",update);
    audioElement.addEventListener("play",update);audioElement.addEventListener("pause",clear);audioElement.addEventListener("ended",clear);
    const unbind=()=>{if(speechUpdate===update)speechUpdate=null;audioElement.removeEventListener("timeupdate",update);audioElement.removeEventListener("seeked",update);audioElement.removeEventListener("play",update);audioElement.removeEventListener("pause",clear);audioElement.removeEventListener("ended",clear);clear();};
    boundSpeech?.();boundSpeech=unbind;return unbind;
  }
  const onVisibility=()=>{if(document.hidden)stop();else start();};
  const api={setTheme:applyTheme,setEmotion,setGaze,setView,gesture(type="welcome"){gestureState={type:type==="wave"?"wave":"welcome",elapsed:0,duration:type==="wave"?1.8:1.35};},setSpeechLevel:speakLevel,setMouthShape,bindSpeech,setVisible,dispose(){stop();boundSpeech?.();observer.disconnect();document.removeEventListener("visibilitychange",onVisibility);renderer.dispose();}};
  applyTheme(theme);if(fallback)fallback.style.opacity="0";
  const observer=new ResizeObserver(resize);observer.observe(host);
  document.addEventListener("visibilitychange",onVisibility);
  start();return api;
}
