import {pi,tau,sin,cos,sqrt,copper,dark,enamel,ice,glow,amber,curve,fix,adjust,tag,base,stand,helix,define} from './exp-electric-kit.js'

const e=1.602176634e-19,me=9.1093837e-31,mp=1.672621924e-27
const green='#77ffcb'
function emitter(k,x,y){
 for(const [d,r,h,m] of [[-.382,.379,.116,dark],[-.067,.242,.52,k.steel],[.191,.259,.052,copper],[.308,.193,.057,k.gold],[.468,.265,.074,dark]]){
   k.cyl(x+d,y,0,r,h,m,'x')
 }
 k.cyl(x+.512,y,0,.077,.031,amber,'x')
 helix(k,x-.111,y,0,.264,.417,6,'x',.023)
}
function target(k,x,y,r){
 k.cyl(x,y,0,r,.109,dark,'x')
 k.cyl(x+.078,y,0,.941*r,.039,'#062e3d','x')
 k.ring(x+.058,y,0,.943*r,.043,k.steel,'x')
 for(let j=-5;j<=5;j++){
   const d=j*.15*r,h=sqrt((r*.89)**2-d*d)
   k.line([[x+.101,y+d,h],[x+.101,y+d,-h]],'#24515b')
   k.line([[x+.101,y+h,d],[x+.101,y-h,d]],'#24515b')
 }
}
const amplitude=s=>s.V*.05*.175/(2*.02*s.U)*100
function scope(k,s,t){
 const a=amplitude(s)/5.12,Y=2.592
 base(k,'示波管原理',fix(amplitude(s),2)+' cm',8.193,3.555)
 k.lift('电子枪','电子从阴极释放，经过加速电压后形成束流。横拖电子枪调整加速电压。',[-.934,.413,.253],()=>{
   stand(k,-2.921,0,2.106)
   emitter(k,-3.118,Y)
   adjust(k,k.cyl(-3.598,Y,0,.532,.191,dark,'x'),'U',500,2000,50)
   for(const d of [-1,1])k.tube([[-3.699,Y,.23*d],[-3.914,2.137,.239*d],[-3.862,1.619,.366*d],[-3.442,.785,.482*d]],.04,d>0?k.red:dark)
 })
 k.lift('真空玻壳','抽去管内气体，减小电子与气体分子的碰撞。玻壳形状作透视简化。',[0,.883,-1.768],()=>{
   k.cyl(-.34,Y,0,1.499,6.421,ice,'x')
   for(const x of [-3.523,2.842])k.ring(x,Y,0,1.497,.046,k.steel,'x')
 })
 k.lift('竖直偏转板','上下两块偏转板接入正弦信号。电子偏向电势较高的一侧。',[-.513,1.211,.735],()=>{
   for(const d of [-1,1]){
     adjust(k,k.box(-1.489,Y+.44*d,0,1.094,.09,.997,copper,.027),'V',0,120,5,true)
     k.rod([-1.439,Y+.44*d,0],[-1.439,Y+.44*d,1.418],.033,k.steel)
     k.cyl(-1.439,Y+.44*d,1.46,.083,.147,d>0?k.red:k.blue,'z')
   }
 })
 k.lift('水平扫描板','扫描电压在一个扫描周期内线性变化，使光点在屏幕上扫过一行。',[.531,-.348,1.534],()=>{
   for(const d of [-1,1]){
     k.box(.008,Y,.439*d,1.11,1.025,.092,k.gold,.017)
     k.cyl(.008,Y-1.061,.439*d,.046,1.139,k.steel)
     k.cyl(.008,Y-1.634,.439*d,.125,.165,dark)
   }
 })
 k.lift('荧光屏','电子束落在荧光屏上形成光点，余辉使一条完整的波形可见。右视更清楚。',[1.046,.431,0],()=>{
   stand(k,2.872,0,1.147)
   target(k,2.886,Y,1.534)
   const at=u=>[3.001,Y+a*sin(u*tau*s.cycles),1.034-2.068*u]
   k.line(curve(190,at),green)
   const u=(t*.371)%1
   k.ball(...at(u),.063,glow)
   const end=at(u)
   k.line(curve(68,v=>{
     const x=-2.623+v*5.448,dx=x+2.036
     const rise=dx<=0?0:dx<1.094?dx*dx/2:1.094*(dx-.547)
     return [x,Y+(end[1]-Y)*rise/(1.094*4.314),end[2]*Math.max(0,x-.016)/2.809]
   }),green)
 })
}
const drift=curve(6,x=>sqrt(1+6*x))
const unit=5.341/drift.reduce((sum,v)=>sum+v)
function linac(k,s,t){
 const y=2.464
 base(k,'直线加速器',s.U*drift.length+' keV')
 k.lift('真空外管','连续金属漂移管沿轴线排列，外管保证束流在低压环境中运行。',[0,.964,-1.407],()=>{
   for(const x of [-3.377,3.363]){
     stand(k,x,0,1.556)
     k.ring(x,y,0,.947,.074,k.steel,'x')
     k.cyl(x,y,0,.955,.157,dark,'x')
   }
   k.cyl(0,y,0,.945,6.68,ice,'x')
   emitter(k,-3.229,y)
 })
 let x=-2.742
 const pts=[]
 for(let i=0;i<drift.length;i++){
   const w=drift[i]*unit
   pts.push([x,x+w])
   x+=w+.066
 }
 const clock=t*2*s.f/15,step=Math.floor(clock)%drift.length
 k.lift('交变电源与母线','相邻管接不同的电源端。离子经过一段漂移管的时间约为半个周期。',[0,-.539,.429],()=>{
   for(const d of [-1,1]){
     k.rod([-2.787,y+d*.754,0],[3.067,y+d*.754,0],.047,k.gold)
     k.cyl(-2.957,y+d*.754,0,.118,.296,d>0?k.red:k.blue,'x')
   }
   tag(k,-1.477,1.085,.648,s.f+' MHz',1.575)
 })
 for(const sign of [0,1]){
   k.lift(sign?'偶数号漂移管':'奇数号漂移管','管内电场近似为零。粒子越快，漂移管越长，以保持相同的飞行时间。',[0,sign?-1.009:1.05,.725],()=>{
     for(let i=sign;i<drift.length;i+=2){
       const [a,b]=pts[i],m=sign===step%2?k.blue:k.red
       const shell=k.cyl((a+b)/2,y,0,.382,b-a,{color:'#df884e',opacity:.337,roughness:.46},'x')
       adjust(k,shell,'U',5,30,1,true)
       for(const p of [a,b])k.ring(p,y,0,.387,.026,copper,'x')
       k.rod([(a+b)/2,y+(sign?-1:1)*.387,0],[(a+b)/2,y+(sign?-1:1)*.754,0],.032,k.steel)
       k.cyl((a+b)/2,y+(sign?-1:1)*.754,0,.064,.105,m)
     }
   })
 }
 k.lift('同步质子束','从首个狭缝获得动能。按半周期等时通过每节管，亮点移动表示能量逐级增加。',[.24,.046,1.414],()=>{
   k.line([[-2.844,y,0],[3.269,y,0]],'#e09728')
   const [a,b]=pts[step]
   k.ball(a+(b-a)*(clock%1),y,0,.11,amber)
   let last=3.717
   for(let i=0;i<drift.length;i++){
     const [x,X]=pts[i],v=3.717+(i+1)*s.U*.0047
     k.rod([x-.032,last,0],[x-.032,v,0],.014,k.red)
     k.rod([x-.032,v,0],[X+.034,v,0],.021,i<=step?k.red:metal)
     last=v
   }
 })
}
const metal='#8299a7'
const helmB=s=>(4/5)**1.5*4*pi*1e-7*130*s.I/.15
const helmR=s=>sqrt(2*me*s.U/e)/helmB(s)
function helmholtz(k,s,t){
 const R=helmR(s)*14,y=2.721
 base(k,'洛伦兹力演示仪',fix(helmR(s)*200,2)+' cm',7.894,3.913)
 for(const d of [-1,1]){
   k.lift(d<0?'后侧亥姆霍兹线圈':'前侧亥姆霍兹线圈','两线圈半径相同、同轴且通入同向电流，中心附近的磁场接近均匀。',[d*1.319,.325,d*1.02],()=>{
     const z=d*.905
     for(const x of [-1.557,1.557])stand(k,x,z,1.802)
     k.ring(0,y,z,1.782,.177,dark)
     for(let j=-3;j<=3;j++){
       const ring=k.ring(0,y,z+j*.043,1.876,.032,copper)
       adjust(k,ring,'I',1,2,.05,true)
     }
     for(let j=0;j<8;j++){
       const a=tau*j/8
       k.box(1.787*cos(a),y+1.787*sin(a),z,.481,.184,.428,metal,.043).rotation.z=a
     }
   })
 }
 k.lift('低压气体玻璃泡','电子碰撞稀薄气体，使电子束轨迹发光。玻璃泡中心处近似使用匀强磁场。',[0,1.23,-.934],()=>{
   k.ball(0,y,0,1.602,ice)
   for(const d of [-1,1]){
     k.cyl(d*2.259,y,0,.195,1.487,k.steel,'x')
     stand(k,d*2.813,0,y)
   }
 })
 k.lift('电子枪与光迹','电子从下端沿切线出射。电子的负电荷决定偏转方向，磁场力只改变速度方向。',[0,-.562,1.316],()=>{
   emitter(k,-.526,y-.916)
   const at=u=>[R*sin(tau*u),y-.916+R*(1-cos(tau*u)),0]
   k.tube(curve(84,at),.02,glow)
   k.ball(...at(t*s.I*.407),.054,amber)
   k.line([at(0),at(.5)],'#ade6ff',.059)
   tag(k,2.784,1.143,.259,k.hidden?'—':fix(helmB(s)*1000,2)+' mT')
 })
}
function potential(k,s,t){
 const y=2.357
 base(k,'电场加速管',fix(s.U,2)+' keV')
 k.lift('粒子源','发射初速度可以忽略的质子，正电荷向低电势一端加速。',[-.474,-.282,.797],()=>{
   stand(k,-3.213,0,2.198);emitter(k,-3.229,y)
 })
 for(const d of [-1,1]){
   k.lift(d<0?'高电势极板':'低电势极板','两极板之间的电压固定，板间距减小时电场增强。忽略边缘场。',[d*.485,d<0?1.297:-.295,d*.86],()=>{
     const x=d*s.d*.162
     stand(k,x,0,1.274)
     const p=k.cyl(x,y,0,1.202,.09,k.steel,'x')
     adjust(k,p,'d',5,15,1)
     k.ring(x,y,0,1.173,.049,d<0?k.red:k.blue,'x')
     k.cyl(x,y,0,.118,.125,dark,'x')
     k.tube([[x,y-1.094,.412],[x+d*.447,1.167,.73],[x+d*.85,.735,.636]],.041,d<0?k.red:dark)
   })
 }
 k.lift('电场与质子','电场在两板间做正功。离开电场后，质子以出口速度做匀速直线运动。',[.179,.287,1.909],()=>{
   for(const d of [-1,1])for(let i=-1;i<=1;i++)k.arrow([-.16*s.d,y+.582*d,i*.558],[.16*s.d,y+.582*d,i*.558],copper,.018+.003*s.U)
   const progress=(t*.42)%1
   const x=s.manual?s.sample/100:progress*progress
   k.ball(-.16*s.d+.32*s.d*x,y,0,.09,amber)
   if(!k.hidden){
     // Normalised energy vs distance. Both traces use the same scale eU.
     const bg='#092941',K='#ffc749',P='#61f1e0',z=-.54
     k.box(0,4.015,z,5.53,1.19,.102,bg,.046)
     k.label(-2.109,4.23,z+.07,'动能',.176,K)
     k.label(-2.109,3.82,z+.07,'电势能',.176,P)
     const X=v=>-1.43+v*3.05,Y=v=>3.625+v*.766
     const point=(a,b,h=.082)=>[X(a),Y(b),z+h]
     k.line([point(0,1),point(0,0),point(1,0)],'#779da9')
     k.rod(point(0,0),point(1,1),.018,K)
     k.rod(point(0,1),point(1,0),.018,P)
     k.rod(point(x,0,.106),point(x,1,.106),.008,enamel)
     k.ball(...point(x,x,.147),.05,K)
     k.ball(...point(x,1-x,.126),.05,P)
     k.label(2.144,4.247,z+.073,'eU',.198,'#ffffff')
     k.label(2.144,3.774,z+.073,'位移 →',.166,'#d3faff')
   }
   k.line([[-2.762,y,0],[3.062,y,0]],green)
   k.cyl(3.11,y,0,.48,.166,dark,'x');stand(k,3.11,0,1.982)
 })
}
const weight=4*pi/3*890*(.72e-6)**3*9.8
const oilForce=s=>s.balance?weight:s.n*e*s.U/.005
const balanceVoltage=s=>weight*.005/(s.n*e)
function oil(k,s,t){
 const y=2.536,ratio=oilForce(s)/weight
 base(k,'油滴观察仪',fix(oilForce(s)*1e15,2)+' fN',8.188)
 k.lift('喷雾器与观察器','通过喷雾器形成细小油滴，选取一滴带负电的油滴观察。',[0,.854,-1.122],()=>{
   k.cyl(-.266,y,0,1.361,2.309,ice)
   k.cyl(-.266,3.92,0,.572,.444,enamel)
   k.cyl(-.266,4.152,0,.627,.088,k.steel)
   k.tube([[-.673,3.988,0],[-1.015,4.351,0],[-1.668,4.35,0],[-2.276,4.171,0]],.06,k.steel)
   k.ball(-2.621,4.147,0,.411,k.red)
 })
 k.lift('电容器极板','上板带正电，下板带负电，电场向下，负油滴受到的电场力向上。',[-.85,-.409,.622],()=>{
   for(const d of [-1,1]){
     const p=k.cyl(-.266,y+1.112*d,0,1.406,.105,d>0?copper:dark)
     adjust(k,p,'U',0,300,1,true)
     k.ring(-.266,y+1.112*d,0,1.409,.042,k.gold,'y')
   }
   k.cyl(-.266,1.066,0,.53,.596,k.steel)
 })
 k.lift('横向照明与观测筒','从侧面照亮油滴，记录它在刻线附近的运动。',[.658,.68,.443],()=>{
   for(const d of [-1,1]){
     stand(k,-.266+d*2.315,0,2.314)
     k.cyl(-.266+d*2.315,y,0,.372,1.474,dark,'x')
     k.cyl(-.266+d*1.579,y,0,.291,.078,d<0?amber:k.glass,'x')
     k.cyl(-.266+d*2.972,y,0,.429,.18,k.steel,'x')
   }
 })
 k.lift('油滴受力','油滴同时受重力和电场力。方向按合力判别，绘制的位置与速度仅作定性示意。',[0,.173,1.809],()=>{
   const motion=Math.tanh((ratio-1)*3),z=.415
   const value=y+.667*Math.min(1,(t*.462%1)*1.38)**2*motion
   const point=[-.266,value,z]
   k.ball(...point,.115,k.gold)
   k.arrow(point,[-.266,value-.315,z],k.red,.021)
   if(s.U)k.arrow(point,[-.266,value+Math.min(.398,.315*ratio),z],k.blue,.021)
   for(let i=-5;i<=5;i++)k.box(.264,y+.183*i,z,i?.101:.204,.012,.015,metal)
 })
}
export default define([
 {id:'EM24',lesson:'B3.10.5',title:'示波管与电子束偏转',animate:true,icon:'Zap',
  question:'增大加速电压后，相同偏转信号产生的波形会变高还是变矮？',
  principle:'竖直偏转电压峰值 V，电子加速电压 U。偏转板长 l = 5 cm，间距 d = 2 cm，板尾至屏距离 L = 15 cm。忽略边缘场，屏上偏移峰值 y = Vl(L + l/2)/(2Ud)。水平扫描按线性变化示意。',
  steps:['观察电子枪、偏转板和荧光屏。','保持加速电压固定，调节偏转峰值。','改变扫描周期内的信号周期数，比较波形。'],
  ranges:[['V','偏转峰值',0,120,5,85,'V'],['U','加速电压',500,2000,50,800,'V'],['cycles','每屏周期数',1,4,1,2,'个']],
  read:s=>[['最大偏移',fix(amplitude(s),2),'cm'],['峰峰值',fix(2*amplitude(s),2),'cm'],['入射速率',fix(sqrt(2*e*s.U/me)/1e6,2),'×10⁶ m/s']],
  pitch:12,yaw:37,span:10.68,draw:scope,hint:'上下拖动竖直偏转板 · 旋转到右侧观察屏幕'},
 {id:'EM25',lesson:'X2.1.4',also:['B3.10.5'],title:'直线加速器与漂移管',animate:true,
  question:'为什么沿质子的运动方向，漂移管一节比一节长？',
  principle:'理想质子每过一个窄缝增加 eU 的能量。忽略过缝时间，各管内漂移时间均为 1/(2f)，第 n 管长 Lₙ = √(2neU/m) / (2f)。图示七级加速，按总长自动缩放，顶部阶梯表示能量。',
  steps:['观察管长和能量阶梯。','提高加速电压，比较末管长度和末动能。','提高交变电源频率，比较所需管长。'],
  ranges:[['U','每级电压',5,30,1,15,'kV'],['f','交变频率',5,30,1,15,'MHz']],
  read:s=>[['首管长度',fix(100*sqrt(2*e*s.U*1000/mp)/(2*s.f*1e6)),'cm'],['末管长度',fix(100*sqrt(14*e*s.U*1000/mp)/(2*s.f*1e6)),'cm'],['末动能',s.U*7,'keV']],
  pitch:11,yaw:-11,center:[0,2.322,0],draw:linac,hint:'上下拖动管壁改变电压 · 比较七级能量阶梯'},
 {id:'EM26',lesson:'X2.1.3',also:['X2.1.2'],title:'洛伦兹力演示仪与电子比荷',animate:true,
  question:'怎样通过玻璃泡中发光圆环的直径测出电子比荷？',
  principle:'两线圈半径及间距均为 15 cm，每只 130 匝。近中心处 B = (4/5)³ᐟ²μ₀NI/R。电子垂直进入匀强磁场，结合加速电压 U 得 e/m = 2U/(B²r²)。忽略电子碰撞造成的能量损失。',
  steps:['辨认玻璃泡、电子枪和线圈。','保持加速电压不变，逐步增加线圈电流。','记录轨道直径与磁场，反算电子比荷。'],
  ranges:[['I','线圈电流',1,2,.05,1.3,'A'],['U','加速电压',100,250,10,180,'V']],
  read:s=>[['磁感应强度',fix(helmB(s)*1000,3),'mT'],['轨道直径',fix(200*helmR(s),2),'cm'],['电子比荷',fix(2*s.U/(helmB(s)*helmR(s))**2/1e11,3),'×10¹¹ C/kg']],
  pitch:8,yaw:17,center:[0,2.364,0],height:5.859,draw:helmholtz,hint:'上下拖动线圈改变电流 · 观察电子束圆环'},
 {id:'EM27',lesson:'B3.10.5',also:['B3.10.2'],title:'平行板间的电场加速',animate:true,
  question:'只改变极板间距，质子飞出时的速率会改变吗？',
  principle:'质子从静止开始，匀强电场 E = U/d。以低电势极板为零势能面，经过板距的 x 倍时，动能为 xeU，电势能为 (1−x)eU。出口速率 v = √(2eU/m)。两条线以 eU 为满量程，自动演示统一播放时长。读数按指定取样位置计算。',
  steps:['观察质子加速时两条能量线上的标记。','选定点观察，移动取样位置，找出两种能量相等的位置。','保持电压不变，增大间距，比较出口速率。'],
  choices:[['manual','观察方式',[[0,'自动演示'],[1,'定点观察']],0]],
  ranges:[['U','加速电压',1,6,.5,2,'kV'],['d','板间距',5,15,1,10,'cm'],['sample','取样位置',0,100,1,50,'%']],
  read:s=>[['电场强度',fix(s.U*100/s.d,1),'kV/m'],['出口动能',s.U,'keV'],['出口速率',fix(sqrt(2*e*s.U*1000/mp)/1000,1),'km/s'],['取样点动能',fix(s.U*s.sample/100,3),'keV'],['取样点电势能',fix(s.U*(100-s.sample)/100,3),'keV']],
  pitch:12,yaw:-19,center:[0,2.41,0],draw:potential,hint:'横拖极板改变板距 · 选定点观察，比较两种能量'},
 {id:'EM28',lesson:'B3.10.3',also:['B3.9.1'],title:'带电油滴的悬浮条件',animate:true,
  question:'电压达到多大时，油滴受到的电场力刚好平衡重力？',
  principle:'取油滴半径 0.72 μm，密度 890 kg/m³，板距 d = 5 mm，g = 9.8 m/s²。忽略浮力，悬浮条件为 neU/d = mg。动画仅示意油滴由静止释放时的运动方向，忽略布朗运动。',
  steps:['调低电压，判断油滴的初始运动方向。','增加电压，比较电场力和重力。','切换到自动平衡，改变电子数，计算新的平衡电压。'],
  choices:[['balance','供电方式',[[0,'手动电压'],[1,'自动平衡']],0]],
  ranges:[['U','极板电压',0,300,1,140,'V'],['n','多余电子数',2,8,1,3,'个']],
  read:s=>[['重力',fix(weight*1e15,2),'fN'],['电场力',fix(oilForce(s)*1e15,2),'fN'],['平衡电压',fix(balanceVoltage(s),2),'V'],['初始趋势',oilForce(s)>weight?'向上':oilForce(s)<weight?'向下':'平衡','']],
  pitch:10,yaw:-12,draw:oil,hint:'上下拖动极板调整电压 · 对比重力和电场力'}
])
