// Common lab hardware. World axes are x across the bench, y up, z toward the class.
export const rad=Math.PI/180, tau=2*Math.PI
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export const snap=(v,a,b,d=1)=>clamp(+((Math.round(v/d)*d).toFixed(5)),a,b)
export const path=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i))
export const ink='#1e3959', blue='#116de0', aqua='#088e88', amber='#b16a16', red='#e44132', paper='#f9fcff', ice='#cadceb'
export const copper={color:'#ca6a32',metalness:.52,roughness:.29}
export const maple={surface:'maple',color:'#dfae67',metalness:0,roughness:.58}
export const tint=(color,opacity)=>({color,opacity,roughness:.18,metalness:0})
export const silver={color:'#cad8e5',metalness:.54,roughness:.23}
export const rim={color:'#7fb4d0',opacity:.61,metalness:.1,roughness:.19}

export function plinth(k,x,z,w,d,h=.23,color=k.ink){
 k.shadow(x,.008,z,w*1.3,d*1.48,.25)
 for(const a of [-1,1])for(const b of [-1,1])k.cyl(x+a*(w*.5-.19),.048,z+b*(d*.5-.17),.103,.096,k.ink)
 k.box(x,.092+h*.44,z,w,h*.88,d,color,.063)
 k.box(x,.092+h*.92,z,w-.028,h*.16,d-.028,silver,.018)
 return h+.092
}
export function bolt(k,x,y,z,r=.075){
 k.cyl(x,y,z,r,.06,k.steel,'z')
 k.box(x,y,z+.033,r*1.16,r*.24,.012,ink,.004).rotation.z=.36
}
export function stand(k,x,z,h,y=.28){
 k.cyl(x,y+.09,z,.19,.18,k.ink)
 k.cyl(x,y+.2,z,.146,.057,k.steel)
 k.cyl(x,(y+h)/2,z,.071,h-y,k.steel)
 k.cyl(x,h,z,.095,.062,silver)
}
export function clampHead(k,x,y,z,endX,endZ){
 k.box(x,y,z,.33,.37,.39,k.ink,.07)
 bolt(k,x,y,z+.2,.096)
 k.rod([x,y,endZ],[endX,y,endZ],.057,k.steel)
 if(z!==endZ)k.rod([x,y,z],[x,y,endZ],.055,k.steel)
 k.cyl(endX,y,endZ,.091,.15,k.ink)
}
export function mass(k,x,y,z,r,h){
 const body=k.cyl(x,y+h*.43,z,r,h*.86,k.gold)
 k.ring(x,y+h*.09,z,r-.012,.014,amber,'y')
 k.ring(x,y+h*.78,z,r-.012,.014,amber,'y')
 k.cyl(x,y+h*.91,z,r*.59,h*.18,k.gold)
 return body
}
export function vessel(k,x,b,z,r,h,level,liquid='#39a2ff'){
 const wall=k.cyl(x,b+h/2,z,r,h,k.glass)
 k.ring(x,b+.035,z,r-.045,.046,rim,'y')
 k.cyl(x,b+.028,z,r-.02,.056,rim)
 k.ring(x,b+h,z,r,.03,rim,'y')
 k.tube([[x+r-.02,b+h-.16,z],[x+r+.08,b+h-.045,z],[x+r+.13,b+h,z],[x+r,b+h,z]],.018,rim)
 if(level>.001){
  k.cyl(x,b+.055+level/2,z,r-.035,level,tint(liquid,.38))
  k.cyl(x,b+.055+level,z,r-.036,.014,tint(liquid,.38))
  k.ring(x,b+.062+level,z,r-.042,.016,tint(liquid,.84),'y')
 }
 return wall
}
// Use a constant-size coordinate space to keep scale divisions sharp at any zoom.
export function print(k,x,y,z,w,h,key,draw){
 return k.plate(x,y,z,w,h,(ctx,W,H)=>{
  ctx.save()
  ctx.scale(W/(w*200),H/(h*200))
  ctx.fillStyle=ink
  ctx.strokeStyle=ink
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  draw(ctx,w*200,h*200)
  ctx.restore()
 },'junior-'+key)
}
export function text(c,s,x,y,size=28,color=ink,align='center'){
 c.fillStyle=color
 c.font='600 '+size+'px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif'
 c.textAlign=align
 c.fillText(String(s),x,y)
}
export function stroke(c,x,y,X,Y,w=2,color=ink){
 c.beginPath();c.lineWidth=w;c.strokeStyle=color;c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
export function ticks(c,x,y,w,n,major,label,dir=1,spacing=23,size=27){
 for(let i=0;i<=n;i++){
  const X=x+w*i/n,big=i%major===0
  stroke(c,X,y,X,y+dir*(big?spacing:spacing*.55),big?3.6:1.9)
  if(big&&label)text(c,label(i),X,y+dir*(spacing+size*.68),size)
 }
}
export function vTicks(c,x,y,h,n,major,label,dir=1,spacing=23,size=27){
 for(let i=0;i<=n;i++){
  const Y=y+h*i/n,big=i%major===0
  stroke(c,x,Y,x+dir*(big?spacing:spacing*.52),Y,big?3.3:1.7)
  if(big&&label)text(c,label(i),x+dir*(spacing+8),Y,size,ink,dir>0?'left':'right')
 }
}
export function dial(c,x,y,r,start,end,n,major,label){
 for(let i=0;i<=n;i++){
  const a=start+(end-start)*i/n,u=Math.sin(a),v=-Math.cos(a),big=i%major===0
  const r1=r*(big?.81:.9),color=i===n/2?blue:ink
  stroke(c,x+u*r1,y+v*r1,x+r*u,y+r*v,big?4:2,color)
  if(label&&big)text(c,label(i),x+r*.672*u,y+r*.672*v,r*.116)
 }
}
export function sphere(k,x,y,z,rx,ry,rz,col){
 const m=k.ball(x,y,z,rx,col)
 // Preserve the renderer's sphere radius, whether it is in scale or geometry.
 m.scale.y*=ry/rx;m.scale.z*=rz/rx
 return m
}
export function onClick(k,obj,fn){
 k.hot(obj,(s,dx,dy,click)=>click?fn(s):null,'pointer')
}
