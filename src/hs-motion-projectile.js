import {blue,ink,sub,red,aqua,clamp,F,repeat,G,R,C,T,P,L,grad,metal,silver,dark,base,tag,shadow,screw,range,select,toggle,scene,dash,ids,vector,dot,track,clockControls,clockNormalize,timerBlock,plotPath} from './hs-motion-kit.js'

export const projectileTime=s=>Math.sqrt(2*s.height/s.g)
export function projectileState(s){
 const end=projectileTime(s),t=clamp(s.t,0,end)
 return {t,x:s.speed*t,y:Math.max(0,s.height-s.g*t*t/2),vx:s.speed,vy:-s.g*t,end}
}
function rig(s){
 const end=projectileTime(s)
 const scale=Math.min(245/s.height,590/(end*s.speed))
 return {scale,end,x:192,y:338-s.height*scale}
}
function equipment(s,v){
 const {scale,x,y}=rig(s)
 if(v==='轨迹图'){
   const dx=scale*(scale>270?.25:.5)
   return repeat(1+Math.floor(620/dx),i=>L(x+i*dx,y,x+i*dx,342,'#cbdbe9',1)+T(x+i*dx,y-14,+F(i*dx/scale,2),16,sub))+
    repeat(1+Math.floor((339-y)/dx),i=>L(x,y+i*dx,821,y+i*dx,'#cbdbe9',1)+T(x-14,y+i*dx+6,+F(i*dx/scale,2),16,sub,500,'end'))+
    vector(x,y,843,y,ink,2)+vector(x,y,x,352,ink,2)+T(860,y+30,'x / m',18,ink,600)+T(x-54,344,'下落 / m',17,ink,600,'end')+
    L(x,338,823,338,sub,1.3,dash)
 }
 return track(56,351,789,14)+
  R(86,y+16,19,333-y,3,metal)+R(68,335,56,16,4,dark)+
  R(56,y-18,143,54,9,grad('body'),'#1f61a4')+R(64,y-11,125,29,5,dark)+
  R(73,y+1,89,13,3,metal)+R(153,y-10,21,35,5,silver)+screw(69,y+25)+
  R(64,y+26,124,10,3,base)+
  G(192,338,R(-19,9,38,4,2,metal))+
  L(192,y,192,338,'#a7bed0',1.6,dash)+
  L(137,y,137,338,sub,1.6)+L(124,338,150,338,sub,1.6)+
  tag(109,(y+338)/2+12,109,F(s.height,2)+' m',ink)+
  T(126,y-39,'水平发射器',18,sub,500)
}
function drawing(s,v){
 const z=projectileState(s),{scale,x,y}=rig(s),xAt=t=>x+s.speed*t*scale,yAt=t=>y+s.g*t*t*scale/2
 const X=xAt(z.t),Y=yAt(z.t)
 let svg='',arrows=''
 if(s.show){
  const arrowScale=13
  // Strobe points have fixed real-time spacing, not equal arc length.
  svg+=P(plotPath(z.end,50,xAt,yAt),'none','#9ebddb',1.5,dash)+
   P(plotPath(z.t,50,xAt,yAt),'none',blue,2.5)+
   repeat(Math.floor((z.t+1e-8)/.05)+1,i=>C(xAt(i*.05),yAt(i*.05),4.2,blue,'white',1.5))
  if(z.t>.03)svg+=L(x,Y,X,Y,aqua,1.4,dash)+L(X,y,X,Y,blue,1.5,dash)
  arrows+=vector(X,Y,X+arrowScale*z.vx,Y,blue,3)+vector(X,Y,X,Y-arrowScale*z.vy,aqua,3)
  if(z.t>.02)arrows+=vector(X,Y,X+arrowScale*z.vx,Y-arrowScale*z.vy,red,3)
  svg+=G(366,35,[[blue,'水平速度'],[aqua,'竖直速度'],[red,'合速度']].map(([c,t],i)=>G(i*151,0,vector(0,0,29,0,c,2.5)+T(39,6,t,18,sub,550,'start'))).join(''))
 }
 if(v==='实验台'){
  svg+=shadow(X,351,24,4)+dot(x,Y,12,grad('brass'))+dot(X,Y,13,grad('body'))
 }else svg+=dot(X,Y,9,blue)
 return svg+arrows
}
const projectile={
 ...ids('M05','B2.5.3','探究平抛运动的特点','Move3d'),
 question:'同高同时释放的两球，水平速度不同，落地时间会不同吗？',
 steps:['蓝球水平抛出，黄球同时由静止释放。暂停比较两球高度。','在轨迹图上比较每隔 0.05 s 标出的点，观察相邻水平间距。','保持落差不变，加大初速度后再次发射，比较射程和飞行时间。'],
 principle:'忽略空气阻力。水平方向做匀速直线运动，x = v₀t。竖直方向做自由落体运动，下落距离为 gt²/2。运动到落差 h 时，飞行时间为 √(2h/g)，与水平初速度无关。轨迹图纵轴向下为正，虚线表示理论轨迹。球体大小为示意。',
 initial:{speed:3,height:1.25,g:10,t:0,play:false,show:true},
 examples:[['同高对照',{t:.3}],['落地瞬间',{t:.5}],['更快的水平初速',{speed:5,t:.5}],['减小落差',{height:.8,t:.4}]],
 views:['实验台','轨迹图'],
 controls:s=>[range('speed','水平初速度',1,5,.1,'m/s',1),range('height','落差',.5,2,.05,'m',2),select('g','重力加速度',[[10,'10 m/s²'],[9.8,'9.8 m/s²']]),toggle('show','轨迹与速度分解'),...clockControls(s,projectileTime(s),'同时释放 · 慢放',.001)],
 normalize:clockNormalize(projectileTime,['speed','height','g']),
 readouts(s){const {x,y,t}=projectileState(s);return [['初速度',F(s.speed)+' m/s'],['落差',F(s.height,2)+' m'],['时间',F(t,3)+' s'],['水平位移',F(x,3)+' m'],['下落距离',F(s.height-y,3)+' m']]},
 hint:(s,v)=>s.t>=projectileTime(s)?'已到落地瞬间，观察两球飞行时间':v==='轨迹图'?'每隔 0.05 s 取一点，纵轴向下为正':'水平抛出的蓝球和自由下落的黄球，始终处于同一高度',
 block:timerBlock,
 mount:scene(equipment,{end:projectileTime,speed:()=>.16,overlay:drawing})
}
export default projectile
