import {dark,terminal,adjust,fix,click,copper,enamel,tau,cos,sin} from './exp-electric-kit.js'
export * from './exp-electric-kit.js'
export const marine={color:'#147c81',metalness:.38,roughness:.29}
export const rubber={color:'#243047',roughness:.78}
export const orange='#ffa136',frost='#cde4f1'
export const sides=[-1,1]
export const toggle=(k,obj,key)=>k.hot(obj,click(s=>({[key]:1-s[key]})),'pointer')
export function wire(k,color,...path){k.tube(path,.032,color)}
export function pedestal(k,name,w=8.22,depth=3.1){
 k.lift('绝缘底座','固定各模块，接线端子间保持绝缘。底板上的金属紧固件不接入电路。',[0,-.59,-.42],()=>{
   k.shadow(0,.01,0,w*1.12,depth*1.49)
   k.box(0,.432,0,w,.472,depth,dark,.128)
   k.box(0,.68,0,w-.06,.082,depth-.07,enamel,.038)
   for(const d of sides)for(const z of sides){
     const X=d*(w/2-.303),Z=z*(depth/2-.31)
     k.cyl(X,.128,Z,.193,.202,rubber)
     k.cyl(X,.731,Z,.073,.029,k.steel)
     k.box(X,.748,Z,.099,.006,.019,dark)
   }
   k.box(0,.446,depth/2,3.068,.351,.05,marine,.021)
   for(const d of sides)k.cyl(d*1.407,.447,depth/2+.027,.044,.029,k.steel,'z')
   k.label(0,.451,depth/2+.03,name,.205,'#ffffff')
 })
}
export function lcd(k,x,y,z,w,text,c='#9ffcf2'){
 k.box(x,y,z,w,.466,.078,rubber,.031)
 k.label(x,y,z+.042,k.hidden?'—':text,.218,c)
}
export function knob(k,x,y,z,value,min,max,r=.235){
 const a=2.4*((value-min)*2/(max-min)-1)
 k.cyl(x,y,z,r*1.181,.093,k.steel,'z')
 const hand=k.cyl(x,y,z+.083,r,.18,dark,'z')
 for(let i=-4;i<=4;i++){
   const h=i*.6
   k.rod([x+1.31*r*sin(h),y+1.31*r*cos(h),z+.04],[x+1.54*r*sin(h),y+1.54*r*cos(h),z+.04],.014,k.steel)
 }
 k.rod([x,y,z+.176],[x+r*.84*sin(a),y+r*.84*cos(a),z+.176],.023,orange)
 return hand
}
export function power(k,x,u,key,min,max,step,z=-.1){
 // Positive and negative jacks travel with the unit when exploded.
 k.lift('直流稳压电源','红端为正，黑端为负。横拖旋钮可调节输出。',[-.776,.671,-.628],()=>{
   k.box(x,1.82,z,1.842,2.195,1.283,marine,.108)
   k.box(x,1.81,z+.63,1.762,2.053,.106,enamel,.05)
   lcd(k,x,2.431,z+.703,1.421,fix(u)+' V')
   adjust(k,knob(k,x,1.803,z+.711,u,min,max,.225),key,min,max,step)
   for(const d of sides)terminal(k,x+.526*d,1.208,z+.698,d>0?k.red:rubber)
   for(let j=-3;j<=3;j++)k.box(x+.177*j,2.924,z,.063,.009,.678,dark)
 })
 return [[x+.526,1.208,z+.891],[x-.526,1.208,z+.891]]
}
export function resistor(k,x,y,z,value,c=marine){
 k.cyl(x,y,z,.142,1.057,c,'x')
 for(const d of sides){
   k.cyl(x+d*.453,y,z,.158,.12,k.steel,'x')
   k.rod([x+d*.483,y,z],[x+d*.709,y,z],.028,copper)
   k.ball(x+d*.709,y,z,.06,k.gold)
 }
 k.label(x,y,z+.157,k.hidden?'R':value+' Ω',.131,'#fff')
 return [[x-.709,y,z],[x+.709,y,z]]
}
export function pivot(k,x,y,z,r,a){
 k.cyl(x,y,z,r,.188,k.steel,'z')
 k.ring(x,y,z+.087,.84*r,.041,dark)
 for(let j=0;j<6;j++){
   const t=a+tau*j/6
   k.cyl(x+.661*r*cos(t),y+.661*r*sin(t),z+.106,.048,.044,k.gold,'z')
 }
 k.cyl(x,y,z+.147,.345*r,.167,dark,'z')
 k.rod([x,y,z+.235],[x+.31*r*cos(a),y+.31*r*sin(a),z+.235],.018,enamel)
}
