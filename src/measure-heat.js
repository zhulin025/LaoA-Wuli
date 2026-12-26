import {blue,ink,sub,red,aqua,clamp,F,repeat,G,R,E,C,T,P,L,grad,metal,silver,dark,base,drag,tag,shadow,screw,range,select,button,replay,scene,graph} from './measure-tools.js'

const pressureOptions=[[80,'80 kPa'],[101.3,'101.3 kPa'],[120,'120 kPa']]
const maxTemp=s=>({80:93.5,101.3:100,120:104.8})[s.pressure]
const boilingTime=s=>420*(maxTemp(s)-s.start)/s.power
const duration=s=>Math.ceil((boilingTime(s)+20)/10)*10
const waterTemp=s=>Math.min(maxTemp(s),s.start+s.power*s.t/420)
const state=s=>s.t>=boilingTime(s)?'沸腾':s.t>0?'升温':'待加热'
const locationLabels={liquid:'浸在水中',air:'离开水面',base:'贴杯底'}
const probeY=s=>({liquid:297,air:167,base:345})[s.position]
const thermoTemp=s=>s.from+(s.target-s.from)*(s.t>=6?1:1-Math.exp(-s.t*.98))
const valid=s=>s.position==='liquid'&&s.t>=6
function vessel(heat){
 const y=heat?210:223
 return shadow(250,395,194,19)+R(82,367,336,32,10,dark)+R(82,364,336,19,8,base)+
   R(113,374,24,5,2,'#8397a8')+screw(388,374,4)+
   (heat?E(250,358,140,14,silver,'#8395a7')+E(250,355,125,9,dark):'')+
   P('M141 162 V337 Q141 363 250 363 Q359 363 359 337 V162 L383 148 L357 146 V136 H141Z',grad('glass'),'#83a0b9',2)+
   P('M144 '+y+' V337 Q144 360 250 360 Q356 360 356 337 V'+y+'Z',grad('water'),'#71bde8')+
   E(250,y,106,15,'#8bdeffd6','#4db8e1',1.3)+
   E(250,139,109,15,'#f1fbff8a','#819fb9',2)+E(250,139,106,12,'none','#ffffffcc',2)+
   R(156,154,9,186,4,'#fff8')+R(171,160,3,173,2,'#fffb')+R(339,160,7,177,3,'#fff7')+
   repeat(9,i=>L(310,185+i*15,i%2?325:332,185+i*15,'#ffffffed',2))+
   T(302,190,'mL',14,'#5c778c',500,'end')+T(303,248,'100',16,'#3c7499',600,'end')
}
// A real capillary and a separate magnifier use the same temperature value.
function stem(y,temp,actual,heat=false){
 const range=heat?120:100
 const len=heat?218:125
 const span=heat?254:148
 return G(231,y,R(-13,-span,26,span,13,grad('glass'),'#7091ab',1.6)+
   R(-5,-len-18,10,len+18,4,'#ebf3f6','#b3c9dd')+
   repeat(range/5+1,i=>L(5,-13-len*i*5/range,i%2?10:13,-13-len*i*5/range,'#46627c',1.4))+
   R(-3.6,-13-temp*len/range,7.2,15+temp*len/range,2,grad('red'))+
   E(0,0,13,17,grad('glass'),'#6888a4',1.5)+E(0,0,9,13,grad('red'))+R(-10,-span+8,3,span-11,1,'#ffffffdd')+
   R(-23,-span,46,span+20,0,'transparent'),'',actual?drag('thermo','ns-resize'):'')
}
function bubbles(s){
 const q=s.t/boilingTime(s)
 const count=q>=1?25:q>.65?8:0
 return repeat(count,i=>{
   const p=(s.t*.06*(i%5+2)+i*.618)%1
   const x=173+(i*57)%158+Math.cos(s.t*.8+i)*3
   const y=337-p*(q>=1?127:62)
   return C(x,y,(q>=1?2.5+5*p:2*(1-p))*(1+i%3*.2),'#f8fdff7d','#f4feff',1.1)
 })+(q>=1?repeat(8,i=>{
   const f=(s.t*.09+i*.23)%1
   return G(180+i*20+Math.sin(i+s.t*.25)*10,150-f*70,
     E(0,0,7+f*12,4+f*8,'#ffffffbb'),'','opacity="'+(1-f)+'"')
 }):'')
}
function magnify(){
 return tag(626,41,196,'温度计局部刻度',sub)+
  R(510,70,230,330,24,'#ffffffae','#c9d9e8')+
  R(610,85,30,300,12,grad('glass'),'#aac0cf')+R(619,89,12,291,4,'#fff')
}
function scale(s,temp){
 const center=clamp(Math.round(temp/10)*10,10,90)
 const y=237-(temp-center)*8
 return repeat(35,i=>{
   const n=center+17-i,y=237+(i-17)*8
   if(n<0||n>100)return ''
   return L(608,y,n%10===0?576:n%5===0?585:595,y,sub,n%5===0?2:1.5)+(n%10===0?T(566,y+6,n,19,ink,600,'end'):'')
 })+R(620,y,10,378-y,3,grad('red'))+L(633,y,698,y,red,2,'stroke-dasharray="3 5"')+
   T(698,111,'℃',20,sub)+P('M650 '+y+'l12 -6 v12 Z',red)
}
const thermometer={
 id:'4.1.3',lab:'T05',lesson:'P3.1',title:'温度计测水温',
 question:'温度计放进水中，为什么不能立即读数？',
 steps:['先看量程和分度值，调整水样温度。','拖动温度计，让玻璃泡浸没在水里，不能碰杯底。','开始测量，待液柱稳定后平视读数，和水温比较。'],
 principle:'液体温度计利用液体的热胀冷缩。此处量程 0 至 100 ℃，分度值 1 ℃。玻璃泡充分接触被测液体后需要时间达到热平衡。示意中空气为 22 ℃，杯底与水温可能不同，贴底时不能采信读数。',
 initial:{water:48,position:'liquid',from:22,target:48,play:false,t:0},
 views:['实物观察'],
 controls(s){return [
   range('water','水样温度',8,88,1,'℃'),select('position','玻璃泡位置',Object.entries(locationLabels)),
   replay(s,6,'开始测量'),button('回到室温',s=>({from:22,t:0,play:false,position:'air',target:22}))
 ]},
 normalize(s,p){
   if('from' in p)return s
   if('water' in p||'position' in p){
     const target=s.position==='liquid'?s.water:s.position==='air'?22:s.water+4
     if(target!==s.target)return {...s,from:thermoTemp(s),target,play:false,t:0}
   }
   return s
 },
 block:s=>valid(s)?'':s.position!=='liquid'?'请让玻璃泡浸在水中且不碰底':'请等到液柱稳定再记录',
 hint:s=>s.position==='base'?'玻璃泡接触杯底，测到的温度可能偏离水温':s.position==='air'?'向下拖动温度计，让玻璃泡浸入水中':s.t>=6?'示数已稳定。视线应与液柱顶端齐平':s.play?'液柱仍在变化，等它稳定后再读数':'检查位置后开始测量，右侧为放大刻度',
 readouts:s=>[['水样',s.water+' ℃'],['位置',locationLabels[s.position]],['时间',F(s.t)+' s'],['示数',F(thermoTemp(s))+' ℃']],
 mount:scene(()=>vessel(false)+magnify(),{end:()=>6,
  overlay:s=>stem(probeY(s),thermoTemp(s),true)+scale(s,thermoTemp(s))+
    tag(250,420,166,locationLabels[s.position],s.position==='liquid'?aqua:red),
  move:(k,s,x,y,o,dx,dy)=>{
   const yy=probeY(o)+dy,position=yy<220?'air':yy>=325?'base':'liquid'
   if(position!==s.position)return {position}
  }
 })
}
const heat={
 id:'4.2.1',lab:'T05',lesson:'P3.3',title:'探究水的沸腾',
 question:'水沸腾后继续加热，温度会一直升高吗？',
 steps:['选好气压、初温和有效功率，启动加热。','在沸腾前后分别暂停，读出温度并记录。','只改变加热功率重做，再比较不同气压下的平台温度。'],
 principle:'在给定外压下，纯水稳定沸腾时继续吸收的热量用于汽化，温度近似不变。模型采用 100 g 水，比热容 4200 J/(kg·℃)，忽略散热及少量蒸发带来的液面变化。图中气泡、雾滴只示意现象，沸点取近似值。',
 initial:{pressure:101.3,start:20,power:420,t:0,play:false},
 views:['实验与曲线'],
 controls(s){return [select('pressure','环境气压',pressureOptions),range('power','有效加热功率',280,700,70,'W'),range('start','初温',10,60,5,'℃'),replay(s,duration(s),'开始加热 · 10 倍速'),range('t','回看时间',0,duration(s),1,'s',0,s.play)]},
 normalize(s,p){return 't' in p?{...s,t:clamp(s.t,0,duration(s))}:('power'in p||'pressure'in p||'start'in p)?{...s,t:0,play:false}:s},
 block:s=>s.play?'暂停加热后再读数':'',
 hint:s=>s.play?'模拟时间以 10 倍速前进，暂停后可记录':s.t?'拖动回看时间，比较沸腾前后的温度变化':'改变加热条件会重置本次曲线，已保存的记录不变',
 readouts:s=>[['气压',s.pressure+' kPa'],['功率',s.power+' W'],['初温',s.start+' ℃'],['时间',F(s.t)+' s'],['温度',F(waterTemp(s))+' ℃']],
 mount:scene(s=>vessel(true)+graph(506,88,303,237,duration(s),120,'时间 / s','水温 / ℃',4,4),{
   end:duration,speed:()=>10,
   overlay:s=>{
     const x=t=>506+t/duration(s)*303,y=temp=>325-temp/120*237
     const temp=waterTemp(s),b=boilingTime(s)
     return stem(301,temp,false,true)+bubbles(s)+
       (s.play?R(113,374,24,5,2,red)+E(250,356,98,6,'#ff6028ae'):'')+
       P('M506 '+y(s.start)+' L'+x(Math.min(b,s.t))+' '+y(temp)+' L'+x(s.t)+' '+y(temp),'none',blue,3.5)+
       C(x(s.t),y(temp),6,blue,'white',2)+
       tag(657,416,210,state(s)+'   ·   '+F(s.t)+' s',s.t>=b?red:blue)
   }
 })
}
export default [thermometer,heat]
