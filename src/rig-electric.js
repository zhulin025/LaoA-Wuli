// Reuse the two-dimensional experiments' observables and conventions. The
// observation plane of E07, E08 and E10 is x-y, toward the viewer is +z.
import {electro,rc,wire,meter,source} from './hs-electric-dc.js'
import {ampere,orbit,lenz,rod as induction,flux} from './hs-electric-magnetic.js'
import {transformer,oscillation,detector} from './hs-electric.js'
import {meterDetail,transformerDetail} from './rig-electric-detail.js'

const pi=Math.PI,rad=a=>a*pi/180
const unit=(v,min,max,step=1)=>Math.max(min,Math.min(max,+(Math.round(v/step)*step).toFixed(5)))
const F=(n,p=2)=>(Math.abs(n)<1e-9?0:n).toFixed(p)
const navy='#20354d',dark='#0f1d32',ice='#e1ebf4',gray='#7b91a6',red='#e44832',blue='#1677ee',green='#029d90',amber='#f9aa25'
const ceramic={color:ice,metalness:.18,roughness:.35}
const copper={color:'#c97438',metalness:.77,roughness:.23}
const brass={color:'#dba359',metalness:.79,roughness:.26}
const rubber={color:'#253247',metalness:.08,roughness:.44}
const fieldColor='#73aeea'
const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const path=(n,fn)=>arr(n+1,i=>fn(i/n))
const layer=(color,opacity)=>({color,opacity,roughness:.44})
const str=(ctx,x,y,t,h,c=navy,w=600)=>{
 ctx.fillStyle=c;ctx.font=w+' '+h+'px system-ui, "PingFang SC",sans-serif'
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y)
}
const line=(ctx,x,y,X,Y,c=navy,t=1)=>{
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.lineWidth=t;ctx.strokeStyle=c;ctx.stroke()
}
function plate(k,x,y,z,w,h,t,color=navy){
 return k.plate(x,y,z,w,h,(c,W,H)=>str(c,W/2,H/2,t,Math.min(H*.81,W/(t.length*.72)),color),'el:'+t+':'+color+':'+w+':'+h)
}
function base(k,x,z,w,d,h=.28){
 k.shadow(x,.004,z,w*1.35,d*1.5,.28)
 k.box(x,h*.5,z,w,h,d,k.ink,.07)
 k.box(x,h*.59+.03,z,w-.04,h*.82,d-.04,ceramic,.062)
}
function frontJack(k,x,y,z,material){
 k.cyl(x,y,z+.025,.135,.07,k.steel,'z')
 k.cyl(x,y,z+.108,.116,.13,material,'z')
 k.cyl(x,y,z+.18,.068,.025,brass,'z')
 k.cyl(x,y,z+.202,.044,.025,rubber,'z')
 return [x,y,z+.21]
}
function topJack(k,x,y,z,color){
 k.cyl(x,y+.048,z,.136,.096,k.steel)
 k.cyl(x,y+.16,z,.114,.154,color)
 k.cyl(x,y+.245,z,.066,.025,brass)
 k.cyl(x,y+.265,z,.043,.015,rubber)
 return [x,y+.27,z]
}
function moduleCase(k,x,z,w,h,d){
 k.shadow(x,.005,z,1.35*w,1.45*d)
 for(const i of [-1,1])k.box(x+i*w*.34,.075,z,.22,.15,d*.84,rubber,.035)
 k.box(x,h/2+.10,z,w,h,d,k.ink,.11)
 k.box(x,h/2+.10,z+.06,w-.03,h-.03,d-.07,ceramic,.09)
 for(let j=0;j<5;j++)k.box(x+(j-2)*.16,h+.091,z-.075,.055,.012,d*.5,navy,.005)
}
function readout(k,x,y,z,w,t){
 k.box(x,y,z,w,.64,.1,k.ink,.065)
 k.box(x,y,z+.053,w-.10,.54,.036,dark,.04)
 return k.label(x,y,z+.13,t,.284,'#a2ecff')
}
function instrument(k,x,z,name,value,w=2.25){
 moduleCase(k,x,z,w,1.94,1.06)
 const f=z+.56
 plate(k,x,1.759,f+.01,w-.24,.25,name)
 readout(k,x,1.23,f,w-.4,value)
 const jack=[frontJack(k,x-.57,.49,f,k.red),frontJack(k,x+.57,.49,f,k.ink)]
 plate(k,x-.26,.49,f+.01,.21,.21,'+',red)
 plate(k,x+.26,.49,f+.01,.21,.21,'−')
 return jack
}
function knob(k,x,y,z,r,a,fn,col=k.ink){
 k.cyl(x,y,z,r*1.12,.12,k.steel,'z')
 const obj=k.cyl(x,y,z+.16,r,.27,col,'z')
 k.cyl(x,y,z+.3,r*.81,.035,rubber,'z')
 k.rod([x+Math.sin(a)*r*.47,y+Math.cos(a)*r*.47,z+.326],[x+Math.sin(a)*r*.91,y+Math.cos(a)*r*.91,z+.326],.027,'#ffffff')
 if(fn)k.hot(obj,fn)
 return obj
}
function cable(k,a,b,color,...via){
 k.tube([a,...via,b],.044,color)
}
function ohmic(k,x,y,z,l=.95,r=.15,axis='x'){
 k.cyl(x,y,z,r,l,{color:'#e4c99a',roughness:.39},axis)
 const bands=[k.steel,navy,red,'#964328',k.gold,k.steel]
 ;[-.45,-.29,-.14,.01,.29,.45].forEach((f,i)=>{
  k.cyl(x+(axis==='x'?l*f:0),y+(axis==='y'?l*f:0),z,r*(i===0||i===5?1.1:1.02),l*.074,bands[i],axis)
 })
}
function inductor(k,x,y,z,r,l,n){
 k.cyl(x,y,z,r-.042,l,navy,'x')
 for(const sign of [-1,1]){
   k.cyl(x+sign*l/2,y,z,r+.093,.095,k.ink,'x')
   k.cyl(x+sign*(l/2+.049),y,z,r*.76,.024,rubber,'x')
 }
 for(let j=0;j<n;j++)k.ring(x-l/2+(j+.5)*l/n,y,z,r,Math.min(.085,l*.46/n),copper,'x')
}
function capacitor(k,x,y,z,fraction){
 const half=.39
 for(const sign of [-1,1]){
   k.cyl(x,y+sign*half,z,1,.099,k.steel)
   k.cyl(x,y+sign*(half+.045),z,.956,.026,brass)
   if(Math.abs(fraction)>.018){
     const pos=sign*fraction>0
     k.cyl(x,y+sign*(half-.055),z,.976,.012,layer(pos?red:blue,.67*Math.abs(fraction)))
     for(let j=0;j<Math.ceil(10*Math.abs(fraction));j++){
      const a=j*2*pi/10
      k.ball(x+.78*Math.cos(a),y+sign*(half-.118),z+.78*Math.sin(a),.068,pos?k.red:k.blue)
     }
     k.label(x,y+sign*half,z+1.06,pos?'+':'−',.32,pos?red:blue,true)
   }
 }
 k.cyl(x,y,z,.952,.66,layer('#acddff',.095))
}
const setup=(hint,draw,options={})=>({hint,draw,...options})

// Integrate meridians in the upper half-plane. Rotational symmetry about the
// line of centers supplies the off-plane field lines without recomputing them.
let fieldKey,meridians
function chargeLines(s){
 const key=s.d+':'+s.sign
 if(fieldKey===key)return meridians
 const lines=[]
 for(const cx of s.sign===1?[-s.d/2,s.d/2]:[-s.d/2]){
  for(let j=0;j<=10;j++){
   let x=cx+3.1*Math.cos(j*pi/10),y=3.1*Math.sin(j*pi/10)
   const curve=[]
   for(let i=0;i<135;i++){
     const e=electro(s,x,y)
     if(!e||e.strength<.001||Math.abs(x)>44||y>21.5||s.sign<0&&Math.hypot(x-s.d/2,y)<3)break
     curve.push([x,y])
     const m=electro(s,x+.39*e.ex/e.strength,y+.39*e.ey/e.strength)
     if(!m||e.ex*m.ex+e.ey*m.ey<=0)break
     x+=.78*m.ex/m.strength;y+=.78*m.ey/m.strength
   }
   if(curve.length>1)lines.push(curve)
  }
 }
 fieldKey=key;meridians=lines
 return lines
}
function charges(k,s){
 const y0=2.46,scale=.103
 for(const curve of chargeLines(s)){
   const n=curve[0][1]<.001?1:6
   for(let i=0;i<n;i++){
     const a=2*pi*i/n,c=Math.cos(a),z=Math.sin(a)
     const pts=curve.map(([x,y])=>[scale*x,y0+scale*y*c,scale*y*z])
     k.line(pts,i%3?'#adc9e8':'#6a9fda')
     if(pts.length>9&&(i%3===0||curve.length>34)){
       const q=Math.floor(.4*pts.length)
       k.arrow(pts[q],pts[q+4],'#528ccc',.021)
     }
   }
 }
 for(const sign of s.sign?[-1,1]:[-1]){
   const x=sign*s.d*scale/2,pos=sign<0||s.sign===1
   k.shadow(x,.01,0,1.45,1.2)
   k.hot(k.ball(x,y0,0,.34,pos?k.red:k.blue),(start,dx)=>({d:unit(start.d+2*dx*sign/scale,12,52,2)}))
   k.label(x,y0,.372,pos?'+':'−',.30,'#ffffff')
   k.label(x,y0-.63,.12,(pos?'+':'−')+s.q+' nC',.205,pos?red:blue,true)
 }
 const p=[s.x*scale,y0+s.y*scale,.01],e=electro(s)
 if(e?.strength>1e-7){
   const len=unit(.29*Math.log10(e.strength+1),.48,1.08,.01)/e.strength
   const ex=e.ex*len,ey=e.ey*len
   const t=Math.min(1,(4.89-Math.sign(ex)*p[0])/(Math.abs(ex)||1),(2.31-Math.sign(ey)*(p[1]-y0))/(Math.abs(ey)||1))
   k.arrow(p,[p[0]+t*ex,p[1]+t*ey,p[2]],green,.048)
 }
 const drag=(start,dx,dy)=>({x:unit(start.x+dx/scale,-38,38),y:unit(start.y+dy/scale,-16,16)})
 k.hot(k.ball(...p,.147,green),drag)
 k.hot(k.ring(...p,.241,.022,green),drag)
 // A pick target on the near side keeps the probe movable inside a charge.
 k.hot(k.ball(p[0],p[1],.4,.24,layer(green,.016)),drag)
 k.label(p[0],p[1]+.4,.38,'P',.22,green,true)
}
function charging(k,s){
 const a=rc(s),u=a.u/s.v
 base(k,0,.07,9.16,3.24)
 const [positive,negative]=instrument(k,-3.12,-.38,'直流电源',F(s.v,1)+' V')
 const x=2.61,z=-.16
 k.cyl(x,.45,z,.67,.26,k.ink)
 k.cyl(x,.91,z,.113,.76,k.steel)
 capacitor(k,x,1.67,z,u)
 k.playable(k.cyl(x,1.67,z,1.02,.99,layer('#51b7ff',.014)))
 k.label(x,2.66,z,s.c+' μF',.26,navy,true)
 k.rod([x,2.12,z],[x,2.32,z],.065,brass)
 k.rod([x,1.215,z],[x,1.05,z],.065,brass)
 ohmic(k,.22,1.96,0,1.11,.18)
 k.label(.22,2.37,0,s.r+' kΩ',.23,navy,true)
 for(const h of [-.48,.92]){
   k.cyl(h,1.132,0,.053,1.65,k.steel)
   k.cyl(h,.4,0,.17,.15,k.ink)
 }
 k.rod([-.48,1.96,0],[.92,1.96,0],.045,brass)
 cable(k,[.92,1.96,0],[x,2.32,z],red,[1.34,2.46,-.3],[2.05,2.39,-.3])
 cable(k,[x,1.05,z],negative,rubber,[x,.61,.91],[1.47,.43,1.23],[-1.84,.43,1.46])
 const port=[-.48,.74,.85],left=[-1.32,.57,.85],right=[.44,.57,.85]
 for(const p of [port,left,right]){
   k.cyl(p[0],(p[1]+.31)*.5,p[2],.076,p[1]-.31,k.steel)
   k.ball(...p,.097,brass)
 }
 cable(k,port,[-.48,1.16,0],rubber,[-.48,.79,.34])
 cable(k,left,positive,red,[-1.78,.6,1.13],[-3.72,.47,1.25])
 cable(k,right,[1.47,.43,1.23],rubber,[.86,.49,1.14])
 k.rod(port,s.charge?left:right,.081,brass)
 const tip=s.charge?left:right
 k.hot(k.box(tip[0],tip[1]+.16,tip[2],.34,.31,.38,k.blue,.07),(a,x,y,click)=>click?{charge:!a.charge}:null,'pointer')
 k.label(-.41,.48,1.56,s.charge?'充电':'放电',.23,blue,true)
 if(Math.abs(a.i)>.01){
  const dx=Math.sign(a.i)*.4
  k.arrow([.22-dx,1.56,.29],[.22+dx,1.56,.29],green,.036)
 }
}
function wireBench(k,s){
 const a=wire(s),x=-4+.08*s.l
 const battery=instrument(k,-3.14,-1.06,'直流电源',F(s.u)+' V')
 const amp=instrument(k,0,-1.06,'电流表',F(a.i,4)+' A')
 const volt=instrument(k,3.14,-1.06,'电压表',F(s.u)+' V')
 base(k,0,1.04,8.9,1.54,.36)
 k.box(0,.4,1.04,8.74,.115,1.4,{color:'#d5aa76'},.05)
 k.plate(0,.47,1.35,8.59,.64,(c,W,H)=>{
   c.fillStyle='#ffeecc';c.fillRect(0,0,W,H)
   for(let i=0;i<=100;i++){
     const pt=(.295+i*.08)/8.59*W
     line(c,pt,0,pt,H*(i%10?i%5?.24:.38:.56),navy,Math.max(1,W/1400))
     if(i%10===0)str(c,pt,H*.78,String(i),H*.33)
   }
 },'el:ruler100').rotation.x=-pi/2
 const y=.66,z=.861
 k.cyl(0,y,z,.016+.07*s.d,8.14,s.sample==='alloy'?copper:s.sample==='ni'?k.steel:brass,'x')
 for(const [p,mat] of [[-4,k.red],[x,k.ink]]){
   k.box(p,.566,z,.213,.223,.29,k.steel,.032)
   topJack(k,p,.682,z,mat)
 }
 k.hot(k.box(x,.77,z,.32,.53,.38,layer('#4aa7eb',.06)),(start,dx)=>({l:unit(start.l+dx/.08,30,100)}))
 k.box(x,.494,1.119,.024,.032,.24,blue)
 const l=[-4,.949,z],r=[x,.949,z]
 cable(k,battery[0],amp[0],red,[-3.19,.27,.13],[-1.42,.23,.19])
 cable(k,amp[1],l,rubber,[.19,.83,.24],[-2.52,.7,.36])
 cable(k,volt[0],l,red,[2.18,1.05,.47],[-1.18,.96,.47])
 cable(k,volt[1],r,blue,[3.95,.6,.1],[(x+4)/2,.59,.5])
 cable(k,battery[1],r,rubber,[-2.04,.48,.01],[(x-2)/2,.22,.13],[x,.55,.47])
 k.label(x,1.324,z,s.l+' cm',.24,blue,true)
}

function analogFace(ctx,w,h){
 const x=w/2,y=h*.928
 ctx.fillStyle='#fffef7';ctx.fillRect(0,0,w,h)
 const polar=(a,r)=>[x+r*h*Math.sin(a),y-r*h*Math.cos(a)]
 const scale=(i,v,r,c)=>{
   const a=rad(-58+116*i)
   line(ctx,...polar(a,r),...polar(a,r-.045),c,h/160)
   str(ctx,...polar(a,r+.07),String(v),h*.075,c)
 }
 for(let i=0;i<=50;i++){
   const a=rad(-58+i/50*116)
   line(ctx,...polar(a,.66),...polar(a,i%5?.62:.59),navy,h/155)
   if(!(i%5)){
     str(ctx,...polar(a,.532),String(i/5),h*.073,navy)
     str(ctx,...polar(a,.42),String(i),h*.06,gray)
   }
 }
 for(const v of [0,2,5,10,15,20,30,50,100,200,Infinity])scale(15/(15+v),Number.isFinite(v)?v:'∞',.766,'#bb3925')
 str(ctx,w*.158,h*.836,'Ω × 10',h*.078,red)
 str(ctx,w*.845,h*.817,'V / mA',h*.074)
}
function multimeter(k,s){
 const x=-2.22,z=.437,a=meter(s)
 moduleCase(k,x,-.123,4.18,4.13,1.06)
 k.box(x,3.094,z,3.89,2.025,.12,k.ink,.10)
 k.box(x,3.094,z+.05,3.79,1.914,.087,k.steel,.078)
 k.plate(x,3.094,z+.097,3.667,1.787,analogFace,'el:multimeter')
 const angle=rad(-58+116*a.f),p=[x,2.33,z+.115]
 k.rod(p,[x+1.443*Math.sin(angle),2.33+1.443*Math.cos(angle),p[2]],.0125,red)
 k.cyl(x,2.33,p[2],.082,.049,navy,'z')
 k.box(x,3.092,z+.139,3.64,1.773,.013,layer('#cbe5f9',.064),.006)
 const modes=['v','i','r'],idx=modes.indexOf(s.mode)
 const change=(start,dx,dy,click)=>{
   const j=modes.indexOf(start.mode)
   const to=click?(j+1)%3:unit(j+dx/.63,0,2)
   return j===to?null:{mode:modes[to]}
 }
 knob(k,x,1.013,z,.50,rad(68*(idx-1)),change)
 for(let i=0;i<3;i++){
   const t=rad(68*(i-1)),cx=x+Math.sin(t)*.99,cy=1.013+.83*Math.cos(t)
   plate(k,cx,cy,z+.016,.78,.192,['10 V','50 mA','Ω × 10'][i],idx===i?blue:navy)
 }
 const zero=(start,dx,dy,click)=>click&&start.mode==='r'&&start.object==='r'?{zero:true}:null
 knob(k,x-1.59,1.51,z,.194,s.zero?.58:-.58,zero,k.blue)
 plate(k,x-1.59,1.07,z+.022,.63,.164,'调零')
 k.hot(k.cyl(x-1.59,1.51,z+.318,.216,.081,layer(blue,.005),'z'),zero,'pointer')
 const aPlus=frontJack(k,x-1.45,.54,z,k.red),aMinus=frontJack(k,x+1.45,.54,z,k.ink)
 base(k,2.28,.03,4.08,2.21,.49)
 const target=['v','i','r'].indexOf(s.object)
 const pick=(start,dx,dy,click)=>click?{object:modes[(modes.indexOf(start.object)+1)%3]}:null
 const left=topJack(k,.91,.511,.17,k.red),right=topJack(k,3.61,.511,.17,k.ink)
 let body
 if(s.object==='v'){
   body=k.cyl(2.26,1.015,0,.423,1.98,k.blue,'x')
   k.cyl(1.68,1.015,0,.427,.65,brass,'x')
   k.cyl(1.232,1.015,0,.145,.159,k.steel,'x')
   k.cyl(3.243,1.015,0,.402,.089,k.steel,'x')
   plate(k,2.26,1.015,.443,1.383,.25,'+    '+F(s.u,1)+' V    −','#ffffff')
   k.rod([1.16,1.015,0],left,.048,k.steel)
   k.rod([3.29,1.015,0],right,.048,k.steel)
 } else {
   body=k.cyl(2.26,1.015,0,.26,1.70,layer(amber,.024),'x')
   ohmic(k,2.26,1.015,0,1.7,.255)
   k.rod([1.5,1.015,0],[.91,1.015,0],.042,k.steel)
   k.rod([3.01,1.015,0],[3.61,1.015,0],.042,k.steel)
   k.rod([3.61,1.015,0],right,.04,k.steel)
   if(s.object==='i'){
     k.box(1.04,.828,-.625,.85,.625,.52,k.ink,.07)
     plate(k,1.04,.828,-.353,.74,.24,F(s.u,1)+' V','#d7f7ff')
     cable(k,[.91,1.015,0],[.836,.86,-.34],rubber,[.696,1.086,-.28])
     cable(k,[1.291,.86,-.34],left,red,[1.19,.80,.067])
   } else k.rod([.91,1.015,0],left,.04,k.steel)
 }
 k.hot(body,pick,'pointer')
 k.label(2.26,1.956,.1,['并联测电压','串联测电流','独立电阻'][target],.25,navy,true)
 const warning=s.mode==='r'&&s.object==='r'&&!s.zero?'先调零':'保护断开'
 if(a.issue||!k.hidden)k.label(2.26,2.818,.1,a.issue?warning:F(a.value,1)+' '+a.unit,.31,a.issue?red:green,true)
 for(const [sign,end,begin,color] of [[-1,left,aPlus,red],[1,right,aMinus,rubber]]){
   const tip=[end[0]+sign*.35,1.537,.982]
   k.rod(end,tip,.027,k.steel)
   const grip=[end[0]+sign*.17,1.181,.568]
   k.hot(k.rod(grip,tip,.094,color),pick,'pointer')
   cable(k,begin,tip,color,[begin[0]+.464,.255,1.26],[(begin[0]+tip[0])*.55,.114,sign<0?2.073:1.661],[tip[0]+sign*.3,.774,1.54])
 }
}
function cell(k,s){
 const a=source(s)
 const A=instrument(k,-3.24,-.9,'电流表',F(a.i,3)+' A')
 const V=instrument(k,3.24,-.9,'路端电压',F(a.u,3)+' V')
 moduleCase(k,0,-.89,3.16,2.19,1.08)
 const f=-.319
 plate(k,0,2.035,f+.016,2.48,.221,'可调负载')
 for(let i=0;i<=10;i++){
   const yaw=rad((i-5)*22)
   k.rod([.745*Math.sin(yaw),1+.745*Math.cos(yaw),f+.034],[.806*Math.sin(yaw),1+.806*Math.cos(yaw),f+.034],.013,navy)
 }
 knob(k,0,1,f,.641,rad((s.load-6)*22),(start,dx)=>({load:unit(start.load+dx*3,1,11,.1)}))
 plate(k,-1.04,.978,f+.014,.51,.21,'1 Ω')
 plate(k,1.059,.978,f+.014,.61,.21,'11 Ω')
 const P=frontJack(k,-1.174,.456,f,k.red),N=frontJack(k,1.174,.456,f,k.ink)
 base(k,0,1.353,4.163,1.233)
 k.cyl(0,.785,1.362,.427,2.28,k.blue,'x')
 k.cyl(-.824,.785,1.362,.431,.627,brass,'x')
 k.cyl(-1.206,.785,1.362,.15,.135,k.steel,'x')
 k.cyl(1.16,.785,1.362,.411,.046,k.steel,'x')
 plate(k,0,.79,1.806,1.896,.24,'+  '+F(s.e,1)+' V        −','#ffffff')
 for(const i of [-1,1])k.box(i*1.294,.664,1.362,.139,.74,.58,k.steel,.045)
 k.rod([1.149,.785,1.362],[1.273,.785,1.362],.103,k.steel)
 const pos=topJack(k,-1.72,.303,1.362,k.red),neg=topJack(k,1.72,.303,1.362,k.ink)
 for(const p of [pos,neg])k.rod(p,[Math.sign(p[0])*1.297,.563,1.362],.052,k.steel)
 cable(k,pos,A[0],red,[-2.62,.32,1.87],[-3.84,.27,.895])
 cable(k,A[1],P,rubber,[-2.24,.255,.37],[-1.583,.238,.31])
 cable(k,N,neg,rubber,[1.33,.326,.44],[1.711,.414,.835])
 cable(k,V[0],pos,red,[2.13,.42,.495],[1.061,.25,.524],[-1.628,.24,.563])
 cable(k,V[1],neg,rubber,[3.799,.237,.927],[2.682,.324,1.644])
}
function magneticFlux(k,s){
 const a=rad(s.a),r=Math.sqrt(s.area/50)*1.776,y=2.533
 const tilt=(start,dx,dy)=>({a:unit(start.a+(dx-dy)*40,0,180)})
 const poleX=3.498
 for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++){
   const x=1.331*j,z=i*1.35
   k.arrow([x,.495,z],[x,4.508,z],j===0&&i===0?blue:fieldColor,.015+s.b*.015)
 }
 for(const off of [-.084,0,.084]){
   const x=off*Math.sin(a),Y=y+off*Math.cos(a)
   const rim=k.ring(x,Y,0,r,.051,copper)
   rim.rotation.x=-pi/2;rim.rotation.y=a
   k.hot(rim,tilt)
 }
 base(k,0,-2.079,1.691,.766)
 k.cyl(0,1.436,-2.079,.065,2.173,k.steel)
 k.cyl(0,y,-2.079,.172,.449,navy,'z')
 k.rod([0,y,-2.184],[0,y,1.912],.044,k.steel)
 k.hot(k.cyl(0,y,1.925,.197,.276,k.blue,'z'),tilt)
 const dir=[1.991*Math.sin(a),y+1.991*Math.cos(a),0]
 k.arrow([0,y,0],dir,red,.052)
 k.hot(k.ball(...dir,.179,layer(red,.117)),tilt)
 k.label(dir[0]+.322,dir[1],.11,'n',.27,red,true)
 k.line(path(33,f=>[.697*Math.sin(a*f),y+.697*Math.cos(a*f),.069]),red)
 k.label(-poleX,4.209,0,'B',.315,blue,true)
 k.label(poleX,3.148,0,s.a+'°',.316,red,true)
 if(!k.hidden)k.label(poleX,2.451,0,F(flux(s),3)+' mWb',.249,navy,true)
}
function force(k,s){
 const y=2.473,a=rad(s.a),h=s.l*.039,c=Math.cos(a),d=Math.sin(a)
 const axis=(p,z=0)=>[p*c,y+p*d,z]
 for(const i of [-1,1]){
   base(k,3.707*i,0,1.611,2.321)
   k.box(3.715*i,.734,0,1.191,.847,1.555,k.ink,.082)
   k.box(3.707*i,y,0,1.15,3.056,1.996,i<0?k.red:k.blue,.13)
   plate(k,3.707*i,y,1.004,.77,.727,i<0?'N':'S','white')
   k.box(3.163*i,y,0,.138,2.854,1.895,k.steel,.057)
 }
 for(const j of [-1,0,1])for(const z of [-.695,.695])k.arrow([-3.086,y+j*1.062,z],[3.086,y+j*1.062,z],fieldColor,.014+s.b*.026)
 const rotate=(start,dx,dy)=>({a:unit(start.a+(dy-dx)*45,0,180,5)})
 k.hot(k.rod(axis(-h),axis(h),.094,copper),rotate)
 for(const i of [-1,1])k.hot(k.ball(...axis(h*i),.147,i*s.i<0?k.red:k.ink),rotate)
 if(s.i!==0){
   const len=h*.85*Math.sign(s.i)
   k.arrow(axis(-len,.177),axis(len,.177),red,.036)
   k.label(len*c-.247*d,y+len*d+.247*c,.237,'I',.223,red,true)
 }
 const f=ampere(s)
 if(Math.abs(f)>1e-7){
   const l=Math.sign(f)*(.908+Math.min(1.08,Math.sqrt(Math.abs(f))))
   k.arrow([0,y,0],[0,y,l],green,.067)
   k.label(.192,y+.056,l+.093*Math.sign(l),'F',.254,green,true)
 }
 if(!k.hidden)k.label(.12,.398,1.097,Math.abs(f)>1e-7?'安培力  '+F(Math.abs(f),3)+' N':'安培力为零',.232,green,true)
}
function axialField(k,s,x,y,w,h){
 for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++){
   const X=x+j*w/4,Y=y+i*h/2,z=s.out?.672:-.672
   k.arrow([X,Y,-z],[X,Y,z],fieldColor,.018)
 }
}
function particle(k,s){
 const {r,period,ccw}=orbit(s),a=s.t/period*2*pi,d=ccw?1:-1,R=r*.263,y=2.391
 axialField(k,s,0,y,6.904,3.171)
 k.ring(0,y,0,R,.018,layer('#6ca9dc',.68))
 const at=f=>[R*Math.sin(f),y-d*R*Math.cos(f),0]
 if(a>.012)k.line(path(85,t=>at(t*a)),blue)
 const p=at(a)
 k.line([[0,y,0],p],gray,.067)
 k.ball(0,y,0,.04,k.ink)
 k.ball(...p,.141,s.q>0?k.red:k.blue)
 k.hot(k.ball(...p,.273,layer(blue,.021)),(start,dx,dy,click)=>{
   if(click)return {play:!start.play,t:start.t>=orbit(start).period?0:start.t}
   const angle=start.t/orbit(start).period*2*pi
   return {v:unit(start.v+(dx*Math.sin(angle)-dy*d*Math.cos(angle))*start.v/R,2,7,.5)}
 })
 k.label(p[0],p[1],.168,s.q>0?'+':'−',.174,'#ffffff')
 const len=.426+.086*s.v
 k.arrow(p,[p[0]+len*Math.cos(a),p[1]+len*d*Math.sin(a),0],green,.037)
 const f=Math.min(.875,R*.92)
 k.arrow(p,[p[0]-f*Math.sin(a),p[1]+f*d*Math.cos(a),0],red,.036)
 k.label(-3.467,4.552,0,s.out?'磁场向外':'磁场向里',.223,blue,true)
 k.label(3.58,2.871,.086,'速度 v',.235,green,true)
 k.label(3.58,2.166,.086,'洛伦兹力 F',.235,red,true)
}

function galvanometer(k,x,z,sign){
 moduleCase(k,x,z,1.91,2.06,1.13)
 const front=z+.6
 k.box(x,1.42,front,1.666,1.18,.085,k.ink,.085)
 k.plate(x,1.42,front+.045,1.532,1.061,(c,W,H)=>{
   c.fillStyle='#fffef4';c.fillRect(0,0,W,H)
   const p=(a,r)=>[W*.5+H*r*Math.sin(a),H*(.859-r*Math.cos(a))]
   for(let i=-10;i<=10;i++){
     const a=i*.107
     line(c,...p(a,.664),...p(a,i%5?.61:.55),navy,H/123)
     if(i%10===0)str(c,...p(a,.761),i===0?'0':i<0?'−':'+',H*.125)
   }
   str(c,W*.5,H*.539,'G',H*.17)
 },'el:galvanometer')
 k.rod([x,.997,front+.078],[x+.522*Math.sin(sign*.71),.997+.677*Math.cos(sign*.71),front+.078],.014,red)
 k.cyl(x,1.002,front+.085,.055,.052,k.ink,'z')
 return [frontJack(k,x-.492,.472,front,k.red),frontJack(k,x+.492,.472,front,k.ink)]
}
function lenzRig(k,s){
 const a=lenz(s),x=-.341-s.gap*.38,y=1.673
 base(k,-1.414,0,6.815,1.94)
 for(const z of [-.431,.431])k.cyl(-2.56,.382,z,.058,4.331,k.steel,'x')
 const move=(start,dx,dy,click)=>{
   if(click)return {speed:0}
   const gap=unit(start.gap-dx/.38,1,6)
   return gap===start.gap?null:{gap,speed:Math.sign(start.gap-gap)}
 }
 k.hot(k.box(x-1.051,.526,0,1.784,.233,1.265,k.ink,.075),move)
 for(const sign of [-1,1]){
   const north=sign>0?s.north:!s.north
   const at=x-1.041+sign*.519
   k.hot(k.box(at,y,0,1.043,.83,.864,north?k.red:k.blue,.049),move)
   k.cyl(at,.941,0,.111,.713,k.steel)
   plate(k,at,y,.437,.448,.463,north?'N':'S','#ffffff')
 }
 const tail=x-1.045
 if(s.speed)k.arrow([tail-s.speed*.573,2.58,0],[tail+s.speed*.573,2.58,0],green,.039)
 k.label(tail,2.983,0,s.speed>0?'靠近':s.speed<0?'远离':'静止',.25,green,true)
 const endA=[x+.024,y,0],endB=[-.336,y,0]
 k.arrow(s.north?endA:endB,s.north?endB:endA,blue,.035)
 inductor(k,.832,y,0,.772,2.221,21)
 for(const X of [.14,1.48])k.box(X,.682,0,.251,.797,.934,k.ink,.056)
 if(a.sign){
   const f=a.sign
   k.arrow([-.23,y-f*.462,.786],[-.23,y+f*.462,.786],red,.054)
   k.label(-.188,y+1.085,0,a.pole+' 极',.222,f>0?red:blue,true)
 }
 const [p,n]=galvanometer(k,3.414,-.087,a.sign)
 cable(k,[.047,1.095,.488],p,red,[.251,.479,1.182],[1.91,.121,1.271],[2.832,.225,1.041])
 cable(k,[1.639,1.094,.488],n,rubber,[1.995,.478,1.033],[3.011,.085,1.386],[3.998,.241,.958])
 k.label(.83,.492,1.218,'从磁铁看 · '+a.direction,.233,navy,true)
}
function slidingRod(k,s){
 const a=induction(s),x=.594+(s.t-.5)*s.v*1.459,y=2.193,h=1.378*s.l,top=y+h,bottom=y-h
 base(k,.073,-.222,9.035,1.737)
 for(const side of [-1,1]){
   const X=.187+side*3.71
   k.cyl(X,(top+.307)/2,-.44,.071,top-.307,k.ink)
   k.cyl(X,.473,-.44,.193,.312,k.steel)
   for(const Y of [top,bottom]){
     k.cyl(X,Y,-.227,.077,.461,navy,'z')
     k.ball(X,Y,0,.106,k.steel)
   }
 }
 for(const Y of [top,bottom]){
   k.rod([-2.339,Y,0],[4.085,Y,0],.072,k.steel)
   if(Y===bottom)k.rod([-3.528,Y,0],[-2.332,Y,0],.064,k.steel)
 }
 k.rod([-3.528,bottom,0],[-3.528,top,0],.043,brass)
 ohmic(k,-3.528,y,0,.815,.151,'y')
 k.label(-4.103,y,.14,s.r+' Ω',.197,navy,true)
 const leverEnd=[-2.338,top+(s.closed?0:.465),0]
 k.ball(-2.338,top,0,.095,brass)
 const toggle=(start,dx,dy,click)=>click?{closed:!start.closed}:null
 k.hot(k.rod([-3.528,top,0],leverEnd,.067,copper),toggle,'pointer')
 k.hot(k.box(...leverEnd,.271,.231,.292,k.blue,.057),toggle,'pointer')
 for(let i=0;i<5;i++)for(const j of [-1,1]){
   const px=-1.677+i*1.296,py=y+j*.46*h,z=s.out?.574:-.574
   k.arrow([px,py,-z],[px,py,z],fieldColor,.016+s.b*.011)
 }
 const handle=(start,dx,dy,click)=>{
  if(click)return {t:start.t>=1?0:start.t,play:!start.play}
  if(start.v)return {t:unit(start.t+dx/(start.v*1.459),0,1,.001),play:false}
  return null
 }
 k.hot(k.rod([x,bottom-.224,.166],[x,top+.224,.166],.114,copper),handle)
 for(const Y of [top,bottom])k.hot(k.cyl(x,Y,.164,.139,.219,k.steel),handle)
 if(a.emf){
   k.label(x,top+.414,.172,a.emf>0?'+':'−',.246,red,true)
   k.label(x,bottom-.225,.719,a.emf>0?'−':'+',.246,red,true)
 }
 if(a.current){
   const len=.66*h*Math.sign(a.current)
   k.arrow([x,y-len,.399],[x,y+len,.399],red,.041)
 }
 if(s.v){
   const v=Math.sign(s.v)*(.474+.152*Math.abs(s.v))
   k.arrow([x,y,.479],[x+v,y,.479],blue,.041)
   k.label(x+v,y+.224,.479,'v',.22,blue,true)
 }
}
function transformerRig(k,s){
 const a=transformer(s),y=2.149
 base(k,0,0,4.948,2.045)
 for(let i=0;i<10;i++){
   const z=(i-4.5)*.08,mat=i%2?k.steel:gray
   for(const side of [-1,1]){
     k.box(side*1.519,y,z,.789,2.195,.078,mat,.014)
     k.box(0,y+side*1.473,z,3.826,.746,.078,mat,.014)
   }
 }
 k.line([[-1.526,y-1.473,.417],[-1.526,y+1.473,.417],[1.526,y+1.473,.417],[1.526,y-1.473,.417],[-1.526,y-1.473,.417]],blue,.086)
 for(const sign of [-1,1]){
   const x=sign*1.519,n=(sign<0?s.n1:s.n2)/20
   const alter=(start,dx,dy)=>{
    const key=sign<0?'n1':'n2'
    return {[key]:unit(start[key]+dy*100,100,400,20)}
   }
   const coil=k.cyl(x,y,0,.611,2.088,rubber)
   k.hot(coil,alter,'ns-resize')
   for(const d of [-1,1]){
     k.cyl(x,y+d*.994,0,.804,.107,k.ink)
     k.cyl(x,y+d*1.481,.435,.138,.076,k.steel,'z')
     k.box(x,y+d*1.481,.487,.151,.021,.015,navy).rotation.z=.43
   }
   for(let j=0;j<n;j++){
    const turn=k.ring(x,y-.915+(j+.5)*1.83/n,0,.694,Math.min(.111,.861/n),copper,'y')
    k.hot(turn,alter,'ns-resize')
   }
   const tx=sign*3.66
   const ports=instrument(k,tx,-.069,sign<0?'原线圈 · 50 Hz':'副线圈 · 负载',F(sign<0?s.u:a.u)+' V',2.064)
   const near=sign<0?1:0,far=1-near
   cable(k,ports[far],[x+sign*.704,y+.874,.073],red,[tx+sign*.605,.523,1.284],[x+sign*1.097,1.27,1.04],[x+sign*1.061,2.84,.524])
   cable(k,ports[near],[x+sign*.704,y-.877,.093],rubber,[x+sign*1.199,.243,1.057],[x+sign*.898,.634,.573])
   k.label(x,4.28,0,n*20+' 匝',.257,navy,true)
 }
 k.label(0,y,.152,'磁通 Φ',.197,blue,true)
}
function oscillating(k,s){
 const a=oscillation(s),u=a.u/s.u,current=a.i,frac=Math.sqrt(a.wm/(a.we+a.wm))
 const x=-2.563,y=1.995,b=2.099
 base(k,0,0,8.91,2.733)
 capacitor(k,x,y,0,u)
 k.playable(k.cyl(x,y,0,1.018,.993,layer('#89d1fc',.012)))
 k.cyl(x,.935,0,.115,1.246,k.steel)
 k.cyl(x,.43,0,.524,.22,k.ink)
 inductor(k,b,y,0,.748,2.619,21)
 for(const X of [1.244,2.952])k.box(X,.772,0,.214,1.041,.898,k.ink,.042)
 k.playable(k.cyl(b,y,0,.855,2.796,layer(copper.color,.018),'x'))
 cable(k,[x,y+.45,0],[.842,y+.695,.073],red,[x,3.34,0],[-1.936,3.673,0],[.507,3.676,0])
 cable(k,[x,y-.45,0],[3.361,y-.677,.024],rubber,[x,.736,.262],[-1.314,.566,.401],[3.328,.546,.424],[3.862,.921,.346])
 if(Math.abs(current)>.00001){
   const l=Math.sign(current)*(.317+.465*frac)
   k.arrow([-.743-l,3.785,0],[-.743+l,3.785,0],green,.044)
 }
 if(frac>.02){
   const pts=path(58,f=>[b+1.799*Math.cos(2*pi*f),y+(.805+.549*frac)*Math.sin(2*pi*f),0])
   k.line(pts,blue)
   k.line(pts.map(([px,py])=>[px,y,py-y]),blue)
 }
 for(const [x0,v,name,color] of [[x,a.we,'电场能',blue],[b,a.wm,'磁场能',red]]){
   const n=v/(a.we+a.wm)
   k.label(x0,.715,1.203,k.hidden?name:name+'  '+F(n*100,0)+'%',.215,color,true)
   k.box(x0,.369,1.269,2.511,.068,.107,navy,.026)
   if(n>.001)k.box(x0-1.25+n*1.25,.425,1.269,2.5*n,.068,.109,color)
 }
}
function photosensor(k,s){
 const a=detector(s),x=-3.091,y=2.065,L=3.125
 for(const X of [x,L]){
   base(k,X,0,2.59,1.89)
   k.cyl(X,.387,0,.795,.156,k.ink)
 }
 k.cyl(x,.842,0,.139,.784,k.steel)
 k.cyl(x,y,0,1.064,.395,k.ink,'z')
 k.cyl(x,y,.201,.985,.095,brass,'z')
 k.cyl(x,y,.26,.91,.057,{color:'#f4deb9'},'z')
 const drag=(start,dx,dy)=>({lux:unit(start.lux+dy*360,0,1000)})
 const pts=[[x,y+.905,.301]]
 for(let i=-4;i<=4;i++){
   const len=Math.sqrt(.787**2-(i*.171)**2),dir=i%2?1:-1
   pts.push([x-len*dir,y-i*.171,.304],[x+len*dir,y-i*.171,.304])
 }
 pts.push([x,y-.906,.301])
 for(let i=1;i<pts.length;i++)k.rod(pts[i-1],pts[i],.039,'#9a4c31')
 k.hot(k.cyl(x,y,.347,.961,.071,layer('#fbdb94',.033+.32*s.lux/1000),'z'),drag,'ns-resize')
 if(s.lux)for(let i=-1;i<=1;i++){
   const off=i*.43
   k.arrow([x+off-.405,3.304+Math.sqrt(s.lux/1000),.943],[x+off,2.589,.482],amber,.015+.038*Math.sqrt(s.lux/1000))
 }
 k.label(x,1.007,.713,s.lux+' lx',.228,navy,true)
 moduleCase(k,0,-.167,2.72,2.617,1.023)
 plate(k,0,2.418,.381,2.192,.266,'光控比较器')
 readout(k,0,1.89,.397,2.039,F(a.u,3)+' V')
 knob(k,0,.893,.409,.409,rad((s.threshold-2.5)*53),(start,dx)=>({threshold:unit(start.threshold+dx*1.24,.5,4.5,.05)}),k.blue)
 for(const sign of [-1,1]){
   const p=frontJack(k,.993*sign,.646,.382,sign<0?k.red:k.ink)
   const q=topJack(k,sign*2.101,.299,.547,sign<0?k.red:k.ink)
   cable(k,p,q,sign<0?red:rubber,[1.313*sign,.276,.974],[1.886*sign,.193,1.096])
 }
 const voltage=F(s.threshold)+' V'
 k.label(0,.255,.619,voltage,.176,navy,true)
 k.cyl(L,.678,0,.46,.453,ceramic)
 for(let i=0;i<6;i++)k.cyl(L,.918+.074*i,0,.342+.018*(i%2),.081,k.steel)
 k.cyl(L,1.496,0,.311,.449,k.glass)
 k.ball(L,2.26,0,.857,layer(a.lit?'#ffb729':'#87bcef',a.lit?.38:.19))
 for(const i of [-1,1])k.rod([L+i*.103,1.246,0],[L+i*.31,2.243,0],.019,k.ink)
 k.tube(path(81,t=>[L+.62*(t-.5),2.243+.048*Math.sin(14*pi*t),.042*Math.cos(14*pi*t)]),.024,a.lit?'#fff088':'#a2836b')
 if(a.lit){
   k.ball(L,2.26,0,.626,layer('#ffca38',.37))
   k.ball(L,2.26,0,.941,layer('#ffdc6b',.112))
   for(let i=0;i<7;i++){
     const t=rad(i*30)
     k.rod([L+1.019*Math.cos(t),2.26+1.019*Math.sin(t),0],[L+1.245*Math.cos(t),2.26+1.245*Math.sin(t),0],.021,amber)
   }
 }
 k.label(L,.68,.84,a.lit?'已点亮':'已熄灭',.222,a.lit?'#c37e08':navy,true)
}
export default {
 E01:setup('拖动绿色探针 P 测量场强，左右拖动电荷调节间距',charges,{pitch:9,yaw:-11}),
 E02:setup('点击平行板电容器播放或暂停，点击蓝色开关切换充放电',charging,{pitch:22,yaw:-11,center:[0,1.26,0],height:4.12}),
 E03:setup('拖动右侧黑色接线夹调节长度，前侧刻度单位为厘米',wireBench,{pitch:31,yaw:-7,center:[0,1.034,0],height:4.58}),
 E04:setup('点击或拖动大旋钮切换挡位，点击右侧元件切换测量位置',multimeter,{pitch:10,yaw:-8,center:[0,2,.23],height:4.96,
   detail:'拆解电表',drawDetail:meterDetail,detailHint:'点击电路板元件切换挡位和测点，点击蓝色小旋钮调零'}),
 E05:setup('左右拖动中间的负载旋钮，对比电流和路端电压',cell,{pitch:23,yaw:-9,center:[0,1.019,.13],height:4.27}),
 E06:setup('拖动铜环或蓝色旋钮，改变面法线与磁场的夹角',magneticFlux,{pitch:17,yaw:-22,height:5.16}),
 E07:setup('拖动导线改变夹角，绿色箭头表示安培力方向',force,{pitch:19,yaw:-22,center:[0,2.09,0],height:5.57}),
 E08:setup('点击带电粒子播放或暂停，拖动粒子改变轨道半径',particle,{pitch:17,yaw:-20}),
 E09:setup('左右拖动磁铁，点击磁铁可将运动状态设为静止',lenzRig,{pitch:17,yaw:-21,center:[0,1.497,0],height:4.19}),
 E10:setup('拖动导体棒调节进度，点击棒播放，点击蓝色开关通断',slidingRod,{pitch:18,yaw:-13,center:[0,2.133,0],height:5.07}),
 E11:setup('上下拖动两侧铜线圈，改变原、副线圈匝数',transformerRig,{pitch:16,yaw:-14,center:[0,2.208,0],height:5.19,
   detail:'拆解变压器',drawDetail:transformerDetail,detailHint:'上下拖动线圈调节匝数，每圈铜线代表 20 匝，读数按装配后计算'}),
 E12:setup('点击电容器或线圈播放，比较电场能与磁场能',oscillating,{pitch:18,yaw:-13,center:[0,1.954,0],height:4.93}),
 E13:setup('上下拖动光敏面调节照度，左右拖动蓝色旋钮调节阈值',photosensor,{pitch:14,yaw:-12,center:[0,2,0],height:4.91})
}
