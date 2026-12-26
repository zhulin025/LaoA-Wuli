import {define,pi,tau,sin,cos,sqrt,abs,copper,bronze,dark,enamel,glow,amber,curve,fix,adjust,tag,base,stand} from './exp-electric-kit.js'

const e=1.602176634e-19,mp=1.672621924e-27,u=1.660539067e-27
const screen='#052942',trace='#fda836',blue='#046ca5'
function gun(k,x,y,z,axis='x'){
 for(const [v,r,h,m] of [[-.44,.297,.11,k.steel],[-.16,.238,.513,dark],[.107,.267,.095,copper],[.215,.148,.17,k.steel],[.34,.077,.083,k.gold]]){
   k.cyl(x+(axis==='x'?v:0),y+(axis==='y'?v:0),z,r,h,m,axis)
 }
}
function beam(k,points,t,m=amber){
 k.line(points,trace)
 const p=(t%1)*(points.length-1)
 const at=n=>points[Math.floor(n)].map((x,i)=>x+((points[Math.ceil(n)]||points[Math.floor(n)])[i]-x)*(n%1))
 for(let j=0;j<7;j++){
   k.ball(...at(Math.max(0,p-j*.43)),.063-j*.006,j<3?m:k.gold)
 }
}
function cyclotron(k,s,t){
 const f=e*s.B/(tau*mp)*1e-6, Y=2.707, X=-.643
 const p=(x,y,z)=>[X+x,Y+y,z]
 base(k,'回旋加速器',fix(f,2)+' MHz')
 k.lift('磁极与腔体','圆筒代表真空室，磁场垂直轨道面向里。打开前盖以观察粒子路径。',[0,0,-1.066],()=>{
   for(const x of [-1.5,.294])stand(k,x,-.21,1.306)
   adjust(k,k.cyl(...p(0,0,-.286),1.945,.531,dark,'z'),'B',.3,1,.05,true)
   k.ring(...p(0,0,-.04),1.881,.078,k.steel)
   k.ring(...p(0,0,.046),1.805,.033,copper)
   for(let j=0;j<20;j++){
     const a=tau*j/20
     k.cyl(...p(1.882*sin(a),1.882*cos(a),.024),.044,.061,k.ink,'z')
   }
 })
 for(const d of [-1,1]){
   k.lift(d<0?'左 D 形盒':'右 D 形盒','金属盒内的电场可忽略。质子在磁场中转过半圈，回到狭缝。',[d*1.17,.32,.335],()=>{
     const arc=curve(64,v=>p(d*(.068+1.659*sin(pi*v)),1.659*cos(pi*v),.097))
     k.tube(arc,.049,k.gold)
     k.rod(p(.068*d,-1.659,.097),p(.068*d,1.659,.097),.04,copper)
     k.plate(X+d*.898,Y,.027,1.66,3.32,(c,w,h)=>{
       c.fillStyle='#daa665'
       c.beginPath();c.arc(d>0?0:w,h*.5,w,0,tau);c.fill()
     },'cyclotron-D-'+d)
     for(let j=0;j<5;j++)for(let l=-3;l<=3;l++){
       const x=d*(.264+j*.322),y=l*.44
       if(Math.hypot(x,y)>1.523)continue
       k.line([p(x-.036,y-.036,.059),p(x+.036,y+.036,.059)],bronze.color)
       k.line([p(x-.036,y+.036,.059),p(x+.036,y-.036,.059)],bronze.color)
     }
     k.cyl(...p(1.932*d,0,0),.091,.497,k.steel,'x')
   })
 }
 k.lift('高频电源','每过半周期，狭缝间电场反向，使质子每次穿过都获得 eU 的能量。',[.64,-.302,.746],()=>{
   k.box(2.449,1.453,0,1.892,1.405,1.427,dark,.099)
   k.box(2.449,1.616,.729,1.706,.827,.04,screen,.019)
   k.line(curve(120,v=>[1.671+v*1.552,1.617+.303*sin(tau*(2*v-t*.63*s.B)),.771]),'#50efd9')
   adjust(k,k.cyl(2.973,1.071,.831,.154,.177,k.gold,'z'),'U',5,30,1)
   k.label(2.133,1.071,.771,'RF',.196,'#fff')
   for(const d of [-1,1])k.tube([p(2.079*d,0,0),p(2.258*d,0,-.68),[1.406,1.599+d*.265,-1.127],[2.368+d*.176,1.394,-.664]],.029,d>0?k.red:k.ink)
 })
 k.lift('质子与轨道','从静止开始，能量随过缝次数增加，半径按次数的平方根增大。轨道随视野缩放。',[0,.114,1.695],()=>{
   k.cyl(...p(0,0,.157),.094,.11,k.red,'z')
   let y=0
   const pts=[]
   for(let j=1;j<=s.n;j++){
     const r=1.12*sqrt(j/s.n),d=j%2?1:-1
     pts.push(...curve(31,a=>p(d*r*sin(pi*a),y+d*r*(1-cos(pi*a)),.16)))
     y+=2*r*d
   }
   k.line(pts,'#064c83')
   const v=(t*s.B*1.264)%s.n
   const i=Math.floor(v*32)
   k.ball(...pts[i],.087,amber)
   k.ball(...pts[pts.length-1],.043,k.red)
   const sign=Math.floor(v)%2?-1:1; k.arrow(p(-.273*sign,1.512,.233),p(.273*sign,1.512,.233),sign<0?k.blue:k.red,.022)
 })
}
function orbitRadius(s){return sqrt(2*s.mass*u*s.U/e)/s.B}
function spectrometer(k,s,t){
 const R=orbitRadius(s),scale=23.6,r=R*scale,x=-3.037,y=1.74
 base(k,'180° 质谱仪',fix(R*200,2)+' cm')
 k.lift('离子源及加速区','把单电荷正离子由静止加速，经窄缝垂直射入磁场。',[-.795,.096,.306],()=>{
   gun(k,x,1.194,.248,'y')
   k.cyl(x,1.685,.248,.169,.047,k.gold)
   k.rod([x,1.51,.248],[x,1.737,.248],.017,amber)
 })
 k.lift('磁分析室','磁场朝向观察者，正离子向右偏转。轨道半径取决于质量、电压和磁感应强度。',[0,.687,-.978],()=>{
   k.box(0,3.091,-.068,6.79,3.236,.515,dark,.103)
   const m=k.box(0,3.126,.219,6.546,2.959,.072,screen,.029)
   adjust(k,m,'B',.25,.5,.01,true)
   for(let j=-5;j<=5;j++)for(let i=0;i<5;i++)k.ball(j*.574,1.958+i*.58,.266,.02,metal)
   for(const d of [-1,1]){
     k.cyl(3.498*d,2.838,-.087,.16,3.657,k.steel)
     k.box(3.498*d,.865,-.087,.396,.316,1.021,dark,.043)
   }
 })
 k.lift('探测片和标尺','亮点表示离子返回入射边界的位置，距入口为直径 2r。',[.344,-.258,.736],()=>{
   k.box(.067,1.513,.292,6.325,.343,.284,enamel,.036)
   for(let j=0;j<=52;j++){
     const X=x+j*.005*scale
     k.box(X,1.6,.442,.013,j%10?.098:.177,.014,dark)
   }
   k.box(x+2*r,1.568,.473,.064,.226,.051,k.red)
   tag(k,x+2*r,1.044,.496,k.hidden?'—':fix(200*R,1)+' cm',1.188)
 })
 k.lift('离子轨迹','对比不同质量的单电荷离子。运动放慢，圆弧半径随读数同步变化。',[.289,.328,1.379],()=>{
   const arc=curve(150,v=>[x+r*(1-cos(v*pi)),y+r*sin(v*pi),.393])
   beam(k,arc,t*.474)
   k.line([[x,y,.411],[x+r,y,.411],[x+r,y+r,.411]],'#76dbf4',.071)
   adjust(k,k.ball(x+r,y+r,.411,.068,glow),'mass',5,50,1)
 })
}
const metal='#3682a8'
function selector(k,s,t){
 const selected=s.E/s.B/1000
 base(k,'速度选择器',fix(selected,1)+' km/s')
 k.lift('离子束与入射孔','叠加三束不同速率的正离子。橙色代表选出的粒子，蓝色较慢，红色较快。',[-.878,-.376,.188],()=>{
   stand(k,-3.244,0,2.551)
   gun(k,-3.215,2.564,0)
   k.box(-2.714,2.559,0,.087,.765,.898,dark)
   k.cyl(-2.674,2.559,0,.131,.126,k.gold,'x')
 })
 k.lift('平行金属板','上板负、下板正。上调电场强度时，能通过的粒子速度增大。',[0,.672,-.554],()=>{
   for(const d of [-1,1]){
     const obj=k.box(.001,2.559+d*1.017,0,4.911,.142,1.654,copper,.04)
     adjust(k,obj,'E',10000,20000,500,true)
     for(let j=-3;j<=3;j++){
       k.label(j*.692,2.559+d*1.017,.842,d>0?'−':'+',.185,'#fff')
     }
   }
   for(let j=-1;j<=1;j++)k.arrow([j*1.488,1.757,-.58],[j*1.488,3.353,-.58],k.blue,.023)
 })
 k.lift('均匀磁场','磁场垂直画面向外。正离子沿水平方向向右射入时，磁场力向下。',[-.319,-.374,-1.11],()=>{
   k.box(0,2.573,-.993,5.322,3.422,.319,dark,.072)
   for(const y of [2.018,2.559,3.13])for(let j=-4;j<=4;j++){
     k.ring(j*.544,y,-.801,.048,.009,k.steel)
     k.ball(j*.544,y,-.801,.015,enamel)
   }
   for(const d of [-1,1])stand(k,d*1.519,-.93,1.311)
 })
 k.lift('出射狭缝','只有电场力与磁场力平衡的粒子直线穿过。狭缝宽度为观察而放大。',[.896,0,.126],()=>{
   for(const d of [-1,1])k.box(2.589,2.559+d*.682,0,.183,1.171,1.758,k.steel,.025)
   k.cyl(3.269,2.559,0,.482,.074,dark,'x')
   stand(k,3.269,0,2.405)
 })
 k.lift('离子束轨迹','在正交电磁场中按洛伦兹力方程取样。慢粒子向上偏，快粒子向下偏。',[0,.071,1.276],()=>{
   // E×B drift plus cyclotron motion for a 25 mm plate length.
   const omega=e*s.B/mp,phase=.025*omega/(selected*1000),scale=5.195/phase
   for(const d of [-1,0,1]){
     const pts=[]
     for(let j=0;j<=240;j++){
       const a=phase*j/120,F=.4*d
       const p=[-2.611+scale*(a+F*sin(a)),2.559+scale*F*(cos(a)-1),.056]
       if(p[0]>(d?2.519:3.181)||abs(p[1]-2.559)>.942)break
       pts.push(p)
     }
     k.line(pts,d>0?'#eb5043':d<0?'#079ae8':'#eda43c')
     k.ball(...pts[Math.floor(t*selected*.36)%pts.length],.073,d>0?k.red:d<0?k.blue:amber)
   }
   tag(k,0,4.161,-.209,k.hidden?'—':'v = '+fix(selected,1)+' km/s',2.802)
 })
}
export default define([
 {id:'EM21',lesson:'X2.1.4',title:'回旋加速器',also:['X2.1.3'],animate:true,
  question:'磁场为什么只改变方向，能量在什么位置增加？',
  principle:'质子从静止开始，每次穿过狭缝增加 eU 的动能。忽略相对论效应，交变电场频率 f = eB/(2πm)，第 n 次过缝后动能 K = neU，r = √(2mK)/(eB)。画面按末段半径自动缩放，缝宽忽略。',
  steps:['看清 D 形盒之间的加速狭缝。','改变过缝次数，比较半径与动能。','改变磁场，比较所需频率与末段半径。'],
  ranges:[['B','磁感应强度',.3,1,.05,.6,'T'],['U','加速电压',5,30,1,15,'kV'],['n','过缝次数',4,18,1,10,'次']],
  read:s=>[['高频电源频率',fix(e*s.B/(tau*mp)*1e-6,3),'MHz'],['动能',s.n*s.U,'keV'],['末段半径',fix(100*sqrt(2*mp*s.n*s.U*1000/e)/s.B),'cm']],
  pitch:8,yaw:11,height:5.2,center:[0,2.373,0],draw:cyclotron,hint:'上下拖动外壳调节磁场 · 横拖金色旋钮调电压'},
 {id:'EM22',lesson:'X2.1.4',title:'180° 质谱仪',animate:true,
  question:'同一电压下，质量较大的单电荷离子落点靠近入口还是远离入口？',
  principle:'以单电荷正离子为例，电场加速后有 eU = mv²/2，垂直射入磁场后 evB = mv²/r。故 r = √(2mU/e)/B。探测片记录离子走过半圈后的落点。',
  steps:['固定电压与磁场，记录不同质量离子的落点。','比较质量加倍时落点距离的变化。','改变磁场，尝试让较重的离子打在原位置。'],
  ranges:[['mass','离子质量',5,50,1,28,'u'],['U','加速电压',100,1000,50,700,'V'],['B','磁感应强度',.25,.5,.01,.32,'T']],
  read:s=>[['轨道半径',fix(orbitRadius(s)*100,2),'cm'],['落点距入口',fix(orbitRadius(s)*200,2),'cm'],['入射速率',fix(sqrt(2*e*s.U/(s.mass*u))/1000,1),'km/s']],
  pitch:6,yaw:-8,center:[0,2.378,0],draw:spectrometer,hint:'上下拖动分析室调磁场 · 横拖弧顶改变质量'},
 {id:'EM23',lesson:'X2.1.2',also:['X2.1.4'],title:'正交电磁场速度选择器',animate:true,
  question:'哪一束正离子能水平穿过出射狭缝？',
  principle:'电场向上、磁场垂直纸面向外。质子向右入射，电场力向上、磁场力向下。当 qE = qvB 时能直线通过。场区长 25 mm，三束速率始终取 0.6、1、1.4 倍的选中速率。',
  steps:['辨认两种力的方向。','固定磁场，增加电场，比较通过速度。','等比例调大两种场，检验通过速度能否保持不变。'],
  ranges:[['E','电场强度',10000,20000,500,15000,'V/m'],['B','磁感应强度',.05,.1,.005,.075,'T']],
  read:s=>[['通过速率',fix(s.E/s.B/1000,1),'km/s'],['蓝束速率',fix(.6*s.E/s.B/1000,1),'km/s'],['红束速率',fix(1.4*s.E/s.B/1000,1),'km/s']],
  pitch:9,yaw:-11,draw:selector,hint:'上下拖动铜板改变电场 · 比较三个速率读数'}
])
