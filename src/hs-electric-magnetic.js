import {pi,rad,round,brass,body,hot,label,action,arrow,panel,post,lead,cord,display,points,marker,make,field,turns,dash,
 R,T,L,P,C,E,G,repeat,silver,ink,sub,blue,red,aqua,dark,shadow,F,range,select,toggle,replay,tag,screw} from './hs-electric-tools.js'
const outB=()=>select('out','磁场方向',[[false,'垂直纸面向里'],[true,'垂直纸面向外']])
const pretty=(v,n=2)=>F(Math.abs(v)<1e-10?0:v,n)
const end=(s,p,keys)=>keys.some(k=>k in p)&&!('t' in p)?{...s,t:0,play:false}:s

export const flux=s=>s.b*s.area*Math.cos(rad(s.a))/10
function fluxDraw(s){
 const a=rad(s.a),w=25*Math.sqrt(s.area)
 let o=repeat(7,i=>arrow(69+i*67,398,69+i*67,43,'#89b9e5',2.5,12))
 o+=label(50,43,'B',blue)+action(270,224,'normal',G(0,0,E(0,0,w,w*.30,'#fff7d9ae','#85572b',8)+E(0,-1,w,w*.30,'none','#f3bb6e',4)+
 arrow(0,0,0,-147,red,4,16)+C(0,-143,21,'transparent')+T(18,-135,'n',20,red,600),'rotate('+s.a+')'),'grab')
 o+=L(270,224,270,66,sub,1.5,dash)+points(50,f=>[270+76*Math.sin(a*f),224-76*Math.cos(a*f)],red,2.5)+C(270,224,5,ink)
 o+=tag(291,26,205,'法线夹角  '+s.a+'°')
 o+=R(517,50,356,352,20,'#ffffffa0','#c6d9ea')+T(628,76,'磁通量 Φ / BS',18,sub,600)+T(805,389,'夹角 / °',17,sub,600)
 o+=repeat(3,i=>T(549,99+i*123,1-i,16,sub,600,'end')+L(562,93+i*123,840,93+i*123,'#d7e3ed'))
 o+=repeat(5,i=>T(562+i*69.5,362,45*i,16,sub)+L(562+i*69.5,93,562+i*69.5,339,'#d7e3ed'))
 o+=L(562,216,840,216,sub,1.4,dash)+points(80,f=>[562+278*f,216-123*Math.cos(f*pi)])
 return o+marker(562+278*s.a/180,216-123*Math.cos(a),red)
}
const magneticFlux=make({
 id:'E06',lesson:'B3.13.2',icon:'Magnet',title:'磁通量与线圈朝向',question:'线圈平面平行于磁感线时，穿过它的磁通量多大？',
 steps:['把法线与磁场的夹角从 0° 调至 90°。','继续转到 180°，比较磁通量的正负。','保持角度，分别改变面积和磁感应强度。'],
 principle:'平面线圈处于匀强磁场时，Φ = BS cos θ，θ 为选定的面法线与磁场的夹角。符号取决于所选法线方向，右图用 BS 归一化。圆环为侧向示意图。',
 initial:{b:.4,area:30,a:45},controls:()=>[range('a','法线夹角',0,180,1,'°'),range('b','磁感应强度',.1,.8,.05,'T',2),range('area','线圈面积',10,50,1,'cm²')],
 readouts:s=>[['法线夹角',s.a+'°'],['面积',s.area+' cm²'],['磁感应强度',F(s.b,2)+' T'],['磁通量',pretty(flux(s),3)+' mWb']],
 draw:fluxDraw,hint:'拖动红色法线箭头，改变线圈与磁场的夹角',
 move(k,s,x,y){if(Math.hypot(x-270,y-224)>8)return {a:round(Math.atan2(Math.max(x-270,0),224-y)*180/pi,0,180)}},
 examples:[['正向最大',{a:0}],['平面平行磁场',{a:90}],['反向最大',{a:180}]]
})

export const ampere=s=>-s.b*s.i*s.l/100*Math.sin(rad(s.a))
function forceDraw(s){
 const f=ampere(s),a=rad(s.a),len=105+s.l*1.25
 let o=R(40,28,533,380,22,'#eaf5ff','#c2ddf7')+repeat(7,i=>arrow(67,65+i*51,546,65+i*51,'#8dbde7',2.2))
 o+=label(84,53,'B',blue)+G(301,218,R(-len,-9,len*2,18,8,brass)+post(-len,0,s.i>0?hot:dark)+action(len,0,'wire',post(0,0,s.i>0?dark:hot)+C(0,0,21,'transparent'),'grab')+
 (s.i?arrow(-65*Math.sign(s.i),-22,65*Math.sign(s.i),-22,red,4,14):''),'rotate('+(-s.a)+')')
 o+=points(35,p=>[301+67*Math.cos(a*p),218-67*Math.sin(a*p)],aqua,2.5)+C(301,218,21,'white',ink,2)
 if(Math.abs(f)>1e-8)o+=f>0?C(301,218,8,ink):L(292,209,310,227,ink,4)+L(292,227,310,209,ink,4)
 o+=panel(614,64,246,303)+label(737,113,'安培力 F')+display(636,139,202,pretty(Math.abs(f),3),'N')
 o+=T(737,240,Math.abs(f)<1e-8?'不受安培力':f>0?'⊙  垂直纸面向外':'⊗  垂直纸面向里',19,aqua,650)
 return o+T(737,312,'|F| = B |I| L sin θ',20,sub,600)
}
const ampereForce=make({
 id:'E07',lesson:'X2.1.1',icon:'Magnet',title:'探究安培力的大小与方向',question:'同一段导线在磁场中旋转，什么时候安培力最大？',
 steps:['调至 90°，分别改变电流、磁感应强度、导线长度。','让导线平行于磁场，观察示数。','反向通电，用左手定则判断力的方向。'],
 principle:'直导线所受安培力大小为 B|I|L sin θ。磁场向右，正电流方向由向右逆时针旋转 θ 得到，负电流反向。中心的点表示垂直纸面向外，叉表示向里。',
 initial:{b:.5,i:2,l:30,a:60},controls:()=>[range('a','导线转角',0,180,5,'°'),range('i','电流',-4,4,.2,'A',1),range('b','磁感应强度',.1,.8,.05,'T',2),range('l','导线长度',10,50,1,'cm')],
 readouts:s=>[['电流',F(s.i)+' A'],['转角',s.a+'°'],['力的大小',pretty(Math.abs(ampere(s)),3)+' N'],['方向',Math.abs(ampere(s))<1e-8?'无':ampere(s)>0?'向外':'向里']],
 draw:forceDraw,hint:'可拖动上方接线柱转动导线，红箭头表示电流方向',
 move:(k,s,x,y)=>({a:round(Math.atan2(Math.max(0,218-y),x-301)*180/pi,0,180,5)}),
 examples:[['垂直放置',{a:90,i:2}],['反向通电',{a:90,i:-2}],['平行放置',{a:0}]]
})

export function orbit(s){
 const ratio=1.044e-8
 return {r:ratio*s.v*1e7/s.b,period:2*pi*ratio*1e9/s.b,ccw:(s.q>0)!==s.out}
}
function orbitOverlay(s){
 const {r,period,ccw}=orbit(s),a=s.t/period*2*pi,d=ccw?1:-1,Rpix=r*24
 const x=286+Rpix*Math.sin(a),y=220+d*Rpix*Math.cos(a)
 let o=points(100,f=>[286+Rpix*Math.sin(a*f),220+d*Rpix*Math.cos(a*f)],blue,3)
 o+=arrow(x,y,x+67*Math.cos(a),y-d*67*Math.sin(a),aqua,4,14)
 const l=Math.min(Rpix,64)
 o+=arrow(x,y,x-l*Math.sin(a),y-d*l*Math.cos(a),red,4,14)
 return o+C(x,y,11,s.q>0?hot:body,'white',2)+T(x,y+5,s.q>0?'+':'−',16,'white',600)
}
const charged=make({
 id:'E08',lesson:'X2.1.3',icon:'Orbit',title:'带电粒子在匀强磁场中的运动',question:'垂直磁场射入时，增大初速度会使绕行周期变长吗？',
 steps:['播放一次圆周运动，比较速度与洛伦兹力方向。','只增大速率，比较半径和周期。','改变电荷符号或磁场方向，判断弯曲方向。'],
 principle:'垂直入射且不计重力时，洛伦兹力始终垂直速度，提供向心力且不做功。r = mv/(|q|B)，T = 2πm/(|q|B)。两种模拟粒子的质量和电荷量大小都取质子值，实际运动按比例慢放。',
 initial:{q:1,v:6,b:.1,out:false,t:0,play:false},
 controls:s=>[replay(s,orbit(s).period,'发射粒子'),select('q','带电情况',[[1,'正电荷'],[-1,'负电荷']]),outB(),range('v','速率',2,7,.5,'×10⁵ m/s',1),range('b','磁感应强度',.1,.3,.01,'T',2)],
 normalize:(s,p)=>end(s,p,['v','b','q','out']),
 readouts:s=>{const a=orbit(s);return [['半径',F(a.r,2)+' cm'],['周期',F(a.period)+' ns'],['时间',F(s.t)+' ns'],['运动方向',a.ccw?'逆时针':'顺时针']]},
 draw:s=>field(46,21,480,398,s.out)+C(286,220,orbit(s).r*24,'none','#679cce',2)+C(286,220,4,ink)+panel(574,58,270,325)+label(709,103,'圆周运动')+display(599,126,220,F(orbit(s).r,2),'cm')+arrow(613,231,685,231,aqua,4)+T(752,237,'速度 v',18,aqua)+arrow(613,280,685,280,red,4)+T(755,286,'洛伦兹力',18,red)+T(708,341,'r = mv / |q|B',20,ink,600),
 animation:{overlay:orbitOverlay,end:s=>orbit(s).period,speed:s=>orbit(s).period/6},
 hint:'初速度水平向右，每圈慢放约 6 秒',
 examples:[['正电荷',{q:1,b:.1,v:4}],['负电荷',{q:-1,b:.1,v:4}],['增大速率',{q:1,v:7,b:.1}]]
})

export function lenz(s){
 // Viewed from the magnet. Toward the observer is the positive area normal.
 const fluxSign=s.north?-1:1
 const sign=s.speed?-fluxSign*Math.sign(s.speed):0
 return {sign,pole:!sign?'无':sign>0?'N':'S',direction:!sign?'无电流':sign>0?'逆时针':'顺时针'}
}
function lenzDraw(s){
 const a=lenz(s),x=320-s.gap*12
 let o=shadow(x-102,273,148,19)+action(0,0,'magnet',R(x-208,158,211,87,9,body)+R(x-(s.north?103:208),158,103,87,8,hot)+R(x-200,167,194,10,5,'#ffffff44')+T(x-153,216,s.north?'S':'N',35,'white',700)+T(x-51,216,s.north?'N':'S',35,'white',700))
 if(s.speed)o+=arrow(x-103-61*s.speed,121,x-103+61*s.speed,121,aqua,5,15)
 o+=T(x-103,88,s.speed===1?'靠近线圈':s.speed===-1?'远离线圈':'静止',20,aqua,600)
 o+=R(366,107,158,188,28,silver)+turns(371,111,150,180,13)+E(368,201,32,94,brass)+E(368,201,24,79,dark)
 o+=lead('M390 286V360H420',red)+lead('M503 286V360H470',cord)+C(445,360,31,'white',ink,3)+label(445,368,'G')
 o+=arrow(s.north?x+6:339,201,s.north?339:x+6,201,blue,3.5,12)+T(280,320,'近端感应磁极  '+a.pole,20,ink,650)
 o+=panel(591,54,266,326)+label(724,98,'从磁铁看线圈')+C(724,213,77,'none',brass,14)+C(724,213,64,'none',brass,4)
 if(a.sign){
   o+=arrow(724+33*a.sign,136,724-33*a.sign,136,red,5,14)+arrow(724-33*a.sign,290,724+33*a.sign,290,red,5,14)
 }
 return o+T(724,227,a.pole,41,a.sign>0?red:blue,700)+T(724,345,a.direction,20,ink,600)
}
const induction=make({
 id:'E09',lesson:'X2.2.1',icon:'Magnet',title:'楞次定律与感应电流方向',question:'同一磁极靠近和远离线圈时，感应磁场会怎样变化？',
 steps:['选择 N 极靠近，判断穿过线圈的磁通量变化。','切换为远离，观察近端感应磁极。','改用 S 极重复，再让磁体静止。'],
 principle:'闭合回路中的感应电流产生的磁场阻碍引起感应电流的磁通量变化。靠近时近端同名，远离时近端异名。图示取某一时刻的运动方向，从磁铁一侧看，逆时针电流对应近端 N 极。',
 initial:{north:true,speed:1,gap:3},
 controls:()=>[select('north','靠近线圈的一极',[[true,'N 极'],[false,'S 极']]),select('speed','运动趋势',[[1,'靠近'],[0,'静止'],[-1,'远离']]),range('gap','相对间距',1,6,1,'格')],
 readouts:s=>[['朝向线圈',s.north?'N 极':'S 极'],['磁通量大小',s.speed===1?'增大':s.speed===-1?'减小':'不变'],['近端感应极',lenz(s).pole],['感应电流',lenz(s).direction]],
 draw:lenzDraw,hint:'拖动磁铁选择运动方向，画面保留最后一刻的状态',
 move(k,s,x,y,start,dx){
   const gap=round(start.gap-dx/12,1,6)
   if(s.gap!==gap)return {gap,speed:Math.sign(s.gap-gap)}
 },
 examples:[['N 极靠近',{north:true,speed:1}],['N 极远离',{north:true,speed:-1}],['S 极靠近',{north:false,speed:1}]]
})

export function rod(s){
 const emf=(s.out?-1:1)*s.v*s.l*s.b
 return {emf,current:s.closed?emf/s.r:0,power:s.closed?emf*emf/s.r:0}
}
function rodDraw(s){
 const h=s.l*250,Y=220-h/2,H=220+h/2,a=rod(s)
 return field(145,37,445,366,s.out)+R(92,Y-7,511,14,6,silver)+R(92,H-7,511,14,6,silver)+P('M105 '+Y+'V'+H,'none',cord,5)+
 G(105,220,R(-12,-26,24,52,4,brass)+T(-23,7,s.r+'Ω',17,ink,550,'end'))+
 R(168,Y-11,65,22,0,'#ebf5ff')+L(168,Y,233,Y-(s.closed?0:34),ink,4)+C(168,Y,6,ink)+C(233,Y,6,ink)+
 panel(637,61,226,318)+label(750,104,'感应电动势')+display(655,126,190,F(Math.abs(a.emf),2),'V')+
 label(750,236,a.current?'棒中电流':'回路电流')+T(750,277,a.current?(a.current>0?'向上':'向下'):'无电流',25,aqua,650)+T(750,337,'E = BL |v|',21,sub,600)
}
const conductor=make({
 id:'E10',lesson:'X2.2.2',icon:'Magnet',title:'导体棒切割磁感线',question:'开关断开，运动的导体棒两端还会有电势差吗？',
 steps:['闭合开关，使导体棒向右运动，观察正负极。','反向运动或翻转磁场，比较电动势方向。','断开开关，比较电动势与回路电流。'],
 principle:'导体棒、速度和匀强磁场相互垂直，电动势大小为 BL|v|。闭合时忽略棒和导轨电阻，电流大小为 E/R。断开时仍有电动势。图示以向右为速度正方向，轨道长度按动画缩放。',
 initial:{l:.8,v:2,r:2,b:.5,out:false,closed:true,t:0,play:false},
 controls:s=>[replay(s,1,'移动导体棒'),range('v','速度',-4,4,.5,'m/s',1),range('b','磁感应强度',.1,1,.1,'T',1),range('l','有效长度',.4,1.2,.1,'m',1),range('r','外电阻',1,10,1,'Ω'),outB(),toggle('closed','闭合开关')],
 readouts:s=>{const a=rod(s);return [['电动势',F(Math.abs(a.emf),2)+' V'],['正极',a.emf>0?'上端':a.emf<0?'下端':'无'],['电流',F(Math.abs(a.current),3)+' A'],['电功率',F(a.power,3)+' W']]},
 animation:{overlay:s=>{
  const x=402+(s.t-.5)*s.v*60,h=125*s.l,a=rod(s)
  return G(x,220,R(-10,-h-16,20,2*h+32,7,brass)+screw(0,-h)+screw(0,h)+
  (a.emf?T(0,-h-19,a.emf>0?'+':'−',23,red,700)+T(0,h+35,a.emf>0?'−':'+',23,red,700):'')+
  (s.v?arrow(0,0,s.v*21,0,blue,4,13):'')+(a.current?arrow(0,32*Math.sign(a.current),0,-32*Math.sign(a.current),red,4,14):''))
 },end:()=>1,speed:()=>.25},draw:rodDraw,hint:'蓝箭头表示速度，红箭头表示导体棒中的电流',
 examples:[['向右切割',{v:2,closed:true,out:false}],['反向切割',{v:-2,closed:true,out:false}],['断开回路',{v:2,closed:false}]]
})
export default [magneticFlux,ampereForce,charged,induction,conductor]
