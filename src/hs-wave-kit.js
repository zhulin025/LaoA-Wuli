import {G,L,P,T,R,C,ink,blue,sub,repeat,F,stopOn,clamp,replay,range,button} from './measure-tools.js'
export * from './measure-tools.js'
export const rad=Math.PI/180, tau=2*Math.PI
export const dash='stroke-dasharray="5 6"'
export const amber='#d38719', purple='#865fd8', grid='#d9e6f0'
export const round=(v,n=2)=>+F(v,n)
export const point=(x,y,c=blue)=>C(x,y,7,c,'white',2.5)
export const label=(x,y,t,c=sub,size=18)=>T(x,y,t,size,c,600)
export const card=(x,y,w,h)=>R(x,y,w,h,18,'#ffffffcf','#c9dae8',1.3)
export function arrow(x,y,X,Y,c=blue,w=3){
 const a=Math.atan2(Y-y,X-x)/rad, len=Math.hypot(X-x,Y-y)
 if(len<.1)return ''
 const n=Math.min(11,len*.7)
 return G(x,y,L(0,0,len-n*.55,0,c,w)+P('M'+len+' 0 l-'+n+' -5 v10Z',c),'rotate('+a+')')
}
export function curve(n,xy,c=blue,w=3,attr=''){
 return P(repeat(n+1,i=>(i?'L':'M')+xy(i/n).map(v=>F(v,2)).join(' ')),'none',c,w,attr)
}
export function dimension(x,X,y,text,c=ink){
 return L(x,y,X,y,c,1.5)+[x,X].map(u=>L(u,y-6,u,y+6,c,1.8)).join('')+label((x+X)/2,y-10,text,c,17)
}
export function timed(s,p,end,keys){
 const next=stopOn(s,p,keys)
 return {...next,t:clamp(next.t,0,end)}
}
export function clock(s,end,title){
 return [replay(s,end,title),range('t','时间',0,Math.ceil(end*100)/100,.01,'s',2,s.play),button('回到起点',()=>({play:false,t:0}))]
}
