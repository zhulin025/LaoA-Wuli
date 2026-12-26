import {sin,cos,abs,adjust,define,click,fix,wire,pedestal,dark,copper,rubber,marine,lcd,enamel,sides,terminal,tag,knob,ice,resistor} from './supp-electric-kit.js'

const nodeVoltages=s=>[s.U,s.fault===1?0:s.fault===2?s.U:s.U*s.R/(s.R+100),0]
function diagnose(k,s){
 const v=nodeVoltages(s),voltage=v[s.red]-v[s.black]
 pedestal(k,'直流故障检测',9.112,3.89)
 k.lift('低压电路板与测试孔','A、C 两点接理想电源。A 到 B 为定值电阻，B 到 C 为可调电阻。仅测电压。',[-.616,.427,-.875],()=>{
   k.box(-1.687,2.144,-.256,4.736,2.837,.955,marine,.116)
   for(const d of sides)for(const h of sides)k.cyl(-1.687+d*2.172,2.144+h*1.211,.253,.046,.048,k.steel,'z')
   for(let j=0;j<3;j++){
     const x=-3.47+j*1.808
     k.cyl(x,2.883,.32,.173,.155,dark,'z')
     k.cyl(x,2.883,.412,.106,.061,k.gold,'z')
     k.label(x,3.221,.259,'ABC'[j],.198,'#fff')
     k.rod([x,2.89,.344],[x,2.364,.344],.042,copper)
   }
   for(const d of sides){
     const x=-1.665+d*.904
     k.rod([x,1.452,.362],[x+.904*d,1.452,.362],.039,copper)
     k.rod([x+.904*d,1.452,.362],[x+.904*d,2.364,.344],.039,copper)
     k.rod([x,1.452,.362],[x,1.638,.362],.041,copper)
     k.ball(x,1.638,.362,.109,d>0?rubber:k.red)
   }
   k.box(-1.665,1.432,.347,1.931,.568,.285,dark,.046)
   k.label(-1.665,1.461,.501,s.U+' V',.197,'#fff')
 })
 k.lift('串联电阻与断点','点击对应电阻下方按键设置或排除断路。间隙表示所选故障。',[0,.762,.582],()=>{
   for(const d of sides){
     const x=-1.664+d*.904,open=s.fault===(d<0?1:2)
     const [a,b]=resistor(k,x,2.366,.348,d<0?100:s.R,d<0?marine:dark)
     k.rod([x-.904,2.366,.348],a,.037,copper)
     if(!open)k.rod([x+.904,2.366,.348],b,.037,copper)
     else k.rod(b,[x+.859,2.489,.348],.037,copper)
     const button=k.box(x,1.934,.345,.768,.192,.137,open?k.red:dark,.047)
     k.hot(button,click(q=>({fault:q.fault===(d<0?1:2)?0:d<0?1:2})),'pointer')
     k.label(x,1.94,.426,open?'断开':'接通',.127,'#fff')
   }
 })
 k.lift('数字多用电表','直流电压挡取无限大输入电阻。红表笔电势减去黑表笔电势，即带符号的读数。',[.844,.685,-.476],()=>{
   k.box(2.608,2.353,0,2.659,3.271,1.089,'#ecaf37',.176)
   k.box(2.608,2.369,.544,2.443,3.015,.132,dark,.064)
   lcd(k,2.608,3.394,.631,2.1,fix(voltage,3)+' V')
   k.label(2.608,2.945,.627,'V  ⎓',.158,'#fff')
   adjust(k,knob(k,2.608,2.187,.644,s.R,50,250,.436),'R',50,250,10)
   for(const d of sides)terminal(k,2.608+d*.619,1.206,.624,d>0?k.red:rubber)
 })
 k.lift('可移表笔','分别点击红黑表笔，换到下一个节点。若两支表笔同接一个节点，读数应为零。',[.071,.039,1.024],()=>{
   for(const d of sides){
     const key=d>0?'red':'black',x=-3.47+s[key]*1.808,c=d>0?k.red:rubber
     k.rod([x,2.883,.447],[x+d*.171,2.764,.686],.034,k.steel)
     const tip=[x+d*.171,2.764,.686],end=[x+d*.564,2.416,.981]
     k.hot(k.rod(tip,end,.094,c),click(t=>({[key]:(t[key]+1)%3})),'pointer')
     k.ball(...tip,.131,c)
     wire(k,c,end,[x+d*.533,1.026,1.334+d*.159],[.954,.946,1.513+d*.148],[2.608+d*.619,1.206,.819])
   }
 })
}

const charge=s=>s.phase===0?0:s.q*2/(s.d+2)
function electroscopes(k,s){
 const gap=s.phase<2?0:.372,amt=charge(s)
 pedestal(k,'静电感应起电',9.342,3.433)
 k.lift('带电棒','靠近时不接触金属球。点击绝缘柄改变带电棒的电性。',[-.52,.583,-.75],()=>{
   const x=s.phase===1||s.phase===2?-2.553-gap-s.d*.082:-3.937
   const rod=k.cyl(x,3.471,0,.182,1.274,!s.q?enamel:s.q>0?k.red:k.blue)
   adjust(k,rod,'d',2,12,1)
   if(s.q)for(let j=0;j<3;j++)k.label(x,3.163+j*.322,.19,s.q>0?'＋':'−',.17,'#fff')
   k.hot(k.cyl(x,2.434,0,.144,.814,dark),click(q=>({q:-q.q})),'pointer')
   k.ring(x,2.768,0,.157,.035,k.gold,'y')
 })
 for(const d of sides){
   const x=.596+d*(1.533+gap),sign=amt*d
   k.lift(d<0?'近端验电器':'远端验电器',d<0?'带电棒吸引异号电荷。两验电器接触时，近端和远端存在电荷重新分布。':'两个金属球分开以后，移走带电棒，各验电器仍保留等量异号电荷。',[d*.637,.13,-.59],()=>{
     k.cyl(x,.877,0,.921,.302,dark)
     k.cyl(x,1.998,0,.799,1.914,ice)
     for(const h of [1.053,2.962])k.ring(x,h,0,.802,.062,k.steel,'y')
     k.cyl(x,2.975,0,.755,.091,enamel)
     k.cyl(x,3.037,0,.174,.231,marine)
     k.cyl(x,2.919,0,.053,1.104,k.gold)
     k.rod([x,3.444,0],[x-d*1.221,3.444,0],.074,k.gold)
     k.ball(x-d*1.221,3.444,0,.312,k.gold)
     k.ball(x,3.444,0,.237,k.steel)
     if(sign)k.label(x,3.455,.253,sign>0?'＋':'−',.211,'#fff')
   })
   k.lift(d<0?'近端箔片':'远端箔片','两片金属箔带同种电荷而张开，张角仅用于定性比较。',[d*.226,.124,1.273],()=>{
     k.cyl(x,2.443,0,.092,.296,k.gold,'z')
     for(const side of sides){
       const a=side*abs(sign)*.111
       k.box(x+.493*sin(a)+side*.022,2.437-.493*cos(a),0,.041,.986,.313,k.gold).rotation.z=a
     }
     tag(k,x,1.146,.849,fix(sign,2)+' nC',1.193)
   })
 }
}
export default define([
 {id:'JE25',lesson:'B3.11.5',also:['B3.11.4','B3.12.2'],title:'多用电表检修串联电路断点',question:'串联电路断路时，怎样根据节点电势定位故障元件？',
  principle:'直流电压挡视为理想电压表，示数为红表笔电势减黑表笔电势。无故障时两电阻串联分压。若仅一处断路，电流为零，完好电阻两端等势，断点两端承受电源电压。',
  steps:['用两支表笔跨接 A、C 测电源电压。','点击一只电阻下方的按钮断开它，分别测 A、B 和 B、C。','换另一个断点，再反接表笔核对符号。'],
  ranges:[['U','电源电压',1,6,.5,4.5,'V'],['R','右电阻',50,250,10,150,'Ω']],
  choices:[['fault','电路状态',[[0,'完好'],[1,'左电阻断路'],[2,'右电阻断路']],0],...['red','black'].map((key,i)=>[key,i?'黑表笔':'红表笔',[[0,'A'],[1,'B'],[2,'C']],i?2:1])],
  read(s){const v=nodeVoltages(s);return [['电压表示数',fix(v[s.red]-v[s.black],3),'V'],['红笔相对 C',fix(v[s.red],3),'V'],['黑笔相对 C',fix(v[s.black],3),'V'],['回路电流',s.fault?0:fix(s.U*1000/(100+s.R),3),'mA']]},
  draw:diagnose,hint:'点红黑表笔切换节点 · 点击电阻下方按钮设置断路',span:11.206,detailFrame:{span:12.238,height:7.362}},
 {id:'JE26',lesson:'B3.9.1',also:['B3.9.4'],title:'双验电器的静电感应起电',question:'带电棒不碰验电器，为什么分开后两台仪器都能保留电荷？',
  principle:'两个中性验电器接触，带电棒靠近时电子重新分布，先分离验电器再移开棒。忽略漏电。为体现距离效应，示意转移量取棒电荷量绝对值乘 2/(d+2)，d 以厘米计。它是教学近似，不用于精密测量。',
  steps:['观察相接的中性验电器。','将带电棒靠近，核对两端电荷符号。','先分开再移棒，检查两仪器总电荷。'],
  ranges:[['q','棒的电荷量',-10,10,1,8,'nC'],['d','靠近时距离',2,12,1,3,'cm']],choices:[['phase','操作步骤',[[0,'中性相接'],[1,'带电棒靠近'],[2,'分离验电器'],[3,'移开带电棒']],1]],
  read:s=>[['近端净电荷',fix(-charge(s),3),'nC'],['远端净电荷',fix(charge(s),3),'nC'],['总净电荷',0,'nC']],
  draw:electroscopes,hint:'切换四个步骤 · 横拖带电棒调距离 · 点握柄反转电性',span:10.978}
])
