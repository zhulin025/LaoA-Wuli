import {blue,ink,sub,red,aqua,clamp,F,repeat,G,R,E,C,T,P,L,grad,metal,silver,dark,base,drag,tag,shadow,screw,range,select,button,toggle,scene} from './measure-tools.js'

function stone(){
 return P('M-54 -2 L-60 -34 -37 -66 4 -78 42 -57 61 -21 45 -1 2 8Z','#7f91a6','#5e7388')+
 P('M-60 -34 L-37 -66 4 -78 -8 -45Z','#b8c6d3')+P('M-8 -45 L4 -78 42 -57 61 -21Z','#99b1c9')+
 P('M-60 -34 L-8 -45 -26 3 -54 -2Z','#687c93')+P('M-8 -45 L61 -21 45 -1 -26 3Z','#536880')+
 P('M-8 -45 L24 -1 -26 3Z','#75889d')
}
function cup(q){
 return P('M-53 -93 V-10 Q-53 14 0 10 Q53 14 53 -10 V-80 L67 -89 L53 -93Z',grad('glass'),'#6f8fa9',2)+
   (q?P('M-50 '+(-q)+' V-9 Q-50 6 0 6 Q50 6 50 -9 V'+(-q)+'Z',grad('water'))+
    E(0,-q,50,10,'#90ddff','#69c0e1'):'')+
   E(0,-93,53,10,'#ffffff73','#7594ac',2)+R(-44,-82,6,73,3,'#fff9')+
   repeat(5,i=>L(25,-16-i*14,i%2?36:43,-16-i*14,'#678198',1.4))
}
function weight(w){
 const size=w>20?62:w>10?46:w>5?41:34,h=20+w*.9
 return R(-size*.25,-h-19,size*.5,18,4,grad('brass'))+
   R(-size*.43,-h-25,size*.86,13,4,grad('brass'),'#a06b2c')+E(0,-h-24,size*.43,5,'#ffdfa1','#c88a3b')+
   R(-size/2,-h,size,h,5,grad('brass'),'#a4733b')+
   E(0,-h,size/2,6,'#ffdb8a','#a77936')+T(0,-h/2+8,w,17,'#704316',700)
}
function weightStack(w){
 let used=[]
 for(let gram of [50,20,20,10,5])if(w>=gram){used.push(gram);w-=gram}
 const step=Math.min(61,182/used.length)
 return used.map((gram,i)=>G((i-(used.length-1)/2)*step,-2,weight(gram))).join('')
}
function dish(body){
 return R(-9,0,18,53,4,metal)+R(-57,22,114,11,4,dark)+
   P('M-119 -3 Q-118 27 0 30 Q118 27 119 -3Z',silver,'#7e94a5')+
   E(0,-3,119,18,'#cfdeea','#647d93',2)+E(0,-3,109,13,'#a5b9c9','#f3faff',2)+
   shadow(0,-2,86,16)+body
}
const samples={blank:['空盘',0],stone:['石块',54],empty:['空杯',32.2],water:['杯和水',84.6]}
const delta=s=>s.weight+s.rider+s.zero-samples[s.sample][1]
const level=s=>Math.abs(delta(s))<.01
const canWeigh=s=>s.zero===0&&s.sample!=='blank'&&level(s)
const needsZero=s=>s.zero!==0
const balance={
 id:'4.1.1',lab:'T07',lesson:'P6.1',title:'托盘天平称量',
 question:'怎样用同一只烧杯，测出杯中水的质量？',
 steps:['空盘、游码归零，调整平衡螺母，使指针指在分度盘中央。','将样品放在左盘，先增加右盘砝码，再拖动游码，直到指针居中。','分别记录空杯、杯和水的质量，求出它们的差。'],
 principle:'托盘天平调平后，平衡时左盘样品质量等于右盘砝码总质量与游码读数之和。左重时指针偏左，右重时偏右。称量中不调平衡螺母。游码按左边沿读数，每小格为 0.2 g。',
 initial:{zero:.4,sample:'blank',weight:0,rider:0},views:['实物观察'],
 controls(s){return [
  range('zero','平衡螺母',-1,1,.2,'',1,s.sample!=='blank'),
  select('sample','左盘样品',Object.entries(samples).map(([k,v])=>[k,v[0]]),needsZero(s)),
  range('weight','右盘砝码',0,95,5,'g',0,s.sample==='blank'),
  range('rider','游码',0,5,.2,'g',1,s.sample==='blank'),
  button('清空两盘',()=>({sample:'blank',rider:0,weight:0}))
 ]},
 normalize(s,p){if('sample' in p&&!('weight' in p))return {...s,weight:0,rider:0};return s},
 block:s=>canWeigh(s)?'':needsZero(s)?'先在空盘状态下调平天平':s.sample==='blank'?'请在左盘放入样品':'两侧尚未平衡，请调整砝码或游码',
 hint:s=>needsZero(s)?'空盘调零，让分度盘指针指向中线':s.sample==='blank'?'天平已调平，可在左盘放入样品':level(s)?'天平平衡，读数为砝码与游码之和':delta(s)>0?'右盘较重，减少砝码或向左移游码':'左盘较重，增加砝码或向右移游码',
 readouts:s=>[['样品',samples[s.sample][0]],['砝码',s.weight+' g'],['游码',F(s.rider)+' g'],['样品质量',canWeigh(s)?F(s.weight+s.rider)+' g':'—']],
 mount:scene(s=>{
   const angle=clamp(delta(s)*3.1,-6,6),rad=angle*Math.PI/180
   const x=252*Math.cos(rad),y=252*Math.sin(rad)
   const body=s.sample==='stone'?stone():s.sample==='blank'?'':cup(s.sample==='water'?59:0)
   return shadow(450,381,356,33)+R(184,359,532,27,9,dark)+
     P('M169 364 L221 331 H679 L731 364 V377 H169Z',grad('body'),'#3479b1')+R(167,364,566,15,6,dark)+
     P('M383 351 L420 237 H480 L517 351Z',grad('body'),'#1c6fc9')+
     T(450,334,'100 g',16,'white',600)+
     R(434,98,32,150,7,metal)+
     P('M365 123 V69 Q450 11 535 69 V123Z',base,'#7f9ab0',2)+
     P('M377 113 V78 Q450 26 523 78 V113Z','#fcfeff','#9cabb7',2)+
     repeat(13,i=>G(450,247,L(0,-167,0,i%3===0?-145:-154,i===6?blue:ink,i===6?2.6:1.5),'rotate('+((i-6)*1.8)+')'))+
     T(450,77,'0',18,sub,600)+
     G(450,247,
       R(-352,-5,704,11,3,silver)+
       [-1,1].map(d=>G(d*324+(d>0?s.zero*12:0),0,R(-10,-18,20,36,4,metal,'#5d758a')+R(-14,-16,28,4,2,dark)+R(-14,13,28,4,2,dark))).join('')+
       P('M-289 -13 H289 L281 15 H-281Z',grad('body'),'#266ab3')+
       P('M0 -164 L5 -42 H-5Z',red,'#ab3819')+P('M0 -61 L-30 0 H30Z',silver,'#7c91a1')+
       R(29,6,227,47,4,base,'#7691a8')+
       repeat(26,i=>L(40+i*8,8,40+i*8,i%5?18:29,ink,1.4)+(i%5?'':T(40+i*8,47,i/5,17,ink,600)))+
       G(40+s.rider*40,-16,R(0,0,14,29,3,grad('brass'),'#845d30')+R(-2,0,17,8,1,grad('brass'))+
         L(0,0,0,40,red,2.5)+R(-15,-8,38,66,0,'transparent'),'',s.sample==='blank'?'':drag('rider'))+
       C(0,0,27,dark)+C(0,0,22,silver)+screw(0,0,11),
       'rotate('+angle+')')+
     G(450-x,194-y,dish(body))+G(450+x,194+y,dish(weightStack(s.weight)))+
     tag(450,409,194,level(s)?'指针居中':delta(s)>0?'指针偏右':'指针偏左',level(s)?aqua:blue)
 },{move:(k,s,x,y,o,dx)=>({rider:clamp(Math.round((o.rider+dx/40)*5)/5,0,5)})})
}

function densityValues(s){
 const block=s.sample==='stone'
 const before=block?54:132
 const after=block?0:before-s.volume*1.2
 const init=block?40:0
 const change=(block?20:s.volume)+(s.error?(block?2:-2):0)
 const final=init+change
 return {block,before,after,init,change,final,rho:(before-after)/change}
}
const density={
 id:'4.1.2',lab:'T07',lesson:'P6.3',title:'测量固体和液体的密度',
 question:'如何用质量差和体积差测密度？',
 steps:['选择石块或盐水，读取初始质量和量筒示数。','将石块完全浸入水中，或将部分盐水倒入量筒。平视凹液面的最低处。','比较操作前后读数，计算密度，再引入气泡或洒失误差。'],
 principle:'石块的体积等于量筒水位上升对应的体积。盐水的质量用烧杯倒出前后的质量差计算。ρ = m/V，1 mL 等于 1 cm³。附着气泡使测得的石块体积偏大，洒失盐水会使量筒读到的体积偏小。',
 initial:{sample:'stone',volume:40,error:false,done:false},views:['实物观察'],
 controls(s){return [
   select('sample','待测样品',[['stone','石块'],['brine','盐水']]),
   ...(s.sample==='stone'?[]:[range('volume','倒出体积',20,60,5,'mL')]),
   toggle('error',s.sample==='stone'?'石块附着气泡':'模拟盐水洒失'),
   button(s.done?'恢复到测量前':s.sample==='stone'?'浸没石块':'倒出盐水',s=>({done:!s.done}))
 ]},
 normalize(s,p){return ('sample'in p||'volume'in p)&&!('done'in p)?{...s,done:false,error:'sample'in p?false:s.error}:s},
 block:s=>s.done?'':'先完成浸没或倒出操作，再记录两次读数',
 hint:s=>!s.done?'读出电子天平和量筒的初始示数':s.error?s.sample==='stone'?'气泡也排开了水，测量结果会怎样变化？':'部分盐水洒在量筒外，体积的测量会怎样偏？':'对比前后示数，分别求质量差与体积差',
 readouts(s){
   const d=densityValues(s)
   return [['样品',d.block?'石块':'盐水'],['质量 / g',s.done?F(d.before)+' → '+F(d.after):F(d.before)],['体积 / mL',s.done?d.init+' → '+d.final:String(d.init)],['状态',s.error?d.block?'有气泡':'有洒失':'正常'],['密度',s.done?F(d.rho,2)+' g/cm³':'—']]
 },
 mount:scene(s=>{
   const {block,before,after,init,final}=densityValues(s)
   const q=s.done?final:init,top=351-3*q
   const sample=block?(s.done?'':stone()):cup(s.done?78-.92*s.volume:78)
   return shadow(251,375,204,23)+R(85,309,332,62,13,dark)+
     P('M85 318 L119 263 Q128 251 139 251 H362 Q375 251 382 265 L417 318Z',base,'#6c849d')+
     R(173,318,158,44,6,'#142c37','#99b7c6')+T(252,348,F(s.done?after:before)+' g',25,'#7bffd6',600)+
     C(384,339,12,grad('body'),'#80ceff')+R(144,262,216,14,4,dark)+R(115,229,271,28,10,silver,'#93a9ba')+
     P('M115 236 L139 205 H360 L386 236Z','#e0ebf5','#a5b6c8')+
     G(250,216,sample,'scale(1.5)')+tag(252,408,252,'初始质量  '+F(before)+' g',sub)+
     shadow(646,373,159,21)+E(646,361,109,17,base,'#849bb0')+E(646,355,109,14,'#ddebf3','#9cb3c6')+
     P('M594 55 V342 Q594 360 646 360 Q698 360 698 342 V62 L714 51 H594Z',grad('glass'),'#87a3ba',2)+
     (q?P('M597 '+(top-6)+' Q646 '+(top+6)+' 695 '+(top-6)+' V340 Q695 353 646 353 Q597 353 597 340Z',grad('water'),'#559fca',1)+
      E(646,top-6,49,6,'#94dcff91','#55a8ce',1.3):'')+
     (s.done&&block?G(643,338,stone()+(s.error?C(-49,-60,14,'#dff5ff','#59a1c1',2)+C(23,-76,10,'white','#5fa7dc'):'') ,'scale(.67)'):'')+
     (s.done&&!block&&s.error?E(527,361,37,6,'#78c4ee9c')+E(483,374,12,3,'#78c4ee9c'):'')+
     E(646,54,52,10,'#f5fbff80','#86a4bd',1.6)+R(605,70,7,270,2,'#ffffffad')+
     repeat(51,i=>L(i%5===0?657:681,351-i*6,698,351-i*6,sub,1.45)+(i%5?'':T(721,357-i*6,i*2,17,sub,500,'start')))+
     T(714,29,'mL',18,sub,600,'start')+
     P('M587 '+top+'h-67','none',blue,2)+P('M597 '+top+'l-13 -7v14Z',blue)+T(508,top+6,q,22,blue,600,'end')+
     tag(646,408,236,'初始体积  '+init+' mL',sub)
 })
}
export default [balance,density]
