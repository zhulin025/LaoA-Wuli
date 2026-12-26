import {pi,tau,sin,cos,amber,adjust,define,click,fix,wire,pedestal,dark,copper,rubber,marine,lcd,stand,enamel,sides,terminal,tag,meter,ice,base,curve,glow,limit,power,resistor,pivot} from './supp-electric-kit.js'

const e=1.602176634e-19
const drift=s=>s.q*e*s.E*1000/(6*pi*1.8e-5*1e-6)
const capture=s=>Math.min(1,drift(s)*.5/s.v/.05)
function precipitator(k,s,t){
 const ratio=drift(s)*.5/s.v/.05
 base(k,'静电除尘器',fix(capture(s)*100,1)+' %',8.858,3.728)
 k.lift('送风与荷电区','颗粒经过荷电区后携带负电。气流速度增大时，在收集区停留时间缩短。',[-.62,.84,-.61],()=>{
   stand(k,-3.221,0,1.886)
   k.cyl(-3.37,2.604,0,.908,1.061,dark,'x')
   for(const d of sides)k.ring(-3.37+d*.521,2.604,0,.881,.046,k.gold,'x')
   for(let j=0;j<5;j++){
     const a=t*s.v*7+j*tau/5
     k.box(-3.928,2.604+.391*cos(a),.391*sin(a),.117,.721,.248,k.steel,.043).rotation.x=a
   }
   k.cyl(-3.977,2.604,0,.234,.263,marine,'x')
   for(let h=-2;h<=2;h++)k.rod([-2.817,2.601+h*.311,-.84],[-2.817,2.601+h*.311,.84],.035,copper)
 })
 k.lift('集尘极板与观察窗','上板为正。带负电的粉尘在近似匀强电场中向上迁移，碰到极板即被捕获。',[0,1.08,.927],()=>{
   for(const x of [-1.847,1.811])stand(k,x,0,1.373)
   for(const d of sides){
     const h=2.575+d*1.147
     const plate=k.box(.086,h,0,5.411,.149,2.35,d>0?copper:k.steel,.042)
     adjust(k,plate,'E',0,60,2,true)
     k.box(.086,h,1.161,5.376,.129,.048,d>0?k.red:k.blue)
     k.label(.091,h,1.197,d>0?'＋    ＋    ＋    ＋':'−    −    −    −',.134,'#fff')
     k.box(.086,2.575,1.122*d,5.357,2.141,.033,ice)
   }
   for(let j=0;j<56;j++){
     const f=(t*s.v*.794+j*.617)%1,v=(j*31%56+.5)/56
     const hit=(1-v)/Math.max(ratio,1e-8)
     k.ball(-2.529+5.167*Math.min(f,hit),1.591+1.996*Math.min(1,v+ratio*f),.823*cos(j*1.61),.046,hit<=f?dark:marine)
   }
 })
 k.lift('出口与采样管','比较出口与入口的颗粒比例。理想模型只计算均匀分布粉尘被捕获的份额。',[.73,.109,-.157],()=>{
   k.box(3.097,2.591,0,.533,2.279,2.361,marine,.107)
   adjust(k,k.cyl(3.731,2.591,0,.827,.981,k.steel,'x'),'v',.1,.5,.025)
   k.ring(4.2,2.591,0,.793,.041,dark,'x')
   for(let j=0;j<12*(1-capture(s));j++)k.ball(4.226+(t*.51+j*.431)%1*.417,2.591+.537*cos(j*8),.477*sin(j*8),.052,dark)
 })
}
const aim=s=>s.V*.04*(.105+.04/2)/(.02*2*s.U)
function deflect(k,s,t){
 const y=2.529,scale=40,l=.04,L=.105
 base(k,'电子束偏转靶',fix(1000*aim(s))+' mm',9.047)
 k.lift('电子枪与准直孔','电子经过加速电压后由左向右入射。入射方向与偏转电场垂直。',[-.413,.647,-.824],()=>{
   stand(k,-3.539,0,2.425)
   for(const [x,r,l,m] of [[-3.71,.496,.937,dark],[-3.244,.462,.088,copper],[-3.013,.261,.39,k.steel],[-2.801,.341,.106,marine]])k.cyl(x,y,0,r,l,m,'x')
   k.cyl(.093,y,0,1.385,6.297,ice,'x')
 })
 k.lift('偏转极板','正偏转电压表示上板电势高，电子向上偏。忽略边缘场。',[0,.946,.76],()=>{
   for(const d of sides){
     const block=k.box(-1.809,y+d*.454,0,1.6,.106,.989,s.V*d>0?k.red:s.V? k.blue:k.steel,.037)
     adjust(k,block,'V',-120,120,5,true)
     wire(k,d>0?k.red:rubber,[-1.8,y+d*.469,-.446],[-1.784,y+d*.716,-1.552],[-1.442,.864,-1.663])
   }
   k.line([[-2.608,y,0],[3.208,y,0]],'#176394',.087)
 })
 k.lift('荧光靶与标尺','观察靶上光斑相对零线的位置。亮线分为板间的抛物线和出射后的直线。',[.642,.223,.348],()=>{
   stand(k,3.316,0,1.572)
   k.cyl(3.336,y,0,1.402,.191,dark,'x')
   k.cyl(3.21,y,0,1.298,.046,marine,'x')
   for(let j=-15;j<=15;j++)k.box(3.176,y+.08*j,.423,.028,.013,j%5 ? .167:.311,enamel)
   const path=f=>{
     const x=(l+L)*f,dy=aim(s)*(x<l?x*x/(2*l):x-.5*l)/(L+.5*l)
     return [-2.609+scale*x,y+scale*dy,0]
   }
   k.tube([[-2.806,y,0],...curve(43,path)],.018,glow)
   k.ball(...path(1),.084,amber)
   k.ball(...path((t*.56)%1),.043,enamel)
 })
}
const capacity=s=>8.8541878128*(1+(s.er-1)*s.f/100)
const volts=s=>s.open?100*8.8541878128/capacity(s):100
function insert(k,s){
 const x=-3.873+s.f*.0292
 pedestal(k,'电介质插入实验',9.127,4.48)
 k.lift('上下平行极板','两极面积和间距固定。电介质板沿极板方向插入，相当于两个并联电容器。',[0,.884,-1.044],()=>{
   for(const u of [-1.983,.171])stand(k,u,0,1.803)
   for(const d of sides){
     k.box(-.953,2.354+d*.541,0,2.923,.132,2.605,copper,.042)
     for(let j=0;j<11;j++)k.box(-2.41+.292*j,2.973,1.164,.019,.017,j%5 ? .139:.26,dark)
   }
 })
 k.lift('绝缘介质滑板','横拖外露手柄改变覆盖面积，占比为零时两板之间全为空气。',[-.532,-.31,1.136],()=>{
   adjust(k,k.box(x,2.354,0,2.912,.862,2.61,{color:'#55b6da',opacity:.71},.028),'f',0,100,5)
   adjust(k,k.cyl(x,2.354,1.504,.174,.449,marine,'z'),'f',0,100,5)
   k.cyl(x,2.354,1.796,.246,.169,dark,'z')
   k.label(x,2.354,1.891,'εᵣ',.174,'#fff')
 })
 k.lift('电源开关与静电电压表','点击开关切换恒电压与先充电再断开。断开模式每次都以空板充至 100 V 为起点。',[.891,.382,.76],()=>{
   k.box(2.564,2.147,0,2.645,2.811,1.053,marine,.113)
   meter(k,2.564,2.568,.571,'V',volts(s)/100)
   const lever=k.box(2.568,1.242,.697,.612,.382,.274,s.open?dark:k.red,.069)
   lever.rotation.x=s.open ? .333:-.333
   k.hot(lever,click(q=>({open:1-q.open})),'pointer')
   for(const d of sides){
     terminal(k,2.564+.827*d,1.243,.543,d>0?k.red:rubber)
     wire(k,d>0?k.red:rubber,[.493,2.354+d*.541,.434],[.922,1.804+d*.399,1.071],[1.276,.985,1.347+d*.218],[2.564+.827*d,1.243,.737])
   }
 })
}
const RA=2,RV=2000
function measurement(s){
 const r=s.inner?s.R+RA:s.R*RV/(s.R+RV)
 const i=s.U/(r+(s.inner?0:RA))
 return {r,i,v:i*r}
}
function connect(k,s){
 const {i,v}=measurement(s),[p,m]=power(k,-3.229,s.U,'U',1,5,.5)
 pedestal(k,'伏安法误差台',8.85,3.68)
 const left=[-1.784,2.267,.681],out=[.275,2.267,.681],right=[3.357,2.267,.681]
 k.lift('非理想电流表','内阻 2 Ω。外接法时电流表连同电压表的分流一起测量。',[0,1.136,-.638],()=>{
   k.box(-.754,2.454,.014,2.431,1.41,.908,dark,.148)
   for(const d of sides)terminal(k,-.754+1.03*d,2.267,.49,d>0?rubber:k.red)
   lcd(k,-.754,2.716,.486,1.982,fix(i*1000,3)+' mA')
   stand(k,-.748,-.204,1.794)
   wire(k,k.red,p,[-1.987,1.371,1.023],left)
 })
 k.lift('待测电阻','点击电阻上方的黑键可更换阻值。外接时电流表测得流过待测件与电压表的总电流。',[.658,.878,-.434],()=>{
   k.box(1.884,2.322,-.157,3.292,1.084,.846,enamel,.122)
   stand(k,1.834,-.146,1.874)
   const [a,b]=resistor(k,1.874,2.267,.591,s.R)
   k.rod(out,a,.042,copper)
   k.rod(b,right,.042,copper)
   k.cyl(...right,.098,.137,k.gold,'z')
   k.hot(k.box(1.879,2.704,.367,.952,.211,.292,dark,.034),click(q=>({R:q.R<100?500:20})),'pointer')
   wire(k,rubber,right,[3.986,.973,1.029],[1.444,.829,1.532],[-2.467,.877,1.516],m)
 })
 k.lift('电压表与可换测点','内接时，电压表测得电流表和待测件的总电压。点击红表笔换测点。',[.137,.133,.981],()=>{
   k.box(.701,1.209,.33,2.534,.973,1.047,marine,.097)
   lcd(k,.702,1.213,.899,1.597,fix(v,4)+' V')
   const contact=s.inner?left:out
   k.hot(k.ball(...contact,.121,k.red),click(q=>({inner:1-q.inner})),'pointer')
   for(const d of sides){
     terminal(k,.701+d*1.031,1.197,.874,d<0?k.red:rubber)
     wire(k,d<0?k.red:rubber,[.701+d*1.031,1.197,1.057],[.741+d*1.47,1.601,1.274],d<0?contact:right)
   }
 })
}
const motorState=s=>{
 const i=s.m*.001*9.8*.02/.08,omega=(s.U-i*2)/.08
 return {i,omega,loss:2*i*i,out:(s.U-2*i)*i}
}
function hoist(k,s,t){
 const {omega,i}=motorState(s),a=t*omega*.11,x=.926,y=3.716
 const [p,m]=power(k,-3.179,s.U,'U',3,9,.5)
 pedestal(k,'直流机提重实验',8.833)
 k.lift('直流电机与支架','稳态电机的电磁转矩与负载力矩相等。反电动势随转速增加，绕组电阻取 2 Ω。',[-.391,.58,-.906],()=>{
   for(const z of sides)stand(k,x+z,-.71,3.442)
   k.box(x,3.349,-.693,2.744,.278,1.111,dark,.047)
   k.cyl(x,y,-.685,.644,1.506,marine,'z')
   for(let j=0;j<16;j++)k.box(x+.644*cos(tau*j/16),y+.644*sin(tau*j/16),-.678,.074,.118,1.247,k.steel).rotation.z=tau*j/16
   k.box(.132,y,0,.449,.881,.262,dark,.049)
   for(const d of sides)terminal(k,.146,y+.241*d,.136,d>0?k.red:rubber)
   wire(k,k.red,p,[-1.882,1.392,.807],[-1.368,3.256,.172],[.146,y+.241,.33])
   wire(k,rubber,m,[-2.991,.864,1.059],[1.736,.791,1.083],[2.707,1.441,.403])
   wire(k,rubber,[3.332,1.441,.403],[3.22,1.187,-.541],[.661,1.068,-1.369],[-.422,2.642,-.887],[.146,y-.241,.33])
 })
 k.lift('卷筒与牵引绳','卷筒半径 2 cm。绳速等于轮缘线速度，慢放上升，重放时复位。',[.672,.749,.814],()=>{
   k.cyl(x,y,.321,.337,.544,copper,'z')
   for(let j=0;j<7;j++)k.ring(x,y,.081+.067*j,.343,.023,dark)
   pivot(k,x,y,.671,.486,a)
   k.rod([x-.347,y,.419],[x-.347,1.461+(a*.343%1.567),.419],.024,dark)
 })
 k.lift('可调吊重','只计匀速提升时的重力势能增加，不计传动摩擦。',[1.042,.124,.546],()=>{
   const h=1.143+(a*.343%1.567)
   k.ring(x-.347,h+.329,.419,.133,.042,k.gold)
   const load=k.cyl(x-.347,h,.419,.322+.00041*s.m,.466,k.steel)
   adjust(k,load,'m',50,500,25,true)
   tag(k,x-.347,h,.999,s.m+' g',1.021)
   stand(k,3.024,0,1.679)
   meter(k,3.024,2.301,.024,'A',i/1.3)
   k.box(3.024,1.444,.111,1.01,.353,.242,dark,.035)
   for(const d of sides)terminal(k,3.024+.317*d,1.441,.221,d>0?k.red:rubber)
 })
}
const overlap=s=>limit(Math.min(s.x,24)-Math.max(0,s.x-10),0,10)
const derivative=s=>s.x>0&&s.x<10?1:s.x>24&&s.x<34?-1:0
const induction=s=>-40*s.B*.08*s.v*derivative(s)
function flux(k,s){
 const x=-1.904+(s.x-5)*.16
 pedestal(k,'线框穿越磁场',8.944,3.2)
 k.lift('有限宽磁场','圆点表示垂直向外的磁场。场区长 24 cm，忽略边缘过渡。',[0,1.007,-.844],()=>{
   for(const d of sides)stand(k,d*1.466,0,2.531)
   k.box(.016,3.058,-.306,3.838,2.376,.495,dark,.09)
   for(let j=0;j<8;j++)for(let i=0;i<4;i++){
     const X=-1.656+.476*j,Y=2.286+i*.487
     k.ring(X,Y,-.038,.082,.012,k.steel)
     k.ball(X,Y,-.03,.031,enamel)
   }
 })
 k.lift('可移动闭合线框','线框宽 10 cm、高 8 cm，横拖线框可观察进场、完全进入和出场。',[.248,.558,.738],()=>{
   for(const d of sides){
     adjust(k,k.box(x+d*.799,3.102,.313,.082,1.373,.139,copper,.02),'x',-2,36,.5)
     k.box(x,3.102+d*.64,.313,1.681,.078,.14,copper,.022)
   }
   if(overlap(s)>0)k.box(-1.904+.16*Math.min(24,s.x)-.08*overlap(s),3.102,.158,.16*overlap(s),1.27,.031,{color:'#36debe',opacity:.28})
   k.arrow([x-.355,4.069,.341],[x+.277+.251*s.v,4.069,.341],marine,.023)
   tag(k,x,3.101,.387,fix(induction(s),3)+' V',1.2)
 })
 k.lift('直线导轨与零刻线','横坐标为前边位置，相对场区入口计量。取样为指定速度下的瞬时值。',[0,-.306,.546],()=>{
   k.box(.016,1.29,.367,8.291,.535,.671,marine,.041)
   for(let i=-10;i<=36;i++)k.box(-1.904+.16*i,1.437,.711,.015,i%5 ? .107:.221,.031,enamel)
   k.box(x,1.776,.312,1.024,.421,.377,k.steel,.034)
   k.cyl(x,2.148,.312,.109,.624,dark)
 })
}
export default define([
 {id:'JE13',lesson:'B3.9.4',also:['B3.9.3'],title:'静电除尘器的捕集与排出',question:'为什么粉尘带电后更容易被收集？',
  principle:'半径 1 μm 的球形尘粒均匀进入 50 cm 长、间距 5 cm 的收集区。由电场力与黏滞阻力平衡得横向速率 qE/(6πηr)，空气黏度取 1.8×10⁻⁵ Pa·s。用横移距离占板距的比例估算捕集率，上限 100%。',
  steps:['电荷数调零，观察出口。','使粉尘带负电，记录捕集率。','固定电场，增大流速。'],
  ranges:[['E','收集区场强',0,60,2,36,'kV/m'],['q','多余电子数',0,400,10,200,'个'],['v','气流速度',.1,.5,.025,.2,'m/s']],
  read:s=>[['横移速率',fix(drift(s)*1000,3),'mm/s'],['通过时间',fix(.5/s.v,3),'s'],['理想捕集率',fix(capture(s)*100,2),'%']],
  draw:precipitator,animate:true,hint:'上下拖动极板调场强 · 横拖出口调流速',span:10.81},
 {id:'JE14',lesson:'B3.10.5',also:['B3.10.3'],title:'电子束静电偏转与落靶测量',question:'电子飞离偏转板后为什么还会继续偏离零线？',
  principle:'板长 4 cm、板距 2 cm，板端到靶面 10.5 cm。板内做类平抛运动，离开后沿切线飞行。偏移量 y = U偏l(L+l/2)/(2U加d)，正值向上。忽略重力、边缘场及相对论效应。动画时间已缩放。',
  steps:['将偏转电压归零。','改变正负电压，比较两侧落点。','固定偏转电压，提高加速电压。'],
  ranges:[['V','偏转电压',-120,120,5,65,'V'],['U','加速电压',500,1800,50,750,'V']],
  read:s=>[['出板偏移',fix(1000*aim(s)*.02/.125,3),'mm'],['落靶偏移',fix(1000*aim(s),3),'mm'],['偏转角',fix(Math.atan(aim(s)/.125)*180/pi),'°']],
  animate:true,draw:deflect,hint:'上下拖动极板改变偏转电压 · 从左侧看靶面',yaw:-32},
 {id:'JE15',lesson:'B3.10.4',also:['B3.10.3'],title:'插入电介质与电容器的两种边界条件',question:'把介质插到一半，极板上电荷量一定会增加吗？',
  principle:'平行板面积 100 cm²，板距 1 cm，介质完全填满板间厚度。按覆盖比例 f，C = C₀[1 + (εᵣ − 1)f]。连电源保持 100 V，断开时固定空板在 100 V 下的电荷。忽略边缘场。',
  steps:['空板接电源，再插入介质。','改为先充电后断开。','比较两种模式的电荷量和电势差。'],
  ranges:[['f','面积覆盖率',0,100,5,60,'%'],['er','相对介电常数',1,6,.25,3,'']],choices:[['open','初始处理',[[0,'持续接电源'],[1,'空板充电后断开']],1]],
  read:s=>[['电容',fix(capacity(s),3),'pF'],['电势差',fix(volts(s),3),'V'],['极板电荷量',fix(capacity(s)*volts(s),2),'pC']],
  span:11.812,center:[-.57,2,0],detailFrame:{height:7.724,span:13.644,center:[-.427,2,0]},draw:insert,hint:'横拖蓝色介质板 · 点击电源开关切换条件'},
 {id:'JE16',lesson:'B3.11.3',also:['B3.11.4','B3.11.2'],title:'伏安法内接与外接的系统误差',question:'怎样选择接法让电表内阻带来的误差更小？',
  principle:'电流表内阻 2 Ω，电压表内阻 2000 Ω。电流表内接时测得 R + Rₐ，外接时测得 R 与 Rᵥ 的并联值。相对误差以待测电阻真值为基准。',
  steps:['取 20 Ω，比较内外接读数。','点红色表笔，观察改变的节点。','换为 500 Ω，重新比较误差绝对值。'],
  ranges:[['R','电阻真值',10,800,10,20,'Ω'],['U','电源电压',1,5,.5,3,'V']],choices:[['inner','电流表接法',[[0,'外接'],[1,'内接']],0]],
  read(s){const {r,i,v}=measurement(s);return [['电流表示数',fix(i*1000,3),'mA'],['电压表示数',fix(v,4),'V'],['测量电阻',fix(r,3),'Ω'],['相对误差',fix((r/s.R-1)*100,3),'%']]},
  draw:connect,hint:'点红表笔切换测点 · 点待测件上方黑键换电阻'},
 {id:'JE17',lesson:'B3.12.1',also:['B3.12.2'],title:'直流电机提升重物的功率分配',question:'电机输入功率有多少变成了重物的机械功率？',
  principle:'理想直流电机稳态提升，卷筒半径 2 cm，转矩系数为 0.08 N·m/A，绕组电阻 2 Ω。由转矩平衡求电流，再由 UI − I²R 求机械功率。只计铜耗，不计机械损耗。动画周期性复位。',
  steps:['保持电压，改变吊重。','对照机械功率与发热功率之和。','保持吊重，比较不同电压下的效率。'],
  ranges:[['m','吊重质量',50,500,25,300,'g'],['U','电源电压',3,9,.5,6,'V']],
  read(s){const {i,loss,out}=motorState(s);return [['输入功率',fix(s.U*i,3),'W'],['绕组热功率',fix(loss,3),'W'],['机械功率',fix(out,3),'W'],['效率',fix(100*out/(s.U*i)),'%']]},
  draw:hoist,animate:true,hint:'上下拖动吊重 · 横拖电源旋钮改变电压',center:[0,2.287,0]},
 {id:'JE18',lesson:'B3.13.3',also:['B3.13.2','X2.2.1','X2.2.2'],title:'矩形线框穿越有界磁场',question:'线框完全处于匀强磁场内时，平移能产生感应电动势吗？',
  principle:'40 匝矩形线框向右匀速移动。磁场向外为正，每匝磁通量等于 B 乘重叠面积。进、出边界时感应电动势为 −NΔΦ/Δt，完全位于场内时为零。恰在理想边界转折点处示意为零。',
  steps:['将前边移到 5 cm。','移到 16 cm 比较磁通量和电动势。','移到 30 cm 比较电动势的符号。'],
  ranges:[['x','前边位置',-2,36,.5,5,'cm'],['B','磁感应强度',.1,.6,.05,.3,'T'],['v','移动速率',.1,1.5,.1,.6,'m/s']],
  read:s=>[['有效面积',fix(overlap(s)*8),'cm²'],['每匝磁通量',fix(s.B*overlap(s)*.8,3),'mWb'],['感应电动势',fix(induction(s),3),'V']],
  draw:flux,hint:'横拖线框两侧示意匀速经过各位置 · 参数图查看感应电动势的正负',span:11.266,detailFrame:{span:12.995,height:7.186,center:[0,2.156,0]}}
])
