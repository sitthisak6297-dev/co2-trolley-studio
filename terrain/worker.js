import * as T from 'three'
const V=(...a)=>new T.Vector3(...a), blue=0x174680,navy=0x142741,skin=0xb67a56,black=0x101823
const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.76})
const shell=new T.MeshStandardMaterial({vertexColors:true,roughness:.34})
// Indexed smooth contours. Combine rigid parts sharing a finish into one draw.
function batch(parent,mat=fabric){
 const pos=[],idx=[],colors=[]
 function add(x,y,z,c){pos.push(x,y,z);colors.push(c.r,c.g,c.b)}
 function profile(color,rows,N=20,shape=null){
  const col=new T.Color(color),start=pos.length/3
  rows.forEach(([y,w,h,z=0,x=0],i)=>{
   for(let j=0;j<N;j++){
    const t=j*2*Math.PI/N,pt=V(x+w*Math.cos(t),y,z+h*Math.sin(t))
    if(shape)shape(pt,t,i)
    add(pt.x,pt.y,pt.z,col)
    let a=start+i*N+j,b=start+i*N+(j+1)%N
    if(i)idx.push(a-N,a,b,b,b-N,a-N)
   }
  })
 }
 function solid(c,g,x,y,z,rx=0,ry=0,rz=0){
  g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z)
  const p=g.attributes.position,col=new T.Color(c),k=pos.length/3
  for(let i=0;i<p.count;i++)add(p.getX(i),p.getY(i),p.getZ(i),col)
  for(let i of g.index.array)idx.push(k+i)
  g.dispose()
 }
 function oval(c,x,y,z,w,h,d,angle=0){solid(c,new T.SphereGeometry(1,12,8).scale(w,h,d),x,y,z,0,0,angle)}
 function box(c,x,y,z,w,h,d,rx=0,ry=0,rz=0){solid(c,new T.BoxGeometry(w,h,d),x,y,z,rx,ry,rz)}
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals()
  const o=new T.Mesh(g,mat);parent.add(o);o.castShadow=o.receiveShadow=true;return o
 }
 return {profile,oval,box,finish,solid}
}
export function uniform(parent){
 const b=new T.Group();parent.add(b)
 const {profile:P,oval:O,box:B,finish}=batch(b)
 P(navy,[[-.099,0,0],[-.09,.12,.085],[-.05,.167,.113],[.025,.162,.104],[.048,0,0]])
 P(blue,[[.01,.15,.106],[.04,.159,.11],[.05,.171,.119],[.063,.173,.121],[.075,.161,.111],[.09,.17,.116],[.108,.16,.108],[.128,.167,.114],[.15,.164,.109],[.19,.163,.108],[.26,.174,.117],[.335,.19,.126],[.385,.202,.116],[.409,.203,.103],[.432,.183,.083],[.457,.115,.071],[.473,.07,.065],[.474,0,0]],32,(p,t,i)=>{
 if(i<10){p.y+=.008*Math.sin(3*t+i*.32)+.003*Math.cos(7*t);p.z+=.003*Math.sin(8*t+i)}
 })
 P(black,[[.001,.17,.117],[.04,.17,.117]])
 B(0x626e7a,0,.023,.117,.053,.031,.007)
 B(0x112f56,0,.283,.12,.012,.254,.012)
 P(0xb6c6d1,[[.161,.169,.114],[.18,.169,.114]])
 P(skin,[[.43,.066,.061],[.504,.052,.05],[.558,.057,.055]])
 P(0x113969,[[.443,.089,.078],[.49,.071,.064],[.494,.051,.048]])
 for(const s of [-1,1]){
  B(0x204e84,s*.083,.304,.115,.1,.088,.013,0,s*.28)
  B(0x103360,s*.083,.34,.12,.104,.021,.013,0,s*.28)
  B(0xc5d2d9,s*.094,.375,.107,.131,.02,.008,0,s*.3)
  B(0x113762,.048*s,.442,.073,.051,.081,.013,-.42,s*.4,-s*.49)
  B(black,s*.113,.021,.087,.018,.052,.016,0,s*.65)
 }
 // Jaw, cheekbones, orbital hollows and brow ridge
 P(skin,[[.519,0,0,.045],[.521,.032,.038,.045],[.53,.047,.055,.032],[.542,.061,.071,.019],[.558,.066,.074,.018],[.574,.069,.077,.014],[.598,.077,.086,.009],[.612,.078,.087,.004],[.624,.077,.087,.002],[.639,.078,.093,.002],[.661,.078,.095],[.699,.074,.086],[.733,.04,.053],[.741,0,0]],36,(p,t)=>{
 if(p.z>.04){p.z+=.012*Math.sin(2*t)**2;if(p.y>.606&&p.y<.63)p.z-=.006*Math.exp(-(((Math.abs(p.x)-.032)/.019)**2))}
 })
 P(0xb47755,[[.578,.008,.006,.095],[.585,.016,.012,.1],[.593,.014,.015,.103],[.607,.01,.012,.096],[.635,.008,.007,.09],[.642,0,0,.09]],16)
 O(0x824638,0,.558,.093,.022,.0027,.003)
 O(0xa56149,0,.554,.092,.017,.003,.003)
 O(0x251f1d,0,.638,-.038,.079,.096,.071)
 for(const s of [-1,1]){
  O(skin,s*.077,.596,-.002,.012,.029,.016,s*.1)
  O(0x975a41,s*.085,.596,.003,.005,.016,.009)
  O(0x352820,s*.074,.632,-.016,.008,.032,.035)
  O(0x794432,s*.011,.584,.106,.004,.002,.004)
  O(0xd7c3ad,s*.032,.616,.087,.013,.004,.004,-s*.06)
  O(0x291f1a,s*.032,.616,.090,.0045,.004,.002)
  O(0x482f26,s*.033,.63,.091,.020,.0025,.003,-s*.14)
  O(0x88523c,s*.032,.622,.088,.015,.002,.003,-s*.04)
 }
 finish()
 const h=batch(b,shell)
 h.profile(0xcbd4dc,[[.65,.093,.106],[.663,.098,.11]],32)
 h.profile(0xfafbfc,[[.657,.097,.108],[.66,.109,.124,.009],[.664,.114,.14,.022],[.669,.114,.14,.022],[.674,.101,.115],[.706,.098,.111],[.74,.088,.099],[.765,.068,.076],[.777,.038,.049],[.781,0,0]],36,(p,t,i)=>{if(i===2||i===3)p.y-=.011*Math.max(0,Math.sin(t))**4})
 for(const s of [-1,1]){
  h.oval(0xf6f8fa,.03*s,.758,0,.009,.024,.076)
  h.box(0xe2e8ec,s*.098,.683,0,.008,.017,.046)
  for(let j=0;j<3;j++)h.box(0x64717a,s*.095,.702,-.023+j*.018,.005,.006,.012)
 }
 h.finish();return b
}
// One deforming sleeve or trouser leg per joint chain, no ball joints.
export function limbs(root,c,r){
 const arm=r<.07,N=16,u=batch(root)
 const rows=arm?[[-.17,.01],[-.14,.51],[-.08,.86],[0,1.06],[.16,1.12],[.34,1.05],[.46,1.04],[.48,1.07],[.57,1.03],[.59,.99],[.7,.92],[.77,.98],[.81,.88],[.91,.97],[1,.88],[1.08,.97],[1.14,.89],[1.21,.98],[1.42,.94],[1.67,.8],[1.73,.84],[1.76,.71],[1.82,.81],[1.86,.67],[1.9,.62],[2,.56],[2.01,.01]]:
 [[-.13,.02],[-.06,1],[0,1.1],[.22,1.11],[.47,1],[.69,.87],[.77,.92],[.82,.81],[.94,.84],[1,.83],[1.09,.88],[1.15,.77],[1.21,.84],[1.42,.86],[1.66,.76],[1.73,.82],[1.79,.73],[1.85,.82],[1.9,.72],[1.98,.77],[2,.64],[2.02,0]]
 u.profile(c,rows.map(([y,k])=>[y,k*r,k*r*1.05]),N)
 const o=u.finish(),g=o.geometry,attr=g.attributes.position,clr=g.attributes.color
 o.frustumCulled=false;attr.setUsage(T.DynamicDrawUsage)
 const local=Array.from({length:attr.count},(_,i)=>{
  const j=Math.floor(i/N),[t,k]=rows[j],angle=i*2*Math.PI/N
  if(arm&&(j===7||j===8||j>=24)){const col=new T.Color(j>=24?0x12325b:0xb6c6ce);clr.setXYZ(i,col.r,col.g,col.b)}
  return V(attr.getX(i),t>.65&&t<1.9?.009*Math.sin(angle*2+t*6):0,attr.getZ(i))
 })
 const Y=V(0,1,0),aQ=new T.Quaternion(),bQ=aQ.clone(),rot=aQ.clone(),p=V(),v=V()
 o.solve=(a,m,b)=>{
  aQ.setFromUnitVectors(Y,v.subVectors(a,m).normalize());bQ.setFromUnitVectors(Y,v.subVectors(m,b).normalize())
  rows.forEach(([t],j)=>{
   if(t<=1)p.lerpVectors(a,m,t);else p.lerpVectors(m,b,t-1)
   rot.copy(aQ).slerp(bQ,T.MathUtils.smoothstep(t,.68,1.32))
   for(let i=j*N;i<(j+1)*N;i++){v.copy(local[i]).applyQuaternion(rot).add(p);attr.setXYZ(i,v.x,v.y,v.z)}
  })
  attr.needsUpdate=true;g.computeVertexNormals()
 }
 return o
}
export function extremities(root,s){
 const boot=new T.Group(),hand=new T.Group();root.add(boot,hand)
 const a=batch(boot)
 a.profile(0x11161a,[[0,0,0],[0,.057,.132,.034],[.022,.061,.135,.034],[.027,.06,.135,.034],[.033,.057,.132,.033],[.065,.056,.126,.033],[.078,.053,.108,.024],[.095,.052,.081],[.127,.054,.069,-.009],[.144,.05,.067,-.009],[.145,0,0]])
 a.profile(0x343a40,[[.019,.062,.136,.034],[.025,.062,.136,.034]])
 for(let j=0;j<4;j++)a.box(0x464e54,0,.081+j*.009,.113-j*.015,.061,.005,.007,0,0,j%2?.08:-.08)
 a.finish()
 const h=batch(hand),glove=0x303d49
 h.oval(glove,0,.029,-.014,.038,.013,.029)
 h.oval(0x222b34,0,.013,-.042,.033,.021,.024)
 for(let j=0;j<4;j++){
  const x=(j-1.5)*.017
  const pts=[V(x,.026,-.005),V(x,.021,.015),V(x,.006,.025),V(x,-.011,.023),V(x,-.023,.009)]
  h.solid(0x202933,new T.TubeGeometry(new T.CatmullRomCurve3(pts),9,.008,7),0,0,0)
  h.oval(glove,x,-.023,.009,.008,.008,.008)
 }
 h.oval(glove,-s*.023,-.023,-.019,.012,.011,.018,-s*.32)
 h.finish();hand.scale.x=.86
 return {boot,hand}
}

