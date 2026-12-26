import {blue,ink,sub,red,aqua,clamp,F,repeat,G,R,E,C,T,P,L,grad,metal,silver,dark,base,drag,tag,shadow,screw,range,select,button,replay,scene,graph,
 rad,tau,dash,grid,round,point,label,card,arrow,curve,dimension,timed,clock} from './hs-wave-kit.js'

// A and B collide at the middle of the track. A positive velocity points right.
const impact=s=>1.5/(s.u-s.v)
const end=s=>impact(s)+.4
export function collision(s){
 const {a,b,u,v,e}=s, p=a*u+b*v
 const A=(p-e*b*(u-v))/(a+b), B=(p+e*a*(u-v))/(a+b)
 const loss=(a*u*u+b*v*v-a*A*A-b*B*B)/2
 return {A,B,p,after:a*A+b*B,loss:Math.max(0,loss),dt:s.t-impact(s)}
}
function track(s,view){
 if(view==='动量图')return card(102,43,696,345)+label(450,82,'动量  /  (kg·m/s)')+
  L(450,102,450,342,sub,2)+repeat(7,i=>L(150+i*100,108,150+i*100,342,grid,1,dash)+label(150+i*100,367,(i-3)*2))+
  [blue,red,aqua].map((c,i)=>label(74,150+77*i,['A','B','总计'][i],c,20)).join('')
 return shadow(450,324,421,23)+[115,785].map(x=>R(x-14,288,28,35,5,metal)+R(x-40,311,80,13,5,dark)).join('')+
  R(35,247,830,50,6,silver,'#627d92')+R(33,246,834,9,4,dark)+R(43,257,814,29,4,'#f6fafb')+
  repeat(65,i=>L(50+i*12.5,259,50+i*12.5,i%5?267:279,sub,i%5?1:2))+
  L(450,121,450,288,'#768fa0',1.5,dash)+label(450,356,'碰撞位置')+
  arrow(700,368,829,368,sub,2)+label(763,357,'正方向')
}
function cart(x,m,v,id,c){
 const speed=v*20
 const wheel=dx=>C(dx,0,14,dark,'#425264')+C(dx,0,10,silver)+screw(dx,0,5)
 return G(x,232,shadow(0,14,56,6)+R(-48,-47,96,42,8,c,'#345b7f')+R(-43,-42,86,4,2,'#ffffff8a')+
  R(-56,-17,112,13,4,dark)+R(-56,-21,112,7,3,base)+wheel(-33)+wheel(33)+
  label(0,-25,id+'  '+m+' kg','white',15)+
  repeat(Math.round(m*2)-1,i=>R(-31,-55-i*8,62,8,2,metal,'#68798e'))+
  arrow(0,-90,speed,-90,c)+label(0,-109,round(v)+' m/s',ink,16))
}
function movingCarts(s,view){
 const {A,B,p,dt}=collision(s), u=dt>=0?A:s.u,v=dt>=0?B:s.v
 const stamp=tag(450,view==='动量图'?19:54,216,(dt>=0?'碰撞后  ':'碰撞前  ')+F(Math.abs(dt),2)+' s')
 if(view==='动量图')return stamp+[s.a*u,s.b*v,p].map((m,i)=>{
  const y=144+77*i,c=[blue,red,aqua][i]
  return arrow(450,y,450+50*m,y,c,5)+point(450+50*m,y,c)+label(450+50*m,y-15,round(m),c)
 }).join('')
 return stamp+cart(394+u*dt*125,s.a,u,'A',blue)+cart(506+v*dt*125,s.b,v,'B','#de6142')
}
const massOptions=[[.5,'0.5 kg'],[1,'1 kg'],[1.5,'1.5 kg'],[2,'2 kg']]
const momentum={
 id:'W01',lesson:'X1.1.4',title:'验证动量守恒定律',icon:'Orbit',
 question:'两辆小车碰后粘在一起，损失了动能，总动量也会减少吗？',
 steps:['选定两车质量和初速度，向右为正，先算出总动量。','释放小车并暂停，拖动时间滑块跨过碰撞时刻。','比较弹性碰撞和粘连两次的总动量与动能损失。'],
 principle:'水平轨道上忽略外力冲量，以两车为系统。碰撞前后 m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂。弹性碰撞还满足总动能守恒，完全非弹性碰撞后两车同速。接触过程按瞬时处理。',
 initial:{a:1,b:1,u:1.5,v:0,e:1,t:0,play:false},views:['水平轨道','动量图'],
 examples:[['释放前',{},true],['等质量交换速度',{t:1.4}],['碰后粘连',{e:0,t:1.4}],['对撞后静止',{e:0,v:-1.5,t:.9}]],
 controls:s=>[select('a','A 车质量',massOptions),select('b','B 车质量',massOptions),range('u','A 车初速度',.5,2.5,.1,'m/s',1),range('v','B 车初速度',-1.5,0,.1,'m/s',1),select('e','碰撞类型',[[1,'弹性碰撞'],[0,'碰后粘连']]),...clock(s,end(s),'释放小车')],
 normalize:(s,p)=>timed(s,p,end(s),['a','b','u','v','e']),
 block:s=>s.t<impact(s)?'请先让两车发生碰撞':'',
 hint:s=>s.t<impact(s)?'向右为正，预测两车碰后的速度方向':'切换动量图，在碰撞前后移动时间滑块',
 readouts(s){
  const p=collision(s), done=p.dt>=0
  return [['质量 A / B',s.a+' / '+s.b+' kg'],['初速度 A / B',s.u+' / '+s.v+' m/s'],['末速度 A / B',done?round(p.A)+' / '+round(p.B)+' m/s':'—'],['初末总动量',round(p.p)+' → '+(done?round(p.after):'—')+' kg·m/s'],['动能损失',done?round(p.loss,3)+' J':'—']]
 },
 mount:scene(track,{overlay:movingCarts,end,speed:()=>.5})
}

export const period=s=>tau*Math.sqrt(s.length/100/s.g)
const total=s=>period(s)*s.n
const progress=s=>Math.floor(s.t/period(s)+1e-8)
function pendulumBench(s,view){
 const max=s.g>2?5:25
 if(view==='周期图')return graph(170,80,550,260,1,max,'摆长 / m','T² / s²',5,5)+
  L(170,340,720,340-tau*tau/s.g*260/max,blue,3)
 const len=s.length*3
 return shadow(226,399,205,17)+R(99,58,15,328,5,metal)+R(58,383,335,16,5,dark)+R(50,371,351,15,6,base,'#7294b2')+
  R(87,40,222,15,4,silver,'#738ca1')+R(90,31,32,34,6,dark)+screw(106,48,8)+
  R(255,40,29,26,4,dark)+L(270,59,270,365,sub,1.4,dash)+
  curve(40,z=>[270+len*Math.sin((z-.5)*.55),59+len*Math.cos((z-.5)*.55)],'#97aabc',1.6,dash)+
  R(145,58,41,311,4,'#ffe7ac','#daac5c')+repeat(51,i=>L(186,59+6*i,i%5?179:173,59+6*i,ink,1.3)+(i%5?'':T(159,64+6*i,2*i,13)))+
  label(165,25,'cm')+L(189,59+len,326,59+len,blue,1.4,dash)+
  G(639,225,C(0,-163,29,'none','#92a7bb',7)+R(-15,-174,30,30,4,metal)+
   C(0,0,154,silver,'#71839d')+C(0,0,145,dark)+C(0,0,131,'#f9fcff')+
   repeat(60,i=>G(0,0,L(0,-121,0,i%5?-114:-105,sub,i%5?1.3:3),'rotate('+i*6+')'))+label(0,-53,'累计时间 / s')+L(-79,34,79,34,grid,1.5))
}
function swing(s,view){
 if(view==='周期图')return point(170+5.5*s.length,340-260*period(s)**2/(s.g>2?5:25),red)
 const angle=s.angle*rad*Math.cos(tau*s.t/period(s))
 return G(270,59,L(0,0,0,s.length*3,ink,2)+screw(0,0,7)+
  G(0,s.length*3,C(0,0,18,grad('brass'),'#a07022')+E(-6,-8,6,4,'#fff9')+C(0,0,29,'transparent'),'',drag('bob','ns-resize')),'rotate('+angle/rad+')')+
  T(639,239,F(s.t,2),43,blue,650)+label(639,292,progress(s)+' / '+s.n+' 次',ink,22)+
  G(639,225,C(0,-115,6,red),'rotate('+s.t*6+')')
}
const pendulum={
 id:'W02',lesson:'X1.2.5',title:'用单摆测量重力加速度',icon:'Orbit',
 question:'把悬点到球心的距离加倍，周期怎样变化？',
 steps:['拖动摆球改变摆长，取悬点到球心的距离。','设置小摆角，从一侧静止释放，秒表自动停在指定次数。','把累计时间除以完整周期数，换算出 g。改变摆长，比较 T² 与摆长的关系。'],
 principle:'忽略空气阻力和绳重，小角度下 T = 2π√(l/g)。由 g = 4π²l/T² 求当地重力加速度。秒表显示至 0.01 s，计算采用同样精度的累计时间。图中直线为所选环境的理论关系。',
 initial:{length:80,g:9.8,n:10,angle:5,t:0,play:false},views:['单摆与秒表','周期图'],
 examples:[['未完成计时',{t:1},true],['40 cm 短摆',{length:40,t:total({length:40,g:9.8,n:10})}],['80 cm 长摆',{t:total({length:80,g:9.8,n:10})}],['月面单摆',{g:1.62,t:total({length:80,g:1.62,n:10})}]],
 controls:s=>[range('length','摆长',40,100,1,'cm'),range('angle','初始摆角',2,5,1,'°'),select('n','计时周期数',[[5,'5 次'],[10,'10 次'],[20,'20 次']]),select('g','实验环境',[[9.8,'地面'],[1.62,'月面']]),replay(s,total(s),'释放并计时'),button('完成本次计时',()=>({t:total(s),play:false}))],
 normalize:(s,p)=>timed(s,p,total(s),['length','angle','n','g']),
 block:s=>progress(s)<s.n?'请完成设定的全部周期再记录':'',
 hint:s=>progress(s)===s.n?'改变摆长，比较两组测得的 g 值':'竖向拖动摆球改变摆长，计时按 2 倍速演示',
 readouts(s){
  const done=progress(s)===s.n,t=round(s.t,2)/s.n
  return [['摆长',s.length+' cm'],['累计时间',F(s.t,2)+' s'],['完整周期',progress(s)+' 次'],['周期',done?F(t,3)+' s':'—'],['测得 g',done?F(tau*tau*s.length/100/t**2,2)+' m/s²':'—']]
 },
 mount:scene(pendulumBench,{end:total,speed:()=>2,overlay:swing,move:(k,s,x,y,o,dx,dy)=>({length:clamp(Math.round(o.length+dy/3),40,100)})})
}

export const displacement=(s,x=s.x,t=s.t)=>s.amp*Math.sin(tau*s.f*(t-s.dir*x/s.speed))
function axes(s,v){
 const spatial=v==='波形图'
 return card(33,48,835,340)+repeat(17,i=>L(91+46*i,95,91+46*i,341,grid,1)+
  (i%2?'':label(91+46*i,369,spatial?i/2:i/4)))+
  repeat(5,i=>L(91,105+i*55,827,105+i*55,grid,1)+T(77,111+i*55,10-5*i,16,sub,500,'end'))+
  arrow(91,337,91,85,sub,1.6)+arrow(87,215,841,215,sub,1.6)+label(123,77,'y / cm')+
  label(787,77,spatial?'x / m':'t / s')+
  (spatial?arrow(450-60*s.dir,24,450+60*s.dir,24,blue,2)+label(355,30,'波速',blue):label(450,30,'P 点的振动',red))
}
function trace(s,v){
 const spatial=v==='波形图',y=(x,t)=>215-11*displacement(s,x,t)
 const X=91+(spatial?92*s.x:184*s.t),Y=y(s.x,s.t)
 const background=spatial?repeat(81,i=>C(91+9.2*i,y(i/10,s.t),3.7,blue)):''
 const curvePath=spatial?curve(360,r=>[91+736*r,y(r*8,s.t)]):curve(360,r=>[91+736*r,y(s.x,r*4)],red)
 const amp=spatial?s.speed/s.f:1/s.f
 return curvePath+background+dimension(91,91+amp*(spatial?92:184),422,spatial?'λ':'T',blue)+L(X,93,X,339,red,1.3,dash)+
  G(X,Y,point(0,0,red)+label(0,-13,'P',red)+(spatial?C(0,0,29,'transparent'):''),'',spatial?drag('point'):'')
}
const wave={
 id:'W03',lesson:'X1.3.2',title:'横波的传播与质点振动',icon:'Waves',
 question:'波向右传播，红色质点也向右移动吗？',
 steps:['开始演示，观察 P 点的横坐标和纵坐标。','暂停并拖动 P 点，切换两种图像，辨认横轴。','保持波速不变，提高频率，观察相邻波峰的间距。'],
 principle:'均匀介质中的简谐横波，质点沿垂直于传播的方向做简谐运动。波形图表示同一时刻各处的位移，振动图表示同一质点不同时刻的位移。波速 v = λf，周期 T = 1/f。',
 initial:{f:1,speed:2,amp:7,x:3.5,dir:1,t:0,play:false},views:['波形图','振动图'],
 examples:[['向右传播',{}],['频率加倍',{f:2}],['反向传播',{dir:-1,t:.25}]],
 controls:s=>[range('f','频率',.5,2,.1,'Hz',1),range('speed','波速',1,4,.1,'m/s',1),range('amp','振幅',2,10,1,'cm'),range('x','P 点位置',0,8,.1,'m',1),
  select('dir','传播方向',[[1,'向右'],[-1,'向左']]),...clock(s,4,'开始振动')],
 normalize:(s,p)=>timed(s,p,4,['f','speed','dir']),
 readouts:s=>[['波速 / 频率',s.speed+' m/s · '+s.f+' Hz'],['波长',F(s.speed/s.f,2)+' m'],['周期',F(1/s.f,2)+' s'],['位置 / 时间',s.x+' m · '+F(s.t,2)+' s'],['P 点位移',F(round(displacement(s)),2)+' cm']],
 hint:()=> '在波形图中横向拖动 P 点，切换到振动图看同一质点的轨迹',
 mount:scene(axes,{end:()=>4,overlay:trace,speed:()=>.5,move:(k,s,x,y,o,dx)=>({x:clamp(round(o.x+dx/92,1),0,8)})})
}
export default [momentum,pendulum,wave]
