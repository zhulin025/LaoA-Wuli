export * from './measure-tools.js'
import {R,T,L,P,C,G,repeat,metal,silver,ink,sub,blue,base,dark,grad,shadow,F,drag,scene} from './measure-tools.js'

export const pi=Math.PI,rad=x=>x*pi/180,round=(v,min,max,step=1)=>Math.max(min,Math.min(max,Number((Math.round(v/step)*step).toFixed(8))))
export const brass=grad('brass'),body=grad('body'),hot=grad('red'),pale='#d8e5f2'
export const label=(x,y,text,c=ink)=>T(x,y,text,20,c,600)
export const action=(x,y,k,g,cursor)=>G(x,y,g,'',drag(k,cursor))
export function arrow(x,y,X,Y,c=blue,width=3,head=11){
  const a=Math.atan2(Y-y,X-x),h=Math.min(head,Math.hypot(X-x,Y-y)*.65)
  const u=h*Math.cos(a),v=h*Math.sin(a)
  if(h<.01)return ''
  return L(x,y,X-u*.8,Y-v*.8,c,width)+P('M'+X+' '+Y+'l'+(-u-v*.48)+' '+(-v+u*.48)+'l'+(v*.96)+' '+(-u*.96)+'Z',c,c,1)
}
export const panel=(x,y,w,h)=>shadow(x+w/2,y+h,w*.60,23)+R(x,y+5,w,h,22,'#9caec1')+R(x,y,w,h,22,base,'#9ab2ca')+R(x+6,y+5,w-12,h-13,17,'#f6faff','#fff')
export const post=(x,y,c=hot)=>C(x,y+2,12,dark)+C(x,y,11,c,'#25405e',.6)+C(x,y,6,silver)+C(x,y,3,'#203349')
export const lead=(d,c=blue,w=6)=>P(d,'none','#27456734',w+3,'transform="translate(0 3)"')+P(d,'none',c,w)+P(d,'none','#ffffff66',w*.24,'transform="translate(0 -1)"')
export const cord='#33465c'
export function display(x,y,w,t,u=''){
 return R(x,y,w,58,10,dark)+R(x+5,y+5,w-10,48,7,'#112639')+T(x+w/2-(u?15:0),y+40,t,32,'#a2f3ff',600)+T(x+w-16,y+38,u,17,'#91bac8',600,'end')
}
export function field(x,y,w,h,out=false){
 const cx=Math.floor(w/53),cy=Math.floor(h/53)
 return R(x,y,w,h,21,'#e0f1ff9c','#bfd8f2')+repeat(cx,i=>repeat(cy,j=>{
  const X=x+(i+.5)*w/cx,Y=y+(j+.5)*h/cy
  return C(X,Y,9,'none','#8ebadf',1.4)+(out?C(X,Y,3,'#77a7d6'):L(X-4,Y-4,X+4,Y+4,'#80aeda',1.5)+L(X-4,Y+4,X+4,Y-4,'#80aeda',1.5))
 }))
}
export function points(n,fun,c=blue,width=3){
 return P(repeat(n+1,i=>{const [x,y]=fun(i/n);return (i?'L':'M')+F(x,2)+' '+F(y,2)}),'none',c,width)
}
export const marker=(x,y,c=blue)=>C(x,y,11,c+'23')+C(x,y,6,c,'white',2)
export function wireRes(x,y,name='R',color=brass){
 return G(x,y,R(-38,-12,76,24,7,color,sub)+repeat(2,i=>R(-31+i*54,-12,9,24,2,metal))+T(0,-22,name,18,ink,600))
}
export function turns(x,y,w,h,n,vertical=false) {
 return G(x,y,repeat(n,i=>{
  const p=w*i/n
  return R(p,0,Math.min(14,w/n-.75),h,5,brass,'#96652c',.7)
 }),vertical?'rotate(90)':'')
}
export function make({id,lesson,title,icon='Zap',question,steps,principle,initial,controls,readouts,hint,draw,move,examples,views=['实验装置'],normalize,block,animation={}}){
 const task={id,lab:id,lesson,title,icon,question,steps,principle,initial,controls,readouts,hint:typeof hint==='string'?()=>hint:hint,
   examples,views,mount:scene(draw,{move,...animation})}
 if(normalize)task.normalize=normalize
 if(block)task.block=block
 return task
}
export function pole(x,y,n,u=29){
 return C(x,y+3,u,sub)+C(x,y,u,n?hot:body,'#ffffff',2.5)+C(x-u*.32,y-u*.45,u*.18,'#ffffff70')+T(x,y+u*.38,n?'+':'−',u*1.25,'white',650)
}
export function knob(x,y,r,a){
 return G(x,y,C(0,5,r,dark)+C(0,0,r,silver,sub)+C(0,0,r*.84,dark)+R(-r*.15,-r*.85,r*.30,r*1.43,5,'#304961','#52718e')+L(0,-r*.81,0,-r*.34,'white',4),'rotate('+a+')')
}
export const dash='stroke-dasharray="6 6"'
