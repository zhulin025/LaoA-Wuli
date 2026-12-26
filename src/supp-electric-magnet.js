import {pi,tau,sin,cos,abs,amber,adjust,define,click,fix,wire,pedestal,dark,copper,rubber,marine,lcd,stand,enamel,sides,terminal,knob,meter,ice,base,curve} from './supp-electric-kit.js'

function standby(k,s){
 const sum=s.w*s.h*s.n*(1-s.off)
 pedestal(k,'待机电耗记录',8.831,3.429)
 k.lift('独立电量记录器','记录每天的待机功率和时长。显示值只计待机部分。',[-.46,.672,.453],()=>{
   k.box(-2.963,1.866,0,2.026,2.256,1.371,marine,.128)
   lcd(k,-2.963,2.48,.713,1.838,fix(sum)+' Wh')
   adjust(k,knob(k,-2.963,1.608,.731,s.h,0,24,.347),'h',0,24,1)
   k.cyl(-1.927,1.253,.09,.167,.119,k.steel,'x')
 })
 k.lift('低压分配器','切换整组待机电源，比较接入与切断时的日耗电量。',[0,.446,1.015],()=>{
   k.box(1.013,.877,.952,5.421,.345,.706,dark,.086)
   const button=k.box(-1.207,1.084,.953,.511,.124,.488,s.off?rubber:k.red,.049)
   button.rotation.z=s.off ? .25:-.25
   k.hot(button,click(v=>({off:1-v.off})),'pointer')
   wire(k,rubber,[-1.914,1.25,.09],[-1.826,1.142,.508],[-1.665,.891,.947])
   for(let j=0;j<3;j++){
     const x=-.336+1.642*j
     k.cyl(x,1.061,.951,.224,.049,enamel)
     if(j<s.n)wire(k,rubber,[x,1.102,.951],[x+.334,1.361,.531],[x+.245,1.044,-.387])
   }
 })
 k.lift('待机设备组','三台演示设备按同一待机功率计算，红点指示待机状态。',[.552,.772,-.61],()=>{
   for(let j=0;j<3;j++){
     const x=-.336+1.642*j
     k.box(x,1.784,-.398,1.408,2.133,.862,j===1?marine:dark,.105)
     k.box(x,1.998,.037,1.25,1.421,.067,rubber,.033)
     for(let i=-3;i<=3;i++)k.box(x+.142*i,2.862,-.388,.064,.01,.411,rubber)
     k.ball(x+.476,1.022,.069,.059,j<s.n&&!s.off?amber:k.steel)
     k.label(x,2.011,.082,j>=s.n?'—':s.off?'OFF':s.w+' W',.232,'#fff')
   }
 })
}
const push=s=>s.same?-1:1
function carts(k,s,t){
 const gap=1.074+s.gap*.149,departure=push(s)*Math.min(.64,s.strength*(t%2.6)**2*.72/s.gap**2)
 pedestal(k,'磁极相互作用',8.668)
 k.lift('限位滑轨','两车由静止释放，动画只比较最初运动方向。每轮从设定间隙重新释放。',[0,-.184,1.04],()=>{
   for(const z of [-.422,.422])k.box(0,.876,z,8.368,.243,.173,k.steel,.046)
   for(let j=-40;j<=40;j++)k.box(j*.102,.899,.517,.014,j%5 ? .06:.159,.026,dark)
   for(const d of sides)k.box(d*4.105,1.098,0,.178,.74,1.225,dark,.028)
 })
 for(const d of sides){
   const travel=Math.min(.148*s.gap,departure),x=d*(gap-travel)
   k.lift(d<0?'基准磁车':'可翻转磁车',d<0?'内侧为北极。磁力成对出现，箭头只表示方向。':'点击右侧磁体翻转磁极。保持间距与磁矩不变，比较最初运动方向。',[d*.721,.796,d*.517],()=>{
     k.box(x,1.472,0,2.076,.223,1.127,marine,.067)
     for(const z of [-.419,.419])for(const side of sides){
       k.cyl(x+.688*side,1.214,z,.207,.204,rubber,'z')
       k.cyl(x+.688*side,1.214,z*1.267,.102,.068,k.steel,'z')
     }
     for(const side of sides){
       const n=(d>0&&s.same)?side<0:side>0
       const pole=k.box(x+side*.504,1.935,0,1.012,.716,.882,n?k.red:k.blue,.056)
       if(d>0)k.hot(pole,click(v=>({same:1-v.same})),'pointer')
       else adjust(k,pole,'gap',2,6,.5)
       k.label(x+side*.51,1.944,.45,n?'N':'S',.302,'#fff')
     }
     k.arrow([x,2.679,0],[x-d*push(s)*(.446+.047*s.strength),2.679,0],marine,.043)
   })
 }
}
function field(s,x,z){
 let u=0,v=0
 for(const d of sides){
   const dx=x+d*s.gap*.5,r3=(dx*dx+z*z+.147)**1.5
   u+=s.dir*d*dx/r3;v+=s.dir*d*z/r3
 }
 return Math.atan2(v,u)
}
function filings(k,s){
 pedestal(k,'磁场分布观察板',8.48,5.557)
 k.lift('可调极距磁体','展示板下左右两极等强，点击磁体可交换磁极。',[0,-.38,-.997],()=>{
   for(const d of sides){
     const north=d*s.dir<0,x=d*s.gap*.252
     const pole=k.box(x,1.136,0,s.gap*.501,.638,.875,north?k.red:k.blue,.068)
     k.hot(pole,click(q=>({dir:-q.dir})),'pointer')
     k.label(x,1.143,.451,north?'N':'S',.291,'#fff')
   }
   for(const d of sides)for(const z of sides)k.cyl(3.712*d,1.143,2.283*z,.088,.833,k.steel)
 })
 k.lift('透明板与铁屑','短线沿局部磁场方向排列，没有南北箭头。排列方向取等效磁极场在板上的投影。',[0,.876,-.569],()=>{
   k.box(0,1.599,0,7.978,.09,4.926,ice,.036)
   for(let i=-10;i<=10;i++)for(let j=-6;j<=6;j++){
     const x=i*.366+.043*sin(j*17),z=j*.364+.041*cos(i*3),a=field(s,x,z)
     k.rod([x-.109*cos(a),1.687,z-.109*sin(a)],[x+.109*cos(a),1.687,z+.109*sin(a)],.017,dark)
   }
 })
 k.lift('小磁针与方位刻度','红端为小磁针 N 极，指向当地磁场方向。沿前方测线横向移动。',[.634,1.166,.9],()=>{
   const a=field(s,s.x,1.53),x=s.x,z=1.53
   const dial=k.cyl(x,1.83,z,.629,.202,enamel)
   adjust(k,dial,'x',-3,3,.1)
   k.ring(x,1.947,z,.589,.033,k.gold,'y')
   for(let j=0;j<24;j++)k.box(x+.529*cos(tau*j/24),1.948,z+.529*sin(tau*j/24),.027,.014,.043,dark)
   for(const d of sides)k.arrow([x,1.983,z],[x+d*.49*cos(a),1.983,z+d*.49*sin(a)],d>0?k.red:k.blue,.053)
   k.ball(x,1.984,z,.063,k.gold)
 })
}
const force=s=>s.B*s.I*.16*s.dir
function swing(k,s){
 const angle=Math.atan(force(s)/.392),dx=1.629*sin(angle),y=3.927-1.629*cos(angle)
 base(k,'通电导体摆',fix(force(s)*1000)+' mN',8.083,3.6)
 k.lift('上下磁极与回磁轭','磁场从红色 N 极指向蓝色 S 极。点击磁极上下对调。',[-.724,.32,-.838],()=>{
   k.box(-.331,2.245,-1.088,3.29,3.031,.319,k.steel,.062)
   for(const d of sides){
     const n=d*s.dir<0,h=2.277+d*1.192
     const mag=k.box(-.331,h,0,3.13,.356,2.048,n?k.red:k.blue,.059)
     k.hot(mag,click(v=>({dir:-v.dir})),'pointer')
     k.label(-.331,h,1.04,n?'N':'S',.227,'#fff')
   }
 })
 k.lift('双线悬摆与铜棒','电流正方向从正面流向背面。铜棒受到的安培力使悬摆偏离竖直方向。',[0,.848,.865],()=>{
   k.cyl(-2.54,2.437,0,.098,3.442,k.steel)
   k.rod([-2.54,4.057,0],[-.33,4.057,0],.081,dark)
   k.rod([-.33,4.057,-.85],[-.33,4.057,.85],.084,enamel)
   for(const d of sides){
     k.rod([-.33,4.067,d*.823],[-.33+dx,y,d*.823],.021,copper)
     k.ball(-.33,4.055,d*.823,.112,k.gold)
   }
   adjust(k,k.cyl(-.33+dx,y,0,.103,1.841,copper,'z'),'I',-2,2,.1)
   if(force(s))k.arrow([-.33+dx,y,1.17],[-.33+dx+force(s)*5.51,y,1.17],marine,.034)
 })
 k.lift('双向稳流器','改变电流的大小和方向，磁场方向不变。',[.686,.563,.592],()=>{
   k.box(2.662,1.815,0,1.708,2.17,1.203,marine,.107)
   lcd(k,2.662,2.432,.608,1.448,s.I+' A')
   adjust(k,knob(k,2.662,1.744,.62,s.I,-2,2),'I',-2,2,.1)
   for(const d of sides){
     terminal(k,2.662+.477*d,1.198,.607,d>0?k.red:rubber)
     wire(k,d>0?k.red:rubber,[2.662+.477*d,1.198,.802],[3.59,1.814,d*.446],[2.693,3.199,d*.834],[1.301,4.075,d*.98],[-.33,4.057,d*.823])
   }
 })
}
const maxTorque=s=>s.N*.063*s.i
function intermittent(k,s,t){
 const a=t*s.i*s.N*.183,live=cos(a)>=0
 const p=(x,r)=>[x,2.514+r*cos(a),r*sin(a)]
 pedestal(k,'间歇供电电动机',8.17,3.689)
 k.lift('磁体与支座','强磁体的上表面为 N 极。把线圈放在磁体上方的水平支架上。',[0,-.23,-.943],()=>{
   k.box(0,.978,0,2.35,.497,1.449,k.red,.107)
   k.label(0,.971,.748,'N',.214,'#fff')
   for(const d of sides){
     stand(k,d*1.887,0,2.468)
     k.ring(d*1.887,2.497,0,.116,.041,copper,'x')
   }
 })
 k.lift('漆包线环与半刮轴端','右侧轴端只有半圈去漆，转到绝缘面后暂时断电，依靠惯性再转过半圈。',[0,1.067,.224],()=>{
   for(let j=0;j<s.N;j++){
     const r=.894+j*.018
     k.line(curve(64,v=>p(r*cos(tau*v),r*sin(tau*v))),copper.color)
   }
   const ring=k.ring(0,2.514,0,.901+s.N*.009,.056+.005*s.N,copper)
   ring.rotation.x=a
   adjust(k,ring,'N',4,12,1)
   for(const d of sides)k.cyl(d*1.534,2.514,0,.075,1.228,d<0?copper:rubber,'x')
   for(let i=-5;i<=5;i++){
     const q=a+i*pi/11
     k.rod([1.52,2.514-.076*cos(q),-.076*sin(q)],[2.105,2.514-.076*cos(q),-.076*sin(q)],.014,copper)
   }
   k.ball(...p(0,.894+.009*s.N),.109,marine)
 })
 k.lift('电池盒与导通指示','黄色亮点表示导电半面接触。电流为接通期间的设定值。',[.402,.13,1.082],()=>{
   k.box(0,1.128,1.184,3.763,.802,.654,dark,.078)
   k.cyl(0,1.136,1.578,.125,.076,live&&s.i?amber:rubber,'z')
   for(const d of sides){
     k.cyl(d*.927,1.121,1.512,.23,1.418,marine,'x')
     k.cyl(d*.927+.65,1.121,1.512,.222,.14,k.gold,'x')
     wire(k,d>0?k.red:rubber,[d*1.714,1.134,1.503],[d*2.26,.882,1.019],[d*1.887,.889,0])
   }
 })
}
function dynamo(k,s,t){
 const a=t*s.f*tau*.25,emf=Math.abs(cos(a))*peak(s),y=2.513,x=-1.017
 const point=(r,z)=>[x+r*cos(a),y+r*sin(a),z]
 base(k,'单线圈直流发电机',fix(peak(s),3)+' V  峰值',8.778,4.31)
 k.lift('磁极与转轴支承','两磁极间的磁场近似水平。侧面可看到换向片与电刷的接触点。',[-.668,.617,-1.128],()=>{
   k.box(x,1.02,0,4.979,.445,1.651,k.steel,.063)
   stand(k,x,-1.149,y)
   for(const d of sides){
     k.box(x+2.115*d,1.793,0,.444,1.231,.986,dark,.075)
     k.box(x+d*1.953,y,0,1.064,1.649,1.538,d>0?k.blue:k.red,.088)
     k.label(x+d*1.953,y,.789,d>0?'S':'N',.379,'#fff')
   }
 })
 k.lift('手摇转子','矩形线圈转动时感应电动势每半转改变一次方向。',[.112,1.29,.147],()=>{
   k.cyl(x,y,.207,.086,3.391,k.steel,'z')
   for(let j=0;j<6;j++)for(const d of sides){
     const r=.91+j*.042
     k.rod(point(r*d,-.831),point(r*d,.831),.026,copper)
     k.rod(point(r*d,-.831),point(0,-.831),.022,copper)
     k.rod(point(r*d,.831),point(d*.153,.831),.022,copper)
   }
   for(const d of sides)k.rod(point(.153*d,.831),point(.292*d,1.12),.038,copper)
   k.rod(point(0,1.852),point(.633,1.852),.061,k.steel)
   adjust(k,k.cyl(...point(.633,2.056),.097,.457,dark,'z'),'f',.5,3,.25)
 })
 k.lift('两片换向器与电刷','两片铜弧互相绝缘。转过中性面时，电刷接触的铜片交换，使外电路保持单向。',[.025,-.308,1.379],()=>{
   k.cyl(x,y,1.306,.292,.484,dark,'z')
   for(const d of sides){
     for(let j=-11;j<=11;j++){
       const h=a+j*.131
       k.box(x+d*.304*cos(h),y+d*.304*sin(h),1.31,.049,.047,.422,d>0?copper:k.gold).rotation.z=h
     }
     k.box(x+.46*d,y,1.31,.263,.197,.282,rubber,.024)
     stand(k,x+.651*d,1.318,2.53)
     wire(k,d>0?k.red:rubber,[x+.654*d,y,1.329],[x+.847*d,1.107,1.525],[1.384,1.068,1.608+d*.166],[2.713+.328*d,1.63,.179])
   }
 })
 k.lift('外电路电压表','表针随转角脉动，但在理想换向后不往负向偏转。',[.812,.518,.389],()=>{
   stand(k,2.713,0,2.073)
   meter(k,2.713,2.46,0,'V',emf/9.1)
 })
}
const peak=s=>60*.01*s.B*tau*s.f
export default define([
 {id:'JE07',lesson:'P18.3',also:['P18.1','P19.3'],title:'待机功率与每日耗电清单',question:'几台待机设备一年累计消耗多少电能？',
  principle:'按每天相同待机时长、每年 365 天估算，待机耗电量等于待机功率、设备数和时间的乘积。未计正常使用的耗电。低压台仅作能量记录。',
  steps:['给三台设备设定待机时长。','只改变设备数量。','点击切断键估算全年节电量。'],
  ranges:[['w','单机待机',.5,5,.5,2,'W'],['h','每日待机',0,24,1,18,'h'],['n','接入台数',1,3,1,3,'台']],choices:[['off','待机供电',[[0,'保留'],[1,'切断']],0]],
  read(s){const day=s.w*s.h*s.n;return [['每日待机用电',day*(1-s.off),'Wh'],['全年待机用电',fix(.365*day*(1-s.off),3),'kWh'],['全年可省',fix(.365*day*s.off,3),'kWh']]},
  draw:standby,hint:'点下方分配器切断待机供电 · 横拖左侧旋钮调节时长'},
 {id:'JE08',lesson:'P20.1',title:'滑轨磁车的磁极相互作用',question:'翻转一块磁铁，两车初始运动方向会怎样变化？',
  principle:'两车沿磁体轴线放置。近似为相同磁矩的短磁偶极子，远场力大小约为 6×10⁻⁷m²/r⁴，r 取中心距，单位为米。车体放大，动画只标明运动方向和相对趋势。',
  steps:['让异名磁极相对，观察两车。','翻转右车磁体。','固定磁矩，把中心距加倍比较力。'],
  ranges:[['gap','中心距',2,6,.5,4,'×10 cm'],['strength','单车磁矩',1,8,.5,4,'A·m²']],choices:[['same','相对两极',[[0,'异名'],[1,'同名']],0]],
  read:s=>[['初始中心距',10*s.gap,'cm'],['相互作用力',fix(.0006*s.strength**2/(s.gap*.1)**4,3),'mN'],['运动趋势',s.same?'远离':'靠近','']],
  draw:carts,animate:true,hint:'点右车磁体翻转磁极 · 横拖左车改变中心距'},
 {id:'JE09',lesson:'P20.1',title:'铁屑分布板与磁针定向',question:'铁屑的排列能告诉我们磁场的方向吗？',
  principle:'把条形磁铁近似为两个等强异号磁极。铁屑表示局部磁场投影的轴向，磁针红端指出方向。磁针角度从板面向右起算，朝前为正。忽略地磁和铁屑间的作用。',
  steps:['沿板前方横移小磁针。','反转磁体，看铁屑方向和红端朝向。','改变极距再作比较。'],
  ranges:[['x','测点横坐标',-3,3,.1,1.1,'格'],['gap','磁极间距',2,6,.5,4,'格']],choices:[['dir','左侧磁极',[[1,'N 极'],[-1,'S 极']],1]],
  read:s=>[['磁针红端方位',fix(field(s,s.x,1.53)*180/pi,1),'°'],['铁屑轴向角',fix((field(s,s.x,1.53)*180/pi+180)%180,1),'°']],
  draw:filings,hint:'横拖磁针圆盘 · 点击磁体交换磁极',pitch:49,yaw:-7,center:[0,1.118,0],height:6.217,detailFrame:{height:8.37,span:11.64,center:[0,1.563,0]}},
 {id:'JE10',lesson:'P20.4',title:'蹄形磁体中的通电导体摆',question:'反接电源和交换磁极，各会使导体向哪边偏？',
  principle:'正电流从观察者一侧流向背面。初始磁场向上，安培力向右。有效长度 16 cm，悬挂质量 40 g，忽略引线受力，静止时 tan θ = BIL/(mg)。正角表示向右。',
  steps:['把电流调到零。','换正、负电流比较偏角。','保持电流，点击磁体交换磁极。'],
  ranges:[['I','电流',-2,2,.1,1.2,'A'],['B','磁感应强度',.1,.6,.05,.45,'T']],choices:[['dir','磁场方向',[[1,'向上'],[-1,'向下']],1]],
  read:s=>[['向右磁力分量',fix(force(s)*1000),'mN'],['平衡偏角',fix(Math.atan(force(s)/.392)*180/pi),'°']],draw:swing,hint:'横拖悬挂铜棒改变电流 · 点击磁极翻转磁场'},
 {id:'JE11',lesson:'P20.5',also:['P20.4'],title:'半刮漆包线的间歇式电动机',question:'为什么简易电动机的一端只刮半圈绝缘漆？',
  principle:'半刮轴端只在产生同向力矩的半圈通电，另半圈靠惯性转动。取 B = 0.09 T、面积 7 cm²，最大力矩为 NBIS。转速为演示值，忽略接触损耗。',
  steps:['追踪线圈标记和黄色导通灯。','观察绝缘面接触时的状态。','改变电流和匝数，比较最大驱动力矩。'],
  ranges:[['i','导通电流',0,2,.1,1.2,'A'],['N','线圈匝数',4,12,1,8,'匝']],
  read:s=>[['最大力矩',fix(maxTorque(s),3),'mN·m'],['一周通电占比',s.i?50:0,'%'],['周期平均电流',fix(s.i/2,2),'A']],
  animate:true,draw:intermittent,hint:'横拖线圈调匝数 · 从轴端观察半刮绝缘层和指示灯'},
 {id:'JE12',lesson:'P20.6',title:'两片换向器的直流发电机',question:'线圈内电流方向交替改变，外电路为什么保持单向？',
  principle:'单线圈由 60 匝、面积 100 cm² 的绕组构成。两片换向器使输出成为正弦电动势的绝对值。其平均值为峰值的 2/π，脉动频率为转频的两倍。忽略接触间隙，动作四分之一速慢放。',
  steps:['追踪两片换向器和固定电刷。','比较一转内指针脉动次数。','增大转频比较平均值。'],
  ranges:[['f','转频',.5,3,.25,1.5,'Hz'],['B','磁感应强度',.2,.8,.05,.55,'T']],
  read:s=>[['峰值电动势',fix(peak(s),3),'V'],['平均电动势',fix(2*peak(s)/pi,3),'V'],['脉动频率',2*s.f,'Hz']],
  animate:true,draw:dynamo,hint:'横拖摇柄调速 · 观察半圆换向片与固定电刷'}
])
