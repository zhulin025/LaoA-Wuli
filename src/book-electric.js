import {
  pi,tau,sin,cos,abs,sqrt,fix,curve,click,adjust,define,
  wire,pedestal,power,base,knob,lcd,resistor,stand,meter,pivot,terminal,helix,
  dark,copper,bronze,rubber,marine,enamel,sides,amber,ice,glow,orange
} from './supp-electric-kit.js'

// KE01. Each measurement channel follows its resistor when the jumpers move.
function volts(s){
 const ratio=s.a/(s.a+s.b)
 return s.par?[s.U,s.U]:[s.U*ratio,s.U*(1-ratio)]
}
function dual(k,s){
 const [p,m]=power(k,-3.372,s.U,'U',1,6,.5)
 const pairs=[],values=volts(s)
 pedestal(k,'双路电压记录台',9.123,3.853)
 for(const [j,y] of [3.238,1.583].entries()){
   const R=j?s.b:s.a
   k.lift(j?'下路电阻和电压检测':'上路电阻和电压检测','各路电压表都并联在对应的电阻两端。换线后核对两组表笔的位置。',[.076,j?-.295:1.116,j ? .907:-.693],()=>{
     k.box(.937,y,-.046,5.886,1.571,.895,j?dark:marine,.122)
     const [a,b]=resistor(k,.468,y,.578,R,j?marine:dark)
     for(const d of sides){
       const pos=[.468+d*1.463,y,.436]
       terminal(k,...pos,d<0?k.red:rubber)
       k.rod(d<0?a:b,[pos[0],pos[1],.584],.034,copper)
       const h=y+.403*d
       wire(k,d<0?k.red:rubber,d<0?a:b,[.632,h,.708],[1.708,h,.722],[2.325,h*.75+y*.25,.493])
     }
     k.box(2.937,y,.441,1.702,.974,.197,enamel,.081)
     lcd(k,2.937,y,.571,1.496,fix(values[j],3)+' V')
     adjust(k,knob(k,-1.598,y,.473,R,5,30,.246),j?'b':'a',5,30,1)
     pairs.push([[-.995,y,.639],[1.931,y,.639]])
   })
 }
 k.lift('串并联跳线','串联时用一根跨线接续上下两路，并联时两根跨线分别连接两对同极性端子。',[.497,.636,1.431],()=>{
   const [[a,b],[c,d]]=pairs
   wire(k,k.red,p,[-2.046,1.838,1.012],[-1.874,3.484,.987],a)
   wire(k,rubber,m,[-3.732,.939,1.372],[.537,.871,1.425],d)
   if(s.par){
     wire(k,k.red,a,[-1.147,2.472,1.026],c)
     wire(k,rubber,b,[2.026,2.474,1.024],d)
   }else wire(k,copper,b,[1.701,2.665,1.081],[-.59,2.15,1.089],c)
   const sw=k.box(3.015,2.418,.564,.984,.387,.177,s.par?k.blue:k.red,.036)
   k.label(3.015,2.42,.664,s.par?'并联':'串联',.166,'#fff')
   k.hot(sw,click(q=>({par:1-q.par})),'pointer')
 })
}

// KE02. The independent prediction knob drives the opposing input of a null meter.
const predicted=s=>s.answer-1000*s.U/s.R
function prediction(k,s){
 const [p,m]=power(k,-3.339,s.U,'U',1,6,.5),delta=predicted(s)
 pedestal(k,'欧姆定律校验',9.06,3.628)
 k.lift('恒温电阻箱','测量期间把电阻保持在给定温度。改变电阻时观察同一电压下的电流。',[-.116,.996,-.68],()=>{
   k.box(-.713,1.949,-.21,2.466,2.421,1.097,dark,.108)
   k.box(-.713,2.454,.328,2.345,1.231,.162,enamel,.051)
   for(let j=-2;j<=2;j++){
     k.cyl(-.709+j*.381,2.454,.534,.114,.862,j===0?marine:k.steel)
     helix(k,-.709+j*.381,2.454,.534,.128,.671,7,'y',.025)
   }
   k.box(-.713,2.457,.651,2.275,1.129,.237,ice,.035)
   lcd(k,-.709,1.497,.418,1.187,s.R+' Ω')
   adjust(k,knob(k,-.709,.997,.41,s.R,20,100,.154),'R',20,100,10)
   for(const d of sides)terminal(k,-.713+d*.887,1.449,.382,d<0?k.red:rubber)
   wire(k,k.red,p,[-1.963,.981,1.044],[-1.6,1.449,.577])
 })
 k.lift('电流差值表','测量端串入电路。显示预测值减实测值，向右偏表示预测过大，指针正中表示一致。',[.724,.832,-.632],()=>{
   k.box(2.524,2.244,-.153,2.883,3.034,1.026,marine,.093)
   meter(k,2.524,2.709,.433,'mA',delta/300)
   for(const d of sides)terminal(k,2.524+d*1.097,1.276,.383,d<0?k.red:rubber)
   wire(k,k.red,[.174,1.449,.577],[.632,1.319,.994],[1.427,1.276,.577])
   wire(k,rubber,[3.621,1.276,.577],[2.674,.891,1.453],[-2.86,.893,1.393],m)
 })
 k.lift('预测旋钮','只调预测值，不改变负载电流。差值归零时可用该旋钮核对换算结果。',[.493,-.116,1.209],()=>{
   k.box(2.524,1.321,.571,1.712,.994,.334,dark,.061)
   adjust(k,knob(k,2.12,1.315,.747,s.answer,0,300,.207),'answer',0,300,1)
   lcd(k,2.909,1.321,.752,.815,String(s.answer))
 })
}
const deltaU=s=>s.U*(s.b-s.a)/100
function probe(k,s){
 pedestal(k,'双探针电势计',9.011,3.78)
 k.lift('均匀电阻条与标尺','左端设为高电势，右端为零电势。沿电阻条各点的电势均匀下降。',[0,-.294,1.024],()=>{
   k.box(-1.052,1.446,0,5.947,1.422,.981,marine,.09)
   k.cyl(-1.052,2.239,.061,.126,5.287,copper,'x')
   for(let i=0;i<=50;i++){
     const x=-3.612+.1024*i
     k.box(x,1.936,.504,.017,i%5 ? .117:.232,.035,enamel)
     if(i%10===0)k.label(x,1.647,.511,i*2,.147,'#fff')
   }
   for(const d of sides){
     const x=-1.052+2.646*d
     k.ball(x,2.239,.061,.186,k.gold)
     terminal(k,-1.052+d*.989,1.176,.512,d<0?k.red:rubber)
     wire(k,d<0?k.red:rubber,[-1.052+d*.989,1.176,.709],[x,1.033,.741],[x+.236*d,1.915,.424],[x,2.239,.061])
   }
   lcd(k,-1.052,1.169,.55,1.158,s.U+' V')
 })
 for(const d of sides){
   const name=d<0?'A':'B',x=-3.612+.0512*(d<0?s.a:s.b),z=-.518*d,c=d<0?k.red:k.blue
   k.lift('滑动探针 '+name,d<0?'红表笔接电压表正端，读取 A 相对于 B 的电势。':'蓝表笔接电压表负端，是此次差值的参考点。',[.456*d,.943,-d*.74],()=>{
     const body=k.cyl(x,2.914,z,.171,.917,c)
     adjust(k,body,d<0?'a':'b',0,100,5)
     k.rod([x,2.459,z],[x,2.366,.061],.044,k.steel)
     k.label(x,2.935,z+.184,name,.209,'#fff')
     const lead=[x,3.394,z]
     k.cyl(x,3.412,z,.093,.164,k.gold)
     wire(k,c,lead,[x+.174,3.769,z],[1.662,4.007,-.211*d],[3.161+1.246*d,3.692,.266],[3.161+1.249*d,1.946,.893],[3.161+d*.475,1.507,.929])
   })
 }
 k.lift('双向电势差表','电势差有方向。探针交叉后指针反向，正试探电荷的电场力做功也改变符号。',[.693,.159,.784],()=>{
   k.box(3.161,2.179,.174,2.19,2.906,1.117,dark,.122)
   meter(k,3.161,2.639,.704,'V',deltaU(s)/12)
   for(const d of sides)terminal(k,3.161+d*.475,1.507,.741,d<0?k.red:k.blue)
   lcd(k,3.161,1.064,.747,1.723,fix(deltaU(s))+' V')
 })
}

function integrator(k,s,t){
 const q=s.current*s.time
 pedestal(k,'电荷积分计',8.948,3.396)
 k.lift('恒流源','电源维持负载中的稳定电流。正极与负极间的电势差随负载而调节。',[-.525,.584,-.879],()=>{
   k.box(-3.209,2.031,0,1.912,2.629,1.168,marine,.104)
   lcd(k,-3.209,2.876,.622,1.59,s.current+' A')
   adjust(k,knob(k,-3.209,2.135,.651,s.current,.1,1,.316),'current',.1,1,.05)
   for(const d of sides)terminal(k,-3.209+d*.544,1.214,.584,d>0?k.red:rubber)
 })
 k.lift('导体放大窗与截面','橙点随约定电流方向运动，每个点代表一小份正电荷。穿过蓝色截面的总量由积分模块记录。',[.056,.912,-.729],()=>{
   for(const d of sides){
     stand(k,d*1.466,0,2.749)
     k.cyl(d*1.466,2.736,0,.404,.213,copper,'x')
   }
   k.cyl(0,2.736,0,.388,2.915,ice,'x')
   k.cyl(0,2.736,0,.611,.045,{color:'#497ced',opacity:.33},'x')
   k.ring(0,2.736,0,.611,.043,k.blue,'x')
   const v=t*s.current
   for(let j=0;j<16;j++){
     const f=(v+j/16)%1
     k.ball(-1.309+2.618*f,2.736+.188*cos(j*1.211),.197*sin(j*1.211),.068,amber)
   }
   k.arrow([-1.179,3.627,0],[1.167,3.627,0],marine,.039)
   wire(k,k.red,[-2.665,1.214,.778],[-2.106,1.393,.693],[-1.488,2.736,0])
 })
 k.lift('时间闸门与库仑计','横拖计时旋钮改变积分时间，滚动条表示通过的电荷量，满格为 10 C。',[.617,.207,.921],()=>{
   k.box(3.126,2.139,0,2.017,2.849,1.161,dark,.104)
   lcd(k,3.126,3.039,.613,1.801,fix(q,3)+' C')
   lcd(k,3.126,2.393,.613,1.801,s.time+' s')
   adjust(k,knob(k,3.126,1.496,.664,s.time,.5,10,.5,.293),'time',.5,10,.5)
   k.box(0,1.423,.427,3.993,.754,.452,dark,.034)
   for(let j=0;j<40;j++)k.box(-1.81+j*.093,1.425,.674,.065,.47,.041,j+.5<=q*4?glow:marine)
   for(const d of sides)terminal(k,3.126+.716*d,1.442,.614,d<0?k.red:rubber)
   wire(k,copper,[1.466,2.736,0],[1.831,1.601,.538],[2.41,1.442,.815])
   wire(k,rubber,[3.842,1.442,.815],[1.413,.825,1.246],[-2.981,.861,1.23],[-3.753,1.214,.779])
 })
}

const stretched=s=>.48*s.n**2/s.area
function stretch(k,s){
 const start=-3.207,end=start+1.979*s.n,r=.191*sqrt(s.area/s.n)
 base(k,'恒体积拉丝台',fix(stretched(s),3)+' Ω',9.338,3.772)
 k.lift('机床与长度刻线','初始长度为 1 m，横向刻线标记拉伸后的长度。忽略材料温升与电阻率的变化。',[0,-.136,.979],()=>{
   for(const z of sides)k.box(.029,1.152,z*.416,8.657,.76,.311,dark,.059)
   for(let i=0;i<=60;i++)k.box(start+1.979*i/20,1.311,.586,.016,i%10 ? .102:.233,.027,enamel)
   for(let i=0;i<=3;i++)k.label(start+1.979*i,.988,.594,i+' m',.145,'#fff')
   k.cyl(.044,1.339,0,.177,8.896,k.steel,'x')
   helix(k,.042,1.339,0,.182,8.513,49,'x',.024)
 })
 k.lift('固定夹头与移动夹头','横拖右夹头使材料均匀变长。下方丝杠仅作移动示意。',[.317,.779,-.806],()=>{
   for(const x of [start,end]){
     const move=x===end
     const part=k.box(x,2.061,0,.631,1.128,1.139,marine,.069)
     if(move)adjust(k,part,'n',1,3,.1)
     k.cyl(x,2.807,0,.306,.356,k.steel)
     k.cyl(x,3.083,0,.122,.536,copper)
     k.cyl(x,3.283,0,.062,.953,k.steel,'x')
     for(const d of sides)k.ball(x+.463*d,3.283,0,.098,dark)
   }
   pivot(k,3.795,1.319,.782,.431,s.n*12)
 })
 k.lift('等体积合金丝','体积固定，横截面积变为原来的 1/n。丝径和长度分别放大，注意比较剖面的大小。',[-.176,1.121,.721],()=>{
   const rod=k.cyl((start+end)/2,2.346,0,r,end-start,copper,'x')
   adjust(k,rod,'n',1,3,.1)
   const x=3.706
   stand(k,x,0,2.293)
   k.cyl(x,2.867,0,.638,.157,dark,'z')
   k.cyl(x,2.867,.102,r*2.15,.097,copper,'z')
   k.ring(x,2.867,.169,.563,.017,enamel)
   k.label(x,3.692,0,'横截面',.175)
 })
 k.lift('两端测阻探头','低电流测量，理想忽略接触电阻和引线电阻。',[.829,.073,1.136],()=>{
   for(const d of sides){
     const x=d<0?start:end
     terminal(k,x,2.194,.581,d<0?k.red:rubber)
     const jack=d<0?3.649:4.059
     wire(k,d<0?k.red:rubber,[x,2.194,.769],[x,1.194,1.174+d*.102],[jack-.514,.876,1.737+d*.104],[jack,.669,2.236],[jack,.39,2.078])
   }
 })
}
const core=[
 {id:'KE01',lesson:'P16.2',title:'双通道电压表与串并联跳线板',question:'两只阻值不同的电阻，换成并联后两表怎样变化？',
  principle:'两台理想电压表各跨接一只电阻。串联时两表读数之和等于电源电压，分得的电压与阻值成正比。并联时两表均读出电源电压。',
  steps:['取 10 Ω 和 20 Ω 串联，读两路电压。','点击跳线板改成并联。','保持电源电压不变，调大上路阻值再测。'],
  ranges:[['U','电源电压',1,6,.5,6,'V'],['a','上路电阻',5,30,1,10,'Ω'],['b','下路电阻',5,30,1,20,'Ω']],choices:[['par','连接方式',[[0,'串联'],[1,'并联']],0]],
  read(s){const [a,b]=volts(s);return [['上路电压',fix(a,3),'V'],['下路电压',fix(b,3),'V'],['两表示数之和',fix(a+b,3),'V'],['两表示数之差',fix(a-b,3),'V']]},
  draw:dual,hint:'点击右侧串并联按键 · 分别横拖上下两只旋钮改变阻值',span:10.725},
 {id:'KE02',lesson:'P17.2',title:'欧姆定律的电流预测与零差校验',question:'电压与电阻同时改变时，怎样预测通过电阻的电流？',
  principle:'恒温定值电阻的电流为 I = U/R。电流差值表只比较预测量与实测量，不向负载供电。两者相差不超过 0.5 mA 时，在 1 mA 的调节精度内视为吻合。',
  steps:['设定电压和电阻，用欧姆定律估算电流。','横拖预测旋钮使差值表归零。','电压和电阻都增大到原来的两倍，观察是否仍吻合。'],
  ranges:[['U','电源电压',1,6,.5,3,'V'],['R','恒温电阻',20,100,10,30,'Ω'],['answer','预测电流',0,300,1,65,'mA']],
  read:s=>[['实测电流',fix(1000*s.U/s.R,2),'mA'],['预测减实测',fix(predicted(s),2),'mA'],['预测结果',abs(predicted(s))<=.5?'吻合':predicted(s)>0?'偏高':'偏低','']],
  draw:prediction,hint:'调左侧电源和中间电阻 · 横拖右侧预测旋钮，使指针归零',span:10.715},
 {id:'KE03',lesson:'B3.10.2',also:['B3.10.1'],title:'双探针测电势差与静电力做功',question:'把红蓝探针交换，电势差和电场力做功如何变化？',
  principle:'均匀分压条左端为 U，右端为零电势，忽略探针取电。两点电势差 UAB = φA − φB。试探电荷由 A 到 B，静电力做功 W = qUAB，符号随电性和方向而变。',
  steps:['让 A、B 位于相同刻度。','向右移动蓝笔，记录 UAB。','保持两点不动，将试探电荷改为负电。'],
  ranges:[['a','A 点位置',0,100,5,20,'%'],['b','B 点位置',0,100,5,70,'%'],['U','分压条电压',2,12,1,8,'V'],['q','试探电荷',-5,5,1,2,'μC']],
  read:s=>[['A 点电势',fix(s.U*(1-s.a/100)),'V'],['B 点电势',fix(s.U*(1-s.b/100)),'V'],['A 对 B 的电势差',fix(deltaU(s)),'V'],['从 A 到 B 做功',fix(s.q*deltaU(s)),'μJ']],
  draw:probe,hint:'横拖红蓝探针 · 比较各点电势与电压表正负偏转',span:10.687,center:[0,2.169,0]},
 {id:'KE04',lesson:'B3.11.1',title:'恒流源与截面电荷积分计',question:'每秒通过导线截面的电荷量相同，累计通过量与时间有什么关系？',
  principle:'在稳定电流下，通过一个截面的电荷量 Q = IΔt。等效电子数为 Q/e。放大窗以正电荷运动方向表示约定电流，粒子数和动画速度只作示意，累计量按时间闸门的设定值计算。',
  steps:['先取 1 s，读取积分电荷。','加倍时间，比较通过的电荷量。','固定时间，调节恒流源读出电子数。'],
  ranges:[['current','恒定电流',.1,1,.05,.5,'A'],['time','积分时间',.5,10,.5,4,'s']],
  read:s=>[['通过电荷量',fix(s.current*s.time,3),'C'],['等效电子数',fix(s.current*s.time/.1602176634,3),'×10¹⁸ 个'],['单位时间通过量',s.current,'C/s']],
  animate:true,draw:integrator,hint:'横拖恒流源旋钮和时间旋钮 · 观察截面处运动与累计量'},
 {id:'KE05',lesson:'B3.11.2',also:['B3.11.3'],title:'金属拉丝台与导体电阻变化',question:'同一根金属丝均匀拉到原来的两倍长，电阻会变成几倍？',
  principle:'取初长 1 m，电阻率 0.48 Ω·mm²/m。等温定容拉伸 n 倍后，截面积为原来的 1/n，由 R = ρL/S 得到电阻为原来的 n² 倍。忽略变形引起的电阻率改变与断裂。',
  steps:['初长时记录横截面积与电阻。','横拖移动夹头到 2 m。','比较前后截面和阻值，检验长度的平方关系。'],
  ranges:[['n','长度倍数',1,3,.1,1.8,'倍'],['area','初始截面积',.25,1.5,.05,.75,'mm²']],
  read:s=>[['拉伸后截面积',fix(s.area/s.n,4),'mm²'],['拉伸后电阻',fix(stretched(s),4),'Ω'],['初始电阻',fix(.48/s.area,4),'Ω'],['阻值比',fix(s.n**2,2),'倍']],
  draw:stretch,hint:'横拖合金丝或右夹头 · 比较长度、截面与阻值',span:10.868}
]

// KE06. Split a source's power between its internal resistor and an adjustable load.
function budget(s){
 const I=s.E/(s.r+s.R)
 return {I,U:I*s.R,out:I**2*s.R,loss:I**2*s.r,total:I*s.E}
}
function matching(k,s,t){
 const z=budget(s)
 pedestal(k,'闭合电路功率匹配',9.343,3.886)
 k.lift('带内阻电源','电动势 E 一部分用于克服内阻。半透明罩展示理想电源与串联内阻的等效结构。',[-.63,.603,-.845],()=>{
   k.box(-3.114,1.29,0,2.447,1.123,1.429,marine,.099)
   k.box(-3.114,2.849,0,2.393,2.046,1.354,ice,.133)
   const [a,b]=resistor(k,-3.097,3.476,.128,s.r,dark)
   for(const d of sides){
     const x=-3.147+.558*d
     k.cyl(x,2.473,0,.324,1.166,bronze)
     k.cyl(x,3.058,0,.317,.111,d<0?k.red:rubber)
     k.cyl(x,3.138,0,.14,.158,k.steel)
     k.cyl(x,2.177,0,.326,.294,marine)
     k.label(x,2.604,.361,d<0?'＋':'−',.184,'#fff')
     terminal(k,-3.114+d*.92,1.413,.702,d<0?k.red:rubber)
   }
   k.rod(a,[-3.705,3.226,0],.031,copper)
   wire(k,k.red,b,[-2.327,3.249,.477],[-3.911,3.014,.543],[-4.041,1.453,.641])
   wire(k,rubber,[-2.59,3.2,0],[-2.138,3.023,.29],[-2.192,1.411,.671])
   adjust(k,knob(k,-3.114,1.321,.749,s.r,1,5,.256),'r',1,5,.5)
 })
 k.lift('可调负载与散热片','横拖负载旋钮调节外电阻。负载获得的电功率是端电压与回路电流的乘积。',[.732,.757,-.587],()=>{
   k.box(3.176,1.879,-.161,2.462,2.293,1.427,dark,.131)
   for(let j=-5;j<=5;j++)k.box(3.176+j*.185,3.326,-.161,.063,.775,1.279,k.steel,.025)
   k.cyl(3.175,2.342,.573,.498,.126,rubber,'z')
   for(let j=0;j<5;j++){
     const a=tau*j/5+t*z.out*.473
     k.box(3.175+.242*cos(a),2.342+.242*sin(a),.654,.387,.145,.066,marine,.027).rotation.z=a+.31
   }
   k.cyl(3.175,2.342,.678,.081,.098,k.gold,'z')
   k.ring(3.175,2.342,.681,.489,.032,k.steel)
   adjust(k,knob(k,3.175,1.324,.608,s.R,.5,12,.264),'R',.5,12,.5)
   for(const d of sides)terminal(k,3.175+d*.818,1.337,.57,d<0?k.red:rubber)
 })
 k.lift('输入功率与分配柱','相邻两列分别显示电源内部热功率和输出功率，柱高按输入功率归一化。',[0,.513,1.051],()=>{
   k.box(0,2.121,-.336,3.118,2.794,1.196,enamel,.177)
   lcd(k,0,3.069,.285,2.665,fix(z.U,2)+' V    '+fix(z.I,2)+' A')
   for(const d of sides){
     const x=d*.714,w=d<0?z.loss:z.out,h=w/z.total*1.219
     k.box(x,2.008,.283,.726,1.317,.089,dark,.029)
     k.box(x,1.391+h/2,.342,.644,h,.086,d<0?copper:marine,.025)
     k.label(x,1.098,.487,d<0?'内耗':'输出',.187)
     k.label(x,2.056,.412,k.hidden?'—':fix(w,2)+' W',.167,'#fff')
   }
   for(const d of sides){
     const c=d>0?rubber:k.red,jack=-3.114+.92*d,end=3.175+.818*d
     wire(k,c,[jack,1.413,.897],[jack,.958,1.213+.222*d],[-.556,.845,1.246+.222*d],[end,.942,1.211+.222*d],[end,1.337,.764])
   }
 })
}

// KE07. The readout uses the analytical on-axis field. The off-axis line sketch
// samples circular currents by summing symmetric Biot–Savart elements.
const Baxis=(s,x)=>sides.reduce((sum,d)=>{
 const dx=x-d*s.gap*.005
 return sum+.5*4*pi*1e-7*100*s.I*.1**2/(.1**2+dx*dx)**1.5
},0)
function trace(s,y0,direction){
 const points=[],steps=28,h=.059
 let x=0,y=y0
 for(let n=0;n<184;n++){
   points.push([x-1.007,y+2.913,.04])
   let u=0,v=0
   for(const d of sides)for(let j=0;j<steps;j++){
     const c=cos(tau*(j+.5)/steps),dx=x-d*.072*s.gap,dy=y-1.44*c
     const den=(dx*dx+dy*dy+1.44**2*(1-c*c))**1.5
     u+=(1.44-y*c)/den
     v+=dx*c/den
   }
   const mag=Math.hypot(u,v)
   if(mag<.001)break
   x+=direction*h*u/mag;y+=direction*h*v/mag
   if(abs(x)>3.193||abs(y)>2.051||n>24&&x*direction<0)break
 }
 return points
}
function fieldLines(k,s){
 const B=Baxis(s,s.x/100)
 base(k,'同轴线圈磁场',fix(B*1000,3)+' mT',9.115,4.237)
 for(const d of sides){
   const x=-1.007+d*.072*s.gap
   k.lift(d<0?'左励磁线圈':'右励磁线圈','线圈各 100 匝，半径 10 cm。两只线圈通同向电流，轴线中点附近磁场叠加。',[d*.841,.513,-.733],()=>{
     stand(k,x,0,1.527)
     for(const w of sides)k.ring(x+w*.214,2.913,0,1.461,.124,dark,'x')
     for(let j=-3;j<=3;j++)k.ring(x+.053*j,2.913,0,1.44,.048,j%2?copper:bronze,'x')
     adjust(k,k.cyl(x,1.467,0,.229,.415,marine),'gap',6,20,1)
     const path=curve(14,u=>[x+.227,2.913+1.475*cos((u-.5)*1.463),1.475*sin((u-.5)*1.463)])
     k.tube(path,.029,amber)
     const j=s.I>0?9:5
     k.arrow(path[j],path[j+3*Math.sign(s.I)],orange,.051)
   })
 }
 k.lift('磁感线与滑动探头','曲线按两组圆电流的磁场方向取样，箭头随电流反转，密度只作示意。轴线探头可定量测量。',[.115,.417,1.213],()=>{
   k.cyl(-1.007,2.913,0,.031,5.905,k.steel,'x')
   for(const d of sides){
     for(const start of [.35,.695,1.061]){
       for(const dir of sides){
         const pts=trace(s,d*start,dir)
         k.line(pts,'#017e93')
       }
       const x=-1.007,h=2.913+d*start,dx=.218*Math.sign(s.I)
       k.arrow([x-dx,h,.04],[x+dx,h,.04],marine,.028)
     }
   }
   const x=-1.007+s.x*.144
   const card=k.cyl(x,2.913,.016,.173,.497,marine,'x')
   adjust(k,card,'x',-15,15,1)
   for(const d of sides)k.ring(x+.189*d,2.913,.016,.167,.019,k.gold,'x')
   wire(k,rubber,[x,2.913,.149],[x,2.422,.418],[x,1.293,1.682],[2.918,1.295,1.271],[3.008,1.546,.664])
 })
 k.lift('反向励磁电源','点击极性按钮反接两只线圈。正电流时轴线上磁场指向右，负电流时指向左。',[.343,.462,-.645],()=>{
   k.box(3.126,2.066,-.234,1.947,2.682,1.193,marine,.082)
   lcd(k,3.126,2.902,.397,1.821,fix(B*1000,3)+' mT')
   const button=k.box(3.126,2.341,.507,.902,.369,.254,s.I>0?k.red:k.blue,.036)
   k.label(3.126,2.343,.644,s.I>0?'正向':'反向',.17,'#fff')
   k.hot(button,click(q=>({pol:-q.pol})),'pointer')
   adjust(k,knob(k,3.126,1.557,.415,abs(s.I),.2,2,.278),'current',.2,2,.1)
   for(const d of sides)wire(k,d<0?k.red:rubber,[3.126+.723*d,1.413,-.794],[1.9,.957,-1.237+d*.16],[-1.007+d*.072*s.gap,.986,-1.092],[-1.007+d*.072*s.gap+.158*d,1.624,-.625])
   const half=s.gap*.072-.158
   wire(k,copper,[-1.007-half,1.624,-.625],[-1.007-half,.878,-.612],[-1.007+half,.878,-.612],[-1.007+half,1.624,-.625])
 })
}

const photon=lambda=>1239.841984/lambda
function ledBank(k,s,t){
 const [p,m]=power(k,-3.388,s.V,'V',0,3.5,.01)
 pedestal(k,'双波长 LED 实验',9.058,3.718)
 for(const d of sides){
   const x=d<0?-.541:2.487,lambda=d<0?s.red:s.blue,threshold=photon(lambda),on=s.V>threshold
   const color=d<0?(lambda<630?'#ff7227':'#ff3326'):(lambda<445?'#7545ff':lambda<475?'#3986ff':'#00b8e6')
   k.lift((d<0?'长':'短')+'波 LED 灯座','发光二极管在简化的开启电压以上开始发光，串联电阻限制电流。发光强度仅作定性示意。',[d*.511,.938,-.841],()=>{
     k.cyl(x,1.154,-.128,.883,.837,dark)
     k.cyl(x,1.584,-.128,.803,.085,k.steel)
     for(const f of sides){
       k.cyl(x+.162*f,1.983,-.128,.044,.81,copper)
       k.box(x+.162*f,2.382,-.128,.221,.241,.233,k.gold,.034)
     }
     const m={color,opacity:on ? .54:.21,emissive:color,emissiveIntensity:on?1.774:0}
     const cover=k.cyl(x,2.426,-.128,.51,.829,m)
     const lens=k.ball(x,2.792,-.128,.506,m)
     for(const part of [cover,lens])adjust(k,part,d<0?'red':'blue',d<0?610:420,d<0?690:490,5)
     k.cyl(x,2.019,-.128,.587,.118,m)
     k.ball(x,2.541,-.128,.119,on?amber:k.steel)
     if(on)for(let j=0;j<5;j++){
       const a=(t*.645+j*.207)%1
       k.ball(x+.273*a*sin(j*4),3.214+a*.914,-.128+.233*a*cos(j*4),.053,{color,emissive:color})
     }
   })
   k.lift((d<0?'红':'蓝')+'光限流单元','读数为按光子能量推算的理想开启电压，实际器件会受材料和温度影响。',[d*.317,.027,1.04],()=>{
     k.box(x,1.171,1.148,2.429,.812,.558,marine,.063)
     const [a,b]=resistor(k,x,1.168,1.501,180,dark)
     k.box(x,1.829,1.093,2.059,.544,.306,dark,.065)
     lcd(k,x,1.83,1.269,2.276,lambda+' nm   '+fix(threshold,3)+' V')
     wire(k,k.red,p,[-2.174,.956,1.308+d*.181],[x-.903,.89,1.532],a)
     wire(k,copper,b,[x+.941,1.379,1.238],[x+.735,1.44,.539],[x+.168,1.689,-.128])
     wire(k,rubber,[x-.176,1.617,-.128],[x-.793,.829,-.936],[-3.933,.881,-1.171],[-4.376,.911,.395],m)
   })
 }
}
const more=[
 {id:'KE06',lesson:'B3.12.2',also:['B3.12.1','B3.12.3'],title:'带内阻电源与负载功率匹配',question:'负载电阻取多大时，电源对外输出的功率最大？',
  principle:'电源电动势为 E，内阻为 r，外电阻为 R。闭合电路中 I = E/(R + r)，路端电压为 IR，负载功率为 I²R。固定 E 与 r 时，R = r 使输出功率最大，此时效率为 50%。风扇转速只示意负载功率。',
  steps:['保持内阻和电动势不变，增大负载电阻。','打开参数图，选负载功率作纵轴。','在峰值处比较输出功率和内耗。'],
  ranges:[['R','负载电阻',.5,12,.5,4,'Ω'],['r','内阻',1,5,.5,2,'Ω'],['E','电动势',2,6,.5,4.5,'V']],
  read(s){const z=budget(s);return [['负载功率',fix(z.out,4),'W'],['内耗功率',fix(z.loss,4),'W'],['路端电压',fix(z.U,3),'V'],['电源效率',fix(100*z.U/s.E,2),'%']]},
  draw:matching,animate:true,hint:'横拖右侧旋钮改变负载 · 横拖左侧旋钮调节内阻',span:11.024},
 {id:'KE07',lesson:'B3.13.1',also:['B3.13.2'],title:'同轴双线圈的磁感线和轴向场强',question:'两只同向通电的线圈怎样摆放，中心附近的磁场最均匀？',
  principle:'每只圆线圈半径 10 cm、100 匝。距圆心 x 的轴向场为 μ₀NIR²/[2(R²+x²)³⁄²]，两个线圈的场矢量叠加。两线圈间距等于半径时，中点附近的场较均匀。只画选定截面内的部分磁感线。',
  steps:['沿线圈轴向移动探头，比较左右两侧读数。','将间距调到 10 cm，比较中点附近的场。','点击换向按钮，观察箭头改变。'],
  ranges:[['x','探头位置',-15,15,1,3,'cm'],['gap','线圈间距',6,20,1,10,'cm'],['current','励磁电流',.2,2,.1,1,'A']],
  choices:[['pol','励磁方向',[[1,'正向'],[-1,'反向']],1]],
  read(s){const coil={...s,I:s.current*s.pol},b=Baxis(coil,s.x/100),b0=Baxis(coil,0);return [['探头轴向场',fix(b*1000,4),'mT'],['中点轴向场',fix(b0*1000,4),'mT'],['相对中点偏差',fix(100*(b/b0-1),3),'%']]},
  draw:(k,s)=>fieldLines(k,{...s,I:s.current*s.pol}),hint:'横拖轴上探头 · 点击换向键 · 拖线圈下支座调间距',center:[0,2.454,0],height:5.948,span:11.045,detailFrame:{span:12.531,height:7.666,center:[0,2.295,0]}},
 {id:'KE08',lesson:'B3.13.5',also:['X3.4.1'],title:'双色 LED 的开启电压与光子能量',question:'短波长 LED 和长波长 LED，哪一只需要更高的开启电压？',
  principle:'用理想近似 eU₀ ≈ hc/λ 把光子能量换算为开启电压。亮度只表示供电是否超过该阈值。实际 LED 的带隙、电路损耗和测量标准都会影响结果，不能据此精确测定普朗克常量。',
  steps:['从 0 V 开始调高电压。','记录两灯刚开始发光时的电压。','切换波长，比较光子能量的变化。'],
  ranges:[['red','长波端波长',610,690,5,640,'nm'],['blue','短波端波长',420,490,5,465,'nm'],['V','电源电压',0,3.5,.01,2.38,'V']],
  read:s=>[['长波光子能量',fix(photon(s.red),4),'eV'],['短波光子能量',fix(photon(s.blue),4),'eV'],['开启电压差',fix(photon(s.blue)-photon(s.red),4),'V'],['发光支路数',Number(s.V>photon(s.red))+Number(s.V>photon(s.blue)),'支']],
  draw:ledBank,animate:true,hint:'横拖左侧旋钮调电压 · 横拖灯罩换波长 · 比较两支路的开启电压',span:10.998},
]

// KE09. The vertical shaft carries two separate slip rings and a phase dial.
// All electronic traces have the same angular origin, the neutral plane.
const emfPeak=s=>s.N*.4*.012*tau*s.f
function phaseScope(k,s,t){
 const a0=s.angle*pi/180,a=a0+(s.play?t*tau*s.f/5:0),x=-1.931,y=2.824
 const pt=(r,h)=>[x+r*sin(a),y+h,r*cos(a)]
 pedestal(k,'交流发电与双迹观察',9.668,4.234)
 k.lift('横向磁场与中性面','从左 N 极到右 S 极为正方向。线圈平面垂直于磁场的两个位置均为中性面。',[-.598,.047,-1.007],()=>{
   k.box(x,y,-1.309,4.407,.904,.326,k.steel,.068)
   for(const d of sides){
     k.box(x+d*1.902,1.856,-.475,.426,2.245,1.196,dark,.059)
     k.box(x+d*1.797,y,0,.937,1.521,2.134,d<0?k.red:k.blue,.114)
     k.label(x+d*1.797,y,1.091,d<0?'N':'S',.372,'#fff')
     k.arrow([x-1.204,y+d*.514,-1.087],[x+1.186,y+d*.514,-1.087],marine,.027)
   }
   k.box(x,y,0,.02,1.784,2.181,{color:'#4bd7d5',opacity:.124})
 })
 k.lift('立式线圈与转角盘','线圈平面与半透明的中性面重合时，单匝磁通量绝对值最大，电动势为零。横拖顶盘改变选定角度。',[.132,.861,.922],()=>{
   k.cyl(x,2.584,0,.079,3.576,k.steel)
   for(let j=0;j<Math.round(s.N/12);j++){
     const r=.983-.036*j
     for(const d of sides){
       k.rod(pt(r*d,-r),pt(r*d,r),.024,copper)
       k.rod(pt(r*d,r),pt(0,r),.024,bronze)
       k.rod(pt(r*d,-r),pt(d*.151,-r),.023,copper)
     }
   }
   for(const d of sides)k.rod(pt(d*.151,-.983),pt(d*.151,-1.198),.034,copper)
   k.cyl(x,4.121,0,1.082,.104,dark)
   k.ring(x,4.179,0,1.054,.034,k.steel,'y')
   for(let j=0;j<36;j++){
     const h=tau*j/36,r=j%9 ? .928:.809
     k.rod([x+r*sin(h),4.191,r*cos(h)],[x+1.03*sin(h),4.191,1.03*cos(h)],.014,enamel)
   }
   k.arrow(pt(0,1.395),pt(.969,1.395),orange,.038)
   const dial=k.cyl(x,4.193,0,1.069,.054,ice)
   k.hot(dial,(q,dx,dy,clicked)=>clicked?{play:1-q.play}:{angle:Math.max(0,Math.min(360,5*Math.round((q.angle+dx*126)/5))),play:0},'ew-resize')
   k.hot(k.cyl(x,4.362,0,.163,.218,marine),click(q=>({play:1-q.play})),'pointer')
 })
 k.lift('双滑环和信号电刷','两个滑环各连线圈一端。电刷不随轴转动，将线圈的交流电压送入右侧电压通道。',[0,-.34,1.354],()=>{
   k.cyl(x,1.259,0,.204,.936,rubber)
   for(const d of sides){
     const h=1.288+.196*d
     k.cyl(x,h,0,.294,.21,copper)
     k.ring(x,h+.093,0,.283,.012,k.gold,'y')
     k.box(x+.46*d,h,0,.34,.161,.206,dark,.022)
     k.cyl(x+.649*d,(h+.714)/2,0,.074,h-.714,k.steel)
     wire(k,d>0?k.red:rubber,[x+.643*d,h,0],[x+.893*d,.963,.929],[.312,.899,1.389+d*.176],[2.37+d*1.171,1.215,.747])
   }
 })
 k.lift('磁通与电压双迹屏','上迹是按角度计算的磁通，下迹是感应电动势。上下两条纵轴的量程分别为 ±4.8 mWb 和 ±11 V，橙色竖线标出当前转角。',[.629,.562,-.817],()=>{
   k.box(2.37,2.446,0,4.078,3.437,1.106,marine,.135)
   k.box(2.37,2.896,.552,3.829,2.162,.141,rubber,.084)
   const u=v=>.957+3.104*v,mark=u(s.play?(a/tau)%1:s.angle/360)
   for(let j=0;j<=16;j++)k.line([[u(j/16),1.901,.642],[u(j/16),3.904,.642]],j%4?'#324c61':'#6686a6')
   for(const d of sides){
     const h=2.911+.513*d,amplitude=d>0 ? .421:.42*emfPeak(s)/11
     k.line([[u(0),h,.646],[u(1),h,.646]],'#819dbb')
     k.label(.728,h,.683,d>0?'Φ':'e',.224,'#fff')
     const wave=b=>h+amplitude*(d>0?cos(b):sin(b))
     const col=d>0?'#64ffeb':'#ffb555'
     k.tube(curve(108,v=>[u(v),wave(tau*v),.665]),.016,col)
     k.ball(mark,wave(a),.695,.049,col)
     terminal(k,2.37+d*1.171,1.215,.562,d>0?k.red:rubber)
   }
   k.rod([mark,1.926,.717],[mark,3.897,.717],.01,orange)
   adjust(k,knob(k,2.364,1.266,.631,s.f,.5,3,.274),'f',.5,3,.25)
   k.label(3.064,1.273,.584,'Hz',.147,'#fff')
 })
}

// KE10. At displacement x a symmetric spring pair of stiffness k/2 per
// spring has net force −kx. Bar lengths use a fixed energy scale.
function oscillator(s,angle=s.phase*pi/180){
 const x=s.A*.01*cos(angle),total=.5*s.k*(s.A*.01)**2,U=.5*s.k*x*x
 return {x,F:-s.k*x,total,U,K:Math.max(0,total-U)}
}
function springEnergy(k,s,t){
 const a=s.phase*pi/180+(s.run?sqrt(s.k/.2)*t*.206:0),q=oscillator(s,a)
 const X=-1.222,x=X+q.x*14.372
 pedestal(k,'双弹簧能量实验',9.726,3.581)
 k.lift('导轨与零位标尺','零点在左右对称中心。刻度表示相对平衡位置的位移，两侧均有刻度。',[0,-.269,.653],()=>{
   for(const d of sides){
     k.box(X,1.394,.531*d,6.658,.162,.181,k.steel,.041)
     k.box(X+3.11*d,1.596,0,.154,1.762,1.459,dark,.055)
     k.cyl(X+3.11*d,1.993,0,.164,.381,k.steel,'x')
   }
   k.box(X,1.036,.71,6.43,.485,.136,marine,.036)
   for(let j=-18;j<=18;j++){
     const u=X+j*.14372
     k.box(u,1.201,.793,.017,j%5 ? .089:.157,.022,j===0?k.red:enamel)
     if(!(j%5))k.label(u,.987,.812,j,.126,'#fff')
   }
 })
 for(const d of sides){
   k.lift(d<0?'左弹簧':'右弹簧','两根弹簧的劲度系数相同，各为总劲度系数的一半。一根伸长时，另一根压缩。',[d*.467,.614,.876],()=>{
     const u=X+3.047*d,v=x+.383*d
     helix(k,(u+v)*.5,2.009,0,.234,abs(u-v),13,'x',.031)
     for(const b of [u,v])k.cyl(b,2.009,0,.25,.069,k.steel,'x')
   })
 }
 k.lift('振子与回复力箭头','滑块质量 200 g。回复力总指向平衡位置，过零时瞬时速度最大。',[0,.443,1.199],()=>{
   const obj=k.box(x,1.974,0,.769,.687,1.199,marine,.086)
   k.hot(obj,(q,dx,dy,clicked)=>{
     if(clicked)return {run:1-q.run}
     const p=Math.max(-1,Math.min(1,cos(q.phase*pi/180)+dx/(q.A*.14372)))
     return {run:0,phase:5*Math.round(Math.acos(p)*36/pi)}
   },'ew-resize')
   for(const d of sides)for(const side of sides)k.cyl(x+.23*d,1.61,side*.514,.154,.232,dark,'z')
   k.label(x,1.956,.615,'200 g',.158,'#fff')
   if(abs(q.F)>.01)k.arrow([x,2.592,.449],[x+.204*q.F,2.592,.449],k.red,.033)
 })
 k.lift('抛物线势能轨道','曲线高度对应弹性势能。轨道上的亮点与振子横坐标一致，两端标记本次振幅。',[-.33,.907,-.882],()=>{
   for(const d of sides)stand(k,X+2.431*d,-.934,2.996)
   k.box(X,3.542,-.919,5.807,1.892,.196,dark,.088)
   const point=h=>[X+h*14.372,2.932+.5*s.k*h*h*2.257,-.777]
   k.tube(curve(51,f=>point((2*f-1)*.18)),.023,glow)
   for(const d of sides){
     const p=point(s.A*.01*d)
     k.rod([p[0],2.738,p[2]],p,.014,k.steel)
     k.ball(...p,.063,k.gold)
   }
   k.ball(...point(q.x),.095,amber)
   k.label(X,4.137,-.778,'Eₚ = ½kx²',.197,'#fff')
 })
 k.lift('动能与势能分配','左列为弹性势能，右列为动能。两列使用相同的固定标尺，红线标出总能量。',[.697,.542,.225],()=>{
   k.box(3.357,2.458,0,2.304,3.471,1.06,dark,.106)
   for(const d of sides){
     const xx=3.357+d*.496,h=(d<0?q.U:q.K)*4.038
     k.box(xx,2.632,.564,.654,2.316,.084,rubber,.035)
     if(h>.001)k.box(xx,1.507+h/2,.643,.549,h,.119,d<0?copper:marine,.032)
     k.label(xx,1.191,.579,d<0?'势能':'动能',.173,'#fff')
   }
   for(let j=0;j<11;j++)k.box(2.419,1.506+j*.2019,.598,j%2 ? .08:.147,.019,.076,enamel)
   k.rod([2.521,1.507+q.total*4.038,.744],[4.193,1.507+q.total*4.038,.744],.019,k.red)
   k.label(3.357,3.967,.544,'总能量',.152,'#fff')
 })
}

export default define([...core,...more,
 {id:'KE09',lesson:'X2.3.1',also:['X2.3.2','X2.2.2'],title:'交流发电机中性面与双迹描绘仪',question:'线圈到达中性面时，磁通量与感应电动势分别多大？',
  principle:'匀强磁场 0.4 T，单匝面积 0.012 m²。线圈法线与磁场夹角为 θ，单匝磁通 Φ = BS cos θ，电动势 e = NBS·2πf sin θ。理想滑环连续接触。读数对应选定角，慢放模式从此角开始，以五分之一转速演示。',
  steps:['从零度观察中性面与两条波形。','转到 90°，比较电动势与单匝磁通。','点击顶部切到慢放，比较半周前后的符号。'],
  ranges:[['angle','选定转角',0,360,5,45,'°'],['f','线圈转频',.5,3,.25,2,'Hz'],['N','线圈匝数',36,120,12,84,'匝']],
  choices:[['play','转动方式',[[0,'定角观察'],[1,'自动慢放']],0]],
  read:s=>[['选定角磁通',fix(4.8*cos(s.angle*pi/180),4),'mWb'],['选定角电动势',fix(emfPeak(s)*sin(s.angle*pi/180),4),'V'],['峰值电动势',fix(emfPeak(s),4),'V'],['周期',fix(1/s.f,4),'s']],
  draw:phaseScope,animate:true,hint:'横拖顶部转角盘定角 · 点击盘顶切换慢放 · 读数对应选定角',center:[0,2.395,0],pitch:20,yaw:-12,height:6.022,span:11.58,detailFrame:{height:7.75,span:13.476,center:[0,2.467,0]}},
 {id:'KE10',lesson:'X1.2.3',also:['X1.2.2'],title:'双弹簧振子的回复力与能量分配',question:'振子通过平衡位置时，回复力和弹性势能怎样变化？',
  principle:'质量为 0.2 kg，左右弹簧的合劲度系数为 k。忽略阻力，位移 x = A cos φ，F = −kx。弹性势能为 kx²/2，机械能为 kA²/2，两者相减得到动能。取右侧端点为相位零点。读数按选定相位计算，动画慢放。',
  steps:['将相位调到 0°，比较端点的力和势能。','移到 90°，观察势能轨道和动能柱。','保持劲度系数，将振幅加倍，比较总能量。'],
  ranges:[['phase','选定相位',0,360,5,45,'°'],['A','振幅',3,18,1,12,'cm'],['k','合劲度系数',8,32,2,20,'N/m']],
  choices:[['run','观察方式',[[0,'定相位'],[1,'慢放振动']],0]],
  read(s){const q=oscillator(s);return [['回复力',fix(q.F,3),'N'],['弹性势能',fix(q.U*1000,2),'mJ'],['动能',fix(q.K*1000,2),'mJ'],['机械能',fix(q.total*1000,2),'mJ']]},
  draw:springEnergy,animate:true,hint:'点击滑块切换振动 · 横拖滑块定位置 · 数值按选定相位计算',center:[0,2.328,0],height:6.062,span:11.689,pitch:13,yaw:-9,detailFrame:{span:13.547,height:7.825,center:[0,2.467,0]}}
])
