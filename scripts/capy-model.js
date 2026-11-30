import * as T from "three";
export const CAPY_IDS=["capy_lulu","capy_lumei"];
export const CAPY_ACTIONS=["idle","walk","run","wave","heart","bow","dance","sit","jump","celebrate","sleep","curious"];
const smooth=t=>t*t*(3-2*t);
export function makeCapy(girl=false){
 const root=new T.Group(),body=new T.Group(),head=new T.Group();root.add(body);body.add(head);head.position.y=2.06;head.scale.set(1.12,1.12,1.1);
 const materials={skin:new T.MeshStandardMaterial({color:0xffc22d,roughness:.78}),nose:new T.MeshStandardMaterial({color:0xffa20e,roughness:.85}),orange:new T.MeshStandardMaterial({color:0xed8d16,roughness:.75}),pink:new T.MeshStandardMaterial({color:0xf2b9c5,roughness:.9}),cream:new T.MeshStandardMaterial({color:0xfff6e9,roughness:.9}),white:new T.MeshStandardMaterial({color:0xffffff,roughness:.4}),eye:new T.MeshStandardMaterial({color:0x10151a,roughness:.13}),green:new T.MeshStandardMaterial({color:0x92b650,roughness:.8}),strap:new T.MeshStandardMaterial({color:0xd1e59b,roughness:.85})};
 const sphere=new T.SphereGeometry(1,40,28);
 function ball(parent,material,x,y,z,sx,sy,sz){const m=new T.Mesh(sphere,materials[material]);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 function line(parent,points,color,width=.018){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const mesh=new T.Mesh(new T.TubeGeometry(curve,24,width,8,false),new T.MeshStandardMaterial({color,roughness:.8}));parent.add(mesh);return mesh;}
 ball(body,girl?"pink":"skin",0,1.1,0,.64,.64,.45);
 ball(body,girl?"pink":"orange",0,.72,.01,.61,.34,.43);
 const legs=[];
 for(const side of [-1,1]){const leg=new T.Group();leg.position.set(side*.29,.43,0);body.add(leg);ball(leg,"skin",0,-.21,.035,.21,.29,.25);ball(leg,"skin",0,-.24,.1,.23,.16,.3);ball(leg,girl?"pink":"orange",0,.015,.01,.28,.23,.37);legs.push(leg);}
 ball(head,"skin",0,0,0,.82,.68,.64);
 ball(head,"nose",0,-.18,.52,.69,.38,.39);
 const eyes=[];
 for(const side of [-1,1]){ball(head,"skin",side*.76,.4,-.025,.16,.2,.13);const eye=new T.Group();eye.position.set(side*.355,.18,.57);head.add(eye);ball(eye,"white",0,0,0,.148,.175,.07);ball(eye,"eye",side*.009,-.006,.053,.112,.14,.055);ball(eye,"white",-.034,.05,.101,.035,.039,.013);eyes.push(eye);}
 line(head,girl?[[-.12,-.39,.85],[0,-.43,.88],[.12,-.39,.85]]:[[-.07,-.4,.876],[.07,-.4,.876]],0x8e631f,.012);
 const arms=[];
 for(const side of [-1,1]){const arm=new T.Group();arm.position.set(side*.61,1.69,0);body.add(arm);ball(arm,"skin",0,-.22,0,.145,.31,.17);ball(arm,"skin",0,-.48,.035,.16,.19,.17);if(girl)ball(arm,"pink",0,-.05,0,.19,.22,.21);arms.push(arm);}
 ball(body,"skin",0,.71,-.43,.11,.11,.1);
 if(girl){
  const cap=new T.Mesh(new T.SphereGeometry(1,48,28,0,Math.PI*2,0,1.12),materials.cream);cap.scale.set(.86,.75,.7);cap.position.set(0,.035,-.035);head.add(cap);
  ball(head,"cream",0,.015,-.43,.81,.64,.31);
  for(let i=0;i<=8;i++){const a=-1.23+i*2.46/8;ball(head,"cream",Math.sin(a)*.81,.35+Math.cos(a)*.15+.025*Math.cos(i*Math.PI),Math.cos(a)*.61,.17,.13,.1);}
  for(let i=0;i<14;i++){const a=Math.PI*.15+i*Math.PI*1.7/13;ball(head,"cream",Math.cos(a)*.77,-.42,Math.sin(a)*.33-.35,.12,.12,.1);}
  ball(head,"orange",0,.77,0,.23,.07,.22);ball(head,"cream",0,.82,0,.34,.048,.3);ball(head,"orange",0,.86,0,.21,.05,.19);
  line(head,[[0,.87,0],[0,1.03,0]],0x789435,.025);const l=ball(head,"green",-.09,1.04,0,.12,.055,.045);l.rotation.z=-.6;const r=ball(head,"green",.09,1.04,0,.12,.055,.045);r.rotation.z=.6;
  for(const side of [-1,1]){const collar=ball(body,"cream",side*.18,1.41,.47,.23,.14,.045);collar.rotation.z=side*.28;}
  ball(body,"pink",0,1.32,.49,.065,.08,.04);for(const side of[-1,1])line(body,[[side*.015,1.32,.49],[side*.09,1.16,.49]],0xd78da2,.025);
  ball(body,"orange",.28,1.25,.43,.045,.065,.025);ball(body,"green",.29,1.32,.43,.035,.025,.02);
 }else{
  ball(head,"orange",0,.79,0,.245,.17,.215);line(head,[[0,.92,0],[.035,1.02,-.02]],0x6c892a,.026);
  line(body,[[.51,1.79,.1],[.37,1.64,.35],[.06,1.39,.45],[-.35,1.13,.44],[-.5,1.02,.24]],0xd1e59b,.045);
  ball(body,"cream",-.43,1.02,.46,.21,.22,.09);ball(body,"green",-.62,1.07,.44,.08,.1,.05);ball(body,"green",-.25,1.08,.45,.07,.09,.05);
  for(const x of[-.49,-.36])ball(body,"eye",x,1.1,.55,.025,.035,.02);ball(body,"pink",-.43,1.01,.556,.048,.03,.012);
 }
 const heartShape=new T.Shape();heartShape.moveTo(0,-.35);heartShape.bezierCurveTo(-.8,.13,-.55,.7,0,.36);heartShape.bezierCurveTo(.55,.7,.8,.13,0,-.35);
 const heart=new T.Mesh(new T.ExtrudeGeometry(heartShape,{depth:.08,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.04,bevelThickness:.04}),new T.MeshStandardMaterial({color:0xf7779f,roughness:.45}));heart.position.set(0,1.7,.82);heart.scale.setScalar(.45);body.add(heart);
 const defaults={head:head.position.clone()};
 function pose(action="idle",phase=0){
  const a=phase*Math.PI*2, pulse=Math.sin(a),envelope=Math.sin(Math.PI*phase)**2;
  body.position.set(0,0,0);body.rotation.set(0,0,0);body.scale.set(1,1,1);head.rotation.set(0,0,0);head.position.copy(defaults.head);heart.visible=false;
  legs.forEach(l=>{l.rotation.set(0,0,0);});arms.forEach((arm,i)=>{arm.rotation.set(0,0,(i===0?-.08:.08));});
  const blink=action==="idle"&&phase>.8&&phase<.9?Math.max(.07,Math.abs(phase-.85)/.05):1;eyes.forEach(eye=>eye.scale.y=blink);
  if(action==="walk"||action==="run"){
   const run=action==="run",swing=run?.65:.4;body.position.y=(1-Math.cos(a*2))*(run?.052:.025);body.rotation.x=run?.13:.03;body.rotation.z=pulse*.025;
   legs[0].rotation.x=pulse*swing;legs[1].rotation.x=-pulse*swing;arms[0].rotation.x=-pulse*swing*.8;arms[1].rotation.x=pulse*swing*.8;head.rotation.y=Math.sin(a)*.02;
  }else if(action==="wave"){arms[1].rotation.z=2.45*envelope;arms[1].rotation.x=Math.sin(a*3)*.23*envelope;head.rotation.z=-.08*envelope;}
  else if(action==="heart"){arms[0].rotation.set(-.8*envelope,0,.95*envelope);arms[1].rotation.set(-.8*envelope,0,-.95*envelope);heart.visible=envelope>.18;heart.scale.setScalar(.4*(.8+.2*Math.sin(a*2)**2)*envelope);head.rotation.x=.06*envelope;}
  else if(action==="bow"){body.rotation.x=.38*envelope;head.rotation.x=.2*envelope;arms.forEach(arm=>arm.rotation.x=-.2*envelope);}
  else if(action==="dance"||action==="celebrate"){body.rotation.z=pulse*.13;body.position.y=Math.abs(Math.sin(a*2))*.06;arms[0].rotation.z=-1.7*envelope;arms[1].rotation.z=1.7*envelope;head.rotation.z=-pulse*.1;}
  else if(action==="sit"||action==="sleep"){body.position.y=-.19*envelope;legs.forEach(leg=>leg.rotation.x=-.85*envelope);head.rotation.x=.12*envelope;if(action==="sleep")eyes.forEach(eye=>eye.scale.y=1-.92*envelope);}
  else if(action==="jump"){body.position.y=Math.sin(Math.PI*phase)*.25;arms[0].rotation.z=-1.7*envelope;arms[1].rotation.z=1.7*envelope;}
  else if(action==="curious"){head.rotation.z=.18*Math.sin(a);head.rotation.y=.15*Math.sin(a*.5);}
  else{body.scale.y=1+Math.sin(a)*.008;head.rotation.z=Math.sin(a)*.012;}
 }
 return {root,pose};
}
export function capyScene(width=384,height=384){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(width,height);renderer.setPixelRatio(1);renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene();scene.add(new T.HemisphereLight(0xffffff,0xd9b76b,2.1));const key=new T.DirectionalLight(0xffffff,2.5);key.position.set(-3,6,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-4,right:4,top:5,bottom:-2,near:.1,far:18});key.shadow.normalBias=.035;scene.add(key);const rim=new T.DirectionalLight(0xfff3dc,1.2);rim.position.set(3,4,-3);scene.add(rim);
 const camera=new T.OrthographicCamera(-1.95,1.95,1.95,-1.95,.1,30);camera.position.set(1.5,2.3,7);camera.lookAt(0,1.65,0);
 let current;return {renderer,scene,camera,setCharacter(girl){if(current)scene.remove(current.root);current=makeCapy(girl);scene.add(current.root);},render(action,phase){current.pose(action,phase);renderer.render(scene,camera);return renderer.domElement;}};
}
