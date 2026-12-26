import dc from './hs-electric-dc.js'
import magnetic from './hs-electric-magnetic.js'
import {pi,brass,label,arrow,panel,post,lead,cord,display,points,marker,make,dash,
 R,T,L,P,C,E,G,repeat,silver,ink,sub,blue,red,aqua,dark,shadow,F,range,button,replay,graph,tag,screw} from './hs-electric-tools.js'

export function transformer(s) {
 const k=s.n2/s.n1,u=s.u*k,i=u/s.r
 return {k,u,i,primary:k*i,power:i*u}
}
function transformerDraw(s,view){
 const a=transformer(s)
 if(view==='变比图') {
  return graph(115,62,505,281,4,4,'匝数比 n₂ / n₁','电压比 U₂ / U₁')+
    L(115,343,620,62,blue,3)+L(115,343-281*a.k/4,115+505*a.k/4,343-281*a.k/4,aqua,1.7,dash)+
    L(115+505*a.k/4,343-281*a.k/4,115+505*a.k/4,343,aqua,1.7,dash)+marker(115+505*a.k/4,343-281*a.k/4,red)+
    label(766,147,'匝数比')+T(766,180,F(a.k,3),25,blue,650)+label(766,251,'电压比')+T(766,284,F(a.u/s.u,3),25,blue,650)
 }
 let o=shadow(450,369,258,28)+R(262,68,376,299,21,dark)+R(262,59,376,299,21,silver,'#718394',2)
 o+=R(346,124,208,173,11,dark)+R(346,135,208,162,9,'#f4f9fe')
 o+=repeat(5,i=>L(271,351+i*2,629,351+i*2,'#42566f',1))
 o+=repeat(2,i=>screw(297+i*306,91,9)+screw(297+i*306,328,9))
 o+=R(281,95,339,234,13,'none','#36679a',2)
 o+=P('M304 99H597V326H304Z','none',blue,2,'stroke-dasharray="8 7"')
 for(const [i,n] of [s.n1,s.n2].entries()){
   const x=304+293*i,dir=i?1:-1
   const count=n/20,w=149/count
   o+=R(x-57,120,114,181,10,dark)+R(x-63,118,126,15,6,silver)+R(x-63,284,126,15,6,silver)
   o+=repeat(count,k=>R(x-55,134+w*k,110,w-1,3,brass,'#99572d',1))
   o+=T(x,403,n+' 匝',22,ink,650)
   const c=120+660*i,val=i?a.u:s.u
   o+=panel(c-90,85,180,231)+T(c,124,i?'副线圈':'原线圈',19,ink,600)+display(c-75,148,150,F(val,2),'V')
   o+=T(c,238,i?'负载 '+s.r+' Ω':'50 Hz 交流',17,sub,600)
   o+=lead('M'+(c-40)+' 278Q'+(c-40)+' 364 '+(x+dir*61)+' 325L'+(x+dir*45)+' 280',red)+
   lead('M'+(c+40)+' 278Q'+(x+dir*75)+' 345 '+(x+dir*67)+' 211L'+(x+dir*48)+' 141',cord)+post(c-40,278)+post(c+40,278,dark)
 }
 return o+T(450,201,'共同磁通',19,sub,600)+points(70,f=>[372+f*156,249-24*Math.sin(4*pi*f)],blue,3)+tag(450,28,245,'理想变压器')
}
const ratio=make({
 id:'E11',lesson:'X2.3.3',icon:'Waves',title:'探究变压器原、副线圈电压与匝数的关系',question:'原线圈接同一交流电源，副线圈的匝数加倍会怎样？',
 steps:['保持原线圈 200 匝和输入 6 V，分别选副线圈 100、200、400 匝并记录。','对比每次的电压比和匝数比，切换到变比图。','保持匝数比，改变负载电阻，比较两侧电流和功率。'],
 principle:'理想变压器忽略漏磁和能量损失。交流电压有效值之比 U₂/U₁ = n₂/n₁，纯电阻负载下 U₁I₁ = U₂I₂。线圈每道铜带表示 20 匝。真实变压器不可接恒定直流电源。',
 initial:{n1:200,n2:100,u:6,r:100},
 controls:()=>[range('n1','原线圈',100,400,20,'匝'),range('n2','副线圈',100,400,20,'匝'),range('u','输入电压',1,6,.5,'V',1),range('r','负载电阻',50,300,10,'Ω')],
 readouts:s=>{const a=transformer(s);return [['原 / 副匝数',s.n1+' / '+s.n2],['输入 / 输出',F(s.u)+' / '+F(a.u,2)+' V'],['原线圈电流',F(a.primary*1000)+' mA'],['副线圈电流',F(a.i*1000)+' mA'],['输出功率',F(a.power,3)+' W']]},
 draw:transformerDraw,views:['实验装置','变比图'],hint:'两只交流表显示有效值，每道铜带代表 20 匝',
 examples:[['降压一半',{n1:200,n2:100,u:6}],['等压隔离',{n1:200,n2:200,u:6}],['升压一倍',{n1:200,n2:400,u:6}]]
})

export function oscillation(s) {
 const L=s.l*1e-3,C=s.c*1e-6,period=2*pi*Math.sqrt(L*C)*1e3
 const a=2*pi*s.t/period,u=s.u*Math.cos(a),i=s.u*Math.sqrt(C/L)*Math.sin(a)
 return {period,u:Math.abs(u)<1e-10?0:u,i:Math.abs(i)<1e-10?0:i,we:.5*C*u*u*1e6,wm:.5*L*i*i*1e6}
}
function lcDraw(s) {
 const {period}=oscillation(s)
 let o=panel(43,50,316,328)+label(201,94,'理想 LC 回路')
 o+=P('M114 193V138H296V309H114V244','none',cord,5)+R(72,188,84,8,3,silver)+R(72,241,84,8,3,silver)
 o+=R(267,169,58,111,8,dark)+repeat(11,i=>R(264,170+10*i,64,9,4,brass,'#99562c',.6))
 o+=T(114,348,s.c+' μF',18,sub,600)+T(294,348,s.l+' mH',18,sub,600)
 o+=graph(465,81,381,258,period,100,'时间 / ms','能量占比 / %')
 o+=points(140,f=>[465+381*f,339-258*Math.cos(2*pi*f)**2])+points(140,f=>[465+381*f,339-258*Math.sin(2*pi*f)**2],red)
 return o+T(627,42,'电场能',18,blue,650)+T(771,42,'磁场能',18,red,650)
}
function lcMoving(s) {
 const a=oscillation(s),d=Math.sign(a.i),e=a.we/(a.we+a.wm),x=465+381*s.t/a.period
 return G(114,219,repeat(5,i=>T(-32+16*i,-10,a.u>0?'+':'−',17,red,700)+T(-32+16*i,17,a.u>0?'−':'+',17,blue,700)),'','opacity="'+Math.abs(a.u/s.u)+'"')+
 (Math.abs(a.i)>.000001?arrow(201-35*d,138,201+35*d,138,aqua,5,15):'')+
 G(0,0,E(296,225,39,66,'#ffac321f',red,3),'','opacity="'+(1-e)+'"')+
 L(x,81,x,339,sub,1.7,dash)+marker(x,339-258*e)+marker(x,81+258*e,red)
}
const oscillator=make({
 id:'E12',lesson:'X2.4.1',icon:'Waves',title:'LC 电路中的电磁振荡',question:'电容器电压第一次为零时，能量去了哪里？',
 steps:['从上极板带正电开始播放，观察电流方向。','分别停在四分之一周期和半周期，比较电压与磁场能。','增大电容或电感，比较振荡周期。'],
 principle:'无损 LC 电路中，电场能 CU²/2 与磁场能 LI²/2 周期性交替，总能量恒定。振荡周期 T = 2π√(LC)，能量变化的周期为 T/2。上极板向右放电时电流取正。',
 initial:{l:10,c:10,u:5,t:0,play:false},
 controls:s=>[replay(s,oscillation(s).period,'开始振荡'),range('l','电感',1,50,1,'mH'),range('c','电容',1,40,1,'μF'),range('u','初始电压',1,10,1,'V'),...['四分之一周期','半个周期'].map((label,i)=>button('停在'+label,()=>({t:oscillation(s).period*(i+1)/4,play:false})))],
 normalize(s,p){return !('t' in p)&&['l','c','u'].some(k=>k in p)?{...s,t:0,play:false}:s},
 readouts:s=>{const a=oscillation(s);return [['周期',F(a.period,3)+' ms'],['电压',F(a.u,2)+' V'],['电流',F(a.i*1000)+' mA'],['电场能',F(a.we,2)+' μJ'],['磁场能',F(a.wm,2)+' μJ']]},
 draw:lcDraw,animation:{overlay:lcMoving,end:s=>oscillation(s).period,speed:s=>oscillation(s).period/8},
 hint:'绿色箭头表示电流方向，曲线展示两种能量占比',
 examples:[['正向充满',{l:10,c:10,u:5,t:0,play:false}],['电流最大',{l:10,c:10,u:5,t:pi/2*Math.sqrt(.01*1e-5)*1000,play:false}],['反向充满',{l:10,c:10,u:5,t:pi*Math.sqrt(.01*1e-5)*1000,play:false}]]
})

export function detector(s) {
 const r=100/Math.sqrt(s.lux+1),u=5*r/(r+s.fixed)
 return {r,u,lit:u>=s.threshold}
}
function sensorDraw(s){
 const a=detector(s)
 let o=panel(46,49,806,339)+T(157,94,'光敏探头',20,ink,600)+T(439,94,'电压比较器',20,ink,600)+T(736,94,'自动照明',20,ink,600)
 o+=lead('M157 138V116H329V202H383',red)+lead('M157 266V318H326V243H385',cord)
 o+=C(157,200,66,'#9c6347')+C(157,197,65,'#efd8b3','#bb866e',3)+P('M157 132V151H121V167H192V183H115V200H199V216H122V233H182V247H157V261','none','#963e2f',7)
 o+=G(0,0,repeat(3,i=>arrow(82+i*41,121,116+i*41,158,'#ef9a18',3,11)),'','opacity="'+(.15+.85*s.lux/1000)+'"')
 o+=R(339,130,210,170,14,dark)+display(361,151,166,F(a.u,3),'V')
 o+=P('M393 229L448 253L393 277Z','none','#9dd0f7',2)+T(405,245,'+',15,'#ddedff')+T(405,271,'−',15,'#ddedff')+L(448,253,480,253,'#9dd0f7',2)
 o+=C(493,253,10,a.lit?'#67f7ba':'#798894')
 o+=lead('M549 171C595 171 592 302 702 302L726 274',red)+lead('M549 247Q616 356 754 317L754 274',cord)
 o+=shadow(737,285,71,16)
 if(a.lit)o+=repeat(8,i=>C(738,191,77-i*4,'#ffc53117'))
 o+=R(711,222,55,53,14,dark)+repeat(4,i=>R(708,233+9*i,61,7,3,silver))
 o+=P('M709 230Q708 220 694 203A56 56 0 1 1 782 203Q767 220 767 230Z',a.lit?'#ffe58b':'#ebf6ff','#a2bed6',2)+P('M724 230L711 179Q738 198 765 179L752 230','none',a.lit?'#ff9c1f':sub,3)
 o+=E(716,152,10,16,'#ffffff9a')
 return o+tag(155,345,166,s.lux+' lx')+tag(441,345,210,'阈值 '+F(s.threshold,2)+' V')+tag(733,345,128,a.lit?'已点亮':'已熄灭',a.lit?red:sub)
}
function dividerDraw(s){
 const a=detector(s)
 return graph(120,70,643,272,1000,5,'光照度 / lx','采样电压 / V',5,5)+points(240,f=>[120+643*f,342-272*detector({...s,lux:f*1000}).u/5])+L(120,342-272*s.threshold/5,763,342-272*s.threshold/5,red,2,dash)+
 T(815,348-272*s.threshold/5,'阈值',18,red,600)+marker(120+643*s.lux/1000,342-272*a.u/5,aqua)
}
const sensor=make({
 id:'E13',lesson:'X2.5.3',icon:'Zap',title:'用光敏电阻制作光控开关',question:'想让路灯在天更暗时才点亮，该如何调节比较器阈值？',
 steps:['从白天开始逐渐降低光照度，记下灯点亮时的电压。','调高阈值并重复，比较触发光照度。','在响应曲线上观察固定电阻对分压的影响。'],
 principle:'光照增强，光敏电阻减小。它与固定电阻串联在 5 V 电源上，采样电压为光敏电阻分得的电压。达到或超过阈值时开灯。示意模型取 R光/kΩ = 100/√(照度/lx + 1)，未模拟迟滞或器件误差。装置图按功能模块简化。',
 initial:{lux:30,fixed:10,threshold:2.5},
 controls:()=>[range('lux','光照度',0,1000,1,'lx'),range('threshold','点亮阈值',.5,4.5,.05,'V',2),range('fixed','固定电阻',2,30,1,'kΩ')],
 readouts:s=>{const a=detector(s);return [['光照度',s.lux+' lx'],['光敏电阻',F(a.r,2)+' kΩ'],['采样电压',F(a.u,3)+' V'],['阈值',F(s.threshold,2)+' V'],['灯泡',a.lit?'点亮':'熄灭']]},
 draw:(s,v)=>v==='响应曲线'?dividerDraw(s):sensorDraw(s),views:['模块装置','响应曲线'],hint:'采样电压达到设定阈值时，照明灯点亮',
 examples:[['日间强光',{lux:800,threshold:2.5,fixed:10}],['黄昏弱光',{lux:30,threshold:2.5,fixed:10}],['延后开灯',{lux:30,threshold:4,fixed:10}]]
})
export default [...dc,...magnetic,ratio,oscillator,sensor]
