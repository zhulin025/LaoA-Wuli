import {blue,ink,sub,red,aqua,F,repeat,G,R,C,T,P,L,grad,metal,silver,dark,base,drag,tag,shadow,screw,range,replay,toggle,scene,dash,ids,vector,dot,car,track,axis,clockControls,clockNormalize,timerBlock,plotPath,clamp} from './hs-motion-kit.js'

// The tape is time-indexed at 50 Hz. Every fifth dot is a counting point.
const xAt=(s,t)=>s.v0*t+s.a*t*t/2
export function tapeData(s,i=s.i){
 const x=k=>xAt(s,k/10)
 const left=x(i)-x(i-1),right=x(i+1)-x(i)
 return {x:x(i),left,right,v:(left+right)/.2,a:(right-left)/.01}
}
const tapeScale=s=>643/xAt(s,.8)
function tapeBench(s,v){
 const z=tapeData(s),scale=tapeScale(s),x=i=>142+xAt(s,i/10)*scale
 if(v==='速度图'){
  const X=i=>112+84*i,Y=i=>358-132*tapeData(s,i).v
  return axis(112,68,672,290.4,.8,2.2,'t / s','v / (m·s⁻¹)',8,11,1,1)+
   L(X(0),Y(0),X(8),Y(8),blue,3)+
   L(X(s.i),Y(s.i),X(s.i),358,red,1.8,dash)+
   L(X(s.i),Y(s.i),112,Y(s.i),red,1.8,dash)+
   repeat(7,k=>G(X(k+1),Y(k+1),dot(0,0,k+1===s.i?10:6,k+1===s.i?red:blue)+C(0,0,19,'transparent'),'',drag('point')))+
   tag(535,31,275,'斜率  Δv / Δt = '+F(Math.abs(z.a),2)+' m/s²',aqua)
 }
 const d=(i,c)=>L(x(i),236,x(i),332,c,1.5,dash)
 return track(57,147,796)+
  R(90,79,675,16,2,'#fffdf9','#c4d5e3')+
  repeat(41,i=>C(142+(785-x(i/5))*.9,87,i%5?1.2:2.4,sub))+
  G(97,112,R(-47,-59,96,94,9,dark)+R(-43,-54,88,82,6,base)+R(-42,-35,86,18,3,dark)+
    R(-29,-43,61,10,2,metal)+R(-33,13,67,6,3,grad('body'))+screw(34,15)+T(0,1,'50 Hz',17,ink,650))+
  car(773,147)+R(750,76,24,20,3,metal)+screw(762,86)+vector(681,50,808,50,blue)+T(666,56,'运动方向',19,sub,500,'end')+
  shadow(459,305,400,17)+R(73,234,753,69,6,'#fffefa','#c6d5e3')+
  R(x(s.i-1),235,x(s.i+1)-x(s.i-1),67,0,'#e7f3ff')+
  d(s.i-1,sub)+d(s.i,red)+d(s.i+1,sub)+
  repeat(41,i=>C(x(i/5),264,i%5?1.8:4.4,i===s.i*5?red:ink))+
  repeat(9,i=>G(x(i),0,T(0,291,i,17,i===s.i?red:sub,600)+
   (i>0&&i<8?R(-14,235,28,65,3,'transparent'):''),'',drag('point')))+
  G(x(s.i),226,P('M-10 -11H10L0 4Z',red)+R(-23,-21,46,33,2,'transparent'),'',drag('point'))+
  L(x(s.i-1),321,x(s.i),321,blue,4)+L(x(s.i),321,x(s.i+1),321,aqua,4)+
  tag(222,375,235,'前段  '+F(z.left*100,2)+' cm',blue)+tag(467,375,235,'后段  '+F(z.right*100,2)+' cm',aqua)+
  tag(699,375,214,'Δt = 0.10 s',sub)
}
export const tape={
 ...ids('M01','B1.2.1','探究小车速度随时间变化的规律','MoveHorizontal'),
 question:'等时间打出的点，为什么越排越稀？',
 steps:['观察纸带，每隔 5 个打点间隔选一个计数点。','拖动橙色标记，比较相邻两段位移，计算中间时刻的速度。','切到速度图，比较不同点的速度，改变加速度后观察直线的斜率。'],
 principle:'计时器频率为 50 Hz，打点周期为 0.02 s，计数周期 T = 0.10 s。理想匀变速直线运动中，中间时刻的速度等于两段的平均速度，vᵢ = (sᵢ + sᵢ₊₁)/(2T)。相邻位移差 Δs = aT²。纸带按总长度自动缩放。',
 initial:{v0:.4,a:1,i:4},examples:[['匀速纸带',{a:0}],['逐渐加速',{a:1.5,i:6}],['初速较大',{v0:.8,i:2}]],
 views:['实验台','速度图'],
 controls:s=>[range('i','计数点编号',1,7,1,''),range('v0','初速度',.3,.8,.1,'m/s',1),range('a','加速度',0,1.6,.1,'m/s²',1)],
 readouts(s){const z=tapeData(s);return [['时刻',F(s.i/10,2)+' s'],['前段',F(z.left*100,2)+' cm'],['后段',F(z.right*100,2)+' cm'],['速度',F(z.v,2)+' m/s'],['加速度',F(Math.abs(z.a),2)+' m/s²']]},
 hint:(s,v)=>v==='速度图'?'拖动图中数据点，读出不同时刻的速度':'沿纸带拖动橙色三角，选取中间时刻',
 mount:scene(tapeBench,{move:(k,s,x,y,start,dx,dy,v)=>{
   const X=i=>v==='速度图'?112+84*i:142+xAt(s,i/10)*tapeScale(s)
   let i=1
   for(let j=2;j<=7;j++)if(Math.abs(X(j)-x)<Math.abs(X(i)-x))i=j
   return {i}
 }})
}

const end=s=>Math.sqrt(2*s.mass/s.force)
const dist=s=>Math.min(1,s.force/s.mass*s.t*s.t/2)
function cartBase(s,v){
 if(v!=='实验台'){
  const inverse=v==='a–1/m',x=inverse?5:1.6,max=inverse?s.force*5:1.6/s.mass
  return axis(107,80,663,275,x,max,inverse?'(1/m) / kg⁻¹':'F / N','a / (m·s⁻²)',inverse?5:4,4,1,2)+
   L(107,355,770,80,blue,3)+tag(477,42,278,inverse?'固定合力  '+F(s.force)+' N':'固定质量  '+F(s.mass,2)+' kg',sub)
 }
 return track(39,270,824,16)+
  repeat(11,i=>L(130+56*i,280,130+56*i,298,sub,1.8)+T(130+56*i,339,F(i/10),17,sub))+
  T(750,339,'m',17,sub)+
  [130,690].map((a,i)=>G(a,270,R(-14,-103,28,103,6,metal)+R(-18,-112,36,34,5,dark)+
   C(0,-93,6,grad('red'),'#fcad8e')+T(0,-126,i?'终点':'起点',18,sub))).join('')+
  L(130,233,690,233,'#bbd2ea',1.5,dash)+
  T(427,400,'水平低阻导轨  ·  行程 1.00 m',18,sub)
}
function rolling(s,v){
 if(v!=='实验台'){
  const fraction=v==='a–1/m'?.2/s.mass:s.force/1.6
  const x=107+663*fraction,y=355-275*fraction
  return L(107,y,x,y,red,1.6,dash)+L(x,y,x,355,red,1.6,dash)+dot(x,y,9,red)
 }
 const X=130+560*dist(s)
 return G(X,270,car(0,0,560*dist(s)/17*180/Math.PI)+
  R(-35,-94,70,34,4,silver,'#778fa7')+T(0,-71,F(s.mass*1000,0)+' g',16,ink,650)+
  vector(71,-38,81+51*s.force,-38,red,4)+T(115,-58,F(s.force)+' N',18,red,650)+
  P('M-7 5H7L0 16Z',red))+
  tag(308,57,220,'t = '+F(s.t,3)+' s',blue)+tag(557,57,235,'x = '+F(dist(s),3)+' m',aqua)
}
export const cart={
 ...ids('M04','B1.4.2','探究加速度与力、质量的关系','MoveHorizontal'),
 question:'合力相同时，质量加倍的小车需要两倍时间跑完相同距离吗？',
 steps:['小车由静止释放，测量通过 1 m 的时间，用 a = 2x/t² 求加速度。','保持总质量不变，改变水平合力，记录各次结果。','保持合力不变，改变小车总质量，在 a–1/m 图上检验关系。'],
 principle:'忽略阻力，恒力装置提供水平合力 F。标牌给出含配重的小车总质量 m。小车从静止开始，经过位移 x 的时间为 √(2mx/F)。当 m 固定时 a 与 F 成正比，当 F 固定时 a 与 m 成反比。图线表示理想模型的预测。',
 initial:{mass:.4,force:.8,t:0,play:false},examples:[['基准组',{t:1}],['质量加倍',{mass:.8,t:Math.SQRT2}],['合力加倍',{force:1.6,t:Math.SQRT1_2}]],
 views:['实验台','a–F','a–1/m'],
 controls:s=>[range('mass','小车总质量',.2,1,.05,'kg',2),range('force','水平合力',.2,1.6,.1,'N',1),...clockControls(s,end(s),'释放小车',.001)],
 normalize:clockNormalize(end,['mass','force']),
 readouts:s=>[['合力',F(s.force)+' N'],['总质量',F(s.mass,2)+' kg'],['时间',F(s.t,3)+' s'],['位移',F(dist(s),3)+' m'],['加速度',F(s.force/s.mass,2)+' m/s²']],
 hint:s=>s.t>=end(s)?'已通过终点。固定一个变量，再做一组对照。':'初速度为零，可由位移和时间推算加速度',
 block:s=>timerBlock(s)||(s.t===0?'释放小车后再记录数据':''),
 mount:scene(cartBase,{end,speed:()=>.4,overlay:rolling})
}

// Solve w = v₀ Δt + a Δt²/2 without subtractive cancellation, including a=0.
const passage=(s,width=s.width)=>2*(width/1000)/(s.v0+Math.sqrt(s.v0**2+2*s.a*width/1000))
export function intervalData(s){
 const dt=passage(s)
 return {dt,avg:(s.width/1000)/dt,v:s.v0}
}
function secant(s){
 const {dt,avg,v}=intervalData(s)
 const limit=Math.ceil(passage(s,200)*10)/10
 const x=t=>124+629*t/limit,y=q=>355-1100*q
 const maxT=Math.min(limit,passage(s,240))
 return axis(124,91,629,264,limit,24,'t / s','x / cm',5,6,2)+
  P(plotPath(maxT,60,x,t=>y(xAt(s,t))),'none',blue,3.5)+
  L(x(dt),355,x(dt),y(s.width/1000),sub,1.5,dash)+
  L(124,y(s.width/1000),x(dt),y(s.width/1000),sub,1.5,dash)+
  vector(124,355,x(maxT),y(avg*maxT),red,2.8)+
  (s.tangent?vector(124,355,x(maxT),y(v*maxT),aqua,3):'')+
  dot(124,355,8,blue)+G(x(dt),y(s.width/1000),dot(0,0,9,red)+C(0,0,22,'transparent'),'',drag('point'))+
  tag(310,39,252,'割线  '+F(avg,3)+' m/s',red)+
  (s.tangent?tag(592,39,252,'切线  '+F(v,3)+' m/s',aqua):'')
}
function shutterBase(s,v){
 if(v==='位移图')return secant(s)
 return track(69,301,762,16)+
  R(414,285,76,16,5,dark)+R(427,132,46,156,6,metal)+
  R(398,117,104,56,9,dark)+R(406,122,88,36,6,base)+
  screw(420,141)+screw(480,141)+C(450,142,10,grad('red'),'white',2)+
  R(439,171,22,12,3,metal)+L(450,184,450,301,red,2,dash)+
  T(450,98,'光电门',19,sub,600)+
  vector(614,214,763,214,blue,3.5)+T(685,192,'运动方向',18,sub)+
  tag(229,76,264,'遮光片  '+s.width+' mm',blue)+
  G(213,153,T(0,0,'遮光时间',18,sub)+R(-97,18,194,53,10,dark))+
  T(450,394,'前缘进入光电门时开始计时，后缘离开时停表',18,sub)
}
function shutter(s,v){
 if(v==='位移图')return ''
 const d=700*xAt(s,s.t),w=.7*s.width
 const X=450+d-w/2
 return G(X,301,
  car(0,0,d/17*180/Math.PI)+R(-w/2,-107,w,47,2,grad('body'),'#285f9c')+
  L(-w/2,-98,w/2,-98,'#b2e4ff',2)+
  R(-75,-115,150,75,5,'transparent'),'',drag('flag'))+
  G(450,210,C(0,0,5,red,'white',1.2))+
  T(213,188,F(s.t*1000,2)+' ms',23,'white',650)+
  tag(675,76,251,'进入速度  '+F(s.v0,2)+' m/s',aqua)
}
const gateInitial={v0:.4,a:1,width:100,play:false,tangent:true}
export const interval={
 ...ids('M09','B1.1.3','用光电门测量瞬时速度','Ruler'),
 question:'把遮光片换窄一些，用平均速度估计瞬时速度会更准吗？',
 steps:['回放遮光片通过光电门的过程，用片宽除以遮光时间。','保持进入速度和加速度不变，换用较窄的遮光片再测。','切到位移图，比较割线与起点切线的斜率。'],
 principle:'以遮光片前缘刚进入光电门为计时起点。遮光期间小车的位移等于片宽 d。平均速度 d/Δt 是位移图割线的斜率。匀加速时它等于 v₀ + aΔt/2，随着遮光片变窄趋近进入时的瞬时速度 v₀。模型忽略计时误差。',
 initial:{...gateInitial,t:passage(gateInitial)},examples:[['宽遮光片',{width:200}],['窄遮光片',{width:5}],['匀速对照',{a:0}]],
 views:['光电门','位移图'],
 controls:s=>[replay(s,passage(s),'慢放通过过程'),range('width','遮光片宽度',5,200,5,'mm'),range('v0','进入速度',.2,1,.1,'m/s',1),range('a','加速度',0,1.6,.1,'m/s²',1),toggle('tangent','位移图显示切线')],
 normalize(s,p){
  const end=passage(s)
  if(['width','a','v0'].some(k=>k in p))return {...s,t:end,play:false}
  return {...s,t:clamp(s.t,0,end)}
 },
 readouts(s){const z=intervalData(s);return [['片宽',s.width+' mm'],['遮光时间',F(s.t*1000,2)+' ms'],['平均速度',s.t>=z.dt?F(z.avg,3)+' m/s':'—'],['进入速度',F(z.v,3)+' m/s']]},
 hint:(s,v)=>v==='位移图'?'上下拖动橙点，观察割线怎样趋近起点的切线':'左右拖动遮光片调节宽度，回放时各组均用 3 秒演示',
 block:s=>s.t<passage(s)?'等遮光片完全通过光电门再记录':'',
 mount:scene(shutterBase,{end:passage,speed:s=>passage(s)/3,overlay:shutter,move:(k,s,x,y,p,dx,dy)=>({
   width:clamp(Math.round((p.width+(k==='flag'?dx/.7:-dy/1.1))/5)*5,5,200)
 })})
}
