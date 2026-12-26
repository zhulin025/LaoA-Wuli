import {blue,ink,sub,red,aqua,clamp,F,repeat,G,R,E,C,T,P,L,grad,metal,silver,dark,base,drag,tag,shadow,screw,range,select,button,toggle,replay,stopOn,scene,graph} from './measure-tools.js'

const cardLen=s=>s.card==='long'?6.4:4.8
const period=1.5
const cycles=s=>Math.floor((s.t+1e-7)/period)
const timed=s=>s.mode==='time'
const length={
 id:'4.1.4',lab:'T04',lesson:'P1.1',title:'测量长度和时间',
 question:'尺的零刻度磨掉了，怎样量出卡片的长度？',
 steps:['拖动卡片，让左端对齐一条整厘米线，读出左右端的刻度。','改变起点再量一次，比较两次的读数差。','切换到计时。从摆球左端出发，回到同一端才算一个周期。试着在第 5 个周期结束时停表。'],
 principle:'长度等于终点刻度减去起点刻度。最小分度为 1 mm，按厘米记录时再估读一位。摆球在最左端开始计时，可用多个完整周期的总时间除以周期数，减小启停误差的影响。这里采用理想小角度单摆。',
 initial:{mode:'length',card:'short',left:2,broken:true,t:0,play:false},
 views:['实物观察'],
 controls(s){return [select('mode','测量项目',[['length','长度'],['time','时间']]),...(timed(s)?
 [replay(s,30,'同时启动摆球与秒表'),button('归零',()=>({t:0,play:false}))]:
 [select('card','卡片',[['short','短卡片'],['long','长卡片']]),range('left','起点刻度',s.broken?1:0,10-cardLen(s),.1,'cm',1),toggle('broken','使用缺角尺')])]},
 normalize(s,p){return {...stopOn(s,p,['mode']),left:clamp(s.left,s.broken?1:0,10-cardLen(s))}},
 readouts(s){return [['起点',timed(s)?'—':F(s.left,2)+' cm'],['终点',timed(s)?'—':F(s.left+cardLen(s),2)+' cm'],['长度',timed(s)?'—':F(cardLen(s),2)+' cm'],['用时',timed(s)?F(s.t,2)+' s':'—'],['完整周期',timed(s)?cycles(s)+' 次':'—']]},
 block:s=>timed(s)&& (s.play?'请先暂停秒表':!cycles(s)?'请先观察至少一个完整周期':''),
 hint:s=>!timed(s)?'拖动蓝色卡片，观察两端对应的刻度':!s.t?'按下启动，在第 5 次回到左端时停表':s.play?'从左端出发，回到左端计一次':cycles(s)===5?'5 个周期参考用时为 7.50 s，和你的记录相差 '+F(Math.abs(s.t-7.5),2)+' s':'目标为 5 个完整周期，归零后可重新计时',
 mount:scene(s=>{
   if(timed(s))return shadow(292,390,210,25)+R(262,64,17,302,6,metal)+R(145,360,260,24,10,dark)+R(140,351,270,18,6,base)+R(235,51,93,19,5,silver)+
    L(281,66,281,335,'#9fb6cc',1.6,'stroke-dasharray="5 5"')+
    P('M205 308 Q281 332 357 308','none','#8cadc3',2,'stroke-dasharray="6 5"')+
    T(153,310,'起点',18,sub)+C(205,308,22,'none','#75a7c9',1.5)+
    G(628,215,C(0,-142,29,'none','#92a7bb',7)+R(-15,-146,30,26,4,metal)+
    G(-105,-104,R(-16,-18,32,29,6,dark),'rotate(-45)')+G(105,-104,R(-16,-18,32,29,6,grad('body')),'rotate(45)')+
    C(0,0,146,silver,'#677f93',2)+C(0,0,137,dark)+C(0,0,122,'#fbfdff')+
    repeat(60,i=>G(0,0,L(0,-115,0,i%5?-110:-102,sub,i%5?1.5:3),'rotate('+i*6+')'))+
    T(0,-49,'秒表',19,sub)+T(0,38,'秒',18,sub))
   const x=80+s.left*74,w=cardLen(s)*74
   const start=80+(s.broken?54:0),n=s.broken?9:0
   const ruler=s.broken?'M134 220 L123 246 145 264 128 288 144 320':'M80 220 H64 V320 H80'
   return shadow(454,319,416,22)+P(ruler+' H831 Q839 320 839 312 V228 Q839 220 831 220Z',base,'#8a9ca9')+
    L(start+11,224,828,224,'#fff',3)+L(start+16,315,831,315,'#72889d',1.5)+
    repeat(101-n,j=>{let i=j+n;return L(80+i*7.4,225,80+i*7.4,i%10===0?264:i%5===0?254:242,ink,i%10===0?2:1.2)+
      (i%10===0?T(80+i*7.4,294,i/10,22,ink,600):'')})+T(852,291,'cm',18,sub,600,'start')+
    G(x,89,shadow(w/2,124,w*.56,15)+R(0,0,w,127,7,grad('body'),'#125fc4')+
    R(5,4,w-10,117,5,'none','#ffffff68')+T(w*.5,56,'实验卡片',25,'white',600)+
    P('M-19 84 H19 M-19 84 l8 -6 M-19 84 l8 6 M19 84 l-8 -6 M19 84 l-8 6','none','#d7f0ff',2,'transform="translate('+(w*.5)+' 0)"')+
    [0,w].map(a=>L(a,111,a,179,red,2,'stroke-dasharray="4 4"')+P('M'+(a-6)+' 118 h12 l-6 10Z','#ff9d5b')).join(''),'',drag('card'))+
    T(450,374,'最小分度 1 mm',19,sub)
 },{end:()=>30,move:(k,s,x,y,o,dx)=>({left:Math.round((o.left+dx/74)*10)/10}),
 overlay:s=>{if(!timed(s))return ''
   const a=.305*Math.cos(Math.PI*2*s.t/period),x=281-253*Math.sin(a),y=66+253*Math.cos(a)
   return L(281,66,x,y,ink,2)+screw(281,65,7)+C(x,y,23,grad('body'),'#195ca0')+E(x-7,y-9,8,4,'#fff8')+
     T(628,224,F(s.t,2),48,blue,600)+T(628,289,cycles(s)+' 个周期',19,ink)+G(628,215,C(0,-110,5,red),'rotate('+s.t*6+')')
 }})
}

const acceleration=s=>10*s.height/60
const when=(s,d)=>Math.sqrt(2*d/100/acceleration(s))
const bounds=s=>s.part==='all'?[0,60]:s.part==='first'?[0,s.split]:[s.split,60]
function measured(s){
 const [l,r]=bounds(s),a=acceleration(s),t0=when(s,l),t1=when(s,r)
 const t=clamp(s.t-t0,0,t1-t0)
 const x=clamp(a*s.t*s.t*50,l,r)
 return {t,d:Math.max(0,x-l)/100,done:s.t>=t1-1e-6,t0,t1,l,r}
}
const xTrack=d=>130+d*10.3
const tilt=s=>180/Math.PI*Math.asin(s.height/60)
const ramp=(s,svg)=>G(450,278,svg,'rotate('+tilt(s)+') translate(-450 0)')
function cart(t){
 const wheel=(x)=>G(x,-23,C(0,0,22,dark,'#1b2e41',2)+C(0,0,15,silver)+
   repeat(5,i=>G(0,0,L(0,-12,0,0,'#455976',3),'rotate('+i*72+')'))+C(0,0,6,base,'#384c65'),'rotate('+t+')')
 return P('M-64 -23 Q-70 -49 -48 -54 L-32 -77 Q-28 -82 -17 -82 H17 Q31 -82 40 -62 L55 -55 Q68 -52 68 -23Z',grad('body'),'#135cc2',1.5)+
 P('M-37 -58 L-23 -76 H-4 V-58Z M4 -76 H18 Q27 -76 33 -58 H4Z','#eafaff','#badeff')+R(-62,-43,130,7,2,'#80c7ff')+
 R(-68,-31,140,11,3,dark)+R(57,-48,10,8,2,'#fff6ca')+R(-66,-44,10,8,1,red)+wheel(-40)+wheel(42)+
 P('M-7 -55 H7 L0 -44Z','#fff')+L(0,-118,0,9,red,2,'stroke-dasharray="4 3"')
}
const endCart=s=>when(s,60)
const speed={
 id:'4.1.5',lab:'T04',lesson:'P1.4',title:'斜面小车测速',
 question:'上半段和下半段一样长，哪一段用时更短？',
 steps:['选择全程，释放小车。观察车身标记通过计时门时的读数。','保持斜面高度不变，分别测上段、下段并记录。','移动中间的计时门，观察路程图，比较分段和全程的平均速度。'],
 principle:'从静止释放，忽略摩擦和车轮的转动能量，取 g = 10 N/kg。斜面长 60 cm。计时门只统计所选区间，用这段路程除以对应时间得到平均速度。全程平均速度按总距离和总时间计算。',
 initial:{height:3.2,part:'all',split:30,t:0,play:false},views:['实验装置','路程图'],
 controls(s){return [select('part','计时区间',[['all','全程'],['first','上段'],['last','下段']]),range('split','中间计时门',10,50,1,'cm'),range('height','斜面高度',2,8,.2,'cm',1),replay(s,endCart(s),'释放小车'),range('t','慢放回看',0,2.45,.01,'s',2,s.play)].map(c=>c.key==='t'?{...c,max:Math.ceil(100*endCart(s))/100}:c)},
 normalize(s,p){return stopOn({...s,t:Math.min(s.t,endCart(s))},p,['height','part','split'])},
 readouts(s){
   const {d,t}=measured(s)
   return [['区间',bounds(s).join('–')+' cm'],['高度',F(s.height)+' cm'],['路程',F(d,2)+' m'],['时间',F(t,2)+' s'],['平均速度',t?F(d/t,2)+' m/s':'—']]
 },
 block:s=>measured(s).done?'':'让车身标记通过所选区间的终点再记录',
 hint(s){const {done,t0}=measured(s);return done?'区间计时完毕，可切换分段比较':s.t<t0?'标记通过起点后开始计时':s.play?'观察红色标记通过计时门':'可拖动中间计时门，改变分段位置'},
 mount:scene((s,v)=>{
   if(v==='路程图')return graph(162,78,600,265,2.5,.6,'时间 / s','路程 / m',5,6)+
     R(162+when(s,bounds(s)[0])*240,78,(when(s,bounds(s)[1])-when(s,bounds(s)[0]))*240,265,0,'#1579ed0b')
   const rise=390*s.height/60
   const gate=(d,i)=>G(xTrack(d),0,L(0,-129,0,17,blue,2,'stroke-dasharray="4 5"')+
     R(-9,-136,18,12,4,silver)+R(-15,0,30,35,6,grad('body'))+T(0,-150,['A','B','C'][i],23,blue,600)+
     T(0,62,d+' cm',18,ink,600)+(i===1?R(-24,-180,48,232,0,'transparent'):''),'',i===1?drag('gate'):'')
   return shadow(450,370,430,25)+R(71,365,758,13,7,dark)+
     R(65,278-rise,24,87+rise,4,metal)+R(810,278+rise,24,87-rise,4,metal)+ramp(s,
     R(52,0,796,28,5,silver,'#95afc1')+R(52,0,796,6,3,dark)+
     repeat(61,i=>L(xTrack(i),7,xTrack(i),i%5===0?23:15,sub,1.4))+
     L(xTrack(bounds(s)[0]),2,xTrack(bounds(s)[1]),2,blue,5)+[0,s.split,60].map(gate).join('')+
     screw(69,15)+screw(828,15))
 },{end:endCart,speed:()=>.5,move:(k,s,x,y,o,dx,dy)=>({split:clamp(Math.round(o.split+(dx*Math.cos(tilt(s)*Math.PI/180)+dy*s.height/60)/10.3),10,50)}),
 overlay:(s,v)=>{
   const d=acceleration(s)*s.t*s.t*50
   if(v==='路程图'){
     return P('M162 343 '+repeat(48,i=>{const t=(i+1)/48*s.t;return 'L'+(162+t*240)+' '+(343-acceleration(s)*t*t*265/1.2)}),'none',blue,3.8)+
       C(162+s.t*240,343-d*265/60,7,blue,'white',2)
   }
   return ramp(s,G(xTrack(d),0,cart(d*10.3*180/(Math.PI*22))))+
     tag(450,48,236,'区间计时    '+F(measured(s).t,2)+' s')
 }})
}
export default [length,speed]
