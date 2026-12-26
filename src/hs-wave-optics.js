import {blue,ink,sub,red,aqua,clamp,F,repeat,G,R,E,C,T,P,L,metal,silver,dark,base,drag,tag,shadow,screw,range,select,button,toggle,scene,
 rad,dash,amber,round,label,card,arrow,curve,dimension} from './hs-wave-kit.js'

// Coordinates in mm on the photographic plate are represented at a fixed scale.
// The second outgoing pin is displaced sideways when alignment is imperfect.
export function plate(s){
 const i=s.angle*rad,r=Math.asin(Math.sin(i)/s.index), x=375+132*Math.tan(r)
 const tangent=Math.tan(i)
 const measured=round(r/rad,1)
 return {i,r,x,tangent,measured,n:Math.sin(i)/Math.sin(measured*rad)}
}
const pin=(x,y,t,c,move=false)=>G(x,y,
 E(5,4,9,4,'#253c5e2b')+C(0,0,6.3,c,'white',1.6)+C(-1.7,-2,2,'#fff9')+
 label(22,5,t,c,16)+(move?C(0,0,24,'transparent'):''),'',move?drag('pin'):'')
const ray=(x,y,X,Y,c)=>L(x,y,X,Y,c,2.6)+arrow(x,y,x+.58*(X-x),y+.58*(Y-y),c,2.5)
function protractor(x,y,a,c,t){
 const lower=t==='r'
 return G(x,y,
  curve(32,z=>[46*Math.sin(z*a),-46*Math.cos(z*a)],c,2.4)+
  repeat(19,k=>{const b=k*5*rad,r=k%2?57:60
   return L(52*Math.sin(b),-52*Math.cos(b),r*Math.sin(b),-r*Math.cos(b),sub,1.1)
  }),'rotate('+(lower?180:0)+') scale(-1 1)')+
  label(x+(lower?1:-1)*73*Math.sin(a/2),y+(lower?1:-1)*73*Math.cos(a/2),t,c,19)
}
function glassPlate(s,v){
 const {i,r,x,tangent,measured}=plate(s)
 const input=375-125*tangent, exit=x+121*tangent
 const path=v==='光路分析'
 const beam=path||s.guides
 const x3=x+34*tangent,x4=x+98*tangent+s.error*8
 return shadow(442,298,416,19)+
  P('M60 278 H840 L825 299 H78Z','#accfe8','#7fabc4')+
  R(60,146,780,132,3,'#c9eaffb5','#659ac2',1.8)+
  L(63,149,837,149,'#ffffffd9',3)+L(68,152,68,272,'#ffffff99',5)+
  T(100,135,'空气',19,sub,600)+T(121,220,'玻璃砖',21,blue,600)+T(100,335,'空气',19,sub,600)+
  (beam?L(375,20,375,273,sub,1.6,dash)+L(x,227,x,416,sub,1.5,dash)+
   ray(input,21,375,146,red)+ray(375,146,x,278,blue)+ray(x,278,exit,399,red)+
   protractor(375,146,i,red,'i')+protractor(375,146,r,blue,'r')+
   label(392,138,'O',ink,16)+label(x-18,298,'O′',ink,16)+
   card(602,46,221,76)+T(633,77,'i',18,red,650)+T(708,77,'入射角',17,sub)+label(778,77,s.angle+'°',red)+
   T(633,104,'r',18,blue,650)+T(708,104,'折射角',17,sub)+label(778,104,F(measured,1)+'°',blue):'')+
  (path?L(375,146,375+123*tangent,269,red,1.4,dash)+
   tag(685,211,192,'两界面相互平行',blue):
   pin(375-101*tangent,45,'P₁',red)+pin(375-31*tangent,115,'P₂',red)+
   L(x,278,x3,312,'#375573',1.8,dash)+L(x3,312,x4,376,'#375573',1.8,dash)+
   pin(x3,312,'P₃',aqua)+pin(x4,376,'P₄',s.error?amber:aqua,true)+
   tag(264,371,194,s.error?'P₄ 尚未对齐':'四针像已对齐',s.error?amber:aqua))
}
const glass={
 id:'W04',lesson:'X1.4.1',title:'用插针法测量玻璃的折射率',icon:'Sun',
 question:'从空气斜射入玻璃时，两角正弦之比会随入射角改变吗？',
 steps:['沿玻璃砖两边界描线，在入射线上插两枚大头针。','从另一侧观察，拖动 P₄ 使它与 P₃ 和入射针的像共线。','在光路分析中读出两角。保持玻璃种类不变，多次改变入射角，比较 sin i / sin r。'],
 principle:'入射角 i 和折射角 r 均相对法线测量。空气折射率近似为 1，玻璃折射率 n = sin i / sin r。这里用俯视图模拟插针与对齐，折射角读到 0.1°。玻璃砖的平行表面使出射光与入射光平行，位置发生侧移。',
 initial:{angle:45,index:1.5,error:0,guides:true},views:['插针俯视','光路分析'],
 examples:[['入射 30°',{angle:30}],['入射 60°',{angle:60}],['末针偏移',{error:3},true],['高折射率玻璃',{index:1.7}]],
 controls:s=>[range('angle','入射角',15,65,1,'°'),select('index','玻璃样品',[[1.5,'玻璃 A'],[1.7,'玻璃 B']]),range('error','末针横向偏移',-5,5,.5,'mm',1),button('对准出射方向',()=>({error:0}),s.error===0),toggle('guides','显示光路与法线')],
 block:s=>s.error?'请先将末针与出射光路对齐':'',
 hint:(s,v)=>v==='光路分析'?'两角均从法线起算，虚线延长了原入射方向':'左右拖动 P₄，检查末针与出射光是否重合',
 readouts(s){
  const {i,measured,n}=plate(s)
  return [['样品',s.index===1.5?'玻璃 A':'玻璃 B'],['入射角',s.angle+'°'],['折射角',s.error?'—':F(measured,1)+'°'],['sin i',F(Math.sin(i),3)],['折射率',s.error?'待对齐':F(n,3)]]
 },
 mount:scene(glassPlate,{move:(k,s,x,y,o,dx)=>({error:clamp(Math.round((o.error+dx/8)*2)/2,-5,5)})})
}

const colors={405:'#8354ef',470:'#3685fa',530:'#45ca81',590:'#eeb52a',650:'#fa5341'}
export function fringe(s){
 // λ (nm), L (m), d (mm), fringe pitch (mm). The microscope reads to 0.01 mm.
 const pitch=s.lambda*s.L/(1000*s.d)
 const first=round(10+s.start*pitch),last=round(10+s.finish*pitch)
 const count=s.finish-s.start
 return {pitch,first,last,count,estimate:count>0?(last-first)*s.d*1000/(s.L*count):null}
}
function bench(s,c){
 const X=398+270*s.L
 const holder=x=>G(x,139,R(-6,-51,12,60,4,metal)+R(-21,-8,42,22,4,dark)+R(-25,2,50,9,3,base)+screw(0,2))
 return shadow(455,178,412,12)+R(54,139,792,30,6,silver,'#798fa5')+R(51,136,798,7,3,dark)+
  repeat(77,i=>L(70+10*i,145,70+10*i,i%5?151:159,sub,1.3))+
  holder(135)+holder(398)+holder(X)+R(64,58,155,49,14,dark)+R(78,61,106,11,5,'#ffffff36')+
  R(168,57,8,51,4,metal)+R(199,53,18,59,4,metal)+R(218,69,21,27,4,dark)+
  R(239,72,157,21,0,c+'29')+L(239,82,397,82,c,3)+
  P('M398 72 L'+X+' 41 V123 L398 92Z',c+'33')+
  (s.single?[82]:[74,90]).map(y=>L(398,y,X,82,c,1.6)).join('')+
  R(390,43,16,79,3,dark)+
  (s.single?R(390,78,16,8,2,c):R(390,71,16,6,2,c)+R(390,87,16,6,2,c))+
  R(X-4,40,9,85,3,dark)+R(X-7,42,4,81,2,c)+
  dimension(398,X,37,'L = '+F(s.L,2)+' m',blue)+label(139,38,'单色光源')+label(307,62,s.single?'单缝':'双缝')+
  label(X+26,90,'屏',sub,16)
}
function stripeField(s,x,y,h){
 const {pitch}=fringe(s),c=colors[s.lambda], unit=38, center=x+380
 const step=pitch*unit
 const gradient=s.single?
  repeat(401,i=>{
   const phase=(i/400-.5)*760*Math.PI/step
   const amp=phase===0?1:Math.abs(Math.sin(phase)/phase)
   return '<stop offset="'+i/400+'" stop-color="'+c+'" stop-opacity="'+F(amp,3)+'"/>'
  }):repeat(29,i=>'<stop offset="'+i/28+'" stop-color="'+c+'" stop-opacity="'+F(Math.cos(Math.PI*i/28)**2,3)+'"/>')
 const scale=s.single?'':' gradientUnits="userSpaceOnUse" x1="'+center+'" x2="'+(center+step)+'" spreadMethod="repeat"'
 const X=center+step*s.start,X2=center+s.finish*step
 const pointer=(a,k,t,col)=>G(a,y,
  L(0,-11,0,h+13,'white',1.5)+P('M-7 -7 L0 3 7 -7Z',col)+
  label(0,-15,t,col,18)+R(-10,-12,20,h+26,3,'transparent'),'',drag(k))
 return '<defs><linearGradient id="wave-band"'+scale+'>'+gradient+'</linearGradient></defs>'+
  R(x-10,y-8,780,h+64,9,base,'#89a2b6')+R(x,y,760,h,3,'#172538')+R(x,y,760,h,3,'url(#wave-band)')+
  repeat(101,i=>L(x+7.6*i,y+h,x+7.6*i,y+h+(i%5===0?18:9),ink,1.2)+
   (i%10?'':label(x+7.6*i,y+h+38,i/5,ink,15)))+
  label(x+794,y+h+28,'mm',sub,15)+
  (s.single?dimension(center-step,center+step,y-16,'中央亮纹',blue):
   pointer(X,'start','A',blue)+pointer(X2,'finish','B',red))
}
function spectrum(s,v){
 const wide=v==='条纹测量'
 const y=wide?103:235,h=wide?214:114
 return (wide?'':bench(s,colors[s.lambda]))+stripeField(s,70,y,h)+
  (wide?label(450,419,s.single?'两侧为逐渐变弱的次级亮纹':'刻度尺每小格 0.2 mm，测微读数精确到 0.01 mm'):'')
}
const diffraction={
 id:'W05',lesson:'X1.4.4',title:'用双缝干涉测量光的波长',icon:'Aperture',
 question:'两条标线之间有五条亮纹，计算平均间距要除以几？',
 steps:['选择双缝，调节缝间距与屏距，观察屏上亮纹。','拖动 A、B 两条标线对准不同亮纹中心，用读数差除以间隔数。','改变缝距或屏距，重复计算波长。换成单缝，比较中央亮纹和两侧亮纹。'],
 principle:'双缝近轴条件下 Δx = λL/d，d 是两缝中心距。标线自动吸附亮纹，测微读数至 0.01 mm，跨多个间隔可减小读数误差。忽略双缝的单缝衍射包络。单缝模式下 d 改指缝宽，中央亮纹宽约 2λL/d，次级亮纹经亮度增强。',
 initial:{lambda:650,d:.4,L:1.2,start:-2,finish:2,single:false},views:['光具座','条纹测量'],
 examples:[['跨一个间隔',{start:0,finish:1}],['跨四个间隔',{}],['换绿光',{lambda:530}],['单缝对比',{single:true}]],
 controls(s){return [toggle('single','改用单缝衍射'),select('lambda','单色光',[[405,'紫光'],[470,'蓝光'],[530,'绿光'],[590,'黄光'],[650,'红光']]),range('L','屏距',.8,1.5,.05,'m',2),range('d',s.single?'缝宽':'缝间距',.4,.6,.05,'mm',2),
  ...s.single?[]:[range('start','A 线所在级次',-4,3,1,'级'),range('finish','B 线所在级次',-3,4,1,'级')]]},
 normalize(s,p){
  if(s.finish<=s.start)return 'start' in p?{...s,finish:s.start+1}:{...s,start:s.finish-1}
  return s
 },
 hint:s=>s.single?'观察中央亮纹宽度如何随缝宽改变':'沿标尺拖动 A、B，比较一个间隔与多个间隔的测量结果',
 readouts(s){
  const p=fringe(s)
  return [['光阑',s.single?'单缝':'双缝'],['屏距 / 缝参数',s.L+' m / '+s.d+' mm'],['标线 A / B',s.single?'—':F(p.first,2)+' / '+F(p.last,2)+' mm'],['间隔数',s.single?'—':p.count+' 个'],['波长 / 中央宽',s.single?F(2*p.pitch,2)+' mm':F(p.estimate,1)+' nm']]
 },
 mount:scene(spectrum,{move:(k,s,x,y,o,dx)=>{
  const index=Math.round(o[k]+dx/(38*fringe(o).pitch))
  return k==='start'?{start:clamp(index,-4,s.finish-1)}:{finish:clamp(index,s.start+1,4)}
 }})
}
export default [glass,diffraction]
