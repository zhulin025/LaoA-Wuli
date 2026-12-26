import {amber,az,base,coral,cos,curve,deep,hypot,light,panel,pi,post,round,samples,sea,sin,slide,sqrt,stamp,tau} from './exp-optics-kit.js'

const harmonics={
 id:'SO08',lesson:'X1.3.4',also:['X1.3.2','P2.2'],title:'弦振动与驻波波节',icon:'Waves',
 question:'两端固定时，弦上能容纳几段半波长？',
 principle:'取均匀柔弦，线密度 2 g/m。波速 v = √(T/μ)，两端固定的第 n 阶振动满足 L = nλ/2，频率为 nv/(2L)。黄色圆环标出位移始终为零的波节。慢动作仅显示各阶振型。',
 steps:['固定弦长和张力，切换一阶与二阶。','数波节和波腹，检查波节之间的间距。','张力变为四倍后，比较同阶振动频率。'],
 ranges:[['T','弦张力',4,36,1,16,'N'],['L','弦长',40,80,2,72,'cm'],['m','振动阶数',1,6,1,3,'']],
 read:s=>{const v=sqrt(s.T/.002),l=.02*s.L/s.m;return [['波速',round(v),'m/s'],['波长',round(100*l,1),'cm'],['振动频率',round(v/l,1),'Hz'],['波节个数',s.m+1,'个']]},
 center:[0,1.768,0],span:10.122,height:4.67,yaw:-8,pitch:11,detail:'拆开弦振动台',hint:'横拖右琴码改变弦长，比较波节数',animate:true,
 draw(k,s,t){
  const x=-3.75,l=.09375*s.L,y=1.942
  k.lift('共鸣板与标尺','刻度沿着琴弦测量两琴码间的有效长度。',[0,-.28,-.532],()=>{
   base(k,0,9.152,1.993)
   k.box(0,.712,0,8.916,.667,1.689,'#ba7a44',.09)
   for(let j=0;j<=40;j++)k.box(x+7.5*j/40,1.052,.685,.016,.015,j%5?.109:.257,light)
  })
  for(const i of [0,1])k.lift(i?'活动琴码':'固定琴码','约束端点的横向位移。',[i?.493:-.493,.09,.822],()=>{
   const X=x+i*l
   const d=k.box(X,1.479,0,.249,.835,1.054,deep,.046)
   k.cyl(X,1.887,0,.065,1.084,k.steel,'z')
   if(i)k.hot(d,slide('L',1/.09375,40,80,2),'ew-resize')
  })
  k.lift('振动弦','波节在运动中保持不动，相邻两段弦反向运动。',[0,.823,0],()=>{
   const h=.675*cos(tau*t*sqrt(s.T/16)*.807)
   k.tube(samples(90,u=>[x+l*u,y+h*sin(s.m*pi*u),0]),.027,k.blue)
   for(let i=0;i<=s.m;i++)k.ring(x+i*l/s.m,y,0,.081,.024,k.gold)
   for(const a of [-1,1])k.line(samples(100,u=>[x+l*u,y+.675*a*sin(s.m*pi*u),0]),'#80afcd',.064)
  })
 }
}
const pipes={
 id:'SO09',lesson:'P2.2',also:['X1.3.4','X1.2.6'],title:'水柱调谐的闭管共鸣',icon:'Waves',
 question:'逐渐提高水面，管中空气柱的基频如何变化？',
 principle:'管口开、另一端由水封闭时，位移波节在水面，位移波腹在管口。忽略管口修正，基频 f = v/(4L)。声速取 331 + 0.6t 米每秒。蓝色曲线表示振动位移包络，气体质点实际沿管轴振动。',
 steps:['先选最低水位，测算空气柱长度。','把空气柱缩短到原来的一半，对比基频。','保持水位，改变温度并比较基频。'],
 ranges:[['h','水柱高度',5,60,1,25,'cm'],['temp','空气温度',0,40,1,20,'℃']],
 read:s=>{const L=.01*(80-s.h),v=331+.6*s.temp;return [['空气柱长度',80-s.h,'cm'],['基频波长',round(4*L,2),'m'],['共鸣基频',round(v/(4*L),1),'Hz']]},
 center:[0,2.495,0],height:5.382,span:8.083,pitch:11,yaw:-16,animate:true,hint:'上下拖动管内蓝色水柱，观察空气柱长度',detail:'拆解共鸣管',
 draw(k,s,t){
  const x=-1.418,y=.586+.05*s.h,L=.05*(80-s.h)
  k.lift('管架与标尺','透明管的全长为 80 cm，读出空气柱的有效长度。',[-.932,0,-1.267],()=>{
   base(k,0,6.587,1.921)
   k.box(x-.979,2.554,0,.492,4.282,.207,light,.041)
   for(let j=0;j<=16;j++){
    k.box(x-.861,.586+j*.25,.106,j%2?.139:.211,.011,.015,deep)
    if(!(j%4))stamp(k,x-1.081,.586+j*.25,.109,.201,.18,String(j*5),deep,light)
   }
   k.cyl(x,.481,0,.716,.21,deep)
   k.cyl(x,2.586,0,.569,4,k.glass)
   k.ring(x,4.586,0,.599,.049,k.steel,'y')
  })
  k.lift('可变水柱','水面近似封闭端，空气质点在此处几乎没有位移。',[.192,.314,1.148],()=>{
   k.hot(k.cyl(x,.586+.025*s.h,0,.543,.05*s.h,{color:az,opacity:.51}),slide('h',20,5,60,1,'y'),'ns-resize')
   k.ring(x,y,0,.545,.038,az,'y')
  })
  k.lift('空气柱振动示意','小球上下移动，曲线横向展开表示最大位移。',[1.02,.64,.076],()=>{
   for(let j=0;j<=13;j++){
    const a=j/13
    k.ball(x,y+a*L+.083*sin(a*pi/2)*sin(tau*t*.93),0,.062,j===13?k.red:k.gold)
   }
   for(const j of [-1,1])k.line(samples(52,u=>[x+j*.424*sin(u*pi/2),y+L*u,0]),az)
  })
  k.lift('共鸣频谱','理想一端闭管的共鸣频率是基频的奇数倍。',[.843,.082,.784],()=>{
   post(k,1.487,1.43)
   const f=(331+.6*s.temp)/(4*(80-s.h)*.01)
   panel(k,1.487,2.505,0,2.728,2.273,'pipe/'+f,(c,w,h)=>{
    c.fillStyle=deep;c.fillRect(0,0,w,h)
    for(let i=0;i<=10;i++){
     c.fillStyle='#416786';c.fillRect(i*w/10,0,1,h)
    }
    for(let i=1;i<=13;i+=2){
     c.fillStyle=i===1?'#ffcc55':'#64ded3'
     c.fillRect(i*f/1600*w,h*.863,.025*w,-h*.721/sqrt(i))
    }
   })
   stamp(k,1.487,1.065,.278,2.266,.31,'0 — 1600 Hz')
  })
 }
}
const longitude={
 id:'SO10',lesson:'X1.3.1',also:['X1.3.2','P2.1'],title:'弹簧中的纵波传播',icon:'Waves',
 question:'向右传播的密部通过时，标记圈也会一直跟着向右走吗？',
 principle:'纵波中质点的位移沿传播方向。弹簧各圈只在平衡位置附近往复振动；压缩区与稀疏区沿弹簧传播。模型设波速为 1 m/s，忽略端点反射。',
 steps:['锁定红色标记圈，观察它在平衡位置两侧来回移动。','观察相邻两个密部的间距。','提高频率，比较波长和标记圈的振动周期。'],
 ranges:[['f','振动频率',1,3,.1,2,'Hz'],['A','振幅',0,4,.25,3,'cm']],
 read:s=>[['波长',round(100/s.f,1),'cm'],['振动周期',round(1/s.f,3),'s'],['标记圈行程范围',2*s.A,'cm']],
 center:[0,1.541,0],height:4.249,span:10.213,yaw:-11,pitch:18,animate:true,hint:'横拖左侧振源改变频率，观察红色弹簧圈',detail:'拆解纵波演示台',
 draw(k,s,t){
  const y=1.695,x=u=>-3.655+7.31*u+.03655*s.A*sin(tau*s.f*(t-2*u))
  k.lift('导杆与支座','水平导杆只允许弹簧沿自身轴线伸缩。',[0,-.263,-.623],()=>{
   base(k,0,9.464,1.754)
   k.cyl(0,y,0,.089,8.623,k.steel,'x')
   post(k,4.095,y)
   k.box(4.095,y,0,.396,.993,1.302,deep,.059)
   for(let j=0;j<41;j++)k.box(-3.655+7.31*j/40,.395,.677,.019,.024,j%10?.149:.328,deep)
  })
  k.lift('驱动活塞','左端沿水平轴做周期运动。',[-.592,.113,.615],()=>{
   post(k,-4.16,y)
   k.hot(k.cyl(-4.268,y,0,.684,.719,k.blue,'x'),slide('f',1,1,3,.1),'ew-resize')
   k.cyl(x(0)-.149,y,0,.481,.264,k.steel,'x')
  })
  k.lift('弹簧及标记','红圈代表一个质点。圈距小时代表压缩，圈距大时代表稀疏。',[0,.916,.314],()=>{
   for(let j=0;j<=72;j++)k.ring(x(j/72),y,0,.414,j===36?.052:.023,j===36?k.red:k.steel,'x')
   k.arrow([-1.297,y+.913,0],[1.297,y+.913,0],sea,.052)
   k.line([[0,y-.71,0],[0,y+.673,0]],coral,.091)
  })
 }
}

const reflected={
 id:'SO11',lesson:'X1.3.3',title:'波脉冲在绳端的反射',icon:'Waves',
 question:'固定端和可上下滑动的自由端，反射波峰的方向一样吗？',
 principle:'让单个向上的高斯形脉冲沿绳传播。固定端位移为零，反射脉冲倒置；理想自由端斜率为零，反射脉冲不倒置。脉冲到达边界时，用入射和反射两波的位移叠加描述绳形。',
 steps:['拖动脉冲位置直到前缘抵达右端。','观察固定端的反射脉冲方向。','改用自由端，再把位置拖过同一边界。'],
 ranges:[['travel','脉冲传播路程',0,160,1,54,'cm'],['width','特征宽度',4,14,1,8,'cm']],
 choices:[['free','绳端约束',[[0,'固定端'],[1,'自由端']],0]],
 read:s=>[['波峰中心距右端',Math.abs(80-s.travel),'cm'],['状态',s.travel===80?'到达边界':s.travel<80?'入射':'反射',''],['反射极性',s.free?'同相':'反相','']],
 center:[0,1.774,0],height:4.391,span:9.67,pitch:9,yaw:-7,detail:'拆开反射装置',hint:'向右拖动绳波控制传播路程，比较不同边界',
 draw(k,s){
  const h=1.686,pulse=x=>.724*Math.exp(-(((x-s.travel)/s.width)**2)),shape=x=>pulse(x)+(s.free?1:-1)*pulse(160-x)
  k.lift('标尺底座','从振源到边界的距离为 80 cm。',[0,-.247,-.538],()=>{
   base(k,0,8.838,1.788)
   for(let i=0;i<=40;i++)k.box((i-20)*.187,.394,.387,.021,.023,i%5?.19:.443,deep)
   k.line([[-3.731,h,0],[3.731,h,0]],'#71879e',.091)
  })
  k.lift('滑动环或固定卡','卡紧时端点不动；松开时环可自由上下滑动。',[.598,.447,.497],()=>{
   k.cyl(3.82,1.968,0,.079,3.275,k.steel)
   k.cyl(3.82,h+shape(80),0,.16,.211,s.free?k.gold:k.red)
   if(!s.free)k.box(3.952,h,0,.36,.347,.368,deep,.031)
  })
  k.lift('弹性绳','蓝线表示叠加后的实际位移，橙色虚线表示入射分量。',[0,.783,0],()=>{
   post(k,-3.983,h)
   k.cyl(-3.983,h,0,.413,.442,k.ink,'x')
   const rope=k.tube(samples(81,u=>[-3.74+u*7.48,h+shape(80*u),0]),.04,k.blue)
   k.hot(rope,slide('travel',16,0,160),'ew-resize')
   k.line(samples(81,u=>[-3.74+u*7.48,h+pulse(80*u),.08]),coral,.089)
  })
 }
}

const beats={
 id:'SO12',lesson:'X1.3.4',also:['P2.2'],title:'双音源拍频与调音',icon:'Waves',
 question:'两个频率稍有不同的音源同时振动，合振幅为什么会周期性起伏？',
 principle:'同一点接收两个等振幅纯音时，合振幅包络的绝对值正比于 |cos[π(f₁−f₂)t]|，每秒强弱变化次数为两频率差的绝对值。屏幕展现一秒内的包络，不输出声音。',
 steps:['先设两个频率相等，观察包络。','使第二音源比第一音源高 3 Hz，数一秒内的起伏。','改为低 3 Hz，比较拍频是否变化。'],
 ranges:[['f','标准音源',400,480,1,440,'Hz'],['diff','待调音源相对偏差',-8,8,1,3,'Hz']],
 read:s=>[['第二音源频率',s.f+s.diff,'Hz'],['拍频',Math.abs(s.diff),'Hz'],['拍周期',s.diff?round(1/Math.abs(s.diff),3):'无拍',s.diff?'s':'']],
 center:[0,1.914,0],height:4.36,span:9.237,pitch:10,yaw:-11,detail:'拆解拍频台',hint:'横拖任一振频旋钮，找出包络线保持水平的条件',
 draw(k,s){
  for(const j of [-1,1])k.lift(j===1?'待调音源':'标准音源','独立振荡的单频声源，两路声振动在接收处叠加。',[.546*j,.441,.826],()=>{
   const x=3.239*j
   base(k,x,1.874,1.58)
   k.box(x,1.866,0,1.606,3.028,1.18,deep,.076)
   k.cyl(x,2.495,.646,.699,.169,k.steel,'z')
   k.cyl(x,2.495,.744,.642,.056,k.ink,'z')
   k.ball(x,2.495,.769,.315,sea).scale.z=.133
   k.hot(k.cyl(x,1.113,.706,.275,.211,k.steel,'z'),j===1?slide('diff',6,-8,8):slide('f',36,400,480),'ew-resize')
   stamp(k,x,1.604,.62,1.334,.282,(j===1?s.f+s.diff:s.f)+' Hz')
  })
  k.lift('合成包络屏','显示一秒内合成振动能够达到的正、负边界。',[0,.728,-.455],()=>{
   base(k,0,4.328,1.449)
   post(k,0,1.249)
   panel(k,0,2.153,0,4.027,2.277,'beat/'+s.diff,(c,w,h)=>{
    c.fillStyle=deep;c.fillRect(0,0,w,h)
    for(let j=0;j<10;j++){c.fillStyle='#426482';c.fillRect(w*j/10,0,1,h)}
    c.lineWidth=.006*w;c.strokeStyle='#67ecc4'
    for(const a of [-1,1])curve(c,u=>[u*w,h*(.5+a*.426*Math.abs(cos(s.diff*pi*u)))],260)
   })
   stamp(k,0,.753,.243,1.935,.314,'总时间 1 s')
  })
 }
}

const slit={
 id:'SO13',lesson:'X1.3.3',title:'狭缝后的水波衍射',icon:'Waves',
 question:'改变缝宽与波长的比例，水波能否明显绕到挡板后方？',
 principle:'以狭缝处等间距同相的次波源叠加模拟圆形水波，忽略首尾反射和传播损失。波长与缝宽接近或更大时，绕过障碍物的现象更明显。每一帧显示瞬时波峰和波谷。',
 steps:['先把缝宽调至最小，观察波阵面弯曲的程度。','保持波长，增大缝宽。','然后保持缝宽，增大波长再比较。'],
 ranges:[['w','开口宽度',4,36,2,12,'cm'],['l','水波波长',6,22,1,10,'cm']],
 read:s=>[['缝宽与波长之比',round(s.w/s.l),''],['波长与缝宽之比',round(s.l/s.w),'']],
 center:[0,1.03,0],height:6.322,span:9.873,pitch:53,yaw:-8,detail:'拆开衍射水槽',hint:'横拖挡板改变狭缝宽度，比较两翼波纹',animate:true,
 draw(k,s,t){
  const d=.05*s.w,q=tau/(.1*s.l),p=tau*t*.741
  k.lift('平面波发生器','长条振片沿直线同时激发水面。',[0,.661,-.644],()=>{
   k.cyl(0,1.023,-2.321,.081,7.93,k.steel,'x')
   k.box(0,.746,-2.242+.106*sin(p),7.416,.29,.123,amber,.044)
   for(const i of [-1,1])k.box(i*3.622,.873,-2.439,.576,.892,.477,deep,.072)
  })
  k.lift('可调狭缝','两块挡板中间留出的开口让一部分波通过。',[0,1.017,0],()=>{
   for(const j of [-1,1])k.hot(k.box(j*(4.079+d)/2,.953,-1.001,4.079-d,.754,.166,k.ink,.048),slide('w',20*j,4,36,2),'ew-resize')
  })
  k.lift('观察水槽','缝后各处的振动由缝上多个次波源叠加而成。',[0,-.137,.486],()=>{
   base(k,0,8.58,5.526);k.box(0,.473,0,8.24,.176,5.294,sea,.041)
   for(const j of [-1,1])k.box(4.144*j,.633,0,.131,.381,5.324,k.steel)
   for(let j=0;j<43;j++){
    const z=-2.182+.112*j
    k.line(samples(87,u=>{
     const x=8.13*(u-.5)
     let h=z<-1?sin(p-q*(z+1)):0
     if(z>=-1)for(let i=-6;i<=6;i++)h+=sin(p-q*hypot(x-i*d/6,z+1))/13
     return [x,.759+.142*h,z]
    }),'#83eff7')
   }
  })
 }
}
export default [harmonics,pipes,longitude,reflected,beats,slit]
