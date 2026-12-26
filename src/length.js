import {R,L,P,T,C,G,ink,blue,red,sub,metal,silver,dark,grad,scene,select,toggle,repeat,tag,screw} from './measure-tools.js'

const instruments={
 ruler:['毫米刻度尺',300,1,0.1],
 vernier:['20 分度游标卡尺',150,.05,.05],
 micro:['螺旋测微器',25,.01,.001]
}
const samples={stick:['木条',193.4,'ruler'],ball:['钢球',12.35,'vernier'],wire:['细金属丝',.726,'micro']}
const fmt=(v,n)=>v.toFixed(n)
export function reading(s){
 const [name,raw,ideal]=samples[s.sample]
 const [tool,max,division,accuracy]=instruments[s.tool]
 const over=raw>max,value=+(Math.round(raw*(1/accuracy))*accuracy).toFixed(3)
 const main=s.tool==='micro'?Math.floor(value*2)/2:Math.floor(value)
 const mark=+((value-main)/division).toFixed(1)
 const digits=accuracy===.1?1:accuracy===.05?2:3
 return {name,tool,over,main,mark,value,digits,division,ideal}
}
function vernier({value,main,mark},assist){
 const base=78,k=22,x=base+k*value,m=x+mark*20.9
 return R(24,118,856,105,9,metal,'#8093aa')+R(36,130,830,93,3,'#f8fcff')+
   P('M43 221h35v131l-29-38Z',dark)+
   repeat(36,i=>L(base+i*k,223,base+i*k,i%5?198:176,ink,1.6)+(i%5?'':T(base+i*k,164,i,17)))+
   R(x-13,223,455,82,6,silver,'#8093aa')+P('M'+x+' 305v47l30-38v-9Z',dark)+
   repeat(21,i=>L(x+i*20.9,223,x+i*20.9,i%5?248:268,ink,1.6)+(i%5?'':T(x+i*20.9,290,i,16)))+
   screw(x+420,289)+T(690,349,'20 格对应主尺 19 mm',18,sub)+
   (assist?L(x,201,x,270,blue,3)+L(m,180,m,270,red,3)+tag(m,95,'154','第 '+mark+' 格对齐',red)+tag(x,383,158,'整毫米 '+main):'')
}
function micrometer({value,main,mark},assist){
 const k=36,x=126+k*value
 const right=x+237
 return R(55,130,595,180,12,metal,'#748ea9')+R(70,140,563,154,8,'#ebf3f8')+
   L(93,222,x,222,ink,2)+
   repeat(1+Math.floor(2*value),i=>{
     const a=126+i*k/2
     return L(a,222,a,i%2?254:182,ink,1.6)+(i%4?'':T(a,168,i/2,18))
   })+
   P('M'+x+' 129l60-35h174v255h-174l-60-35Z',metal,'#67829a',2)+
   R(x+65,92,197,260,6,silver,'#8396b0')+
   repeat(19,i=>{
     const j=Math.floor(mark)+i-9, y=222-(j-mark)*9
     return L(x,y,x+(j%5?27:59),y,ink,1.6)+(j%5?'':T(x+76,y+6,(j+50)%50,18))
   })+
   repeat(11,i=>L(right-115+i*10,105,right-115+i*10,337,'#758da890',2))+
   (assist?L(x-46,222,x+62,222,red,3)+tag(x+28,57,180,'微分筒 '+mark.toFixed(1)+' 格',red)+tag(x,392,204,'固定刻度 '+main.toFixed(1)+' mm'):'')
}
function ruler({value},assist){
 const x=69+value*4
 return R(45,219,815,109,8,silver,'#7d94aa')+
   repeat(196,i=>L(69+i*4,219,69+i*4,i%10===0?266:i%5===0?252:238,ink,1)+(i%10?'':T(69+i*4,294,i,16)))+
   R(69,127,value*4,90,3,grad('wood'),'#bf8954')+
   (value>45?T((69+x)/2,180,'待测木条',20):'')+
   (assist?L(69,114,69,268,blue,2)+L(x,114,x,268,red,2)+tag(Math.min(x,745),80,180,'估读到 0.1 mm',red):'')+
   T(731,363,'局部刻度  /  mm',17,sub)
}
function draw(s){
 const z=reading(s)
 if(z.over)return tag(450,195,338,'样品尺寸超出所选量程',red)+T(450,265,'换用量程更大的工具再测量',21,sub)
 const name=tag(178,45,300,z.name+'  ·  '+z.tool)
 return (s.tool==='micro'?'':name)+({ruler,vernier,micro:micrometer}[s.tool])(z,s.assist)
}
export default {
 id:'L01',lab:'L01',lesson:'B3.11.3',title:'长度测量与工具选用',icon:'Ruler',
 question:'如何根据量程和精度，为木条、钢球、细金属丝选择合适的工具？',
 principle:'示意工具已校零。刻度尺要估读一位。20 分度游标卡尺的读数为整毫米数加对齐格数乘 0.05 mm，不再估读。螺旋测微器每转前进 0.5 mm，分 50 格，注意固定刻度上的半毫米，微分筒需再估读一位。示意读数已按各工具分辨能力取舍，估读末位可以有差异。',
 steps:['选择样品与量具，先检查量程。图中放大的是读数区域。','先隐藏读数，观察零线、基准线和对齐刻度，再打开辅助线核对。','用不同工具测同一根金属丝，比较记录的位数和适用性。'],
 initial:{sample:'ball',tool:'vernier',assist:true},views:['刻度观察'],
 controls:()=>[select('sample','样品',Object.entries(samples).map(([k,[v]])=>[k,v])),select('tool','测量工具',Object.entries(instruments).map(([k,[v]])=>[k,v])),toggle('assist','读数辅助线')],
 examples:[['木条长度',{sample:'stick',tool:'ruler'}],['钢球直径',{}],['金属丝直径',{sample:'wire',tool:'micro'}],['量程不足',{sample:'stick',tool:'micro'},true]],
 block:s=>reading(s).over?'请先换用合适量程':'',
 readouts(s){
  const z=reading(s)
  return [['样品',z.name],['量具',z.tool],['测量范围','0 – '+instruments[s.tool][1]+' mm'],['分度值',z.division+' mm'],['读数',z.over?'超出量程':fmt(z.value,z.digits)+' mm']]
 },
 hint(s){
   const z=reading(s)
   return z.over?'请更换测量工具':s.tool!==z.ideal?'试试用'+instruments[z.ideal][0]+'测量，比较精度':s.tool==='vernier'?'看游标零线左侧的整毫米数，再找上下对齐的刻线':s.tool==='micro'?'注意半毫米刻线，微分筒还需估读一位':'从零刻线开始读数，估读到毫米的下一位'
 },
 mount:scene(draw)
}
