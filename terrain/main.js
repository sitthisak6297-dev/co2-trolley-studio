import * as T from 'three'
import {GLTFLoader} from '../three/examples/jsm/loaders/GLTFLoader.js'
import {OrbitControls} from '../three/examples/jsm/controls/OrbitControls.js'
import {RoomEnvironment} from '../three/examples/jsm/environments/RoomEnvironment.js'
import {Operator,V,box,footprints} from './movement.js'
const e=id=>document.getElementById(id)
const terrain=e('terrain')
const names={Flat:'Flat Road',Rough:'Rough Road',Bump:'Speed Bump',Step:'Step Crossing',Up:'Uphill',Down:'Downhill'}
for(const [kind,values] of Object.entries({Flat:[0],Rough:[0],Bump:[10,20,30,50],Step:[5,10,20,30],Up:[5,10,15],Down:[5,10,15]}))
 for(const h of values)terrain.add(new Option(names[kind]+(h?' · '+h+(kind==='Up'||kind==='Down'?'%':' mm'):''),kind+'/'+h))
function height(kind,h,s){
 const u=s-.65
 if(kind==='Step')return u>=.00001?h/1000:0
 if(kind==='Bump')return u>0&&u<.38?h/2000*(1-Math.cos(2*Math.PI*u/.38)):0
 if(kind==='Up'||kind==='Down')return (kind==='Up'?1:-1)*h/100*Math.max(0,Math.min(1,u))
 if(kind==='Rough')return u>0&&u<.85?.009*Math.sin(2*Math.PI*u/.19)*Math.sin(Math.PI*u/.85)**2:0
 return 0
}
let mode='run',frame=0,playing=false,last=null
const cylinderNames=['CO2_Cylinder_Body','Cylinder_Label_REV06','Neck_Collar','CO2_Valve','Outlet_Fitting','Lever_Pivot','Fixed_Grip','Operating_Lever','Safety_Pin','Pull_Ring']
const colors=['#176ba4','#168365']
function panel(code,source){
 const host=e('view'+code),scene=new T.Scene()
 scene.background=new T.Color(0xe3ecf3)
 const renderer=new T.WebGLRenderer({antialias:true});host.append(renderer.domElement)
 const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
 scene.environment=pmrem.fromScene(room).texture;room.dispose();pmrem.dispose()
 scene.add(new T.HemisphereLight(0xffffff,0x8ca2b7,2))
 const sun=new T.DirectionalLight(0xffffff,2);sun.position.set(-3,6,3);scene.add(sun)
 const camera=new T.PerspectiveCamera(42,1,.01,45),orbit=new OrbitControls(camera,renderer.domElement)
 const rig=new T.Group(),model=source.clone(true),tank=new T.Group()
 scene.add(rig);rig.add(model,tank);model.updateMatrixWorld(true)
 for(const n of cylinderNames){const o=model.getObjectByName(n);if(o)tank.attach(o)}
 model.traverse(o=>{if(/studio_floor/i.test(o.name))o.visible=false})
 box(scene,0x778997,9,.2,11,0,-.26,1)
 box(scene,0xc5d4e0,.12,5,11,-2.7,2.25,1)
 box(scene,0xc5d4e0,9,5,.12,0,2.25,-3)
 for(let z=-2;z<6;z+=2){
  box(scene,0x41576c,.22,4.6,.22,-2.53,2.1,z)
  box(scene,0x425a73,7,.19,.23,0,4.15,z)
 }
 for(const x of [-.56,.56])box(scene,0xeabb28,.038,.014,7,x,-.025,1)
 const worker=new Operator(scene)
 const cg=new T.Mesh(new T.SphereGeometry(.014),new T.MeshBasicMaterial({color:0xffc42d,depthTest:false}));cg.renderOrder=10;rig.add(cg)
 const course=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({color:0x8d9daa,side:T.DoubleSide,roughness:.85}))
 scene.add(course)
 const result={code,host,scene,renderer,camera,orbit,rig,tank,model,course,cg,worker,lastPos:0}
 new ResizeObserver(()=>resize(result)).observe(host)
 return result
}
function resize(p){
 const {clientWidth:w,clientHeight:h}=p.host
 if(w&&h){p.renderer.setSize(w,h);p.camera.aspect=w/h;p.camera.updateProjectionMatrix()}
}
function profile(p,kind,h){
 const pts=[],idx=[]
 for(let i=0;i<=720;i++){
  const s=-1+i*.005,z=height(kind,h,s)
  pts.push(-.52,z,s,.52,z,s)
  if(i)idx.push(i*2-2,i*2,i*2-1,i*2-1,i*2,i*2+1)
 }
 p.course.geometry.dispose()
 p.course.geometry=new T.BufferGeometry()
 p.course.geometry.setAttribute('position',new T.Float32BufferAttribute(pts,3));p.course.geometry.setIndex(idx);p.course.geometry.computeVertexNormals()
}
function camera(p,s){
 const choice=e('camera').value
 const views={Orbit:[1.55,.8,1.65],Follow:[2.15,.48,1.54],Side:[2.45,.1,0],Clamp:[.59,.07,.57],Wheel:[.52,.16,-.48]}
 p.orbit.target.set(0,choice==='Wheel'?.11:choice==='Clamp'?.56:.86,s+(choice==='Wheel'?-.032:choice==='Clamp'?.02:-.18))
 p.camera.position.copy(p.orbit.target).addScaledVector(V(...views[choice]),Math.max(1,.73/p.camera.aspect))
 p.lastPos=s;p.orbit.update()
}
try{
 const [runs,{scene}]=await Promise.all([fetch('runs.json').then(r=>{if(!r.ok)throw Error('runs.json HTTP '+r.status);return r.json()}),new GLTFLoader().loadAsync('../CO2_TROLLEY_REV12_A5.glb')])
 const panels=['A'].map(c=>panel(c,scene))
 const get=code=>runs['A5'+'/'+terrain.value+'/'+Number(e('speed').value)+'/'+mode]
 const visible=p=>true
 function reset(){
  frame=0;playing=false;last=null;mode='run'
  const [kind,h]=terrain.value.split('/')
  for(const p of panels){profile(p,kind,+h);camera(p,0)}
 }
 e('terrain').onchange=e('speed').onchange=e('mode').onchange=e('reset').onclick=reset
 e('camera').onchange=()=>panels.forEach(p=>camera(p,get(p.code)[Math.floor(frame)][1]))
 e('start').onclick=()=>{if(e('mode').value==='Manual'){frame+=1;playing=false}else playing=true;last=null}
 e('pause').onclick=()=>{playing=false;last=null}
 e('timeline').oninput=evt=>{frame=Number(evt.target.value);playing=false}
 e('emergency').onclick=()=>{
  if(get('A').slice(0,frame+1).some(r=>r[13]))return;mode='stop';frame=get('A').findIndex(r=>r[1]>=.95)
  frame=Math.max(0,frame);last=null;playing=true
  panels.forEach(p=>camera(p,get(p.code)[Math.floor(frame)][1]))
 }
 const ctx=e('graph').getContext('2d')
 reset()
 function draw(now){
  const a=get('A'),warning=a.map((r,i)=>r[13]?i:-1).filter(i=>i>=0)
  const end=Math.min(a.length-1,...warning)
  if(playing&&last!==null)frame=Math.min(end,frame+Math.max(0,now-last)/1000*60*Number(e('rate').value))
  last=now
  frame=Math.min(end,frame)
  if(frame>=end)playing=false
  const i=Math.floor(frame)
  const [kind,h]=terrain.value.split('/')
  e('timeline').max=end;e('timeline').value=i;e('start').textContent=e('mode').value==='Manual'?'Step frame':'Start'
  e('clock').value=a[i][0].toFixed(3)+' s · '+a[i][1].toFixed(3)+' m'
  e('status').textContent=warning.length&&i===end?'หยุดที่เฟรมเตือน · ยกพ้นขอบฐานพร้อมเลื่อนด้านข้าง':mode==='stop'?'กรณีเบรกที่บันทึกไว้ · 3 m/s²':'Blender Rigid Body · ถังอิสระ · โครงควบคุมวิถี · ยังไม่ยืนยันความมั่นคง'
  for(const [j,p] of panels.entries()){
   if(!visible(p))continue
   const r=a[i],s=r[1],z=r[2],pitch=r[3]
   p.rig.rotation.x=pitch
   const axle=V(0,.0889,-.032)
   p.rig.position.copy(axle).sub(axle.clone().applyAxisAngle(V(1,0,0),pitch)).add(V(0,z,s))
   p.tank.quaternion.setFromUnitVectors(V(0,1,0),V(r[7],r[9],-r[8]).normalize())
   p.tank.position.set(r[4],r[6],-r[5]).sub(V(0,.3505,.121).applyQuaternion(p.tank.quaternion))
   for(const side of ['L','R']){
    const wheel=p.model.getObjectByName('Wheel_Rotation_'+side)
    if(wheel)wheel.rotation.x=s/.0889-pitch
   }
   p.cg.position.set(r[4]*25/38,(r[6]*25+.4*13)/38,-r[5]*25/38)
   p.rig.updateMatrixWorld(true)
   const hands=[-.041,.041].map(x=>p.rig.localToWorld(V(x,1.0841,-.0493294)))
   const body=V(0,height(kind,+h,s-.66),s-.66)
   p.worker.pose(body,hands,footprints(0,body.z,s,x=>height(kind,+h,x)))
   if(e('camera').value!=='Orbit'){
    const delta=s-p.lastPos;p.camera.position.z+=delta;p.orbit.target.z+=delta
   }
   p.lastPos=s;p.orbit.update()
   e('read'+p.code).textContent='ยอด '+r[10].toFixed(2)+' mm · ยก '+r[11].toFixed(2)+' mm · ถัง '+r[12].toFixed(2)+'° · รถ '+T.MathUtils.radToDeg(pitch).toFixed(2)+'°'
   window.frameNow=i;p.renderer.render(p.scene,p.camera)
  }
  ctx.clearRect(0,0,1000,112)
  const peak=Math.max(1,...a.map(r=>r[10]))
  for(const [j,rows] of [a].entries()){
   ctx.beginPath();ctx.strokeStyle=colors[j];ctx.lineWidth=2
   for(let k=0;k<=i;k++)ctx.lineTo(35+940*k/(a.length-1),100-82*rows[k][10]/peak)
   ctx.stroke()
  }
  ctx.fillStyle='#142b43';ctx.fillText(peak.toFixed(1)+' mm',5,12)
  requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}catch(error){e('status').textContent=error.message;console.error(error)}

