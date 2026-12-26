import {rad,path,snap,ink,aqua,blue,red,paper,ice,rim,silver,tint,plinth,bolt,print,text,stroke,ticks,sphere,onClick} from './rig-junior-kit.js'

function ray(k,a,b,color,r=.018,alpha=.55){
 const at=t=>a.map((v,i)=>v+(b[i]-v)*t)
 k.rod(a,b,r,color)
 k.arrow(at(alpha-.069),at(alpha+.069),color,r*1.27)
}
function reflection(k,s){
 const y=.362,W=4.015,H=4.046,source=s.reverse?1:-1,a=s.angle*rad
 plinth(k,0,0,8.861,1.951,.149)
 k.box(0,y-.062,0,8.788,.125,1.857,silver,.038)
 k.box(0,y-.005,0,8.748,.018,1.806,'#9edcee',.008)
 const O=[0,y,.034],Q=(sign,r)=>[sign*Math.sin(a)*r,y+Math.cos(a)*r,.034]
 for(const sign of [-1,1]){
  const folded=sign!==source
  const turn=folded?sign*s.fold*rad:0
  // Rotation about the shared vertical edge leaves both the hinge and the
  // reflecting surface fixed. Positive fold turns the screen away from the ray.
  const point=(u,v,w)=>[sign*u*Math.cos(turn)+w*Math.sin(turn),y+v,-sign*u*Math.sin(turn)+w*Math.cos(turn)]
  const sheet=k.box(...point(W/2,H/2,-.042),W,H,.061,folded?'#f1f8ff':paper,.023)
  sheet.rotation.y=turn
  const dial=print(k,...point(W/2,H/2,-.008),W,H,'reflect-'+sign,(c,w,h)=>{
   const x=sign===1?0:w,r=646
   const px=(d,r)=>x+sign*r*Math.sin(d*rad)
   const py=(d,r)=>h-r*Math.cos(d*rad)
   c.strokeStyle='#9bb7cc'
   c.lineWidth=2.6;c.beginPath()
   c.arc(x,h,r,sign===1?-Math.PI/2:-Math.PI,sign===1?0:-Math.PI/2);c.stroke()
   for(let i=0;i<=90;i++){
    const outer=i%10===0?49:i%5===0?32:15
    stroke(c,px(i,r),py(i,r),px(i,r+outer),py(i,r+outer),i%10?1.75:3,ink)
    if(i%10===0&&i&&i<90){
     text(c,i+'°',px(i,r+81),py(i,r+81),29)
     stroke(c,px(i,159),py(i,159),px(i,r-12),py(i,r-12),1.4,'#c5d9e8')
    }
   }
  })
  dial.rotation.y=turn
  const seam=k.rod(point(W-.04,.06,0),point(W-.04,H-.055,0),.042,folded?k.blue:k.steel)
  if(folded){
   for(const m of [sheet,dial,seam])k.hot(m,(o,dx,dy,click)=>({
    fold:click?(o.fold?0:55):snap(o.fold-sign*dx*31+dy*19,0,85,5)
   }))
  }
 }
 k.cyl(0,y+H/2,-.065,.052,H,k.ink)
 for(let i=0;i<3;i++)k.cyl(0,y+.441+1.52*i,-.061,.068,.272,k.steel)
 k.line([[0,y,.034],[0,y+H-.045,.034]],ink,.064)
 if(s.angle>=12)k.label(0,y+H+.192,-.03,'法线',.197,ink,true)
 // Light continues in the original incidence plane even when the card leaves it.
 ray(k,Q(source,3.176),O,red,.021,.436)
 if(!s.angle){
  k.line([O,Q(-source,3.156)],aqua,.065)
  k.arrow(Q(1,.847),Q(1,1.222),aqua,.036)
 }else ray(k,O,Q(-source,3.975),aqua,.02,.473)
 k.ball(...O,.053,k.ink)
 if(s.guide){
  for(const side of [-1,1]){
   const color=side===source?red:aqua
   if(s.angle>3)k.line(path(38,f=>[side*.925*Math.sin(f*a),y+.925*Math.cos(f*a),.052]),color)
   const off=Math.max(.503,1.334*Math.sin(a/2))
   if(!k.hidden)k.label(side*off,y+1.334*Math.cos(a/2),.095,s.angle+'°',.206,color,true)
  }
 }
 const move=(o,dx,dy)=>{
  const angle=o.angle*rad,xx=3.57*Math.sin(angle)+source*dx,yy=3.57*Math.cos(angle)+dy
  return {angle:snap(Math.atan2(xx,yy)/rad,0,80)}
 }
 const L=r=>[source*Math.sin(a)*r,y+Math.cos(a)*r,.166]
 for(const [r1,r2,r,c] of [[3.164,3.263,.084,k.red],[3.232,3.373,.148,k.steel],[3.373,3.924,.169,k.ink],[3.811,3.882,.178,k.red]]){
  k.hot(k.rod(L(r1),L(r2),r,c),move)
 }
 k.hot(k.ball(...L(3.588).map((q,i)=>i===2?.311:q),.079,k.red),move)
 if(s.fold&&s.angle)k.label(-source*2.431,y+.36,.485,'反射光离开纸板',.184,aqua,true)
}
function candle(k,x,y,kind,drag){
 const image=kind==='image',sub=kind==='sub'
 const color=sub?'#55c8bd':image?tint('#ec7d4b',.262):'#f07947'
 function bind(obj){if(drag)k.hot(obj,drag);return obj}
 if(!image){
  bind(k.cyl(x,y-.087,0,.364,.174,k.ink))
  bind(k.cyl(x,y-.008,0,.378,.049,silver))
 }
 bind(k.cyl(x,y+.771,0,.231,1.542,color))
 bind(k.cyl(x,y+1.533,0,.222,.038,image?tint('#ffd0a7',.29):'#ffe7c7'))
 bind(k.rod([x,y+1.528,0],[x,y+1.711,0],.022,image?tint(ink,.357):k.ink))
 if(!sub){
  bind(sphere(k,x,y+1.877,0,.138,.282,.113,image?tint('#ff9736',.34):'#f77827'))
  bind(sphere(k,x,y+1.79,.054,.104,.154,.085,image?tint('#ffb55b',.36):'#ffd34a'))
  bind(sphere(k,x,y+2.079,0,.066,.148,.065,image?tint('#f68434',.29):'#f88c2d'))
  k.ball(x,y+1.889,0,.351,tint('#fbb52e',image?.047:.089))
 }
}
function mirror(k,s){
 const u=.176*s.u,d=.176*s.d,m=plinth(k,0,0,9.288,2.921,.236),y=m+.19
 const move=(key,sign)=>(o,dx)=>({[key]:snap(o[key]+sign*dx/.176,5,22,.5)})
 k.box(0,m+.084,0,.458,.168,2.608,k.ink,.026)
 for(const z of [-1.071,1.071]){
  k.box(0,m+.185,z,.379,.231,.239,silver,.032)
  bolt(k,0,m+.189,z+.117,.061)
 }
 const glass=k.box(0,m+1.877,0,.055,3.474,2.539,tint('#7ec5e8',.29),.015)
 for(const z of [-1.262,1.262])k.cyl(0,m+1.877,z,.025,3.489,rim)
 k.box(0,m+3.614,0,.059,.041,2.535,rim,.008)
 onClick(k,glass,a=>({lines:!a.lines}))
 k.label(0,m+3.973,0,'薄玻璃板',.208,ink,true)
 k.box(0,m+.023,1.148,8.915,.044,.554,paper,.013)
 const ruler=print(k,0,m+.048,1.148,8.829,.549,'mirror-cm',(c,w)=>{
  ticks(c,37.8,2,w-75.6,96,4,i=>Math.abs(i-48)/2,1,38,30)
 })
 ruler.rotation.x=-Math.PI/2
 candle(k,-u,y,'object',move('u',-1))
 if(s.mode==='sub')candle(k,d,y,'sub',move('d',1))
 else{
  k.hot(k.box(d,y+1.166,0,.092,2.364,1.528,paper,.039),move('d',1))
  k.hot(k.box(d,y+1.176,.756,.115,2.414,.071,k.steel,.023),move('d',1))
  k.hot(k.box(d,y-.073,0,.546,.183,1.606,k.ink,.046),move('d',1))
 }
 // The dashed segments behind the mirror are backward extensions only.
 if(s.lines){
  const source=[-u,y+1.871,0],virtual=[u,y+1.871,0]
  for(const sign of [-1,1]){
   const turn=[0,source[1]+sign*.691*u/(u+2.371),.558*u/(u+2.371)]
   const observer=[-2.371,source[1]+sign*.691,.558]
   ray(k,source,turn,red,.012)
   ray(k,turn,observer,aqua,.012)
   k.line([turn,virtual],aqua,.057)
  }
  k.line([[-u,y+.129,0],[u,y+.129,0]],'#7390ad',.049)
 }
 candle(k,u,y,'image')
 for(const [x,c] of [[-u,red],[d,blue]])k.rod([x,m+.082,.424],[x,m+.082,1.067],.018,c)
 k.label(-u,y+2.56,0,'物',.18,red,true)
 k.label(u,y+2.994,0,'虚像',.191,aqua,true)
 k.label(d,m-.065,1.486,s.mode==='screen'?'光屏':'替代蜡烛',.159,blue,true)
}
export default {
 '4.2.6':{draw:reflection,center:[0,2.426,0],span:9.49,height:5.584,pitch:10,yaw:-16,hint:'拖动光源改变入射角，点击或拖动蓝边纸板折页'},
 '4.2.7':{draw:mirror,center:[0,1.856,0],span:9.956,height:5.43,pitch:17,yaw:-23,hint:'左右拖动蜡烛或光屏，点击玻璃板切换光路'}
}
