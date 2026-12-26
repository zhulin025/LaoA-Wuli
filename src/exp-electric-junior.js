import {pi,tau,sin,cos,sqrt,abs,copper,bronze,dark,enamel,ice,curve,fix,click,adjust,tag,terminal,base,stand,helix,meter,lamp,define} from './exp-electric-kit.js'

const capacitance=s=>88.54/s.d
function electrostatic(k,s){
 const c=capacitance(s),u=s.q*1000/c
 base(k,'静电计',fix(u/1000,2)+' kV')
 k.lift('指针静电计','静电计两端与电容器两极相连。示意中忽略仪表自身电容。',[-.825,.652,.667],()=>{
   stand(k,-2.554,0,2.107)
   meter(k,-2.554,2.526,0,'kV',u/4800)
   k.cyl(-2.554,3.617,0,.107,.442,dark)
   k.ball(-2.554,3.841,0,.127,k.gold)
 })
 for(const d of [-1,1]){
   const x=.879+d*(.197+.049*s.d)
   k.lift(d<0?'正极板':'负极板',d<0?'两圆盘的正对面积取 100 cm²。':'左右拖动极板改变间距，电容器对外绝缘，总带电量保持不变。',[d*.765,d<0?1.397:-.257,-.531],()=>{
     k.box(x,.808,0,.64,.153,1.14,dark,.061)
     k.cyl(x,1.27,0,.078,.845,k.steel)
     k.cyl(x,1.261,0,.135,.483,enamel)
     const p=k.cyl(x,2.731,0,1.13,.092,k.steel,'x')
     adjust(k,p,'d',3,20,1)
     k.ring(x,2.731,0,1.121,.041,d<0?k.red:k.blue,'x')
     k.cyl(x+.192*d,2.731,0,.14,.372,k.gold,'x')
     k.tube(d<0?[[-2.554,3.841,0],[-1.886,4.139,-.361],[x-.759,3.587,0],[x-.342,2.731,0]]:
       [[x+.342,2.731,0],[x+.831,1.417,0],[x+.694,.914,-.854],[-2.486,.783,-.87],[-2.554,1.665,0]],.032,d<0?k.red:dark)
     for(let j=0;j<Math.round(1.2*s.q);j++){
       const a=tau*j/Math.round(1.2*s.q)
       k.ball(x-d*.067,2.731+.894*sin(a),.894*cos(a),.047,d<0?k.red:k.blue)
     }
   })
 }
 k.lift('电场方向','场强约等于电荷量除以介电常数和正对面积，固定电荷量时场强基本不变。',[.528,.143,1.934],()=>{
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const y=2.731+i*.54,z=j*.54
     k.arrow([.879-.095-.049*s.d,y,z],[.879+.095+.049*s.d,y,z],copper,.017+.0013*s.q)
   }
 })
}
function heat(k,s){
 const delta=R=>R*s.I*s.I*s.duration/(.05*4200)
 base(k,'焦耳热比较仪',fix(s.I,1)+' A')
 for(const d of [-1,1]){
   const x=d*1.851,R=d<0?5:10
   k.lift(d<0?'左侧量热杯':'右侧量热杯','装入等量、同初温的水。忽略容器吸热和散热。',[d*.86,-.354,.53],()=>{
     k.cyl(x,.829,0,1.071,.194,dark)
     k.cyl(x,1.974,0,.988,2.078,k.glass)
     k.ring(x,2.946,0,.982,.035,k.steel,'y')
     k.cyl(x,1.693,0,.937,1.459,{color:'#2388cf',opacity:.198})
     k.cyl(x,2.987,0,.951,.173,enamel)
     tag(k,x,1.173,1.011,R+' Ω',1.029)
   })
   k.lift(d<0?'电阻丝 A':'电阻丝 B','两电阻串联。相同时间内，电阻越大，电流做功越多。',[d*1.023,.284,-1.332],()=>{
     helix(k,x,1.782,0,.182,1.197,R+3,'x',.041)
     for(const edge of [-1,1]){
       k.rod([x+edge*.599,1.964,0],[x+edge*.599,3.241,0],.046,k.steel)
       k.cyl(x+edge*.599,3.164,0,.114,.194,edge<0?dark:k.red)
     }
     if(d<0)k.tube([[-1.252,3.251,0],[-.573,3.355,0],[.573,3.355,0],[1.252,3.251,0]],.034,dark)
     k.tube([[x+d*.599,3.26,0],[x+d*1.175,3.37,0],[x+d*1.526,2.12,0],[x+d*1.425,.736,-.343]],.034,d<0?dark:k.red)
   })
   k.lift(d<0?'左温度计':'右温度计','在初温 20 ℃ 的基础上，把电热按 Q = cmΔT 换算成温升。',[d*.444,1.145,.579],()=>{
     k.cyl(x,3.081,.431,.086,2.591,k.glass)
     k.ball(x,2.142,.431,.129,k.red)
     const h=.803+delta(R)/35*1.262
     adjust(k,k.cyl(x,2.142+h*.5,.431,.044,h,k.red),'duration',0,180,5,true)
     for(let i=0;i<=14;i++)k.box(x+.088,2.945+i*.09,.458,i%2?.081:.159,.012,.026,dark)
     tag(k,x,4.452,.435,k.hidden?'—':fix(20+delta(R),1)+' ℃',1.385)
   })
 }
}
function electroscope(k,s){
 const q=s.initialQ+s.more
 base(k,'验电器',fix(q,1)+' nC',7.33)
 k.lift('绝缘瓶与支座','透明瓶隔开气流，绝缘塞把内部导体和外界隔开。',[-.995,.038,-.238],()=>{
   k.cyl(-.732,.856,0,1.194,.245,dark)
   k.cyl(-.732,2.047,0,1.114,2.126,ice)
   for(const y of [1.051,3.105])k.ring(-.732,y,0,1.113,.052,k.steel,'y')
   k.cyl(-.732,3.153,0,1.123,.112,k.steel)
   k.cyl(-.732,3.287,0,.438,.191,bronze)
 })
 k.lift('集电球与金属杆','模拟一次接触完成后的净电荷量。电荷在导体表面重新分布。',[0,1.175,0],()=>{
   k.cyl(-.732,3.216,0,.072,1.393,k.gold)
   const knob=k.ball(-.732,4.017,0,.382,k.gold)
   adjust(k,knob,'initialQ',-8,8,1)
 })
 k.lift('金属箔片','两片带同种电荷时相互排斥。张角只作示意，不能由张角直接测出带电量。',[.706,.046,1.509],()=>{
   const a=1.057*sqrt(abs(q)/16)
   for(const d of [-1,1]){
     const o=k.box(-.732+d*(.019+.634*sin(a)),2.551-.634*cos(a),0,.024,1.262,.319,k.gold)
     o.rotation.z=d*a
     for(let j=0;j<Math.ceil(abs(q)/4);j++){
       const v=.394+j*.242
       k.ball(-.732+d*(.021+v*sin(a)),2.544-v*cos(a),.151,.047,q<0?k.blue:k.red)
     }
   }
 })
 k.lift('带电棒','调节棒交给验电器的净电荷量，正负号表示电荷种类。',[.826,0,-.648],()=>{
   stand(k,2.131,-.239,2.734)
   k.box(2.131,2.737,-.092,.497,.411,.597,dark,.065)
   const m=s.more<0?k.blue:s.more>0?k.red:metallic
   const rod=k.rod([.468,3.644,.275],[2.951,2.336,.275],.129,m)
   adjust(k,rod,'more',-8,8,1,true)
   k.rod([2.519,2.569,.275],[3.163,2.239,.275],.185,k.ink)
   tag(k,2.174,1.355,.094,'接触后',1.24)
 })
}
const metallic='#cdd2df'
function dimmer(k,s){
 const i=s.V/(s.R+6),P=i*i*6
 base(k,'滑动变阻器调光',fix(P)+' W')
 k.lift('变阻器电阻丝','左下接线柱接入电路，接入长度从左端量到触片。',[-.814,.754,-.86],()=>{
   for(const x of [-2.887,.749]){
     stand(k,x,0,2.555)
     k.box(x,2.419,0,.229,1.84,1.137,k.steel,.052)
     k.cyl(x,2.185,0,.554,.139,dark,'x')
     terminal(k,x,1.67,.592,x<0?k.red:dark)
     terminal(k,x,3.115,.592,x<0?dark:k.red)
   }
   k.cyl(-1.069,2.185,0,.425,3.561,enamel,'x')
   helix(k,-1.069,2.185,0,.46,3.418,37,'x',.044)
   k.rod([-3.061,3.115,0],[.933,3.115,0],.072,k.steel)
 })
 k.lift('导电滑片','拖动滑片改变电阻丝的接入长度。',[.224,1.228,.712],()=>{
   const x=-2.778+3.418*s.R/24
   k.box(x,2.974,0,.262,.647,.285,k.gold,.03)
   adjust(k,k.box(x,3.415,0,.49,.34,.574,dark,.074),'R',0,24,1)
   k.box(x,2.679,0,.283,.086,.32,k.steel,.018)
   k.rod([-2.778,1.412,.778],[x,1.412,.778],.022,k.red)
 })
 k.lift('灯泡与导线','把灯泡看作恒定 6 Ω 的电阻，亮度随实际功率变化。',[.744,.524,.745],()=>{
   lamp(k,2.499,0,P/6)
   k.tube([[.749,3.115,.766],[1.25,3.18,.72],[1.541,2.34,.6],[1.847,1.124,.355],[2.341,1.05,0]],.031,k.red)
   k.tube([[-2.887,1.67,.775],[-2.852,1.113,1.154],[-1.5,.784,1.097],[.48,.787,1.007],[2.519,1.042,.251]],.03,k.ink)
 })
}
function compass(k,s){
 const theta=s.a*pi/180
 const x=2.87*cos(theta),z=2.87*sin(theta)
 const bx=s.dir*(3*cos(theta)**2-1),bz=s.dir*3*cos(theta)*sin(theta)
 const phi=Math.atan2(bz,bx)
 base(k,'磁场方向',fix((phi*180/pi+360)%360,1)+'°',8.11,7.04)
 k.lift('条形磁铁','采用中心磁偶极近似，外部磁感线从 N 极指向 S 极。点击调转磁极。',[0,1.847,0],()=>{
   for(const d of [-1,1]){
     const o=k.box(d*.656,1.151,0,1.307,.598,.853,d===s.dir?k.red:k.blue,.071)
     k.hot(o,click(v=>({dir:-v.dir})),'pointer')
     k.label(d*.814,1.163,.439,d===s.dir?'N':'S',.311,'#ffffff')
   }
 })
 k.lift('观察圆与磁感线','观察圆的半径固定。以磁铁向右的轴线为起点，向台面前沿取正角。',[0,-.041,-.413],()=>{
   k.ring(0,.744,0,2.87,.021,k.steel,'y')
   for(let j=0;j<36;j++){
     const a=j*pi/18
     k.rod([3*cos(a),.745,3*sin(a)],[(j%3?3.09:3.19)*cos(a),.745,(j%3?3.09:3.19)*sin(a)],.013,dark)
   }
   for(const r of [1,1.67,2.41,3.153])for(const d of [-1,1]){
     k.line(curve(80,u=>[r*sin(u*pi)**2*cos(u*pi),1.151,d*r*sin(u*pi)**3]),metallic)
     k.arrow([.19*s.dir,1.151,d*r],[-.19*s.dir,1.151,d*r],copper,.023)
   }
 })
 k.lift('可移动磁针','红色端是小磁针 N 极，指向当地磁场方向。',[.538,.938,0],()=>{
   k.cyl(x,.853,z,.442,.224,dark)
   k.cyl(x,.978,z,.383,.088,enamel)
   k.cyl(x,1.101,z,.043,.193,k.gold)
   for(const d of [-1,1]){
     k.arrow([x,1.209,z],[x+.534*d*cos(phi),1.209,z+.534*d*sin(phi)],d>0?k.red:k.blue,.068)
   }
   adjust(k,k.ball(x,1.245,z,.101,k.gold),'a',0,355,5)
 })
}
const fieldMagnitude=s=>s.strength*sqrt(1+3*cos(s.a*pi/180)**2)
export default define([
 {id:'EM05',lesson:'B3.10.4',title:'静电计与平行板电容器',
  question:'保持所带电荷量不变，拉开两块极板，电势差如何变化？',
  principle:'两极板对外绝缘。忽略边缘场与静电计的电容，以空气介质和正对面积 100 cm² 计算，C = ε₀S/d，U = Q/C。',
  steps:['调节带电量后保持不动。','拉开极板，比较静电计的偏角。','验证板距加倍时电容减半、电势差加倍。'],
  ranges:[['d','极板间距',3,20,1,10,'mm'],['q','带电量',1,20,1,10,'nC']],
  read:s=>[['电容',fix(capacitance(s)),'pF'],['电势差',fix(s.q*1000/capacitance(s),1),'V'],['场强',fix(s.q*1000/88.54,1),'kV/m']],
  draw:electrostatic,hint:'横向拖动右侧极板 · 观察指针与板间电势差'},
 {id:'EM06',lesson:'P18.4',also:['P13.3'],title:'焦耳定律双杯量热实验',
  question:'相同电流通过不同电阻，哪只杯中的水升温更快？',
  principle:'串联的 5 Ω 和 10 Ω 电阻分别浸在 50 g 水中。按 Q = I²Rt 和 ΔT = Q/(cm) 计算，初温 20 ℃，水的比热容取 4200 J/(kg·℃)，忽略热损失。',
  steps:['先把时间调到零，核对初温。','保持电流不变，增大通电时间。','把电流加倍，比较同样时间内的温升。'],
  ranges:[['I','电流',.5,2,.1,1.5,'A'],['duration','通电时间',0,180,5,120,'s']],
  read:s=>[['左杯水温',fix(20+s.I**2*s.duration/42,1),'℃'],['右杯水温',fix(20+s.I**2*s.duration/21,1),'℃'],['左侧放热',fix(5*s.I**2*s.duration,1),'J'],['右侧放热',fix(10*s.I**2*s.duration,1),'J']],
  hint:'上下拖动温度计红色液柱改变通电时间',draw:heat},
 {id:'EM07',lesson:'P15.1',title:'验电器与电荷转移',
  question:'带电棒接触后箔片合拢，可能发生了什么？',
  principle:'导体接触后发生电荷转移。若验电器原来带 Q₀ 的电荷，接收 ΔQ 后电荷量为 Q₀ + ΔQ。箔片因同种电荷相斥而张开，张角示意不能单独判别电性。',
  steps:['初始电荷设为零，分别转入正、负电荷。','设置正的初始电荷，再转入负电荷。','找出箔片合拢的条件。'],
  ranges:[['initialQ','初始电荷',-8,8,1,2,'nC'],['more','转入电荷',-8,8,1,4,'nC']],
  read:s=>[['剩余净电荷',s.initialQ+s.more,'nC'],['箔片状态',s.initialQ+s.more?'张开':'合拢','']],
  hint:'横拖集电球调整初始电荷 · 上下拖动棒改变转入电荷',draw:electroscope},
 {id:'EM08',lesson:'P16.5',also:['P16.4','P18.2','P17.2','P17.4'],title:'滑动变阻器与可调光台灯',icon:'Zap',
  question:'滑片向右移动时，灯泡实际功率会怎样改变？',
  principle:'滑动变阻器与恒阻 6 Ω 的模拟灯泡串联。电流 I = U/(R + 6 Ω)，灯泡功率 P = I²R灯。真实灯丝的电阻会随温度改变，亮度只作示意。',
  steps:['辨认接入电路的接线柱。','保持电压不变，向右移动滑片。','记录实际电压和功率并判断亮度变化。'],
  ranges:[['R','接入电阻',0,24,1,4,'Ω'],['V','电源电压',1,6,.5,6,'V']],
  read:s=>[['电流',fix(s.V/(s.R+6),3),'A'],['灯泡电压',fix(6*s.V/(s.R+6)),'V'],['灯泡功率',fix(6*(s.V/(s.R+6))**2,3),'W']],
  draw:dimmer,hint:'左右拖动黑色滑片调光'},
 {id:'EM10',lesson:'P20.1',title:'条形磁铁与小磁针',
  question:'小磁针绕磁铁移动一周，红色的 N 极始终朝向磁铁吗？',
  principle:'磁针静止后 N 极指示当地磁场方向。用磁偶极远场模型比较定距圆周上的方向和相对场强。方向角从右侧向台面前沿计算，忽略地磁场。',
  steps:['将磁针移至轴线上，记录方向。','再移至 90°，比较方向与场强。','交换南北极，观察磁针。'],
  ranges:[['a','磁针位置角',0,355,5,45,'°'],['strength','赤道面场强',10,100,5,50,'μT']],choices:[['dir','磁极',[[1,'右端 N'],[-1,'左端 N']],1]],
  read:s=>{const a=s.a*pi/180;return [['当地场强',fix(fieldMagnitude(s),1),'μT'],['N 极方向角',fix((Math.atan2(s.dir*3*cos(a)*sin(a),s.dir*(3*cos(a)**2-1))*180/pi+360)%360,1),'°']]},
  height:7.63,center:[0,1.12,0],pitch:54,yaw:0,detailFrame:{height:8.85,center:[0,1.3,0]},draw:compass,hint:'横拖金色轴心移动磁针 · 点击磁铁交换磁极'}
])
