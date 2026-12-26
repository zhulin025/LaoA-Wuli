import {tau,path,clamp,ink,aqua,blue,red,paper,ice,silver,copper,tint,plinth,bolt,print,text,dial,onClick} from './rig-junior-kit.js'

const positions={right:[785,226],left:[155,226],top:[470,77],bottom:[470,405]}
const locate=s=>positions[s.position]||[s.x,s.y]
const unit=.01085,axisY=2.724
const field=(x,y)=>{
 const v=y-226,a=x-633,b=x-307
 const n=Math.max(1,Math.hypot(a,2.3*v))**-3,m=Math.max(1,Math.hypot(b,2.3*v))**-3
 const X=a*n-b*m,Y=v*(n-m),l=Math.hypot(X,Y)||1
 return [X/l,-Y/l]
}
// Match the equivalent-pole model used by the adjacent field diagram. Integrate
// from the perpendicular bisector and mirror the half curve across that plane.
function trace(offset){
 let x=470,y=226+offset
 const half=[]
 for(let i=0;i<294;i++){
  half.push([(x-470)*unit,(226-y)*unit])
  const [dx,dy]=field(x,y),[X,Y]=field(x-2*dx,y+2*dy)
  x-=X*4;y+=Y*4
  if(Math.hypot(x-633,y-226)<5)break
 }
 return [...half.slice(1).reverse().map(([x,y])=>[-x,y]),...half]
}
const paths=[103,152,204].map(trace)
function dragNeedle(s,dx,dy){
 const [u,v]=locate(s)
 let x=clamp(Math.round(u+dx/unit),70,870),y=clamp(Math.round(v-dy/unit),70,409)
 if(x>207&&x<733&&y>90&&y<363){
  const d=Math.min(x-207,733-x,y-90,363-y)
  if(d===x-207)x=207
  else if(d===733-x)x=733
  else if(d===y-90)y=90
  else y=363
 }
 if(y>360&&Math.min(Math.abs(x-337),Math.abs(x-603))<74)x=x<337?263:x<470?411:x<603?529:677
 return {position:'free',x,y}
}
function post(k,x,y,z,col){
 k.cyl(x,y+.091,z,.169,.18,col)
 k.cyl(x,y+.211,z,.121,.089,k.gold)
 k.cyl(x,y+.26,z,.069,.025,k.ink)
}
function solenoid(k,s){
 const y=axisY,R=.796
 const handedness=s.winding==='down'?1:-1,current=s.current==='off'?0:s.current==='forward'?1:-1,sign=handedness*current
 const b=plinth(k,0,-.236,5.072,1.886,.201)
 const reverse=a=>({current:a.current==='forward'?'reverse':'forward'})
 for(const dir of [-1,1]){
  k.box(1.578*dir,(b+y-.76)/2,-.238,.531,y-.76-b,.472,k.ink,.061)
  k.box(1.578*dir,y-.79,-.053,.639,.242,1.042,silver,.092)
  const x=1.974*dir
  k.cyl(x,y,0,R+.101,.128,ice,'x')
  k.ring(x+dir*.073,y,0,R-.084,.073,k.steel,'x')
  post(k,1.446*dir,b,.428,current*dir<0?k.red:k.ink)
  if(sign&&s.poles&&!k.hidden)k.label(dir*2.34,y+.121,.247,sign===dir?'N':'S',.318,sign===dir?red:blue,true)
 }
 const core=k.cyl(0,y,0,R-.051,3.864,tint('#bcdbe6',.47),'x')
 onClick(k,core,reverse)
 const wire=path(288,f=>{
  const a=f*12*tau*handedness
  return [3.799*(f-.5),y-R*Math.sin(a),R*Math.cos(a)]
 })
 onClick(k,k.tube(wire,.071,copper),reverse)
 for(const dir of [-1,1]){
  const x=dir*1.8995,c=current*dir<0?k.red:k.ink
  k.tube([[x,y,R],[x+dir*.091,y-.49,R+.131],[x,y-1.196,R+.138],[dir*1.448,b+.596,.595],[dir*1.446,b+.239,.428]],.043,c)
  if(current){
   const y0=y-1.17,v=current*dir
   k.arrow([x,y0+v*.267,R+.193],[x,y0-v*.224,R+.193],c,.028)
  }
 }
 if(sign){
  k.arrow([-.67*sign,y,0],[.67*sign,y,0],blue,.036)
  // The current on the front side runs downward for an N pole on the right.
  for(const x of [-.951,.951])k.arrow([x-.019*current,y+.242*sign,R+.099],[x+.019*current,y-.242*sign,R+.099],paper,.024)
  if(s.lines)for(const [i,pts] of paths.entries()){
   for(const angle of i===1?[0,Math.PI,Math.PI/2,Math.PI*1.5]:[0,Math.PI]){
    const curve=pts.map(([x,b])=>[x,y+b*Math.cos(angle),b*Math.sin(angle)])
    k.line(curve,'#4090d4')
    const m=(curve.length-1)/2
    k.arrow(curve[m+4*sign],curve[m-4*sign],blue,.021)
    if(i===2)for(const a of [-1,1]){
     const j=Math.round(m*(1+a*.553))
     k.arrow(curve[j+3*sign],curve[j-3*sign],blue,.019)
    }
   }
  }
 }
 const [U,V]=locate(s),cx=(U-470)*unit,cy=y+(226-V)*unit,z=.325
 const comp=o=>k.hot(o,dragNeedle)
 comp(k.cyl(cx,cy,z,.552,.143,k.steel,'z'))
 comp(k.cyl(cx,cy,z+.083,.504,.045,paper,'z'))
 comp(k.ring(cx,cy,z+.109,.492,.031,k.gold))
 if(sign){
  let [vx,vy]=field(U,V)
  vx*=sign;vy*=sign
  const q=a=>[cx+a*vx,cy+a*vy,z+.154]
  comp(k.arrow(q(0),q(.46),k.red,.063))
  comp(k.arrow(q(0),q(-.46),k.blue,.063))
  bolt(k,cx,cy,z+.226,.076)
  if(!k.hidden)k.label(cx+.291*vx-.133*vy,cy+.291*vy+.133*vx,z+.228,'N',.168,red)
 }else k.label(cx,cy,z+.143,'不定',.189,ink)
}
function meter(k,x,sign,speed){
 const y=2.15
 plinth(k,x,0,3.045,1.587,.203)
 k.box(x,1.799,0,3.043,3.086,1.173,k.ink,.216)
 k.box(x,1.851,.551,2.883,2.853,.181,ice,.142)
 k.box(x,2.194,.659,2.662,1.895,.064,paper,.031)
 print(k,x,y,.697,2.621,1.807,'galvanometer',(c,w,h)=>{
  dial(c,w/2,h*.861,237,-.9,.9,20,2,i=>i===10?'0':'')
  text(c,'灵敏电流计',w/2,34,34)
  text(c,'−',65,h*.576,43,blue);text(c,'+',w-65,h*.576,40,red)
  text(c,'G',w*.5,h*.592,34)
 })
 const theta=sign*speed*.18
 k.rod([x,1.496,.722],[x+1.127*Math.sin(theta),1.496+1.127*Math.cos(theta),.722],.018,k.red)
 bolt(k,x,1.496,.746,.1)
 for(const d of [-1,1]){
  k.cyl(x+.886*d,.876,.721,.179,.173,d<0?k.ink:k.red,'z')
  k.cyl(x+.886*d,.876,.845,.091,.156,k.gold,'z')
 }
}
function induction(k,s){
 const vertical=['up','down'].includes(s.motion)
 const moving=s.motion!=='still',dir=!moving?0:['right','up'].includes(s.motion)?1:-1
 const sign=!s.closed||vertical?0:(s.flipped?-dir:dir)
 const y=2.483,mx=2.128,L=.131,R=4.144,r=1.038
 const phase=((k.time*s.speed/11.2+.5)%1)-.5
 const x=mx+(vertical?0:dir*phase*3.68),q=y+(vertical?dir*phase*2.301:0)
 meter(k,-3.046,sign,s.speed)
 const base=plinth(k,mx,-.04,4.567,2.579,.18)
 const flip=a=>({flipped:!a.flipped})
 const pause=a=>moving?{paused:!a.paused}:null
 k.box(mx,y,-1.171,3.326,3.87,.286,k.ink,.095)
 for(const d of [-1,1]){
  const north=d===(s.flipped?-1:1),Y=y+d*1.712
  const pole=k.box(mx,Y,-.076,4.122,.639,1.813,north?k.red:k.blue,.075)
  onClick(k,pole,flip)
  onClick(k,k.label(mx,Y,.856,north?'N':'S',.318,paper),flip)
  k.box(mx,Y+d*.339,-.176,4.169,.103,2.12,k.ink,.042)
 }
 k.box(mx,(base+.43)/2,-.122,3.649,.43-base,1.998,silver,.037)
 if(s.arrows)for(const px of [.585,1.552,2.624,3.591]){
  const signB=s.flipped?-1:1
  k.arrow([px,y+1.132*signB,-.651],[px,y-1.132*signB,-.651],'#42a6f4',.022)
 }
 // Current in the back (A) rail reaches the meter's positive terminal first
 // when v points to the right and B down. B is the front of the sliding rod.
 for(const d of [-1,1]){
  const Z=d*r
  if(vertical){
   k.rod([mx,y-1.275,Z],[mx,y+1.275,Z],.042,silver)
   k.rod([L,y-1.275,Z],[mx,y-1.275,Z],.04,k.steel)
  }else k.rod([L,y,Z],[R,y,Z],.046,k.steel)
  k.ball(vertical?mx:R,y+(vertical?1.275:0),Z,.071,k.ink)
 }
 k.tube([[L,y-(vertical?1.275:0),-r],[-.569,1.489,-1.041],[-1.077,.723,-.756],[-1.126,.398,.678],[-1.633,.506,1.082],[-2.16,.876,.921]],.039,k.red)
 k.tube([[L,y-(vertical?1.275:0),r],[-.121,1.507,r],[-.16,.784,r]],.042,k.ink)
 k.tube([[-1.021,.784,r],[-1.321,.277,1.458],[-3.038,.147,1.391],[-3.875,.312,1.17],[-3.932,.876,.921]],.041,k.ink)
 k.box(-.597,.495,r,1.238,.268,.766,k.ink,.056)
 for(const X of [-1.021,-.16])k.cyl(X,.688,r,.117,.214,k.gold)
 const toggle=a=>({closed:!a.closed})
 const angle=s.closed?0:.82
 const handle=[-1.021+.894*Math.cos(angle),.803+.894*Math.sin(angle),r]
 onClick(k,k.rod([-1.021,.803,r],handle,.068,k.gold),toggle)
 onClick(k,k.ball(...handle,.128,k.red),toggle)
 onClick(k,k.label(-.597,.538,r+.418,s.closed?'闭合':'断开',.151,paper),toggle)
 onClick(k,k.cyl(x,q,0,.105,2.464,copper,'z'),pause)
 for(const d of [-1,1]){
  onClick(k,k.cyl(x,q,d*r,.143,.198,k.steel,'z'),pause)
  k.label(x-.19,vertical?q+(q>=y?-.28:.26):q+.253,d*r,d===1?'B':'A',.148,ink,true)
 }
 if(sign&&s.arrows)k.arrow([x,q+.153,.742*sign],[x,q+.153,-.742*sign],aqua,.034)
 if(moving&&s.arrows){
  const a=vertical?-.372:0,b=vertical?0:.451
  k.arrow([x+a-(vertical?0:.316*dir),q+b-(vertical?.316*dir:0),.819],[x+a+(vertical?0:.316*dir),q+b+(vertical?.316*dir:0),.819],aqua,.032)
 }
}
export default {
 '4.2.9':{draw:solenoid,detail:'拆解线圈',detailHint:'点击绕组反接电源，点击右下角的绕向标记改变绕法',drawDetail:solenoidParts,span:10.42,height:5.977,center:[0,2.619,0],pitch:12,yaw:-19,hint:'拖动小磁针探测磁场，点击线圈反接电源'},
 '4.2.10':{draw:induction,animate:s=>s.motion!=='still'&&!s.paused,span:10.697,height:5.998,center:[-.033,2.244,0],pitch:13,yaw:-23,
  hint:'点击开关通断电路，点击磁极换向，点击铜棒暂停或继续'}
}

function solenoidParts(k,s){
 const y=2.984,R=.811,len=3.797
 const hand=s.winding==='down'?1:-1,current=s.current==='off'?0:s.current==='forward'?1:-1,sign=hand*current
 const reverse=a=>({current:a.current==='forward'?'reverse':'forward'})
 const wind=a=>({winding:a.winding==='down'?'up':'down'})
 const power=a=>({current:a.current==='off'?'forward':'off'})
 const label=(x,y,z,name,color=ink,size=.203)=>{const m=k.label(x,y,z,name,size,color,true);m.visible=k.open>.77;return m}
 const mark='#879db6'
 // Pull the two insulating former halves outward. They are hollow sleeves,
 // not a solid iron core. The assembled bore and the helix share the x axis.
 for(const side of [-1,1]){
  k.part(side<0?'左骨架':'右骨架',side<0?'绝缘骨架托住绕组，中央保持中空。':'端板限制线圈位置，防止导线滑落。',[side*(len*.25-3.379),0,0],()=>{
   const X=3.379*side,flange=(Math.abs(X)+len*.25)*side
   const r=.679
   k.shadow(X,.024,-.079,2.481,1.687,.109)
   const N=32
   for(let i=0;i<N;i++){
    const a=tau*i/N
    const segment=k.box(X,y+r*Math.cos(a),r*Math.sin(a),len*.5,.088,2*(r+.044)*Math.tan(Math.PI/N),tint('#93c6e0',.479))
    segment.rotation.x=a
   }
   for(const dx of [-1,1])k.ring(X+dx*len*.25,y,0,r,.049,silver,'x')
   k.ring(flange,y,0,.834,.164,ice,'x')
   k.ring(flange+.084*side,y,0,.925,.039,k.steel,'x')
   k.ring(flange+.17*side,y,0,.766,.041,silver,'x')
   for(let i=0;i<6;i++){
    const a=i*tau/6
    k.cyl(flange+.149*side,y+.832*Math.cos(a),.832*Math.sin(a),.046,.058,k.ink,'x')
   }
  })
  const X=3.379*side
  if(k.open>.84)for(const height of [-.682,.682])k.line([[X-side*len*.25,y+height,0],[side*len/2,y+height,0]],mark,.05)
 }
 // Current direction follows the winding on the front of the actual helix.
 k.part('漆包铜线','用右手握住绕组，四指沿电流，大拇指指向北极。',[0,0,0],()=>{
  const point=t=>[len*(t-.5),y-R*Math.sin(hand*tau*12*t),R*Math.cos(hand*tau*12*t)]
  const wire=k.tube(path(360,point),.069,copper)
  onClick(k,wire,reverse)
  k.line([[-1.011,y+.76,.116],[-1.029,4.772,.116]],mark,.063)
  onClick(k,label(-1.063,4.978,.119,'漆包铜线','#995720'),reverse)
  k.line([[-3.479,y+.669,.161],[-3.69,4.229,.191]],mark)
  label(-3.733,4.433,.203,'绝缘骨架')
  k.line([[4.339,y+.903,.184],[4.34,4.381,.19]],mark)
  label(4.283,4.581,.215,'端板')
  if(sign){
   if(s.lines){
    for(const d of [-1,1]){
     const fieldLine=path(64,a=>[2.062*Math.cos(Math.PI*a),y+d*1.312*Math.sin(Math.PI*a),-.026])
     k.line(fieldLine,blue)
     k.arrow(fieldLine[32-2*sign],fieldLine[32+2*sign],blue,.025)
    }
    k.arrow([-1.319*sign,y,0],[1.319*sign,y,0],blue,.036)
   }
   if(s.poles&&!k.hidden)for(const dir of [-1,1]){
    const north=sign===dir
    label(dir*2.16,y,0,north?'N':'S',north?red:blue,.249)
   }
   for(const n of [3,6,9]){
    const head=point((n+current*.055)/12),tail=point((n-current*.055)/12)
    head[2]+=.153;tail[2]+=.153
    k.arrow(tail,head,paper,.031)
   }
  }
 })
 // Binding posts and the two flying leads remain electrically connected.
 const b=.308
 k.part('接线柱与引线','调换接线方向会改变电流方向和螺线管磁极。',[0,0,0],()=>{
  plinth(k,0,-.105,4.749,1.368,.216)
  for(const d of [-1,1]){
   const xx=d*1.59,X=d*len/2
   const input=current*d<0,col=input?k.red:k.ink
   k.cyl(xx,b+.184,.161,.121,.366,k.steel)
   onClick(k,k.cyl(xx,b+.27,.161,.208,.311,col),reverse)
   k.ring(xx,b+.378,.161,.199,.017,k.gold,'y')
   k.cyl(xx,b+.47,.161,.119,.141,k.gold)
   k.cyl(xx,b+.546,.161,.076,.018,ink)
   k.tube([[X,y,R],[X+d*.136,y-.568,R+.106],[X+d*.199,y-1.115,R+.13],[xx,1.207,.552],[xx,b+.489,.161]],.048,col)
   if(current)k.arrow([X+d*.173,1.957+current*d*.213,1.05],[X+d*.173,1.957-current*d*.213,1.05],paper,.023)
   const text=sign?(input?'电流流入':'电流流出'):'接线柱'
   onClick(k,label(xx,1.083,.772,text,input?red:ink,.177),reverse)
  }
 })
 // Detached compass: retain the observation coordinates selected in the controls.
 const [u0,v0]=locate(s)
 k.part('小磁针','静止后，红色北极所指的方向就是当地的磁场方向。',[(u0-470)*unit+3.509,axisY-(v0-226)*unit-1.113,-.488],()=>{
  const [u,v]=locate(s),cx=-3.509,cy=1.113,z=.813
  const observe=o=>k.hot(o,(state,dx,dy,click)=>{
   if(!click)return dragNeedle(state,dx,dy)
   const next={right:'top',top:'left',left:'bottom',bottom:'right',free:'right'}
   return {position:next[state.position]}
  })
  observe(k.cyl(cx,cy,z,.513,.133,k.steel,'z'))
  observe(k.cyl(cx,cy,z+.071,.469,.039,paper,'z'))
  observe(k.ring(cx,cy,z+.096,.476,.026,k.gold))
  if(sign){
   const [vx,vy]=field(u,v)
   const P=r=>[cx+sign*r*vx,cy+sign*r*vy,z+.159]
   observe(k.arrow(P(0),P(.416),k.red,.054))
   observe(k.arrow(P(0),P(-.416),k.blue,.054))
   bolt(k,cx,cy,z+.184,.059)
  }else label(cx,cy,z+.189,'不定',ink,.169)
  const place={left:'左端',right:'右端',bottom:'下方',top:'上方',free:'自选点'}[s.position]
  observe(label(cx,.366,z,'小磁针 · '+place,ink,.179))
 })
 // Operable knife switch on insulating feet between the two binding posts.
 k.part('开关','断开开关后绕组没有电流，磁场消失。',[0,0,0],()=>{
  for(const d of [-1,1]){
   k.cyl(d*.377,b+.127,.165,.124,.247,k.ink)
   k.cyl(d*.377,b+.264,.165,.089,.073,k.gold)
  }
  const handle=current?[.411,b+.297,.165]:[.195,b+.83,.165]
  onClick(k,k.rod([-.377,b+.297,.165],handle,.052,k.gold),power)
  onClick(k,k.ball(...handle,.106,k.red),power)
  onClick(k,label(0,.229,.705,current?'开关 · 闭合':'开关 · 断开',current?ink:blue,.172),power)
 })
 onClick(k,label(3.334,1.331,.336,'接线柱',ink,.199),reverse)
 k.line([[2.918,1.29,.282],[2.394,1.02,.239],[1.778,.71,.185]],mark)
 onClick(k,label(3.327,.707,.322,'绕向 · '+(hand===1?'右下':'右上'),blue,.201),wind)
}
