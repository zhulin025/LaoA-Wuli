import {blue,sub,red,aqua,F,repeat,G,R,E,C,T,P,L,grad,metal,silver,dark,base,drag,tag,shadow,screw,range,select,toggle,scene,dash,ids,vector,dot,axis,clamp,frac,replay,clockNormalize,timerBlock,plotPath} from './hs-motion-kit.js'

const Rearth=6371,mu=398600.44 // km, km³/s²
export function orbitState(s){
 const radius=Rearth+s.h,v=Math.sqrt(mu/radius),period=2*Math.PI*radius/v
 return {radius,v,period,a:1000*mu/(radius*radius),angle:s.t*v/radius}
}
function earth(r){
 return G(237,219,
  '<defs><radialGradient id="geo-ocean" cx="31%" cy="25%" r="77%"><stop stop-color="#90e4fa"/><stop offset=".53" stop-color="#158ce4"/><stop offset="1" stop-color="#133f97"/></radialGradient><clipPath id="geo-disc">'+C(0,0,100,'white')+'</clipPath></defs>'+
  C(0,0,107,'#a8d8ff42')+C(0,0,103,'#99cafa75')+C(0,0,100,'url(#geo-ocean)')+
  '<g clip-path="url(#geo-disc)">'+
  P('M-113 -11L-83 -68L-50 -87L-33 -78L-29 -67L-12 -64L-24 -45L-40 -36L-42 -23L-63 -17L-60 -6L-50 1L-58 7L-69 -2L-74 -14L-85 -25L-94 -22Z','#77c796')+
  P('M-59 10L-50 3L-29 6L-21 14L-4 23L-17 44L-28 49L-36 74L-45 80L-49 51L-48 33Z','#72c5ac')+
  P('M16 -20L39 -24L59 -16L64 -3L82 3L72 18L63 22L58 43L44 54L37 43L34 18L13 14L3 -5Z','#93cc95')+
  P('M24 -41L47 -61L70 -66L114 -54L109 4L88 -6L82 -21L56 -27L48 -39L33 -32L17 -30Z','#6fc7b1')+
  P('M-20 -88L6 -93L14 -76L2 -62L-7 -68Z','#caf9fd')+
  repeat(4,i=>E(0,0,20+20*i,102,'none','#eafaff40',1))+
  repeat(7,i=>L(-100,25*i-75,100,25*i-75,'#eafaff35'))+
  P('M-79 -37Q-58 -78 0 -77Q-50 -84 -79 -37M-92 10Q-42 29 -1 2Q-30 31 -92 10M25 65Q67 36 86 45Q70 44 25 65','#fffffff0')+
  '</g>','scale('+r/100+')')
}
const satellite=G(0,0,
 L(-29,0,29,0,sub,3)+[-34,13].map(x=>R(x,-9,21,18,2,'#2560a5','#b3cdea')+repeat(2,i=>L(x+7+i*7,-9,x+7+i*7,9,'#89c5f1'))+L(x,0,x+21,0,'#89c5f1')).join('')+
 R(-9,-10,18,20,3,grad('brass'),'#b68440')+R(-8,-6,16,10,3,silver)+P('M-9 12 Q0 21 9 12Z',dark)+screw(0,-5,3),'rotate(90)')
function orbitBase(s){
 const z=orbitState(s),r=168*Rearth/z.radius
 const a=200,b=36000
 const X=h=>505+303*(h-a)/(b-a)
 const Y=h=>332-211*(orbitState({h,t:0}).v-3)/5
 return C(237,219,168,'#f7fcff75','#84b5ef',2)+earth(r)+
  tag(667,45,273,'轨道半径  '+z.radius+' km',blue)+
  T(505,117,'8',16,sub,500,'end')+
  repeat(5,i=>L(509,332-42.2*i,808,332-42.2*i,'#d2dfea')+T(501,337-42.2*i,3+i,16,sub,500,'end'))+
  vector(505,332,505,99,sub,1.8)+vector(505,332,826,332,sub,1.8)+
  T(525,99,'v / (km·s⁻¹)',17,sub,550,'start')+
  [200,12000,24000,36000].map(i=>T(X(i),356,i,16,sub)).join('')+
  T(823,391,'离地高度 h / km',18,sub,550,'end')+
  P(plotPath(b-a,100,t=>X(t+a),t=>Y(t+a)),'none',blue,3)+
  dot(X(s.h),Y(s.h),8,red)+T(237,436,'俯视圆轨道  ·  卫星放大显示',16,sub)
}
function orbit(s){
 const z=orbitState(s)
 return G(237,219,L(0,0,168,0,'#98acc2',1.5,dash)+
   (s.arrows?vector(168,0,168,-42-5*z.v,aqua,3)+vector(168,0,136-6*z.a,0,red,3):'')+G(168,0,satellite),
    'rotate('+(-z.angle*180/Math.PI)+')')+
  (s.arrows?G(483,425,vector(0,-6,32,-6,red)+T(43,0,'引力',17,sub,600,'start')+vector(133,-6,165,-6,aqua)+T(176,0,'速度',17,sub,600,'start')):'')
}
const orbitEnd=s=>orbitState(s).period
export const satelliteTask={
 ...ids('M07','B2.7.4','人造卫星的圆轨道','Orbit'),
 question:'轨道越高，卫星绕地球运行得越快吗？',
 steps:['从近地轨道开始，观察速度与引力的方向。','增大离地高度，比较线速度和周期。','选取接近地球同步的轨道，核对周期是否接近一个恒星日。'],
 principle:'把地球视为球对称天体，地球半径取 6371 km，GM 取 398600.44 km³/s²。万有引力提供向心力，轨道半径 r = R + h，v = √(GM/r)，T = 2πr/v。地球同步卫星的周期约为 23 h 56 min。画面按轨道半径缩放，每圈用相同的演示时长。',
 initial:{h:2000,t:0,play:false,arrows:true},examples:[['近地轨道',{h:400}],['中高轨道',{h:20200}],['接近地球同步',{h:35800}]],
 views:['轨道俯视'],
 controls:s=>[replay(s,orbitEnd(s),'演示一周'),range('h','离地高度',200,36000,100,'km'),toggle('arrows','显示引力与速度方向')],
 normalize:clockNormalize(orbitEnd,['h']),
 readouts(s){const z=orbitState(s);return [['高度',s.h+' km'],['轨道半径',z.radius+' km'],['线速度',F(z.v,2)+' km/s'],['周期',F(z.period/3600,2)+' h'],['向心加速度',F(z.a,3)+' m/s²']]},
 hint:()=> '每圈压缩到 12 秒演示，实际周期请看读数',
 mount:scene(orbitBase,{end:orbitEnd,speed:s=>orbitEnd(s)/12,overlay:orbit})
}

// At 50 Hz, t=.48 leaves one more measurable point at .50 s before impact.
export function energyData(s){
 const dt=.02,g=9.8,a=g*(1-s.loss),t=Math.round(s.t/dt)*dt
 const x=t=>a*t*t/2
 const v=t?(x(t+dt)-x(t-dt))/(2*dt):0
 return {t,x:x(t),v,p:s.mass*g*x(t),k:s.mass*v*v/2}
}
const fallStand=()=>shadow(202,408,177,27)+R(81,40,17,347,4,metal)+R(48,381,305,23,6,dark)+
 R(55,376,291,12,5,base)+R(77,32,196,14,6,silver)+R(73,27,32,24,6,dark)+screw(89,39,8)
function ticker(){
 return fallStand()+
  R(142,12,120,60,8,grad('body'))+R(154,20,96,43,4,dark)+T(202,47,'50 Hz',19,'white',600)+
  R(113,340,177,37,5,dark)+R(115,340,174,11,4,silver)+
  T(335,42,'计时器',18,sub)+L(262,35,298,35,sub,1.5)+
  T(453,75,'重力势能减少量',20,blue,600,'start')+T(453,203,'动能增加量',20,aqua,600,'start')+
  R(451,91,353,48,8,'#ddeafa')+R(451,220,353,48,8,'#deeeee')
}
function energyFrame(s){
 const z=energyData(s),scale=189,top=84,Y=top+scale*z.x,max=s.mass*9.8*1.25
 return R(181,70,42,Y-70,1,'#fffffa','#d8ccb0')+
  repeat(Math.round(z.t/.02)+1,i=>C(202,Y-4.9*(1-s.loss)*(.02*i)**2*scale,1.7,sub))+
  L(224,top,276,top,sub,1.5,dash)+L(224,Y,276,Y,sub,1.5,dash)+L(264,top,264,Y,sub,1.5)+
  (z.x>.08?T(280,(Y+top)/2+6,F(z.x,3)+' m',18,sub,550,'start'):'')+
  G(202,Y,R(-28,0,56,33,5,grad('brass'),'#987035')+E(0,0,27,4,'#e6bc70')+T(0,24,F(1000*s.mass,0)+' g',15,'#62411c',600))+
  R(451,91,353*z.p/max,48,8,grad('body'))+R(451,220,353*z.k/max,48,8,aqua)+
  T(804,76,F(z.p,3)+' J',20,blue,600,'end')+T(804,203,F(z.k,3)+' J',20,aqua,600,'end')+
  tag(625,328,334,'机械能损失  '+F(Math.max(0,z.p-z.k),3)+' J',s.loss?red:sub)+
  T(625,388,'第 '+Math.round(z.t/.02)+' 个打点间隔  ·  '+F(z.t,2)+' s',18,sub)
}
const energyEnd=()=>.48
export const energy={
 ...ids('M08','B2.8.5','验证机械能守恒定律','Scale'),
 question:'重物下落时，增加的动能一定等于减少的重力势能吗？',
 steps:['让重物从静止开始下落，选择一个非零的打点时刻。','用目标点前后两点间的平均速度求瞬时速度，比较两种能量变化。','引入恒定阻力，保持质量与取样时刻相同，观察机械能差额。'],
 principle:'重力加速度取 9.8 m/s²。打点周期 T = 0.02 s，用 vᵢ = (xᵢ₊₁ − xᵢ₋₁)/(2T) 求速度，比较 mgh 与 mvᵢ²/2。模型按整条纸带数据回放。阻力恒为重力的一定比例时，机械能减少量等于克服阻力做的功。',
 initial:{mass:.2,loss:0,t:.36,play:false},examples:[['理想下落',{t:.4}],['阻力为重力的 10%',{t:.4,loss:.1}],['质量加倍',{t:.4,mass:.4}]],
 views:['实验台'],
 controls:s=>[replay(s,.48,'释放重物'),range('t','取样时刻',0,.48,.02,'s',2,s.play),range('mass','重物质量',.1,.5,.05,'kg',2),select('loss','恒定阻力',[[0,'忽略阻力'],[.05,'重力的 5%'],[.1,'重力的 10%']])],
 normalize:(s,p)=>({...s,t:clamp(s.play?s.t:Math.round(50*s.t)/50,0,.48)}),
 readouts(s){const z=energyData(s);return [['时刻',F(z.t,2)+' s'],['下落距离',F(z.x,3)+' m'],['速度',F(z.v,3)+' m/s'],['势能减少',F(z.p,3)+' J'],['动能增加',F(z.k,3)+' J']]},
 block:s=>timerBlock(s)||(!s.t?'选择非零打点时刻':''),
 hint:s=>s.loss?'阻力对重物做负功，比较两条能量柱的差额':'移动取样时刻，比较同一时刻的两种能量变化',
 mount:scene(ticker,{end:energyEnd,speed:()=>.12,overlay:energyFrame})
}

const freeTime=s=>Math.sqrt(2*s.h/s.g)
export function freeData(s){
 const end=freeTime(s),ms=Math.round(1000*end)/1000
 return {end,ms,g:2*s.h/ms**2,x:Math.min(s.h,s.g*s.t**2/2)}
}
function gate(s){
 const y=350-148*s.h
 const X=h=>491+(2*h/s.g)*760,Y=h=>340-h*137
 return fallStand()+R(194,41,16,y-53,3,metal)+
  G(202,y,R(-40,-45,80,34,5,grad('body'))+R(-26,-18,52,7,2,dark)+screw(-26,-30)+screw(26,-30))+
  L(202,y,202,350,'#a3bbd1',1.8,dash)+R(144,361,116,16,5,dark)+R(151,361,102,5,2,grad('red'))+
  R(278,60,58,305,4,'#fffff6','#c6b88e')+
  repeat(39,i=>L(279,350-7.4*i,i%2?287:293,350-7.4*i,sub,1.3)+(i%4?'':T(316,355-7.4*i,F(i*.05),15,sub)))+
  G(257,y,P('M-9 -5H4L18 0L4 5H-9Z',red)+R(-66,-48,84,74,6,'transparent'),'',drag('magnet','ns-resize'))+
  T(307,43,'m',18,sub)+
  axis(491,93,304,247,.4,1.8,'t² / s²','h / m',4,6)+
  (s.line?L(491,340,X(1.8),Y(1.8),blue,3)+repeat(7,i=>dot(X(.3+.25*i),Y(.3+.25*i),5,blue)):'')
}
function freeFrame(s){
 const z=freeData(s),finished=s.t>=z.end
 return dot(202,350-148*(s.h-z.x),11,metal)+
  tag(649,36,260,'计时  '+F(s.t,3)+' s',blue)+
  (finished?dot(491+760*z.ms**2,340-137*s.h,8,red):'')
}
export const freeFall={
 ...ids('M10','B1.2.4','用自由落体法测量重力加速度','Ruler'),
 question:'不直接测速度，怎样利用下落高度与时间测出重力加速度？',
 steps:['上下拖动电磁铁设定释放高度，钢球由静止落下，碰到接触板时自动停表。','记录高度和下落时间，利用 g = 2h/t² 计算重力加速度。','改变高度重复实验，观察 h–t² 图线，比较斜率与测得的 g。'],
 principle:'忽略空气阻力与释放延迟，自由落体满足 h = gt²/2。测量钢球球心的竖直位移及其对应时间，h–t² 图的斜率等于 g/2。计时器读到 0.001 s，先将时间按仪器精度取整，再计算 g，结果可能略有偏差。蓝线与蓝点表示理想值。',
 initial:{h:1.2,g:9.8,t:0,play:false,line:true},examples:[['短程落体',{h:.4,t:Math.sqrt(.8/9.8)}],['长程落体',{h:1.6,t:Math.sqrt(3.2/9.8)}],['更高精度的理论值',{g:9.81,t:Math.sqrt(2.4/9.81)}]],
 views:['实验台'],
 controls:s=>[replay(s,freeTime(s),'释放钢球 · 慢放'),range('h','释放高度',.3,1.8,.05,'m',2),select('g','当地重力加速度',[[9.8,'9.80 m/s²'],[9.81,'9.81 m/s²']]),toggle('line','显示理论关系')],
 normalize:clockNormalize(freeTime,['h','g']),
 readouts(s){const z=freeData(s),ok=s.t>=z.end;return [['高度',F(s.h,2)+' m'],['时间',F(s.t,3)+' s'],['时间平方',ok?F(z.ms**2,5)+' s²':'—'],['测得 g',ok?F(z.g,2)+' m/s²':'—']]},
 hint:s=>s.t>=freeTime(s)?'计时器已暂停，橙点对应本次实测结果':'拖动蓝色电磁铁改变高度，松开钢球后自动计时',
 block:s=>s.t<freeTime(s)?'等待钢球到达接触板后再记录':'',
 mount:scene(gate,{end:freeTime,speed:()=>.2,overlay:freeFrame,move:(k,s,x,y,p,dx,dy)=>({h:frac(p.h-dy/148,.3,1.8,.05)})})
}
