import {uniform,limbs,extremities} from './worker.js'
import * as T from 'three';
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const ease=x=>(x=clamp(x))*x*(3-2*x);
export function mesh(geometry,color,parent){
 const o=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.69}));parent.add(o);o.castShadow=true;o.receiveShadow=true;return o;
}
export function box(parent,color,w,h,d,x,y,z){const o=mesh(new T.BoxGeometry(w,h,d),color,parent);o.position.set(x,y,z);return o}
function ik(segments,a,b,l1,l2,bend){
 const ab=b.clone().sub(a),d=Math.max(.001,ab.length()),u=ab.divideScalar(d),q=bend.clone().addScaledVector(u,-bend.dot(u)).normalize();
 const along=clamp((d*d+l1*l1-l2*l2)/(2*d),0,d);
 const joint=a.clone().addScaledVector(u,along).addScaledVector(q,Math.sqrt(Math.max(0,l1*l1-along*along)));
 segments.solve(a,joint,b)
}
export class Operator{
 constructor(scene){this.root=new T.Group();scene.add(this.root);this.trunk=uniform(this.root)
 this.sides=[-1,1].map(s=>({s,leg:limbs(this.root,0x182639,.081),arm:limbs(this.root,0x174680,.059),...extremities(this.root,s)}))}
 pose(body,hands,feet,crouch=0){
  const l=feet[0],r=feet[1],stride=clamp((l.z-r.z)/.29,-1,1)
  const bank=clamp(((r.pitch||0)+(l.pitch||0))*.5,-.16,.16)
  const shift=clamp(((l.swing||0)-(r.swing||0)),-1,1)*(1-crouch)
  const hip=body.clone()
  hip.x+=.026*shift
  hip.y+=.925-.014*crouch-.015*stride*stride+.013*Math.abs(shift)
  const clearance=clamp(.34-(hands[0].z+hands[1].z)*.5+body.z,0,.16)*(1-crouch)
  hip.z-=.025+.026*crouch+.62*clearance
  const reach=clamp(((hands[0].z+hands[1].z)*.5-body.z-.34)*1.25,0,.24)
  this.trunk.position.copy(hip)
  this.trunk.rotation.set(.115-.55*clearance+reach+.29*crouch-.38*bank,-1.08*crouch-.052*stride*(1-crouch),-.031*shift,"YXZ")
  this.sides.forEach(({s,leg,arm,boot,hand},i)=>{
   const foot=feet[i];boot.position.copy(foot);boot.rotation.set(foot.pitch||0,-.65*crouch,0,"YXZ")
   const ankle=foot.clone().add(V(0,.086,-.008).applyQuaternion(boot.quaternion))
   const pelvis=hip.clone().add(V(.09*s,0,0).applyAxisAngle(V(0,1,0),-.63*crouch+.066*stride))
   ik(leg,pelvis,ankle,.439,.433,V(s*.13,0,1).applyAxisAngle(V(0,1,0),-.65*crouch))
   const shoulder=hip.clone().add(V(.174*s,.393,0).applyQuaternion(this.trunk.quaternion))
   hand.position.copy(hands[i]);hand.rotation.set(0,s>0?-1.28*crouch:0,0)
   const wrist=hands[i].clone().add(V(0,.012,-.065).lerp(V(.064,.024,s<0?.053:-.01),crouch))
   ik(arm,shoulder,wrist,.312,.276,V(.69*s,-.91,-.55).lerp(V(.4,-.6,s<0?1:-.2),crouch))
  })
 }
}

// Alternating stationary foot contacts, with a smooth swing to the next print.
export function footprints(x,z,distance,ground){
 const stride=.78;
 return [-1,1].map((s,i)=>{let t=distance/stride+i*.5;let k=Math.floor(t),phase=t-k;
 const swing=clamp((phase-.54)/.46);
 const zz=z-distance+(k-i*.5+.26+ease(swing))*stride;
 const foot=V(x+s*.125,0,zz)
 foot.pitch=-Math.atan((ground(zz+.17)-ground(zz-.10))/.27)
 foot.swing=Math.sin(Math.PI*swing);foot.y=-Infinity
 // Match the low perimeter loops of the boot, including pitch on grades.
 for(const [h,r,c] of [[0,.132,.034],[.022,.135,.034],[.027,.135,.034],[.019,.136,.034],[.025,.136,.034]]){
  for(let j=0;j<=10;j++){
   const dz=c+r*Math.cos(j*Math.PI/10),co=Math.cos(foot.pitch),si=Math.sin(foot.pitch)
   foot.y=Math.max(foot.y,ground(zz+dz*co+h*si)+dz*si-h*co)
  }
 }
 foot.y+=.061*foot.swing
 return foot})
}
export function fixedHose(a,b,length){
 const side=V(.85,.7,-.2).normalize(),d=b.clone().sub(a).normalize();side.addScaledVector(d,-side.dot(d)).normalize();
 function path(h){const p=[];for(let i=0;i<=24;i++){const t=i/24;p.push(a.clone().lerp(b,t).addScaledVector(side,Math.sin(Math.PI*t)*h))}return p}
 let lo=0,hi=length;
 for(let i=0;i<15;i++){const mid=(lo+hi)/2,p=path(mid),l=p.slice(1).reduce((sum,v,j)=>sum+v.distanceTo(p[j]),0);if(l<length)lo=mid;else hi=mid}
 return path((lo+hi)/2)
}
