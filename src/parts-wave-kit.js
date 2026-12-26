// Fine hardware and annotation vocabulary shared by the close-up experiments.
import {slate} from './rig-wave-kit.js'
export const fixed=[0,0,0]
export function note(k,from,to,text,color=slate,size=.215){
 if(k.open<.82)return
 k.line([from,to],'#6789a3')
 k.ball(...from,.034,color)
 k.label(...to,text,size,color,true)
}
export function bolt(k,x,y,z,r=.064,up=false){
 k.cyl(x,y,z,r,r*.47,k.steel,up?'y':'z')
 const a=r*.247
 for(const b of [0,1])k.box(x,y+(up?a:0),z+(up?0:a),r*(b?.26:1.23),up?.008:r*(b?1.23:.26),up?r*(b?1.23:.26):.008,slate)
}
export const clicked=(fn)=>(s,dx,dy,click)=>click?fn(s):null
export const glow=(color,opacity=1,emissiveIntensity=.63)=>({color,emissive:color,emissiveIntensity,opacity,roughness:.56,metalness:0})
export function spark(k,point,r,color){
 k.ball(...point,r,glow(color,1,.39))
 k.ball(...point,r*1.55,glow(color,.18))
 k.ball(...point,r*2.4,glow(color,.054))
}
export function beam(k,a,b,color,r=.023){
 k.rod(a,b,r*3.85,glow(color,.057))
 k.rod(a,b,r*1.96,glow(color,.15))
 k.rod(a,b,r,glow(color,.89,.47))
}
