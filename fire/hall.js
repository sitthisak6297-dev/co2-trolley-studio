import * as T from 'three'
import {box,V,mesh,clamp} from './movement.js'
function texture(glow){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=256
 const ctx=canvas.getContext('2d')
 if(glow){
  const g=ctx.createRadialGradient(128,128,0,128,128,128)
  g.addColorStop(0,'white');g.addColorStop(.42,'#ffffff86');g.addColorStop(1,'#ffffff00')
  ctx.fillStyle=g;ctx.fillRect(0,0,256,256)
 }else{
  for(let i=0;i<65536;i++){
   const v=153+Math.random()*36
   ctx.fillStyle='rgb('+v+','+v+','+v+')';ctx.fillRect(i%256,i>>8,1,1)
  }
 }
 return new T.CanvasTexture(canvas)
}
export function hall(bay){
 const map=texture(false),soft=texture(true)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(12,12)
 const slab=box(bay,0x697889,18,.04,22,0,-.02,0)
 slab.material.map=map;slab.material.roughness=.83;slab.castShadow=false
 for(const s of [-1,1]){
  box(bay,0xd7dfe5,.18,7,22,s*8,3.5,0)
  box(bay,0x435769,.2,1.15,22,s*7.98,.57,0)
  box(bay,0xbbc6ce,16,7,.15,0,3.5,s*10)
  for(let i=-9;i<=9;i+=3){
   box(bay,0x35495b,.24,6,.24,s*7.5,3,i)
   box(bay,0xe5a724,.26,.83,.26,s*7.5,.42,i)
   box(bay,0x425465,8,.26,.2,s*4,5.84,i)
   const light=box(bay,0xffffff,2.7,.065,.16,s*3,5.63,i)
   light.material.emissive.set(0xffffff)
   for(let j=0;j<3;j++){
    const window=box(bay,0xdbecfa,.05,2,.91,s*7.86,3,i+j-1)
    window.material.emissive.set(0x94aec2)
   }
  }
 }
 box(bay,0x919fac,16,.18,22,0,6.1,0)
 const shadows=Array.from({length:4},()=>{
  const o=new T.Mesh(new T.PlaneGeometry(.28,.36),new T.MeshBasicMaterial({map:soft,color:0x111827,transparent:true,opacity:.57,depthWrite:false}))
  o.rotation.x=-Math.PI/2;bay.add(o);return o
 })
 const particles=Array.from({length:145},(_,i)=>{
  const p=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,depthWrite:false,blending:T.NormalBlending}))
  bay.add(p);return p
 })
 return function update(t,fire,mouth,axis,amount,power,feet,ground,z,base,reach){
  shadows.forEach((o,i)=>{
   const pos=i<2?feet[i]:V(i===2?.13:-.13,0,z)
   o.position.set(pos.x,ground(pos.z)+.003,pos.z)
   o.rotation.x=-Math.PI/2-Math.atan((ground(pos.z+.01)-ground(pos.z-.01))*50)
  })
  particles.forEach((p,i)=>{
   const vapor=i>=75,smoke=i>=48&&!vapor
   p.visible=fire&&(vapor?amount>0:smoke||power>0)
   if(!p.visible)return
   const u=(i*.618034+t*(vapor?1.45:smoke?.37:1.9))%1
   const size=vapor?.048+u*.37:smoke?.15+.48*u:(.21-.12*u)*power
   p.scale.set(size,size*(i<48?1.9:1),1)
   p.material.rotation=i+t*.7
   p.material.opacity=(1-u*(vapor?.75:1))*(vapor?.92*amount:smoke?.15:.97)
   if(vapor){
    p.position.copy(mouth).addScaledVector(axis,u*reach).add(V(Math.sin(i*43)*u*.14,Math.cos(i*71)*u*.1-.025*Math.sin(Math.PI*u),0))
    p.material.color.set(0xffffff)
   }else{
    p.position.set(base.x+Math.sin(i*64+t)*.105+.13*u*u,base.y+u*(smoke?1.25:.48*power),base.z+Math.cos(i)*.085)
    p.material.color.set(smoke?0x505761:u<.33?0xffb222:0xff4805)
   }
  })
 }
}
