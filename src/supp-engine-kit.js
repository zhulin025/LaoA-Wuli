import {foot,fmt,white,tau,step,translucent,badge,title} from './rig-wave-kit.js'
export {fmt,white,tau,step,translucent,badge,title}

export const navy={color:'#224567',metalness:.45,roughness:.32}
export const jade={color:'#128379',metalness:.32,roughness:.28}
export const brass={color:'#c18035',metalness:.77,roughness:.23}
export const dark='#23364c', orange='#ce512b'
export const water=translucent('#1488e7',.53)
export function register(list,icon='Thermometer'){
 return (index,lesson,name,question,principle,steps,ranges,read,draw,extra={})=>{
   list.push({id:'JT'+String(index).padStart(2,'0'),lesson,title:name,icon,question,principle,
     steps:steps.split('|'),ranges,read,draw,center:[0,2.441,0],height:5.65,span:9.645,pitch:12,yaw:-14,
     detailFrame:{span:12.43,height:7.34},...extra})
 }
}
export function drag(k,o,key,scale,min,max,d,axis='y'){
 k.hot(o,(s,dx,dy)=>({[key]:min+step(s[key]-min+(axis==='y'?dy:dx)*scale,d,0,max-min)}),axis==='y'?'ns-resize':'ew-resize')
}
export function base(k,w=8.395,d=2.51){
 k.lift('调平底座','支脚保证仪器稳定，底板用于固定各部件。',[0,-.395,-.168],()=>{
   foot(k,0,0,w,d,.265)
   k.box(0,.296,0,w,.122,d,navy,.049)
   k.box(0,.36,0,w-.116,.026,d-.144,white,.013)
   for(const i of [-1,1])for(const j of [-1,1]){
     const x=i*(w*.5-.173), z=j*(d*.5-.146)
     k.cyl(x,.375,z,.055,.051,k.steel)
     k.box(x,.402,z,.062,.006,.013,k.ink)
   }
 })
}
export function vessel(k,x,y,z,r,h,depth,liquid=water,n=15){
 const o=k.cyl(x,y+.5*h,z,r,h,k.glass)
 for(const Y of [y,y+h])k.ring(x,Y,z,r,.031,k.steel,'y')
 if(depth>0){
   k.cyl(x,y+.5*depth,z,r-.027,depth,liquid)
   k.ring(x,y+depth,z,r-.038,.018,liquid,'y')
 }
 for(let i=1;i<n;i++)k.box(x+r*.24,y+i*h/n,z+r*.989,i%5?.104:.21,.017,.017,navy)
 return o
}
export function probe(k,x,y,z,f,h=2.32){
 k.box(x+.061,y+.5*h,z,.267,h+.128,.113,white,.033)
 k.cyl(x,y+.5*h,z+.081,.037,h+.077,k.glass)
 k.ball(x,y,z+.081,.074,k.red)
 k.cyl(x,y+.5*h*f,z+.081,.021,Math.max(.002,h*f),k.red)
 for(let j=0;j<=20;j++)k.box(x+.127,y+j*h/20,z+.071,j%5?.063:.118,.015,.018,navy)
}
export function lcd(k,x,y,z,w,text){
 k.box(x,y,z,w+.164,.608,.217,navy,.074)
 k.box(x,y,z+.117,w+.051,.469,.049,dark,.016)
 if(!k.hidden)badge(k,x,y,z+.146,w,.413,text,'#74f9d2','#132a3d')
}
export function bolt(k,x,y,z,r=.076){
 k.cyl(x,y,z,r,.081,k.steel,'z')
 k.box(x,y,z+.045,r*1.43,.024,.012,navy).rotation.z=.715
}
export function reel(k,x,y,z,r,theta,material){
 k.ring(x,y,z,r,.087,material)
 for(let i=0;i<6;i++){
   const b=theta+tau*i/6
   k.rod([x,y,z],[x+r*Math.cos(b),y+r*Math.sin(b),z],.049,material)
 }
 k.cyl(x,y,z,.196,.259,k.steel,'z')
 bolt(k,x,y,z+.131,.114)
}
