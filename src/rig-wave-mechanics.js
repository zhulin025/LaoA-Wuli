import {collision,period,displacement} from './hs-wave-mechanics.js'
import {rad,tau,step,fmt,arc,slate,coral,cyan,white,title,badge,ruler,foot,track,dial,needle} from './rig-wave-kit.js'

function trolley(k,s,id,x,mass,v,c){
 const {box,cyl,rod,steel,ink,hot}=k
 const change=(a,dx,dy,click)=>{
  if(click)return {play:!a.play,t:a.t>=1.5/(a.u-a.v)+.4?0:a.t}
  return id==='A'?{u:step(a.u+dx*.7,.1,.5,2.5)}:{v:step(a.v+dx*.7,.1,-1.5,0)}
 }
 const part=o=>hot(o,change,'ew-resize')
 k.shadow(x,.65,0,1.88,1.28,.39)
 part(box(x,1.09,0,1.28,.22,.93,ink,.05))
 part(box(x,1.32,0,1.23,.39,.96,c,.075))
 part(box(x,1.52,0,1.19,.08,.92,steel,.025))
 part(badge(k,x,1.322,.485,.97,.234,id+' · '+mass+' kg','#ffffff',id==='A'?'#1564d0':'#b84731'))
 for(const f of [-1,1]){
  const X=x+f*.425
  cyl(X,.911,0,.048,1.018,steel,'z')
  for(const side of [-1,1]){
   const z=side*.384
   part(cyl(X,.911,z,.194,.173,ink,'z'))
   cyl(X,.911,side*.477,.144,.025,steel,'z')
   cyl(X,.911,side*.498,.077,.034,slate,'z')
   const a=x/.194
   rod([X,.911,side*.513],[X+.111*Math.sin(a),.911+.111*Math.cos(a),side*.513],.012,white)
  }
  const nose=(id==='A'?1:-1)===f
  part(cyl(x+f*.657,1.133,0,.095,.107,steel,'x'))
  part(box(x+f*.709,1.134,0,.068,.251,.684,nose&&!s.e?cyan:ink,.025))
 }
 for(let j=1;j<Math.round(mass*2);j++){
  part(box(x,1.522+j*.103,0,.84,.102,.695,steel,.024))
  for(const f of [-1,1])cyl(x+f*.313,1.58+j*.103,0,.047,.02,slate)
 }
 k.label(x,2.57,0,(v>0?'+':'')+fmt(v)+' m/s',.24,id==='A'?'#1767cf':coral,true)
 if(Math.abs(v)>.005)k.arrow([x,2.19,0],[x+Math.sign(v)*(.16+Math.abs(v)*.132),2.19,0],c,.033)
}
const W01={
 center:[0,1.5,0],height:4.05,span:10,pitch:18,yaw:-9,
 hint:'点击车身播放或暂停，横拖车身改变初速度',
 draw(k,s){
  track(k)
  ruler(k,0,.444,.653,8.8,.245,100,10,i=>fmt((i-50)*.05),'track','m')
  const {dt,A,B}=collision(s),u=dt>=0?A:s.u,v=dt>=0?B:s.v
  trolley(k,s,'A',-.743+dt*u*1.76,s.a,u,k.blue)
  trolley(k,s,'B', .743+dt*v*1.76,s.b,v,k.red)
  k.box(0,.646,0,.03,.009,.53,coral)
  k.label(0,3.16,0,(dt<0?'碰撞前  ':'碰撞后  ')+Math.abs(dt).toFixed(2)+' s',.235,slate)
 }
}

function pendulumScale(k,x,y,z){
 k.box(x,y,z-.04,.51,3.81,.06,white,.015)
 k.plate(x,y,z,.486,3.79,(a,W,H)=>{
  a.fillStyle='#fff2d1';a.fillRect(0,0,W,H)
  for(let i=0;i<=100;i++){
   const y=(.095+3.6*i/100)*H/3.79, m=i%10===0
   a.fillStyle='#714e25';a.fillRect(W*(m?.58:i%5?.855:.71),y,W,m?H*.003:H*.0015)
   if(m)title(a,W*.276,y,i,W*.292,'#5f4932')
  }
 },'wave.length')
}
const W02={
 center:[0,2.52,0],height:5.3,span:8,pitch:9,yaw:-10,
 hint:'上下拖动摆球调节摆长，点击秒表开始或暂停',
 draw(k,s){
  const {cyl,rod,box,steel,ink,ball,playable}=k
  const x=-.81,y=4.54,z=.333,L=.036*s.length
  const a=s.angle*rad*Math.cos(tau*s.t/period(s))
  const X=x-L*Math.sin(a),Y=y-L*Math.cos(a)
  foot(k,-1.79,0,3.26,1.81,.22)
  cyl(-2.88,.347,0,.225,.26,ink)
  cyl(-2.88,2.585,0,.089,4.48,steel)
  cyl(-2.88,4.805,0,.107,.089,ink)
  box(-2.88,4.67,.13,.351,.31,.68,k.blue,.071)
  cyl(-2.88,4.67,.5,.145,.11,ink,'z')
  cyl(-2.88,4.67,.561,.052,.036,steel,'z')
  cyl(-1.81,4.689,z,.088,2.61,steel,'x')
  box(x,4.637,z,.257,.273,.308,ink,.045)
  cyl(x,y,z+.125,.091,.134,k.gold,'z')
  pendulumScale(k,-1.96,y-1.8,z)
  k.label(-1.955,4.928,z,'cm',.18,slate)
  k.line([[x,y,z],[x,.53,z]],'#83a3c3',.061)
  k.line([[-1.7,y-L,z],[x+.48,y-L,z]],'#548dbe',.063)
  k.line(arc(-.195,.195,25,t=>[x+L*Math.sin(t),y-L*Math.cos(t),z]),'#90afc9',.045)
  rod([x,y,z],[X,Y,z],.014,ink)
  ball(X+.201*Math.sin(a),Y+.201*Math.cos(a),z,.082,steel)
  k.hot(ball(X,Y,z,.224,k.gold),(o,dx,dy)=>({length:step(o.length-dy/.036,1,40,100)}),'ns-resize')
  k.shadow(X,.221,z,.76,.65,.3)
  const tx=1.994,ty=2.068,tz=-.163
  foot(k,tx,0,2.38,1.32,.18)
  box(tx,.565,-.27,1.18,.82,.46,slate,.126)
  k.ring(tx,3.766,tz,.299,.051,steel)
  playable(cyl(tx,3.71,tz,.148,.242,ink))
  playable(cyl(tx,3.852,tz,.177,.105,k.red))
  dial(k,tx,ty,tz,1.593).forEach(o=>playable(o))
  needle(k,tx,ty,tz+.212,1.593,s.t*tau/60)
  k.label(tx,ty-.47,tz+.449,s.t.toFixed(2)+' s',.225,'#135aaf',true)
  badge(k,tx,.395,.01,1.081,.311,Math.floor(s.t/period(s)+1e-7)+' / '+s.n+' 次',white,'#30465f')
 }
}
const W03={
 center:[0,2.21,0],height:4.84,span:9.8,pitch:10,yaw:-9,
 hint:'拖动红球改变观测位置，点击蓝球或底座播放',
 draw(k,s){
  const {cyl,box,ball,playable}=k
  for(const x of [-3.78,3.78])foot(k,x,0,.88,1.37,.23)
  playable(box(0,.357,0,8.86,.294,.98,k.ink,.086))
  playable(box(0,.517,0,8.69,.103,.881,k.steel,.026))
  playable(ruler(k,0,.369,.498,8.02,.237,80,10,i=>i/10,'wave','m'))
  const Y=x=>2.316+.137*displacement(s,x)
  k.line([[-4.25,2.316,0],[4.25,2.316,0]],'#648cb3',.065)
  for(let j=0;j<=80;j++){
   const x=j/10,y=Y(x)
   if(j%2===0)cyl(x-4,(y+.566)/2,0,.012,y-.566,k.steel)
   if(Math.abs(x-s.x)>.01)playable(ball(x-4,y,0,.047,k.blue))
  }
  // The line buffer can be updated continuously without remeshing a tube.
  k.line(arc(0,8,160,x=>[x-4,Y(x),0]),slate)
  const X=s.x-4,y=Y(s.x)
  const select=(o,dx)=>({x:step(o.x+dx,.1,0,8)})
  k.hot(cyl(X,(y+.567)/2,.012,.028,y-.567,k.red),select,'ew-resize')
  k.hot(ball(X,y,.013,.137,k.red),select,'ew-resize')
  k.label(X,y+.294,0,'P',.239,coral,true)
  for(const sign of [-1,1]){
   const x=4.26*sign
   box(x,1.647,0,.071,2.24,.075,k.steel)
   box(x,2.316,0,.129,.093,.126,cyan,.018)
  }
  k.arrow([-.619*s.dir,4.369,0],[.619*s.dir,4.369,0],cyan,.03)
  k.label(-1.28*s.dir,4.369,0,s.speed+' m/s',.219,cyan)
 }
}
export default {W01,W02,W03}
