export const pi=Math.PI,rad=a=>a*pi/180
export const navy='#19324f',red='#e64b31',blue='#1174e9',aqua='#009786',leader='#547697',yellow='#fbaa17'
export const copper={color:'#d8753b',metalness:.76,roughness:.227}
export const brass={color:'#e6ae53',metalness:.78,roughness:.238}
export const ceramic={color:'#e6edf1',metalness:.072,roughness:.41}
export const black={color:'#1b293a',metalness:.237,roughness:.31}
export const clear=(color,opacity)=>({color,opacity,roughness:.22,metalness:.05})
export const f=(v,n=2)=>(Math.abs(v)<1e-8?0:v).toFixed(n)
export const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
export const range=(v,lo,hi,step=1)=>Math.min(hi,Math.max(lo,+(step*Math.round(v/step)).toFixed(5)))
export const click=fn=>(s,dx,dy,tap)=>tap?fn(s):null
export const pick=(k,center,size,fn,cursor='pointer')=>k.hot(k.box(...center,...size,clear(blue,.003)),fn,cursor)
export const detail=(detail,detailHint,drawDetail,settings={})=>({detail,detailHint,drawDetail,detailFrame:{span:10,height:5.57,pitch:13,yaw:-13,center:[0,2.4,0],...settings}})
export function label(k,pt,text,color=navy,size=.222){
 if(k.open>.74)return k.label(...pt,text,size,color,true)
}
export function note(k,from,to,title,color=navy){
 if(k.open<.76)return
 const side=to[1]>from[1]?-1:1
 k.line([from,[to[0],to[1]+side*.223,to[2]],to],leader)
 k.ball(...from,.037,leader)
 label(k,to,title,color)
}
export function stamp(k,x,y,z,w,h,text,c=navy){
 return k.plate(x,y,z,w,h,(g,W,H)=>{
  g.font='600 '+H*.79+'px system-ui, "PingFang SC", sans-serif'
  g.textAlign='center';g.textBaseline='middle'
  g.fillStyle=c;g.fillText(text,W/2,H/2,W)
 },'electro-detail:'+c+':'+text)
}
export function bolt(k,x,y,z,r=.079){
 k.cyl(x,y,z,r,.048,k.steel,'z')
 k.box(x,y,z+.026,1.53*r,.24*r,.008,navy).rotation.z=.538
}
export function knob(k,x,y,z,r,a,fn){
 k.cyl(x,y,z,r*1.139,.111,k.steel,'z')
 k.cyl(x,y,z+.159,r,.301,k.blue,'z')
 k.cyl(x,y,z+.316,r*.856,.036,black,'z')
 k.rod([x+.32*r*Math.sin(a),y+.32*r*Math.cos(a),z+.339],[x+.779*r*Math.sin(a),y+.779*r*Math.cos(a),z+.339],.029,'white')
 if(fn)k.hot(k.cyl(x,y,z+.18,r*1.087,.39,clear(blue,.004),'z'),fn,'grab')
}
export function shell(k,x,y,z,length,r,t,color,n=36){
 // Open ended, so the winding or rod fits through the visible bore.
 for(let j=0;j<n;j++){
   const a=j*2*pi/n
   k.box(x,y+(r-t/2)*Math.cos(a),z+(r-t/2)*Math.sin(a),length,t,2*r*Math.tan(pi/n),color).rotation.x=a
 }
}
export function turns(k,x,y,z,l,r,n,t,color=copper){
 const pts=path(n*20,u=>[x+(u-.5)*l,y+r*Math.cos(2*pi*n*u),z+r*Math.sin(2*pi*n*u)])
 k.tube(pts,t,color)
 return [pts[0],pts.at(-1)]
}
export function resistor(k,x,y,z,r,l=1.549){
 const h=r*.943
 k.cyl(x,y,z,h,l,ceramic,'x')
 for(const side of [-1,1]){
   k.cyl(x+side*l*.421,y,z,r,l*.153,k.steel,'x')
   k.cyl(x+side*l*.599,y,z,r*.177,l*.271,k.steel,'x')
 }
 turns(k,x,y,z,.687*l,h+.005,10,l*.0125,copper)
}
export function vector(k,p,q,c,w=.034){
 if(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])>.001)k.arrow(p,q,c,w)
}
export function sign(k,pos,positive,r=.101){
 const obj=k.ball(...pos,r,positive?k.red:k.blue)
 k.label(pos[0],pos[1],pos[2]+r*1.037,positive?'+':'−',r*1.216,'white')
 return obj
}
