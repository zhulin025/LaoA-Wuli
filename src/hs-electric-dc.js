import {pi,round,brass,hot,label,action,arrow,panel,post,lead,cord,display,points,marker,wireRes,make,pole,knob,dash,
  R,T,L,P,C,G,repeat,metal,silver,ink,sub,blue,red,aqua,dark,clamp,F,range,select,button,replay,graph,tag} from './hs-electric-tools.js'

export function electro(s,x=s.x,y=s.y) {
  let ex=0,ey=0,potential=0
  for(const [cx,q] of [[-s.d/2,s.q],[s.d/2,s.q*s.sign]]){
    if(!q)continue
    const dx=x-cx,r=Math.hypot(dx,y)
    if(r<.01)return null
    // Lengths in cm and charges in nC, k ≈ 9.0 × 10⁹ N·m²/C².
    const a=9e4*q/(r*r*r)
    ex+=a*dx;ey+=a*y;potential+=900*q/r
  }
  return {ex,ey,potential,strength:Math.hypot(ex,ey)}
}
function lines(s){
 let out=repeat(22,i=>L(30+40*i,20,30+40*i,420,'#d8e6f2',.85))+repeat(11,i=>L(30,20+i*40,870,20+i*40,'#d8e6f2',.85))
 for(const cx of s.sign===1?[-s.d/2,s.d/2]:[-s.d/2]){
   out+=repeat(24,i=>{
     const a=i*pi/12
     let x=cx+2.8*Math.cos(a),y=2.8*Math.sin(a),path='',heads=''
     for(let j=0;j<350;j++){
       const e=electro(s,x,y)
       if(!e||e.strength<1e-5)break
       const vx=e.ex/e.strength,vy=e.ey/e.strength,X=450+x*10,Y=220-y*10
       if(X<32||X>868||Y<22||Y>418||Math.hypot(x-s.d/2,y)<2.7&&s.sign===-1)break
       path+=(j?'L':'M')+F(X)+' '+F(Y)
       if(j===9||j%40===27)heads+=arrow(X,Y,X+10*vx,Y-10*vy,'#618fc0',1.5,9)
       const e2=electro(s,x+.2*vx,y+.2*vy)
       if(!e2||e2.strength<1e-4||e2.ex*vx+e2.ey*vy<=0)break
       x+=.4*e2.ex/e2.strength;y+=.4*e2.ey/e2.strength
     }
     return P(path,'none','#87add0',1.5)+heads
   })
 }
 const e=electro(s),X=450+10*s.x,Y=220-10*s.y
 if(e?.strength>1e-6){
   const len=clamp(24*Math.log10(1+e.strength/80),36,93)/e.strength
   const u=e.ex*len,v=e.ey*len
   const scale=Math.min(1,(u>0?880-X:X-20)/(Math.abs(u)||1),(v>0?Y-12:428-Y)/(Math.abs(v)||1))
   out+=arrow(X,Y,X+u*scale,Y-v*scale,aqua,5,16)
 }
 return out+pole(450-s.d*5,220,true)+(s.sign?pole(450+s.d*5,220,s.sign>0):'')+
 tag(145,44,200,'场强方向  E',aqua)+action(X,Y,'probe',C(0,0,24,'#ffffff7f',aqua,1.5)+C(0,0,7,aqua)+T(0,Y<60?47:-30,'P',19,aqua,700),'move')
}
const staticField=make({
 id:'E01',lesson:'B3.9.3',title:'点电荷的电场线',question:'两个等量电荷的中点，电场强度一定是零吗？',
 steps:['先选择单个正电荷，拖动 P 比较不同距离的场强。','改成等量异号，把 P 移到中点，判断电场方向。','切换为等量同号，比较中点的场强和电势。'],
 principle:'电场强度按矢量叠加，电势按代数量叠加，以无穷远为零电势。电场线由数值积分绘出，箭头表示正试探电荷的受力方向。图中探针箭头长度经过压缩，场强大小请看读数。电荷中心的场强和电势无定义。',
 initial:{sign:-1,d:32,q:3,x:0,y:8},
 controls:()=>[select('sign','电荷配置',[[-1,'等量异号'],[1,'等量同号'],[0,'仅左侧正电荷']]),range('q','电荷量大小',1,8,1,'nC'),range('d','两中心间距',12,52,2,'cm'),range('x','探针横坐标',-38,38,1,'cm'),range('y','探针纵坐标',-16,16,1,'cm'),button('移到原点',()=>({x:0,y:0}))],
 readouts:s=>{const e=electro(s);return [['场强',e?F(e.strength,0)+' N/C':'无定义'],['水平分量',e?F(e.ex,0)+' N/C':'—'],['竖直分量',e?F(e.ey,0)+' N/C':'—'],['电势',e?F(e.potential)+' V':'无定义']]},
 block:s=>electro(s)?'':'请将 P 移出点电荷中心',draw:lines,
 move:(k,s,x,y)=>({x:round((x-450)/10,-38,38),y:round((220-y)/10,-16,16)}),
 hint:'拖动探针 P，网格间距 4 cm，向右、向上为正',
 examples:[['同号中点',{sign:1,x:0,y:0}],['异号中点',{sign:-1,x:0,y:0}],['单个正电荷',{sign:0,x:4,y:0}]]
})

export function rc(s){
 const tau=s.r*s.c/1000
 const f=Math.exp(-s.t/tau)
 const u=s.v*(s.charge?1-f:f)
 return {tau,u,i:(s.charge?1:-1)*s.v*f/s.r,q:s.c*u}
}
function rcFixed(s){
 const tau=rc(s).tau
 let out=panel(38,38,348,356)+label(212,78,s.charge?'接通电源':'经电阻放电')
 out+=lead('M110 118V208M110 252V328H340V118H261',cord,4)
 out+=L(188,118,s.charge?110:261,118,blue,6)+C(188,118,6,ink)+C(261,118,6,ink)+C(110,118,6,ink)
 // Shared contact leads to the top plate. Power is bypassed on discharge.
 out+=L(188,118,188,201,cord,4)+R(177,133,22,50,4,brass,sub)+T(248,165,s.r+' kΩ',17)+L(188,259,188,328,cord,4)+C(188,328,5,cord)
 out+=L(86,208,134,208,ink,4)+L(97,252,123,252,ink,8)+T(72,215,'+',20,red)+T(75,258,'−')+T(108,236,s.v+' V',16)
 out+=R(140,198,96,9,4,metal)+R(140,254,96,9,4,metal)+T(200,370,s.c+' μF',21,ink,600)
 out+=graph(478,84,373,255,5*tau,s.v,'时间 / s','电容器电压 / V',5,4)
 out+=points(100,p=>[478+373*p,339-255*(s.charge?1-Math.exp(-5*p):Math.exp(-5*p))])
 return out+tag(687,25,277,'时间常数  '+F(tau,2)+' s')
}
function rcMoving(s){
 const {u,i,tau}=rc(s),x=478+373*s.t/(5*tau),y=339-255*u/s.v
 return repeat(6,j=>G(148+j*16,0,T(0,222,'+',17,red,700)+T(0,251,'−',17,blue,700),'','opacity="'+(u/s.v)+'"'))+
 (Math.abs(i)>.005?arrow(188,s.charge?270:318,188,s.charge?318:270,red,4,14):'')+
 T(271,299,F(i,2)+' mA',16,red,650)+L(x,339,x,y,blue,1.6,dash)+marker(x,y)
}
const capacitor=make({
 id:'E02',lesson:'B3.10.4',title:'电容器的充电和放电',question:'相同电源下，增大电阻会改变最终储存的电荷量吗？',
 steps:['从未充电状态接通电源，观察电压和电流。','增大电阻后重做，比较相同时间的电压。','从充足电状态开始放电，观察电流方向。'],
 principle:'电容器满足 Q = CU。理想 RC 串联电路中，时间常数 τ = RC。充电电压为 U₀(1 − e⁻ᵗᐟτ)，放电电压为 U₀e⁻ᵗᐟτ。以流向电容器上极板为电流正方向。播放时将五个时间常数统一缩放到约八秒。',
 initial:{v:6,c:470,r:2,charge:true,t:0,play:false},
 controls:s=>[replay(s,5*rc(s).tau),select('charge','初始状态',[[true,'空电容器充电'],[false,'满电容器放电']]),range('v','电源电压',2,12,1,'V'),range('c','电容',100,1000,10,'μF'),range('r','电阻',1,10,1,'kΩ'),range('t','实验时间',0,5*rc(s).tau,.01,'s',2,s.play)],
 normalize(s,p){if(['charge','v','r','c'].some(k=>k in p)&&!('t' in p))return {...s,t:0,play:false};return s},
 readouts:s=>{const a=rc(s);return [['时间',F(s.t,2)+' s'],['电压',F(a.u,2)+' V'],['电流',F(a.i,3)+' mA'],['电荷量',F(a.q,0)+' μC']]},
 draw:rcFixed,animation:{overlay:rcMoving,end:s=>5*rc(s).tau,speed:s=>5*rc(s).tau/8},
 hint:'从曲线上读取电压，红箭头指示电阻中的电流',examples:[['充电一个时间常数',{c:470,r:2,t:.94,charge:true,play:false}],['放电一个时间常数',{c:470,r:2,t:.94,charge:false,play:false}]]
})

const materials={alloy:['康铜',.49],ni:['镍铬合金',1.1],mn:['锰铜',.44]}
export function wire(s){
 const rho=materials[s.sample][1],area=pi*s.d*s.d/4,r=rho*(s.l/100)/area
 return {r,i:s.u/r,area,rho}
}
function wireDrawing(s){
 const a=wire(s),x=125+6.5*s.l
 let out=panel(64,34,210,152)+label(169,68,'稳压输出')+display(85,82,168,F(s.u,2),'V')+
 panel(340,34,210,152)+label(445,68,'串联电流表')+display(361,82,168,F(a.i,4),'A')+
 panel(616,34,210,152)+label(721,68,'并联电压表')+display(637,82,168,F(s.u,2),'V')
 out+=lead('M214 163C240 220 376 212 400 163',red)+lead('M490 163C503 238 96 181 125 287',cord)
 out+=lead('M676 163C657 263 207 204 125 287',red)+lead('M766 163Q833 242 '+x+' 287',blue)
 out+=lead('M124 163C18 169 18 407 146 407H'+x+'Q'+(x+30)+' 407 '+x+' 287',cord)
 out+=repeat(3,i=>post(124+i*276,163,i?hot:dark)+post(214+i*276,163,i?dark:hot))
 out+=R(85,276,730,96,12,'#c09357')+R(85,271,730,96,12,'#f8dbab','#c68952')+R(125,282,650,3+11*s.d,2,brass)+R(125,281,6.5*s.l,3+11*s.d,2,silver)
 out+=repeat(101,j=>L(125+6.5*j,307,125+6.5*j,j%10?j%5?318:324:331,ink,j%5?1:1.5)+(j%10?'':T(125+6.5*j,351,j,17)))+T(799,351,'cm',15)
 out+=post(125,287)+action(x,287,'clip',R(-14,-23,28,45,5,metal)+post(0,0,dark)+P('M-8 21H8L0 33Z',blue)+R(-23,-27,46,54,5,'transparent'))
 return out+tag(250,251,210,'直径  '+F(s.d,2)+' mm')
}
const resistivity=make({
 id:'E03',lesson:'B3.11.3',title:'测量金属丝的电阻率',question:'把同一根金属丝的接入长度加倍，电阻率会怎样改变？',
 steps:['选择金属丝，记录直径 d，计算截面积 S。','拖动黑色接线夹，分别在 50 cm 和 100 cm 记录电压、电流。','由 R = U/I、ρ = RS/L 求电阻率，再换直径或材料验证。'],
 principle:'均匀导线在恒温下满足 R = ρL/S，横截面积 S = πd²/4。以毫米计算的直径需换算为米。此处忽略电表内阻、引线电阻和温升，直径为测量后的平均值。',
 initial:{d:.4,l:80,sample:'alloy',u:.6},
 controls:()=>[select('sample','金属丝',Object.entries(materials).map(([k,v])=>[k,v[0]])),range('d','直径',.2,.5,.01,'mm',2),range('l','接入长度',30,100,1,'cm'),range('u','输出电压',.1,.8,.05,'V',2)],
 readouts:s=>{const a=wire(s);return [['长度 / 直径',s.l+' cm / '+F(s.d,2)+' mm'],['电压',F(s.u,2)+' V'],['电流',F(a.i,4)+' A'],['电阻',F(a.r,3)+' Ω'],['电阻率',F(a.rho,2)+' μΩ·m']]},
 draw:wireDrawing,move:(k,s,x)=>({l:round((x-125)/6.5,30,100)}),hint:'拖动右侧黑色接线夹，改变有效长度',
 examples:[['接入半米',{l:50}],['接入一米',{l:100}],['同长度换镍铬丝',{l:100,sample:'ni'}]]
})

const modes={v:['直流电压',10,'V'],i:['直流电流',50,'mA'],r:['电阻',10,'Ω']}
export function meter(s){
 const [name,max,unit]=modes[s.mode]
 const value={v:s.u,i:s.u*1000/s.r,r:s.r}[s.object]
 let issue=''
 if(s.object!==s.mode)issue=s.mode==='r'?'欧姆挡只测断电且脱离电路的电阻':'测量位置与挡位不匹配，先检查接法'
 else if(s.mode==='r'&&!s.zero)issue='先短接表笔，完成欧姆调零'
 else if(s.mode!=='r'&&value>max)issue='超出量程，已断开保护'
 return {name,unit,value,issue,f:issue?0:s.mode==='r'?1/(1+s.r/150):value/max}
}
function meterDrawing(s){
 const a=meter(s),ang=(a.f-.5)*120
 let out=panel(55,28,460,370)+R(75,45,420,201,15,dark)+R(82,52,406,185,12,'#fffef6')
 out+=G(284,227,repeat(51,i=>G(0,0,L(0,-126,0,i%5?-120:-114,ink,i%5?1:2)+(i%5?'':T(0,-102,i/5,13,ink,600)+T(0,-85,i,12,sub,550)),'rotate('+(i*2.4-60)+')'))+
 [0,2,5,10,15,20,30,50,100,200,Infinity].map(v=>G(0,0,L(0,-146,0,-136,red,1.6)+T(0,-150,v===Infinity?'∞':v,14,red,600),'rotate('+(120/(1+v/15)-60)+')')).join('')+
 label(0,-36,s.mode==='r'?'Ω × 10':s.mode==='v'?'10 V':'50 mA')+G(0,0,L(0,0,0,-144,red,2.6),'rotate('+ang+')')+C(0,0,8,dark))
 out+=action(281,327,'dial',knob(0,0,47,({v:-62,i:0,r:62})[s.mode]),'grab')+T(192,311,'10 V',18)+T(281,270,'50 mA',17)+T(378,311,'Ω × 10',17)
 out+=knob(123,300,25,s.zero?52:-52)+T(124,344,'Ω 调零',15)
 out+=panel(596,60,259,267)+label(725,104,modes[s.object][0]+'测量')+R(619,130,212,120,12,'#eaf2fb','#d2e2f2')
 if(s.object==='i')out+=P('M650 227V153H800V227','none',cord,3)+wireRes(735,153,s.r+' Ω')+L(650,186,650,212,'#eaf2fb',6)+L(633,212,667,212,ink,2)+L(641,186,659,186,ink,5)
 else out+=P('M650 227V185H800V227','none',cord,3)+(s.object==='v'?L(711,185,741,185,'#eaf2fb',6)+L(711,162,711,208,ink,3)+L(741,173,741,197,ink,7):wireRes(725,185,'Rₓ'))
 out+=T(725,290,s.object==='r'?'独立电阻':s.u+' V 直流电源',18)
 out+=lead('M157 367C157 439 585 431 606 333L650 227',red)+lead('M430 367C465 448 853 411 835 326L800 227',cord)
 out+=post(157,367)+post(430,367,dark)+post(650,227)+post(800,227,dark)
 return out+tag(727,36,220,a.issue?'请检查挡位与接法':'已接入测量',a.issue?red:aqua)
}
const multimeter=make({
 id:'E04',lesson:'B3.11.5',title:'练习使用多用电表',question:'为什么欧姆挡的刻度不均匀，零刻度还在右边？',
 steps:['选择直流电压挡和并联测试点，读取外侧数值为 0 至 10 的黑色刻度。','改测电流，确认电表串联，使用 50 mA 刻度。','取出独立电阻，选 Ω × 10、短接表笔调零，再按红色刻度换算。'],
 principle:'电压挡并联，电流挡串联。欧姆挡用内置电源，指针偏转与 1/(R内 + Rₓ) 成正比，电阻越大偏角越小。此模型欧姆挡中值为 150 Ω，读数乘以 10。错误接法和超量程时模拟保护断开。',
 initial:{mode:'v',object:'v',u:6,r:200,zero:false},
 controls:s=>[select('object','测量位置',[['v','并联电源两端'],['i','串入电阻回路'],['r','独立电阻']]),select('mode','选择挡位',[['v','直流 10 V'],['i','直流 50 mA'],['r','Ω × 10']]),...(s.object==='r'?[]:[range('u','电源电压',1,10,.5,'V',1)]),...(s.object==='v'?[]:[range('r','电阻',50,600,10,'Ω')]),...(s.mode==='r'?[button(s.zero?'已完成欧姆调零':'短接调零，再接回',()=>({zero:true}),s.zero||s.object!=='r')]:[])],
 normalize(s,p){if('mode' in p&&!('zero' in p))s.zero=false;return s},
 move(k,s,x,y){
   if(Math.hypot(x-281,y-327)<10)return
   const angle=Math.atan2(x-281,327-y)*180/pi
   const mode=angle<-31?'v':angle>31?'r':'i'
   if(mode!==s.mode)return {mode}
 },
 readouts:s=>{const a=meter(s);return [['挡位',a.name],['偏转',a.issue?'—':F(a.f*100)+'%'],['刻度值',a.issue?'—':F(s.mode==='r'?s.r/10:a.value)],['测量结果',a.issue?'未接入':F(a.value)+' '+a.unit]]},
 hint:s=>meter(s).issue||'红色刻度从右向左增大，黑色刻度从左向右增大',block:s=>meter(s).issue,
 draw:meterDrawing,examples:[['串联测电流',{mode:'i',object:'i',r:200,u:6}],['欧姆挡测量',{mode:'r',object:'r',zero:true,r:150}],['误接电流挡',{mode:'i',object:'v'},true]]
})

export function source(s){const i=s.e/(s.r+s.load);return {i,u:s.e-s.r*i}}
function sourceDrawing(s){
 const {i,u}=source(s),x=467+368*i,y=353-144*u
 let out=panel(53,40,303,341)+label(204,79,'可调负载')+display(87,96,235,F(i,3),'A')+display(87,169,235,F(u,3),'V')
 out+=repeat(11,i=>G(204,282,L(0,-54,0,-61,sub,2),'rotate('+(i*22-110)+')'))
 out+=action(204,282,'load',knob(0,0,49,(s.load-6)*22),'grab')+T(108,290,'1 Ω',16)+T(306,290,'11 Ω',16)+label(204,358,F(s.load)+' Ω',blue)
 out+=graph(467,65,368,288,1,2,'电流 / A','路端电压 / V',5,4)
 const im=Math.min(1,s.e/s.r)
 out+=L(467,353-144*s.e,467+368*im,353-144*(s.e-s.r*im),blue,3)
 out+=repeat(5,j=>{const a=source({...s,load:1+j*2});return C(467+368*a.i,353-144*a.u,5,'white',blue,2)})
 return out+L(x,y,x,353,aqua,1.5,dash)+L(x,y,467,y,aqua,1.5,dash)+marker(x,y,red)+tag(725,48,195,'U = E − Ir')
}
const cell=make({
 id:'E05',lesson:'B3.12.3',title:'测量电池的电动势和内阻',question:'路端电压随电流增大而减小，直线的截距和斜率各表示什么？',
 steps:['从较大负载开始，调节外电阻并记录五组 I 和 U。','在图中找纵轴截距，比较它和电动势。','任取相距较远的两点，用电压下降量除以电流增加量估算内阻。'],
 principle:'忽略电表内阻影响，闭合电路满足 U = E − Ir。图像纵截距为电动势，斜率的绝对值是电源内阻。空心点为同一电池在五档标准负载下的理论值，红点是当前测量值。',
 initial:{e:1.5,r:1,load:4},controls:()=>[range('load','外电阻',1,11,.1,'Ω',1),range('e','电动势',1.2,1.8,.1,'V',1),range('r','内阻',.8,2,.1,'Ω',1)],
 readouts:s=>{const a=source(s);return [['外电阻',F(s.load)+' Ω'],['电流',F(a.i,3)+' A'],['路端电压',F(a.u,3)+' V'],['内电压',F(s.e-a.u,3)+' V']]},
 draw:sourceDrawing,hint:'拖动旋钮调节外电阻，红点是当前测量值',
 move(k,s,x,y){
   if(Math.hypot(x-204,y-282)<12)return
   return {load:round(6+Math.atan2(x-204,282-y)*180/pi/22,1,11,.1)}
 },
 examples:[['轻负载',{load:9}],['重负载',{load:1}],['内阻较大',{load:4,r:2}]]
})
export default [staticField,capacitor,resistivity,multimeter,cell]
