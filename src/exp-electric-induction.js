import {pi,tau,sin,cos,sqrt,copper,bronze,dark,enamel,ice,glow,amber,curve,fix,adjust,tag,base,stand,helix,meter,define,click} from './exp-electric-kit.js'
const diskE=s=>s.B*pi*s.f*.15**2*s.dir
function disk(k,s,t){
 const w=t*tau*s.f*.1*s.dir,x=1.296,y=2.416
 base(k,'法拉第圆盘发电机',fix(diskE(s)*1000,1)+' mV')
 k.lift('铜盘与转轴','圆盘绕中心轴旋转。导体上不同半径的点线速度不同。',[.618,.395,.979],()=>{
   stand(k,x,-.554,2.415)
   adjust(k,k.cyl(x,y,0,1.458,.125,copper,'z'),'f',0,10,.5)
   k.ring(x,y,0,1.446,.041,k.gold)
   for(let i=0;i<8;i++){
     const a=w+i*pi/4
     k.rod([x+.191*cos(a),y+.191*sin(a),.066],[x+1.354*cos(a),y+1.354*sin(a),.066],.008,bronze)
   }
   k.cyl(x+1.25*cos(w),y+1.25*sin(w),.081,.061,.041,enamel,'z')
   k.cyl(x,y,0,.152,1.353,k.steel,'z')
   k.cyl(x,y,.62,.211,.121,k.gold,'z')
 })
 k.lift('磁场发生器','沿轴线向观察者的磁场覆盖铜盘，环形线圈仅作示意。',[.931,.28,-1.012],()=>{
   for(const d of [-1,1]){
     k.ring(x,y,d*.431,1.528,.085,dark)
     for(let j=0;j<3;j++)k.ring(x,y,d*(.391+j*.046),1.571,.026,k.steel)
   }
   for(let j=0;j<5;j++)k.arrow([x+sin(tau*j/5),y+cos(tau*j/5),-.693],[x+sin(tau*j/5),y+cos(tau*j/5),.663],k.blue,.025)
 })
 k.lift('电刷与毫伏表','一只电刷接触盘缘，另一只接触轴。点击盘缘的黑色电刷切换转向。',[-.737,.786,-.275],()=>{
   stand(k,-2.254,0,1.833)
   meter(k,-2.254,2.089,0,'mV',diskE(s)/.566)
   const a=k.box(-.324,y,0,.342,.195,.313,dark,.027)
   k.hot(a,click(q=>({dir:-q.dir})),'pointer')
   k.tube([[-.461,y,0],[-.952,2.713,.011],[-1.616,2.707,0]],.042,k.red)
   k.tube([[x,y,.716],[x,1.076,.929],[-1.046,.916,1.062],[-1.736,1.527,.054]],.044,dark)
   k.box(x,y,.729,.207,.317,.186,dark,.022)
 })
}
const damping=s=>.06+(s.slits?.08:.79)*s.B**2
function eddy(k,s,t){
 const time=t%6,a=.461*Math.exp(-damping(s)*time)*cos(5.28*time),x=2.59*sin(a),y=4.231-2.59*cos(a)
 base(k,'涡流阻尼摆',fix(damping(s),3)+' s⁻¹')
 k.lift('摆架与转轴','每六秒从相同摆角重新释放，比较前几个周期的振幅。',[-1.286,.63,-.629],()=>{
   k.cyl(-2.181,2.474,-.44,.094,3.519,k.steel)
   k.box(-1.011,4.231,-.44,2.618,.202,.259,dark,.053)
   k.cyl(0,4.231,-.207,.167,.876,k.gold,'z')
   k.tube(curve(40,v=>[2.59*sin(v-.5),4.231-2.59*cos(v),-.251]),.012,k.steel)
 })
 k.lift('导电摆片','开槽会限制大的涡流回路，磁阻尼减弱。点击摆片切换。',[1.329,.503,1.292],()=>{
   k.rod([0,4.231,0],[x,y,0],.067,k.steel)
   const at=(u,v)=>[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),0]
   const head=k.box(...at(0,.394),1.075,.153,.105,copper)
   head.rotation.z=a
   const pick=o=>k.hot(o,click(q=>({slits:1-q.slits})),'pointer')
   pick(head)
   for(let j=0;j<7;j++){
     const z=k.box(...at((j-3)*.151,-.073),s.slits?.085:.151,.793,.105,copper)
     z.rotation.z=a
     pick(z)
   }
 })
 k.lift('磁极','两磁极在摆片运动区域形成横向磁场。改变磁场，观察振幅包络变化。',[-.473,0,-1.136],()=>{
   for(const d of [-1,1]){
     k.box(0,1.378,d*.453,.806,1.101,.228,d<0?k.red:k.blue,.057)
     k.label(0,1.361,d*.453+.119,d<0?'N':'S',.239,'#fff')
   }
   k.box(0,.821,0,.966,.187,1.374,k.steel,.051)
   for(let j=0;j<5;j++)k.arrow([-.326+.163*j,1.806,-.329],[-.326+.163*j,1.806,.323],dark,.018)
 })
 k.lift('振幅显示器','用指数衰减的简化模型绘制角度随时间变化的曲线。',[.632,.91,.448],()=>{
   k.box(2.574,2.031,0,1.879,1.294,.466,dark,.069)
   stand(k,2.572,0,1.474)
   const pt=u=>[1.778+u*1.589,2.031+.434*Math.exp(-6*damping(s)*u)*cos(31.68*u),.248]
   k.line(curve(152,pt),'#5bdbd8')
   k.ball(...pt(time/6),.057,amber)
 })
}
const rl=s=>1.5*(1-Math.exp(-4*s.t/s.L))
function self(k,s){
 const I=rl(s)
 base(k,'自感与电流建立',fix(I,3)+' A')
 k.lift('带铁芯线圈','自感电动势阻碍电流变化，使电流需要一段时间才能接近稳态值。',[-.821,1.061,-.319],()=>{
   for(const x of [-2.86,-.701]){
     k.box(x,1.632,0,.217,1.817,1.283,dark,.051)
     k.cyl(x,2.057,0,.843,.161,enamel,'x')
   }
   k.cyl(-1.781,2.057,0,.433,2.846,k.steel,'x')
   k.cyl(-1.781,2.057,0,.528,2.047,bronze,'x')
   helix(k,-1.781,2.057,0,.57,1.962,9+Math.round(9*sqrt(s.L)),'x',.049)
   if(I>.01)k.arrow([-2.741,3.238,0],[-2.739+I*1.32,3.238,0],k.blue,.043)
 })
 k.lift('电源与合闸时刻','电路在零时刻接通 6 V 的电源。横拖开关相当于移动时间标记。',[.35,.059,1.328],()=>{
   k.box(.113,1.137,0,1.049,.816,1.539,k.steel,.107)
   k.box(.113,1.407,.784,.877,.204,.043,dark)
   adjust(k,k.cyl(-.271+.768*s.t/2,1.41,.842,.108,.126,k.red,'z'),'t',0,2,.01)
   for(const d of [-1,1])k.tube([[.113+.31*d,1.542,0],[.582*d,1.688,.468],[d>0?1.913:-2.251,1.587,.487]],.039,d>0?k.red:dark)
 })
 k.lift('电流表示数','读数从零增大到接近 1.5 A，量程按最大电流归一化。',[.838,.715,.175],()=>{
   stand(k,2.419,0,2.103)
   meter(k,2.419,2.434,0,'A',I/1.5)
 })
}
function mutual(k,s,t){
 const m=s.M*.001,v=s.rate*m
 base(k,'互感与感应电压',fix(-v*1000,1)+' mV')
 for(const d of [-1,1]){
   const x=-.938+d*(1.234-s.M*.024)
   k.lift(d<0?'一次线圈':'二次线圈',d<0?'调节一次电流随时间的变化率。':'只测量感应电压。靠近一次线圈表示互感增大。',[d*.516,d<0?1.146:.329,d*.931],()=>{
     stand(k,x,0,1.98)
     for(const v of [-1,1])k.ring(x+v*.633,2.338,0,.719,.094,dark,'x')
     const bobbin=k.cyl(x,2.338,0,.56,1.276,ice,'x')
     adjust(k,bobbin,'M',1,20,1)
     helix(k,x,2.338,0,.629,1.221,d<0?10:15,'x',.042)
     tag(k,x,1.102,.638,d<0?'一次':'二次',1.042)
   })
 }
 k.lift('变化磁通与仪表','两个绕组不直接接触，感应电动势与一次电流变化率成正比。',[.718,.775,-.414],()=>{
   stand(k,2.665,0,1.893)
   meter(k,2.665,2.295,0,'mV',-v/.2)
   if(s.rate)for(let j=0;j<5;j++){
     const a=tau*j/5
     const p=u=>[-.9+2.157*cos(tau*u),2.351+1.179*sin(tau*u)*cos(a),1.187*sin(tau*u)*sin(a)]
     k.line(curve(63,p),'#40adc5')
     k.ball(...p(t*s.rate*.051),.045,glow)
   }
   for(let i=0;i<2;i++)k.tube([[.037+i*.471,1.836,0],[.634+i*.515,1.335,.39],[1.857+i*.605,1.026,.543],[2.482+i*.263,1.468,0]],.031,i?k.red:dark)
 })
}
const pairForce=s=>.2*s.A*s.B/s.d*100
function currents(k,s){
 const attraction=s.sign>0,d=s.d*.176
 base(k,'平行电流作用',fix(pairForce(s),2)+' μN/m')
 k.lift('绝缘横梁','两根导线保持平行，距离取中心线间距。',[0,.726,-.83],()=>{
   for(const x of [-2.581,2.581])k.cyl(x,2.449,-.362,.092,3.489,k.steel)
   k.box(0,4.143,-.214,5.514,.199,.75,dark,.047)
   k.box(0,.881,-.214,5.514,.199,.75,dark,.047)
 })
 for(const q of [-1,1]){
   const x=q*d,sign=q<0?1:s.sign
   k.lift(q<0?'左导线':'右导线','点击交换两电流的相对方向。蓝色箭头表示磁场对该导线的作用力。',[.853*q,.037,1.146],()=>{
     const conductor=k.cyl(x,2.514,0,.103,3.266,copper)
     k.hot(conductor,click(p=>({sign:-p.sign})),'pointer')
     for(const y of [.971,4.043])k.cyl(x,y,0,.178,.275,k.gold)
     k.arrow([x,2.52-.953*sign,.214],[x,2.52+.953*sign,.214],k.red,.042)
     const len=attraction?Math.min(d*.82,.22+pairForce(s)*.0026):.353+Math.min(.854,pairForce(s)*.0026)
     k.arrow([x,2.52,.296],[x-q*s.sign*len,2.52,.296],k.blue,.036)
     for(const y of [1.468,3.531])k.ring(x,y,0,.77*d,.014,'#49a4ab','y')
   })
 }
}
export default define([
 {id:'EM29',lesson:'X2.2.2',title:'法拉第圆盘发电机',animate:true,
  question:'导体绕自身转轴转动，盘缘和中心之间有电势差吗？',principle:'实心导电盘半径 R = 0.15 m，在垂直盘面的匀强磁场中转动。开路电压 U = BωR²/2。磁场向外，取盘缘相对轴心的电势差。',
  steps:['从零逐渐提高转速。','改变磁场，记录圆盘两端的电压。','把圆盘反转，比较毫伏表的偏转。'],
  ranges:[['f','转频',0,10,.5,4,'Hz'],['B','磁感应强度',.05,.8,.05,.45,'T']],choices:[['dir','正面看转向',[[1,'逆时针'],[-1,'顺时针']],1]],
  read:s=>[['盘缘电势差',fix(diskE(s)*1000,2),'mV'],['边缘线速度',fix(s.f*tau*.15,2),'m/s']],
  draw:disk,hint:'横拖圆盘调转频 · 旋转按十分之一速度演示'},
 {id:'EM30',lesson:'X2.2.3',title:'开槽摆片与涡流阻尼',animate:true,
  question:'同一块导电摆片开槽后，为什么停得更慢？',principle:'摆片进出磁场产生涡流，动能逐渐转化为内能。取振幅包络 A = A₀ exp(−βt)。阻尼系数采用随磁场平方增大的示意值，保留少量机械摩擦。',
  steps:['观察整片在磁场中摆动。','切换开槽摆片，比较相同时间后的振幅。','降低磁场，比较理论包络。'],
  ranges:[['B','磁感应强度',0,1,.05,.85,'T'],['t','包络取样时刻',0,6,.2,3,'s']],choices:[['slits','摆片',[[0,'整片'],[1,'开槽']],0]],
  read:s=>[['振幅保留',fix(100*Math.exp(-damping(s)*s.t),1),'%'],['阻尼系数',fix(damping(s),3),'s⁻¹']],
  draw:eddy,hint:'点击摆片切换开槽 · 动画每六秒重新释放'},
 {id:'EM31',lesson:'X2.2.4',title:'通电自感与电流建立',
  question:'接通电源的瞬间，线圈中的电流会达到稳态吗？',principle:'开关接通 6 V 恒压源，回路电阻 R = 4 Ω。按理想 RL 电路 I = (U/R)(1 − exp(−Rt/L))，时间常数 τ = L/R。',
  steps:['把观察时刻移到零。','在一个时间常数时读取电流。','增大电感，比较相同时间的读数。'],
  ranges:[['t','接通后时间',0,2,.01,.14,'s'],['L','自感系数',.2,2,.2,.8,'H']],
  read:s=>[['电流',fix(rl(s),3),'A'],['时间常数',fix(s.L/4,3),'s'],['磁场储能',fix(.5*s.L*rl(s)**2,3),'J']],
  draw:self,hint:'横拖开关上的红色标记调节观察时刻'},
 {id:'EM32',lesson:'X2.2.4',title:'双线圈互感实验',animate:true,
  question:'两个线圈没有导线连接，二次线圈也能产生电动势吗？',principle:'互感系数 M 固定时，二次感应电动势 ε₂ = −M ΔI₁/Δt。按相同绕向和同名端约定正方向。光点示意磁通的变化方向，距离与互感的关系为示意。',
  steps:['将一次电流变化率设为零。','分别设置正负变化率。','增大互感，比较二次电动势。'],
  ranges:[['rate','一次电流变化率',-10,10,1,6,'A/s'],['M','互感系数',1,20,1,12,'mH']],
  read:s=>[['二次电动势',fix(-s.M*s.rate,2),'mV'],['磁链变化率',fix(s.rate*s.M,2),'mWb/s']],
  draw:mutual,hint:'横拖线圈骨架改变互感 · 比较指针偏转'},
 {id:'EM33',lesson:'X2.1.1',title:'平行通电导线间的作用力',
  question:'两根导线中的电流反向后，相互作用力怎样改变？',principle:'长直平行导线在空气中相距 d，两者间每米作用力大小为 μ₀I₁I₂/(2πd)。同向相吸，反向相斥，忽略回路线段的影响。',
  steps:['比较红色电流箭头与蓝色受力箭头。','将其中一根导线电流反向。','保持电流，增大两线间距。'],
  ranges:[['d','间距',2,12,1,7,'cm'],['A','左导线电流',1,8,.5,5,'A'],['B','右导线电流',1,8,.5,6,'A']],choices:[['sign','电流方向',[[1,'同向'],[-1,'反向']],1]],
  read:s=>[['单位长度受力',fix(pairForce(s),2),'μN/m'],['相互作用',s.sign>0?'吸引':'排斥','']],
  draw:currents,hint:'点击导线反向 · 蓝色箭头表示受力'}
])
