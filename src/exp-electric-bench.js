import {pi,tau,sin,cos,sqrt,copper,bronze,dark,enamel,ice,metal,fix,click,adjust,tag,base,stand,helix,meter,lamp,define} from './exp-electric-kit.js'

const turn=(dir=1)=>['dir','电流方向',[[1,'正接'],[-1,'反接']],dir]
function motor(k,s,t){
 const a=t*1.2*s.i*s.B*s.dir
 base(k,'直流电动机',fix(10*s.i*s.B,2)+' mN·m',7.8,3.75)
 k.lift('永磁定子','红色 N 极到蓝色 S 极之间形成近似水平的磁场。',[0,.9,-.95],()=>{
   k.box(0,1.005,0,6.05,.47,1.72,k.steel,.08)
   for(const d of [-1,1]){
     k.box(d*2.67,2.08,0,.71,2.13,1.72,k.steel,.08)
     const block=k.box(d*2.31,2.53,0,1.45,1.84,1.96,d===-1?k.red:k.blue,.107)
     adjust(k,block,'B',.2,.8,.1,true)
     k.label(d*2.275,2.54,1.001,d===-1?'N':'S',.412,'#fff')
     k.arrow([-1.49,2.54+d*.52,-.9],[1.49,2.54+d*.52,-.9],metal,.025)
   }
 })
 k.lift('电枢与转轴','矩形线圈两条有效边受到方向相反的安培力。实际绕线用少量线匝表示。',[0,1.81,.23],()=>{
   const point=(u,z)=>[u*cos(a),2.54+u*sin(a),z]
   k.cyl(0,2.54,0,.097,3.64,k.steel,'z')
   for(let j=-3;j<=3;j++){
     const r=1+j*.056
     for(const d of [-1,1]){
       k.rod(point(d*r,-.96),point(d*r,.96),.029,j%2?bronze:copper)
       k.rod(point(-r,d*.96),point(r,d*.96),.029,copper)
     }
   }
   for(const d of [-1,1])k.rod(point(-.98,d*.5),point(.98,d*.5),.048,dark)
   k.cyl(0,2.54,1.83,.151,.139,dark,'z')
   k.rod(point(0,1.91),point(.137,1.91),.015,enamel)
 })
 k.lift('换向器与电刷','换向器每半转交换线圈与电源的连接，使力矩方向保持一致。点击电刷能反接。',[0,-.61,1.34],()=>{
   k.cyl(0,2.54,1.337,.336,.54,dark,'z')
   for(const d of [-1,1]){
     const b=k.box(d*.473,2.54,1.337,.27,.235,.315,k.ink,.022)
     k.hot(b,click(u=>({dir:-u.dir})),'pointer')
     k.box(d*.78,2.54,1.337,.34,.3,.41,k.gold,.044)
     k.cyl(d*.797,1.58,1.337,.07,1.77,k.steel)
     k.cyl(d*.797,.801,1.337,.212,.146,k.ink)
     for(let j=-7;j<=7;j++){
       const h=a+j*.197
       const c=k.box(d*.351*cos(h),2.54+d*.351*sin(h),1.337,.04,.074,.481,copper)
       c.rotation.z=h
     }
   }
 })
}
function rotatingCoil(k,s,a){
 const y=2.49
 const at=(x,r)=>[x,y+r*sin(a),r*cos(a)]
 k.lift('固定磁极与磁轭','固定磁轭连接上下磁极，线圈在两极间绕水平轴转动。',[-.55,.83,-1.17],()=>{
   k.box(-1.66,2.375,-1.09,2.36,3.276,.26,k.steel,.064)
   for(const d of [-1,1]){
     const h=y+d*1.409
     k.box(-1.66,h,0,2.36,.529,2.062,d>0?k.red:k.blue,.084)
     k.box(-1.66,h-d*.278,0,2.197,.076,1.94,k.steel,.027)
     k.label(-1.66,h,1.046,d>0?'N':'S',.292,'#fff')
     k.cyl(-1.66+d*.91,.756,0,.224,.12,dark)
   }
   for(const x of [-3.02,1.18]){
     stand(k,x,0,y)
     k.cyl(x,y,0,.18,.215,dark,'x')
   }
 })
 k.lift('转动线圈与手柄','磁通量最大时表针过零。线圈平面转至与磁场平行时，感应电动势的绝对值最大。绕线匝数已简化。',[-.77,0,1.58],()=>{
   k.cyl(-1.051,y,0,.079,4.762,k.steel,'x')
   const n=Math.round(s.N/15)
   for(let j=0;j<n;j++){
     const r=.94-.043*j,left=-2.57+.043*j,right=-.75-.043*j
     for(const d of [-1,1]){
       k.rod(at(left,d*r),at(right,d*r),.024,j%2?bronze:copper)
       k.rod(at(left,d*r),at(left,0),.024,copper)
       k.rod(at(right,d*r),at(right,j?0:d*.239),.023,copper)
     }
   }
   for(const x of [-2.175,-1.145])k.rod(at(x,-.94),at(x,.94),.058,dark)
   k.rod(at(-3.31,0),at(-3.31,.692),.072,k.steel)
   const handle=k.cyl(...at(-3.53,.692),.101,.506,dark,'x')
   adjust(k,handle,'f',.5,3,.25)
 })
 k.lift('独立滑环与固定电刷','线圈的两端各接一个连续滑环。滑环随轴转动，电刷保持接触，每半转不交换接线。',[.29,.96,.69],()=>{
   k.cyl(.195,y,0,.142,1.475,dark,'x')
   for(const d of [-1,1]){
     const x=.247+.366*d,z=.079*d,color=d>0?k.red:dark
     k.cyl(x,y,0,.276,.251,copper,'x')
     for(const side of [-1,1])k.ring(x+.114*side,y,0,.265,.019,k.gold,'x')
     k.rod(at(x-.091,.277),at(x+.091,.277),.015,enamel)
     k.rod(at(-.75,d*.239),at(-.5,d*.102),.026,color)
     k.rod(at(-.5,d*.102),at(x,d*.102),.026,color)
     k.rod(at(x,d*.102),at(x,d*.251),.026,copper)
     k.box(x,y-.414,0,.18,.283,.214,k.ink,.014)
     k.box(x,y-.619,0,.246,.195,.251,k.gold,.022)
     stand(k,x,0,y-.699)
     k.tube([[x,y-.619,.123],[x+.03,1.46,.678+z],[1.39,1.019,.687+z],[2.61+.32*d,1.18,.416],[2.61+.32*d,1.636,.086]],.032,color)
   }
 })
}
function rotatingMagnet(k,s,a){
 k.lift('旋转磁极','手柄带动磁极旋转，穿过固定线圈的磁通量随时间周期变化。',[-.9,1.2,0],()=>{
   stand(k,-1.83,-.64,2.52)
   k.cyl(-1.83,2.5,0,.135,1.94,k.steel,'z')
   k.ring(-1.83,2.5,-.48,1.507,.075,k.steel)
   for(const d of [-1,1]){
     const block=k.box(-1.83+d*.63*cos(a),2.5+d*.63*sin(a),0,1.25,.614,.69,d>0?k.red:k.blue,.048)
     block.rotation.z=a
     k.label(-1.83+d*.88*cos(a),2.5+d*.88*sin(a),.354,d>0?'N':'S',.21,'#fff').rotation.z=a
   }
   const end=[-1.83+cos(a),2.5+sin(a),.973]
   k.rod([-1.83,2.5,.973],end,.081,k.steel)
   const handle=k.cyl(end[0],end[1],1.199,.118,.54,dark,'z')
   adjust(k,handle,'f',.5,3,.25)
 })
 k.lift('感应线圈','固定线圈的轴线水平。线圈匝数增大，峰值电动势按比例增大。',[.31,.64,-1.3],()=>{
   stand(k,.47,0,2.337)
   k.cyl(.47,2.5,0,.44,1.344,dark,'x')
   for(const d of [-1,1])k.cyl(.47+d*.684,2.5,0,.63,.121,enamel,'x')
   helix(k,.47,2.5,0,.513,1.24,Math.round(s.N/6),'x',.052)
   for(let j=0;j<2;j++)k.tube([[.01+.91*j,2,.22],[1.2,1.44-j*.16,.25],[1.718,1-j*.12,.56],[2.38,.93,.42],[2.53,1.72,.14]],.03,j?k.red:dark)
 })
}
function alternator(k,s,t){
 const a=t*tau*s.f/4, max=s.N*.45*.015*tau*s.f
 base(k,'交流发电机',fix(max)+' V  峰值')
 if(s.rotor)rotatingCoil(k,s,a)
 else rotatingMagnet(k,s,a)
 k.lift('中心零位表','表针示意瞬时电动势的方向和相对大小，演示以四分之一速度播放。',[.79,.14,.89],()=>{
   stand(k,2.61,0,1.99)
   meter(k,2.61,2.46,0,'V',sin(a)*max/15.5)
 })
}
const turns=['N','线圈匝数',100,500,50,300,'匝']
function iron(k,s,t){
 const B=ironB(s),count=Math.min(10,Math.floor(B/4))
 base(k,'电磁铁实验台',fix(B,1)+' mT')
 k.lift('支架','滑杆固定线圈。该装置只用于比较磁性强弱。',[-1,0,-.55],()=>{
   k.box(-1.91,.817,0,1.41,.213,1.611,dark,.042)
   k.cyl(-1.91,2.57,0,.119,3.42,k.steel)
   k.rod([-1.91,4.22,0],[.39,4.22,0],.116,dark)
   for(const x of [-1.91,0])k.cyl(x,4.22,0,.217,.39,k.gold)
 })
 k.lift('铜绕组','线圈的安匝数 NI 决定磁化作用。拖动线圈改变匝数。',[-.879,-.28,1.47],()=>{
   const coil=k.cyl(0,3.06,0,.536,1.45,bronze)
   adjust(k,coil,'N',100,500,50,true)
   for(const y of [2.318,3.802])k.cyl(0,y,0,.763,.138,enamel)
   helix(k,0,3.06,0,.559,1.383,Math.round(9+s.N*.029),'y',.061)
   for(const j of [0,1])k.tube([[.54,2.51+j*1.08,0],[1.27,2.39+j*.65,.25],[1.81,1.134,.23+j*.361],[2.314,.863,.334+j*.34]],.046,j?k.red:dark)
 })
 k.lift('可换铁芯','比较空心线圈与插入铁芯时的磁性。铁芯只用固定的有效增益示意。',[1.654,.81,-.434],()=>{
   const core=k.cyl(0,3.11,0,.371,2.06,s.core?k.steel:ice)
   k.hot(core,click(q=>({core:1-q.core})),'pointer')
   k.cyl(0,2.106,0,.456,.1,s.core?dark:ice)
   tag(k,2.387,1.13,.491,s.core?'软铁芯':'空心')
 })
 k.lift('吸附试件','小铁片数量用于定性比较，不能据此换算实际吸力。',[.978,-.621,1.23],()=>{
   k.box(0,.782,0,2.03,.12,1.634,k.steel,.042)
   for(let j=0;j<10;j++){
     const d=j<count,y=d?1.997-j*.098:.879,z=d?0:(j%2-.5)*.588,x=d?0:(Math.floor(j/2)-2)*.342
     k.cyl(x,y,z,.158,.084,dark)
     k.ring(x,y+.024,z,.151,.021,k.steel,'y')
   }
 })
}
const ironB=s=>4*pi*.0001*s.N*s.i/.1*(s.core?10:1)
function relay(k,s){
 const on=s.U*10>=s.threshold
 base(k,'电磁继电器',on?'闭合  ON':'断开  OFF')
 k.lift('控制回路','控制电压改变电磁铁的吸合能力，控制电路和照明电路相互绝缘。',[-.7,-.15,1],()=>{
   k.box(-1.78,.882,0,3.4,.284,1.344,dark,.051)
   k.cyl(-1.743,1.803,0,.319,1.54,k.steel)
   k.cyl(-1.743,1.792,0,.48,1.16,bronze)
   helix(k,-1.743,1.792,0,.504,1.13,14,'y',.046)
   for(const y of [1.17,2.414])k.cyl(-1.743,y,0,.612,.143,enamel)
   for(let j=0;j<2;j++)k.tube([[-2.226,1.45+j*.584,0],[-2.557,1.441,.414],[-2.44,.981,.92+j*.14]],.035,j?k.red:dark)
 })
 k.lift('衔铁与复位簧','磁力达到阈值后衔铁压下，失电后弹簧使衔铁抬起。点击衔铁切换控制电压。',[0,1.31,0],()=>{
   k.box(-3.11,1.811,0,.268,1.76,.714,k.steel,.04)
   k.cyl(-3.11,2.715,0,.197,.997,k.gold,'z')
   const tip=[.846,on?2.715:3.609,0]
   const r=k.rod([-3.11,2.715,0],tip,.146,dark)
   k.hot(r,click(v=>({U:v.U?0:12})),'pointer')
   k.cyl(.846,tip[1]-.138,0,.136,.138,copper)
   helix(k,-.598,1.744+(on?0:.3),0,.115,on?1.734:2.28,9,'y',.022)
   k.cyl(-.598,.852,0,.242,.235,enamel)
 })
 k.lift('常开触点','衔铁被吸下时这两个触点接通。此简化模型不考虑吸合和释放的阈值差。',[.78,.32,-.391],()=>{
   k.cyl(.846,1.546,0,.113,1.654,k.gold)
   k.cyl(.846,2.436,0,.175,.147,copper)
   k.box(.846,.816,0,.717,.187,.78,k.ink,.045)
   k.tube([[.953,1.23,0],[1.65,.816,.479],[2.529,1.011,.18]],.041,k.red)
   k.tube([[-3.11,2.68,-.39],[-3.23,1.11,-.78],[-.23,.889,-.971],[2.5,.937,-.293]],.041,k.ink)
 })
 k.lift('被控灯泡','用亮灭表示独立供电的工作电路是否闭合，电源省略。',[.673,.679,1.27],()=>lamp(k,2.547,0,on))
}
export default define([
 {id:'EM01',lesson:'P20.5',also:['P20.4'],title:'直流电动机与换向器',
  question:'把电源正负极对调，电枢怎样转动？',principle:'两侧有效导线受到方向相反的安培力。换向器每半转换向一次，保持同向驱动力矩。按 N = 10、线圈面积 10 cm² 计算最大力矩 N BIS，动画仅示意方向和快慢。',
  steps:['观察矩形电枢与两侧磁极。','反接电流，比较旋转方向。','保持电流不变，增加磁感应强度，比较最大力矩。'],
  ranges:[['i','电流',0,2,.1,1.2,'A'],['B','磁感应强度',.2,.8,.1,.5,'T']],choices:[turn()],
  read:s=>[['最大力矩',fix(10*s.B*s.i),'mN·m'],['正面看转向',s.i===0?'静止':s.dir>0?'逆时针':'顺时针','']],
  animate:true,hint:'点击电刷反接电流 · 上下拖动磁极调节磁场',draw:motor},
 {id:'EM02',lesson:'P20.6',title:'交流发电机的旋转磁极与转动线圈',
  question:'转动磁极或线圈，电动势的峰值和周期怎样随转频改变？',principle:'磁极与线圈相对转动，穿过线圈的磁通量周期变化。两种结构都按一对磁极、磁感应强度峰值 0.45 T、面积 0.015 m² 计算，交流频率等于转频，峰值电动势为 2πfNBS，忽略损耗。',
  steps:['切换旋转磁极和转动线圈，观察哪一部分固定。','观察两个滑环与电刷的接触，比较线圈位置与指针转向。','增大转频，比较周期和峰值，再单独改变线圈匝数。'],
  choices:[['rotor','发电机结构',[[0,'旋转磁极'],[1,'转动线圈']],0]],
  ranges:[['f','转频',.5,3,.25,1.5,'Hz'],['N','线圈匝数',30,120,10,80,'匝']],
  read:s=>[['周期',fix(1/s.f,3),'s'],['峰值电动势',fix(s.N*.45*.015*tau*s.f),'V'],['有效值',fix(s.N*.45*.015*tau*s.f/sqrt(2)),'V']],
  animate:true,hint:'切换旋转磁极或转动线圈 · 横拖摇柄调速 · 四分之一速演示',draw:alternator},
 {id:'EM03',lesson:'P20.3',title:'电磁继电器与自动控制',
  question:'控制电路与照明电路不直接连接，怎样控制灯泡？',principle:'控制线圈电阻取 100 Ω，I = U/R。当电流达到设定的吸合阈值，衔铁闭合常开触点。灯泡由另一个电源供电。',
  steps:['从零逐步增加控制电压。','记录灯泡刚刚亮起时的电流。','提高吸合阈值后重复观察。'],
  ranges:[['U','控制电压',0,12,.5,4,'V'],['threshold','吸合阈值',20,100,5,60,'mA']],
  read:s=>[['控制电流',s.U*10,'mA'],['触点',s.U*10>=s.threshold?'闭合':'断开',''],['灯泡',s.U*10>=s.threshold?'点亮':'熄灭','']],
  hint:'点击衔铁通断控制电源 · 观察两路电路',draw:relay},
 {id:'EM04',lesson:'P20.3',also:['P20.2'],title:'电磁铁的磁性强弱',
  question:'只改变线圈匝数，能否吸起更多铁片？',principle:'长直螺线管近似 B = μ₀μᵣNI/l，取 l = 0.10 m。为便于比较，插入铁芯时用十倍有效磁场示意，实际增益与材料和形状有关。铁片数量仅作定性示意。',
  steps:['逐渐增加电流，观察铁片。','固定电流，改变匝数。','切换空心与软铁芯再比较。'],
  ranges:[['i','电流',0,1.5,.05,.65,'A'],turns],choices:[['core','线圈内部',[[0,'空心'],[1,'软铁芯']],1]],
  read:s=>[['安匝数',fix(s.i*s.N,1),'A·匝'],['估算磁感应强度',fix(ironB(s),2),'mT']],
  hint:'上下拖动绕组改变匝数 · 点击铁芯切换材质',draw:iron}
])
