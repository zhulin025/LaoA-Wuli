import {pi,tau,sin,cos,sqrt,abs,copper,bronze,dark,enamel,ice,amber,curve,fix,adjust,tag,base,stand,helix,meter,lamp,define,click,terminal} from './exp-electric-kit.js'

function knob(k,x,y,z,n,key,power){
 k.cyl(x,y,z,.731,.094,k.steel,'z')
 k.cyl(x,y,z+.052,.667,.059,dark,'z')
 for(let i=0;i<10;i++){
   const a=(i-4.5)*.507
   k.label(x+.557*sin(a),y+.557*cos(a),z+.095,String(i),.135,'#fff')
 }
 k.cyl(x,y,z+.178,.398,.221,k.ink,'z')
 const a=(n-4.5)*.507
 const m=k.box(x,y,z+.305,.132,.688,.167,enamel,.044)
 m.rotation.z=-a
 k.cyl(x+.228*sin(a),y+.228*cos(a),z+.399,.043,.022,k.red,'z')
 adjust(k,m,key,0,9,1)
 tag(k,x,y-.996,z+.039,'× '+power+' Ω',1.218)
}
function boxR(s){return s.h*100+s.tens*10+s.units}
function decade(k,s){
 base(k,'十进电阻箱',boxR(s)+' Ω')
 k.lift('箱体与接线柱','内部三个电阻组串联，外部从左右接线柱引出。',[0,.519,-1.214],()=>{
   k.box(0,2.237,0,6.863,2.957,1.759,dark,.131)
   k.box(0,2.221,.884,6.653,2.777,.077,'#1d577b',.037)
   for(const d of [-1,1]){
     terminal(k,d*2.913,1.456,.921,d<0?k.ink:k.red)
     for(const x of [-3.116,3.116])k.cyl(x,2.223+1.177*d,.943,.046,.035,k.steel,'z')
   }
 })
 for(const [i,key,name] of [[0,'h','百位'],[1,'tens','十位'],[2,'units','个位']]){
   const power=10**(2-i)
   k.lift(name+'旋钮','接入的电阻等于指示数字乘以 '+power+' Ω。',[(i-1)*.726,-.453,1.503],()=>{
     const x=(i-1)*1.891
     k.cyl(x,2.396,.445,.139,.972,k.gold,'z')
     helix(k,x,2.396,.467,.278,.881,8,'z',.032)
     knob(k,x,2.396,.946,s[key],key,power)
   })
 }
}
const solutionResistance=s=>s.d*.01/(s.k*s.area*.0001)
function electrolyte(k,s,t){
 const r=solutionResistance(s),I=1000/r
 base(k,'液体电导池',fix(I,3)+' mA')
 k.lift('溶液槽','两块电极浸入均匀溶液。蓝色与红色粒子代表两种异号离子，粒子数仅为示意。',[-1.123,-.281,.188],()=>{
   k.box(-1,1.917,0,3.824,2.275,1.728,k.glass,.065)
   k.box(-1,1.729,0,3.727,1.81,1.639,{color:'#4999e0',opacity:.201})
   k.box(-1,.847,0,3.911,.134,1.888,dark,.047)
   for(let j=0;j<20;j++){
     const d=j%2?-1:1
     const u=(t*.242+j*.613)%1
     k.ball(-1+d*(.215*s.d*(.5-u)),1.313+.824*((j*.743)%1),.554*sin(163*j),.047,d<0?k.blue:k.red)
   }
 })
 for(const d of [-1,1]){
   k.lift(d<0?'左侧电极':'右侧电极','有效面积越大，同电压下通过溶液的电流越大。',[.332*d,1.18,-.529],()=>{
     const x=-1+d*s.d*.111
     adjust(k,k.box(x,2.043,0,.11,1.179,.315+s.area*.115,k.steel,.032),'d',2,14,1)
     k.cyl(x,2.958,0,.083,.688,dark)
     k.cyl(x,3.363,0,.158,.218,d<0?dark:k.red)
     k.tube([[x,3.46,0],[x+.29,3.94,d*.42],[1.327,4.039+d*.14,-.51],[2.553+d*.482,2.953,0]],.032,d>0?k.red:dark)
   })
 }
 k.lift('电流计','取电极间电压 1 V，仪表的偏转比例自动适配不同溶液。',[.645,.388,.351],()=>{
   stand(k,2.552,0,2.042)
   meter(k,2.552,2.225,0,'mA',I/50)
 })
}
const driftSpeed=s=>s.I/(1.602176634e-19*8.5e28*s.S*1e-6)*1000
function drift(k,s,t){
 const y=2.363,r=.385*sqrt(s.S)
 base(k,'金属导线中的电流',fix(driftSpeed(s),3)+' mm/s')
 k.lift('放大的导线','取铜的自由电子数密度 8.5×10²⁸ m⁻³。显示的半径与截面积平方根成正比。',[0,.98,-.972],()=>{
   k.cyl(0,y,0,r,5.873,{color:'#d57940',opacity:.253,roughness:.42},'x')
   for(const d of [-1,1]){
     stand(k,d*3.023,0,2.267)
     k.cyl(d*3.013,y,0,r+.135,.258,copper,'x')
     k.ring(d*2.902,y,0,r+.046,.064,k.gold,'x')
   }
 })
 k.lift('晶格和自由电子','忽略热运动，只表现电子的平均定向漂移。蓝色球代表自由电子，金色固定小球代表正离子实。',[0,.294,1.305],()=>{
   for(let j=0;j<14;j++)for(let d=0;d<3;d++){
     const a=pi*j/2+d*tau/3
     k.ball(-2.604+j*.4,y+.689*r*sin(a),.689*r*cos(a),.061,k.gold)
     const phase=j*.619+d*.441-t*driftSpeed(s)*s.dir*.663,u=phase-Math.floor(phase)
     k.ball(5.669*(u-.5),y+.444*r*cos(a),.444*r*sin(a),.057,k.blue)
   }
 })
 k.lift('电流方向指示','电流方向按正电荷移动方向定义。点击红箭头切换电流方向。',[-.464,.498,-.32],()=>{
   const d=s.dir
   const a=k.arrow([-2.026*d,y+1.033,0],[2.026*d,y+1.033,0],k.red,.077)
   k.hot(a,click(q=>({dir:-q.dir})),'pointer')
   k.arrow([2.026*d,y-1.031,0],[-2.026*d,y-1.031,0],k.blue,.077)
   tag(k,0,y+1.471,0,'电流方向',1.326)
   tag(k,0,y-1.422,0,'电子漂移',1.326)
 })
}
function bell(k,s,t){
 const on=s.current*300>=s.k*4
 const a=on?(1-cos(tau*t*1.574))*.5:0
 base(k,'电磁振铃器',on?'振动':'停止')
 k.lift('自断电磁铁','吸力足够大时将衔铁拉向线圈，致使供电触点断开。',[-1.128,.158,-.519],()=>{
   k.box(-2.222,1.897,0,.411,2.352,.711,dark,.054)
   for(const y of [1.437,2.846]){
     k.cyl(-1.553,y,0,.234,1.684,k.steel,'x')
     helix(k,-1.649,y,0,.332,1.116,13,'x',.053)
     for(const d of [-1,1])k.cyl(-1.649+d*.606,y,0,.421,.109,enamel,'x')
   }
 })
 k.lift('弹性衔铁和击锤','衔铁吸合后断开，弹簧复位后再次通电，形成往复振动。',[0,.494,1.296],()=>{
   const tip=[-.023-.725*a,3.305,0]
   k.rod([.032,.851,0],tip,.078,k.steel)
   k.cyl(0,.873,0,.156,.84,dark,'z')
   const hit=[1.515-.387*a,2.984+.147*a,.274]
   k.rod(tip,hit,.053,k.gold)
   k.ball(...hit,.228,bronze)
   k.rod([.591,1.136,0],[.591,2.573,0],.059,dark)
   k.rod([.591,2.498,0],[.043,2.498,0],.051,copper)
   k.ball(.06,2.498,0,.084,on&&a<.18?amber:copper)
 })
 k.lift('铃碗','击锤返回时敲击金属铃碗。模型慢放开合过程，不输出声音。',[.871,.877,-.181],()=>{
   stand(k,2.723,-.13,2.896)
   k.cyl(2.723,2.666,0,1.051,.376,k.steel,'z')
   const dome=k.ball(2.723,2.666,.154,1.043,k.steel)
   dome.scale.z=.353
   k.ring(2.723,2.666,.148,1.041,.044,k.gold)
   k.cyl(2.723,2.666,.519,.153,.111,dark,'z')
   adjust(k,dome,'current',0,.4,.02)
 })
}
const conductorCharge=s=>(s.q1+s.q2)*.5
function equalize(k,s){
 const q=conductorCharge(s)
 base(k,'导体接触与分离',s.joined?fix(q,1)+' nC':'接触前')
 for(const d of [-1,1]){
   const x=d*(s.joined?1.406:2.278)
   const charge=s.joined?q:d<0?s.q1:s.q2
   k.lift(d<0?'左侧导体球':'右侧导体球','等大的导体球连接后达到等电势。断开时各自保留均分后的电荷。',[.936*d,.656,0],()=>{
     k.cyl(x,.864,0,.537,.236,dark)
     k.cyl(x,1.534,0,.131,1.175,k.glass)
     k.cyl(x,1.034,0,.227,.13,enamel)
     adjust(k,k.ball(x,2.847,0,.866,k.steel),d<0?'q1':'q2',-8,8,1,true)
     for(let j=0;j<Math.ceil(abs(charge));j++){
       const a=tau*j/Math.ceil(abs(charge))
       k.ball(x+.768*sin(a),2.847+.768*cos(a),.478,.074,charge>0?k.red:k.blue)
     }
     tag(k,x,1.387,.416,k.hidden?'—':charge+' nC',1.338)
   })
 }
 k.lift('导电连接杆','点击连接杆使两球短暂接触并分开，理想条件下总电荷守恒。',[0,1.442,.758],()=>{
   const z=s.joined?-.616:0
   const m=k.cyl(0,s.joined?3.932:2.853,z,.082,2.528,k.gold,'x')
   k.hot(m,click(q=>({joined:1-q.joined})),'pointer')
   k.cyl(0,s.joined?4.186:3.173,z,.119,.493,dark)
 })
}
function led(k,s){
 const i=ledCurrent(s)
 base(k,'发光二极管',fix(i,1)+' mA')
 k.lift('半导体芯片与封装','正向电压达到导通阈值时有电流通过，电子与空穴复合发光。',[-.232,1.245,-.583],()=>{
   const tint=i>0?{color:'#ff7757',opacity:.476,emissive:'#ff4621',emissiveIntensity:i/12}:ice
   k.cyl(-1.569,2.506,0,.691,1.291,tint)
   k.ball(-1.569,3.127,0,.691,tint)
   k.cyl(-1.569,1.897,0,.815,.146,tint)
   k.box(-1.569,2.506,0,.382,.147,.333,i?amber:dark,.043)
   if(i>0)for(let j=-2;j<=2;j++){
     const h=j*.513
     k.arrow([-1.569+.874*sin(h),3.117+.874*cos(h),0],[-1.569+1.272*sin(h),3.117+1.272*cos(h),0],k.gold,.031)
   }
 })
 k.lift('阴极与阳极引脚','长引脚对应阳极。点击底座交换电源极性，反接时忽略漏电流。',[-.897,-.276,.997],()=>{
   for(const d of [-1,1]){
     const x=-1.569+.31*d
     k.box(x,1.697,0,.121,1.771,.187,k.steel,.024)
     terminal(k,x,.912,.384,d===s.dir?k.red:dark)
   }
   const foot=k.box(-1.569,.911,0,1.676,.349,.772,enamel,.067)
   k.hot(foot,click(q=>({dir:-q.dir})),'pointer')
   k.tube([[-1.864,2.425,0],[-1.858,2.694,0],[-1.569,2.596,0]],.021,k.gold)
 })
 k.lift('串联限流电阻','增大电阻可以减小正向电流。此处以 1.9 V 为恒定导通压降。',[.875,.738,.583],()=>{
   for(const d of [-1,1]){
     stand(k,1.664+d*1.413,0,1.731)
     k.rod([1.664+d*.882,1.733,0],[1.664+d*1.413,1.733,0],.039,k.steel)
   }
   adjust(k,k.cyl(1.664,1.733,0,.357,1.807,'#d7b98c','x'),'R',180,680,20)
   for(let j=0;j<4;j++)k.cyl(.993+j*.359,1.733,0,.364,.086,[bronze,k.red,dark,k.gold][j],'x')
   tag(k,1.664,2.594,0,s.R+' Ω')
   k.tube([[-1.256,1.036,0],[-.52,1.562,0],[.221,1.73,0]],.041,s.dir>0?k.red:dark)
 })
}
const ledCurrent=s=>s.dir>0?Math.max(0,s.U-1.9)/s.R*1000:0
function microphone(k,s,t){
 const move=.26*s.A*sin(tau*t*s.f/400)
 base(k,'动圈话筒',fix(micVe(s),2)+' mV')
 k.lift('振膜','声压使振膜往复振动。幅度和频率可独立调节。',[-.694,.536,.41],()=>{
   const x=-2.093+move
   k.ring(-2.743,2.323,0,1.429,.086,dark,'x')
   k.ring(x,2.323,0,.963,.035,enamel,'x')
   adjust(k,k.cyl(x,2.323,0,.964,.036,ice,'x'),'A',.1,1,.1)
   for(let j=0;j<18;j++){
     const a=tau*j/18
     k.rod([-2.743,2.323+1.422*cos(a),1.422*sin(a)],[x,2.323+.961*cos(a),.961*sin(a)],.019,k.steel)
   }
   k.cyl(x+.486,2.323,0,.269,.977,ice,'x')
   helix(k,x+.986,2.323,0,.357,.473,8,'x',.031)
 })
 k.lift('环形磁隙','磁隙内的径向磁场与音圈运动方向垂直，线圈运动产生感应电动势。',[-.071,-.121,-1.276],()=>{
   stand(k,-.329,0,1.664)
   k.cyl(-.319,2.323,0,.722,.571,k.red,'x')
   k.cyl(-.872,2.323,0,.222,1.128,k.steel,'x')
   for(let j=0;j<6;j++)k.ring(-.63-j*.12,2.323,0,.633,.067,k.blue,'x')
 })
 k.lift('输出波形','横轴为 10 ms 的时间窗。感应电动势与振膜速度成正比。',[.658,.921,.416],()=>{
   k.box(2.05,1.87,0,2.613,2.222,1.665,dark,.124)
   k.box(2.05,2.116,.841,2.39,1.431,.063,'#062c40',.031)
   k.line([[.943,2.116,.897],[3.168,2.116,.897]],'#357a85')
   k.line(curve(125,v=>[.943+v*2.225,2.116+.551*s.A*cos(tau*(s.f*.01*v+t*s.f/400)),.903]),'#67ffc3')
   tag(k,1.718,1.093,.829,'10 ms',1.243)
   adjust(k,k.cyl(2.917,1.105,.944,.195,.21,k.gold,'z'),'f',100,600,50)
 })
}
const micVe=s=>tau*s.f*s.A*.01*.3*1.5
function fuse(k,s){
 const Q=s.I*s.I*.05*s.duration,off=Q>=4
 base(k,'熔丝保护模型',off?'熔断':'接通')
 k.lift('绝缘瓷座','瓷座支持两侧电极。此图为极简热模型，不能用于实际保险丝选型。',[-.434,-.252,.721],()=>{
   k.box(-.912,.958,0,4.518,.459,1.831,enamel,.073)
   for(const d of [-1,1]){
     const x=-.912+1.756*d
     k.box(x,1.624,0,.256,1.121,.692,copper,.05)
     k.cyl(x,2.227,0,.421,.427,k.steel,'x')
     k.cyl(x,1.364,.396,.127,.123,k.gold,'z')
   }
 })
 k.lift('玻璃管与熔丝','电流越大，熔丝发热越快。达到模型规定的阈值后切断电流。',[-.159,1.207,-.527],()=>{
   k.cyl(-.912,2.227,0,.379,3.26,ice,'x')
   for(const d of [-1,1]){
     const v=off?.243:0
     const p=k.rod([-.912+1.597*d,2.227,0],[-.912+v*d,2.227-v,0],.037,off?dark:Q>2.7?amber:k.steel)
     adjust(k,p,'I',1,8,.5)
     if(off)k.ball(-.912+v*d,2.227-v,0,.069,bronze)
   }
 })
 k.lift('通断指示灯','灯泡只用来表示通断。达到熔断阈值后支路电流为零。',[.475,.873,.626],()=>{
   lamp(k,2.373,0,!off)
   k.tube([[.886,1.445,0],[1.436,1.789,0],[2.15,1,0]],.036,dark)
 })
}
export default define([
 {id:'EM13',lesson:'P16.3',also:['P17.1'],title:'十进式电阻箱读数',icon:'Zap',
  question:'十位和个位旋钮互换，阻值相同吗？',principle:'每一组电阻由旋钮接入不同阻值。各档按串联相加，总电阻为 100a + 10b + c，单位为欧姆。忽略接触电阻。',
  steps:['识别三个倍率标记。','将总阻值调到 236 Ω。','交换十位和个位，比较结果。'],
  ranges:[['h','百位',0,9,1,2,''],['tens','十位',0,9,1,3,''],['units','个位',0,9,1,6,'']],
  read:s=>[['接入阻值',boxR(s),'Ω'],['换算千欧',boxR(s)/1000,'kΩ']],draw:decade,hint:'点击或横拖每档白色旋钮改变读数'},
 {id:'EM14',lesson:'P15.2',also:['P16.3'],title:'溶液导电与离子迁移',icon:'Zap',animate:true,
  question:'两极插得更深，同一电压下电流会怎样变化？',principle:'理想平板电极间电压取 1 V，溶液电阻 R = d/(σS)。正、负离子反向迁移均形成电流。电导率为示例值，忽略边缘效应、极化和电极反应。',
  steps:['固定电极面积和间距，切换溶液。','增大两极间距，比较电流。','增大有效面积，观察电阻。'],
  ranges:[['d','电极间距',2,14,1,6,'cm'],['area','有效面积',2,10,1,6,'cm²']],
  choices:[['k','电导率',[[.01,'0.01 S/m'],[.2,'0.2 S/m'],[1,'1 S/m']],.2]],
  read:s=>[['溶液电阻',fix(solutionResistance(s),2),'Ω'],['电流',fix(1000/solutionResistance(s),3),'mA']],
  draw:electrolyte,hint:'横拖右电极调整间距 · 观察异号离子反向迁移'},
 {id:'EM15',lesson:'P15.2',also:['P15.4'],title:'电子漂移与电流方向',icon:'Zap',animate:true,
  question:'电子向左运动，电流的方向是什么？',principle:'金属中自由电子定向移动的方向与规定电流方向相反。按铜中电子数密度 8.5×10²⁸ m⁻³ 估算平均漂移速率 v = I/(neS)。动画放大漂移，不表示通电信号的传播速度。',
  steps:['比较红色、蓝色箭头。','改变电流方向，观察自由电子。','增大横截面积并保持电流不变。'],
  ranges:[['I','电流',.2,5,.2,3,'A'],['S','横截面积',.5,3,.5,1,'mm²']],choices:[['dir','电流方向',[[1,'向右'],[-1,'向左']],1]],
  read:s=>[['漂移速率',fix(driftSpeed(s),4),'mm/s'],['通过截面的电荷量（每秒）',s.I,'C'],['电子方向',s.dir>0?'向左':'向右','']],
  draw:drift,hint:'点击红色箭头反向 · 观察蓝色电子漂移'},
 {id:'EM16',lesson:'P20.3',title:'电磁铃的自动通断',animate:true,
  question:'电源不切换，电磁铃为什么能持续敲击？',principle:'衔铁被吸引后触点断开，线圈失磁，弹簧使衔铁复位并接通。示意模型取 300 匝，当安匝数达到 4 倍预紧刻度时启动，预紧刻度为相对值，振铃频率只作慢放展示。',
  steps:['调小电流直到击锤停下。','增加电流，观察触点和衔铁。','加大复位簧预紧，比较启动电流。'],
  ranges:[['current','闭合时电流',0,.4,.02,.3,'A'],['k','复位簧预紧',5,30,1,15,'格']],
  read:s=>[['启动电流',fix(s.k*4/300,3),'A'],['工作状态',s.current*300>=s.k*4?'连续敲击':'停止','']],draw:bell,hint:'横拖铃碗调节电流 · 观察触点开合'},
 {id:'EM17',lesson:'P15.1',title:'相同导体球接触起电',
  question:'两球带相反电荷，接触后一定都不带电吗？',principle:'两个相同且远离其他导体的金属球短暂连接后分开，两球均分原来的总电荷。q′ = (q₁ + q₂)/2。忽略连接杆携带的电量。',
  steps:['先为两球设置不同电荷。','点击连接杆使两球短暂相接再分离。','设置等量异号电荷后重做。'],
  ranges:[['q1','左球初始电荷',-8,8,1,6,'nC'],['q2','右球初始电荷',-8,8,1,-2,'nC']],choices:[['joined','观察阶段',[[0,'接触前'],[1,'接触后']],0]],
  read:s=>[['总电荷',s.q1+s.q2,'nC'],['左球电荷',s.joined?conductorCharge(s):s.q1,'nC'],['右球电荷',s.joined?conductorCharge(s):s.q2,'nC']],
  draw:equalize,hint:'上下拖动金属球设定电荷 · 点击中间连接杆切换阶段'},
 {id:'EM18',lesson:'P15.2',also:['P17.1'],title:'发光二极管与单向导电',icon:'Zap',
  question:'反接发光二极管，电流表还会有读数吗？',principle:'简化模型中，发光二极管正向压降取 1.9 V，超过阈值时 I = (U − 1.9 V)/R。反接时忽略漏电流和反向击穿。电路只作模拟。',
  steps:['逐渐升高正向电压。','保持电压，增加限流电阻。','反接二极管并观察电流。'],
  ranges:[['U','电源电压',0,4.5,.1,3.5,'V'],['R','限流电阻',180,680,20,240,'Ω']],choices:[['dir','电源连接',[[1,'正向'],[-1,'反向']],1]],
  read:s=>[['回路电流',fix(ledCurrent(s),2),'mA'],['发光状态',ledCurrent(s)>0?'发光':'熄灭','']],
  draw:led,hint:'点击二极管底座反接电源 · 横拖电阻改变阻值'},
 {id:'EM19',lesson:'P20.6',also:['P2.2'],title:'动圈式话筒与声电转换',animate:true,
  question:'振膜振动越快，输出电压的峰值会怎样变化？',principle:'音圈在磁隙中随振膜运动，产生感应电动势。取磁场 0.30 T、有效导线总长 1.5 m。简谐振动速度峰值为 2πfA，电动势峰值为 Bℓ·2πfA。画面放大振幅并慢放。',
  steps:['改变振幅，观察输出波形。','保持振幅不变，提高频率。','在 10 ms 时间窗内数出周期数。'],
  ranges:[['A','振幅',.1,1,.1,.6,'×10⁻² mm'],['f','频率',100,600,50,300,'Hz']],
  read:s=>[['电压峰值',fix(micVe(s),2),'mV'],['信号周期',fix(1000/s.f,2),'ms']],draw:microphone,hint:'横拖振膜调振幅 · 横拖金色旋钮调频率'},
 {id:'EM20',lesson:'P19.1',also:['P18.4'],title:'熔丝发热与过载保护',icon:'Zap',
  question:'电流增大一倍，达到相同热量所需时间怎样变化？',principle:'仅作仿真。取恒定电阻 0.05 Ω 和 4 J 热量阈值，忽略散热，按 I²Rt 达到阈值时切断电流。实际保护器件还受散热和温度影响。',
  steps:['设定假想的电流与通电时间。','增大时间，观察模型何时断开。','把电流加倍，比较两次阈值时间。'],
  ranges:[['I','熔断前电流',1,8,.5,4,'A'],['duration','经历时间',0,80,.5,4,'s']],
  read:s=>[['阈值时间',fix(80/s.I**2,3),'s'],['累计热量',fix(Math.min(4,s.I**2*.05*s.duration),2),'J'],['指示灯',s.I**2*s.duration>=80?'熄灭':'点亮','']],
  center:[0,1.604,0],height:4.629,draw:fuse,hint:'横拖熔丝改变模拟电流'}
])
