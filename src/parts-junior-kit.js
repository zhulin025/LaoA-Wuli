import {ink,print} from './rig-junior-kit.js'
export * from './rig-junior-kit.js'

export const note=(k,tip,to,str,col=ink,size=.198)=>{
 if(k.open<.79)return
 if(tip){
  const [x,y,z]=to
  k.line([tip,[tip[0]+.59*(x-tip[0]),y,z],to],'#7391ae')
  k.ball(...tip,.026,col)
 }
 return k.label(...to,str,size,col,true)
}
export function axis(k,start,end){
 if(k.open>.84)k.line([start,end],'#91aac0',.065)
}
export function view(detail,drawDetail,detailHint,span=10,height=5.65,center=[0,2.47,0],pitch=12,yaw=-12){
 return {detail,drawDetail,detailHint,detailFrame:{span,height,center,pitch,yaw}}
}
export const off=[0,0,0]
export function circleFace(k,x,y,z,r,key,body){
 return print(k,x,y,z,r*2,r*2,'part-'+key,(c,w,h)=>{
  c.save()
  c.beginPath();c.arc(w/2,h/2,w*.496,0,2*Math.PI);c.clip()
  body(c,w,h)
  c.restore()
 })
}
