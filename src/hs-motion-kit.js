import {blue,sub,red,F,repeat,G,R,C,T,P,L,grad,metal,silver,dark,base,shadow,screw,range,replay,clamp,stopOn} from './measure-tools.js'
export * from './measure-tools.js'
export const dash='stroke-dasharray="6 6"'
export const gold='#bc761e'
export const rad=a=>a*Math.PI/180
export const frac=(v,l,h,d)=>clamp(+F(Math.round(v/d)*d,6),l,h)
export const ids=(id,lesson,title,icon)=>({id,lesson,title,icon,lab:id})
export function vector(x,y,X,Y,col,w=3){
 const d=Math.hypot(X-x,Y-y)
 if(d<1)return ''
 const b=Math.min(d*.5,4*w)
 return G(x,y,L(0,0,d-b*.55,0,col,w)+P('M'+d+' 0l-'+b+' '+b*.47+'v-'+b*.94+'Z',col),'rotate('+Math.atan2(Y-y,X-x)*180/Math.PI+')')
}
export function dot(x,y,r,col=blue){
 return C(x,y,r,col,'#ffffffbe',1.7)+C(x-r*.23,y-r*.33,r*.35,'#ffffff70')
}
export function car(x,y,angle=0){
 const wheel=a=>G(a,-17,C(0,0,17,dark)+C(0,0,12,silver)+
  repeat(5,i=>G(0,0,L(0,0,0,9,'#4d6d8d',2),'rotate('+i*72+')'))+screw(0,0,4),'rotate('+angle+')')
 return G(x,y,shadow(0,3,83,8)+R(-66,-55,132,39,8,grad('body'),'#2366b6')+
 R(-65,-48,130,6,2,'#8ed6ff')+R(-70,-25,140,9,3,dark)+R(-37,-61,74,8,3,base)+wheel(-44)+wheel(44)+
 R(-11,-54,22,35,4,metal)+C(0,-33,5,red,'white'))
}
export function track(x,y,w,n=10){
 return G(x,y,shadow(w/2,35,w*.56,16)+R(0,0,w,30,6,silver,'#7b90a6')+R(0,0,w,7,4,dark)+
 R(18,30,65,9,4,dark)+R(w-83,30,65,9,4,dark)+
 repeat(n*5+1,i=>L(12+(w-24)*i/(5*n),8,12+(w-24)*i/(5*n),i%5?15:23,sub,1.2)))
}
export function axis(x,y,w,h,X,Y,lx,ly,nx=5,ny=4,cx=1,cy=1){
 return G(x,y,repeat(nx+1,i=>L(w*i/nx,0,w*i/nx,h,'#d2dfec',1)+T(w*i/nx,h+25,+F(i*X/nx,cx),16,sub))+
  repeat(ny+1,i=>L(0,h-h*i/ny,w,h-h*i/ny,'#d2dfec',1)+T(-12,h-h*i/ny+5,+F(i*Y/ny,cy),16,sub,500,'end'))+
  vector(0,h,w+15,h,sub,1.8)+vector(0,h,0,-16,sub,1.8)+T(-22,-26,ly,18,sub,600,'start')+T(w+12,h+50,lx,18,sub,600,'end'))
}
export const clockControls=(s,end,label='开始实验',step=.01)=>[
 replay(s,end,label),
 range('t','回放时间',0,+F(Math.ceil(end/step)*step,6),step,'s',step<.01?3:step<.1?2:1,s.play)
]
export function clockNormalize(end,keys){
 return (s,p)=>{
  const next=stopOn(s,p,keys)
  return {...next,t:clamp(next.t,0,end(next))}
 }
}
export const timerBlock=s=>s.play?'暂停实验再记录当前时刻':''
export function plotPath(t,n,X,Y){
 return 'M'+repeat(n+1,i=>X(t*i/n)+' '+Y(t*i/n)+' ')
}
