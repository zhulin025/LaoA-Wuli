import {blue,ink,sub,red,aqua,clamp,F,repeat,G,R,E,C,T,P,L,grad,metal,silver,dark,base,drag,tag,shadow,screw,range,select,button,scene,graph,
 rad,grid,round,point,label,card,curve,dimension} from './hs-wave-kit.js'

// A monolayer of 2 nm gives a visible, bounded footprint on the 32 cm tray.
// The estimator can access only the counted area, not this input thickness.
export function film(s){
 const volume=1/(s.drops*s.dilution)
 const radius=Math.sqrt(volume/(2e-7*Math.PI))
 const rx=radius*1.04,ry=radius/1.04, n=32/s.cell
 const cells=[]
 if(s.spread)for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const x=i*s.cell-16,y=j*s.cell-16
  if(((x+s.cell/2)/rx)**2+((y+s.cell/2)/ry)**2<=1)cells.push([x,y])
 }
 const area=cells.length*s.cell**2
 return {volume,rx,ry,cells,area,size:area?volume*1e7/area:null}
}
function tray(s,v){
 const {rx,ry,cells}=film(s)
 const marked=v==='数格估算'
 const gridLines=repeat(32/s.cell+1,i=>{
  const p=-160+i*10*s.cell,c=p%40===0?'#638cae9e':'#84a9c876'
  return L(-160,p,160,p,c,1)+L(p,-160,p,160,c,1)
 })
 const dish=G(260,223,shadow(0,176,225,24)+R(-184,-181,368,374,26,base,'#93b4d2')+
   R(-178,-178,356,356,21,'#e7f7fd','#639abe',2)+R(-170,-170,340,340,17,grad('water'))+
   R(-165,-165,330,330,14,'none','#ffffffbc',3)+
   (s.spread?E(0,0,rx*10,ry*10,'#ffdc778a','#ce9228',2):'')+
   (marked?cells.map(([x,y])=>R(x*10,y*10,s.cell*10,s.cell*10,0,'#f3aa42a8')).join(''):'')+
   gridLines+
   (s.spread?E(0,0,rx*10,ry*10,'none','#a36610',1.8):'')+
   dimension(-160,160,-188,'32 cm',sub))
 const pipette=G(591,143,R(-10,-65,20,112,6,grad('glass'),'#83a6c0',1.4)+R(-6,-38,12,83,3,'#f3c04e')+
  P('M-10 41 L-2 69 H2 L10 41','#f9cc65','#89a8bf')+
  R(-18,-100,36,47,17,grad('red'))+R(-16,-65,32,10,4,dark)+
  (s.spread?'':P('M0 77 C-25 110 25 110 0 77','#ebad30','#c2871c')))
 const cylinder=G(749,225,shadow(0,157,78,12)+R(-50,144,100,12,5,base,'#96b3c1')+
  R(-35,-154,70,298,8,grad('glass'),'#88abc4',1.6)+R(-32,-108,64,245,4,'#ffcb52a8')+
  E(0,-108,32,5,'#f5bf42','#d5a63e')+E(0,-153,35,6,'#effaff','#8bacbd',1.6)+
  R(-26,-147,7,267,3,'#ffffff8e')+
  repeat(21,i=>L(33,132-12*i,i%5?19:5,132-12*i,sub,1.3)+(i%5?'':T(45,137-12*i,F(i/20,2),16,sub,500,'start')))+
  label(0,-176,'mL'))
 return dish+pipette+cylinder+tag(588,296,173,'1 mL 约 '+s.drops+' 滴')+
  label(588,344,'油酸体积分数')+label(588,376,'1 / '+s.dilution,blue,22)+
  label(261,428,marked?'橙色方格计入面积':'浅盘俯视图',sub,17)
}
const oil={
 id:'W06',lesson:'X3.1.2',title:'用油膜法估测油酸分子的大小',icon:'Atom',
 question:'滴管滴出的是稀溶液，如何从一滴溶液算出纯油酸的体积？',
 steps:['在量筒中量取 1 mL 溶液，记录对应滴数和油酸体积分数。','向撒有细粉的水面滴一滴溶液，等酒精挥发、油膜铺开。','切换到数格估算，改变网格大小，用一滴中纯油酸的体积除以覆盖面积。'],
 principle:'把油膜近似看成紧密排列的单分子层，用 d ≈ V/S 估算分子大小。V 为一滴中的纯油酸体积。模拟油膜按 2 nm 厚度生成，格心落在膜内就计一格，近似模拟半格取舍。1 nL = 10⁻⁶ cm³，1 cm = 10⁷ nm，结果只反映数量级。',
 initial:{drops:50,dilution:300,cell:1,spread:true},views:['铺膜观察','数格估算'],
 examples:[['未滴液',{spread:false},true],['1 cm 格',{}],['2 cm 格',{cell:2}],['浓度减半',{dilution:600}]],
 controls:s=>[range('drops','1 mL 对应滴数',35,70,1,'滴'),select('dilution','油酸体积分数',[200,300,400,600].map(k=>[k,'1 / '+k])),
  select('cell','方格边长',[[1,'1 cm'],[2,'2 cm']]),button(s.spread?'清洗浅盘':'滴入一滴并铺开',s=>({spread:!s.spread}))],
 block:s=>s.spread?'':'请先滴液，待油膜铺开后再估测面积',
 hint:s=>s.spread?'切换数格估算，比较不同网格的误差':'先求一滴溶液中的纯油酸体积，再滴入浅盘',
 readouts(s){
  const p=film(s)
  return [['滴数 / 浓度',s.drops+' 滴 · 1/'+s.dilution],['纯油酸体积',F(p.volume*1e6,2)+' nL'],['计入方格',p.cells.length+' 格'],['油膜面积',s.spread?p.area+' cm²':'—'],['估测直径',s.spread?F(p.size,2)+' nm':'—']]
 },
 mount:scene(tray)
}

export function gas(s){
 const pv=4000*s.temp/300
 return {pv,pressure:pv/s.volume}
}
function molecules(x,y,width,height,n=44){
 return repeat(n,i=>{
  const X=x+width*((.39+i*.7548776662)%1)
  const Y=y+height*((.27+i*.569840291)%1)
  return C(X,Y,3.6,blue+'a5')+C(X-1,Y-1,1,'#ffffffd6')
 })
}
function gauge(x,y,value){
 return G(x,y,C(0,0,105,silver,'#58728b',2)+C(0,0,97,dark)+C(0,0,90,'#fff')+
  repeat(26,i=>G(0,0,L(0,-84,0,i%5?-78:-71,ink,i%5?1.3:2.4),'rotate('+(i*10-125)+')')+
   (i%5?'':label(56*Math.sin((i*10-125)*rad),5-56*Math.cos((i*10-125)*rad),i*10,sub,15)))+
  label(0,54,'kPa',ink)+G(0,0,P('M-4 15 L0 -77 4 15Z',red),'rotate('+(value-125)+')')+screw(0,0,8))
}
function syringe(s,v){
 const p=gas(s)
 if(v!=='密闭注射器'){
  const inverse=v==='p–1/V 图'
  const X=V=>142+610*(inverse?20/V:V/80),Y=V=>337-260*p.pv/V/240
  return graph(142,77,610,260,inverse?50:80,240,inverse?'1/V  /  L⁻¹':'V / mL','p / kPa',inverse?5:8,6)+
   (inverse?L(142,337,X(20),Y(20),blue,3):curve(100,r=>[X(20+60*r),Y(20+60*r)],blue,3))+
   point(X(s.volume),Y(s.volume),red)
 }
 const x=132+s.volume*6
 const hose='M89 256 H68 Q49 256 49 234 V86 Q49 55 80 55 H565 Q617 55 617 93 V130 H630'
 return shadow(424,338,423,21)+P(hose,'none','#345367',13)+P(hose,'none','#7694a8',5)+
  R(75,232,58,49,6,metal,'#6c8193')+R(84,226,23,61,4,dark)+
  R(115,197,518,119,9,grad('glass'),'#83a8c5',2)+R(130,204,x-130,105,2,'#63c8ff63')+
  molecules(137,229,x-146,70)+
  R(x,234,826-x,44,4,silver,'#9ab0bc')+R(625,179,13,156,6,base,'#63839b')+
  R(x,203,18,106,5,dark)+R(x+19,204,10,104,3,metal)+
  repeat(81,i=>L(132+i*6,198,132+i*6,i%10?i%5?207:215:224,ink,1.4)+
   (i%10?'':label(132+i*6,187,i,ink,15)))+label(107,187,'mL',sub,16)+
  L(127,303,614,303,'#ffffffe0',4)+
  G(826,256,R(-9,-64,18,128,7,grad('body'))+R(-26,-71,53,142,4,'transparent'),'',drag('handle'))+
  gauge(725,128,p.pressure)+tag(361,121,203,'气体温度  '+s.temp+' K',s.temp===300?blue:red)+
  dimension(132,x,383,s.volume+' mL',blue)
}
const isothermal={
 id:'W07',lesson:'X3.2.2',title:'探究气体等温变化的规律',icon:'Thermometer',
 question:'一定质量的气体，压强和体积的关系怎样用直线表示？',
 steps:['注射器中封闭一定质量的空气，初始温度为 300 K。','水平拖动活塞，等温时记录不同体积下的绝对压强。','比较 p–V 与 p–1/V 图，观察哪些点连成过原点的直线。'],
 principle:'理想气体模型中，质量和温度不变时 pV = 常量。绝对压强 p 与体积倒数成正比。初态为 40 mL、100 kPa、300 K，忽略软管容积、漏气和活塞摩擦。温度偏离时先恢复至 300 K 再比较。',
 initial:{volume:40,temp:300},views:['密闭注射器','p–V 图','p–1/V 图'],
 examples:[['初始状态',{}],['体积减半',{volume:20}],['体积加倍',{volume:80}],['气体偏热',{temp:330,volume:24},true]],
 controls:s=>[range('volume','气体体积',20,80,1,'mL'),range('temp','气体温度',270,330,5,'K'),button('恢复到 300 K',()=>({temp:300}),s.temp===300)],
 block:s=>s.temp===300?'':'温度已偏离 300 K，不能记入这组等温数据',
 hint:s=>s.temp===300?'拖动蓝色活塞柄改变气体体积，观察绝对压强':'恢复到初始温度后再比较压强与体积',
 readouts(s){
  const p=gas(s)
  return [['体积',s.volume+' mL'],['温度',s.temp+' K'],['压强',F(p.pressure,1)+' kPa'],['体积倒数',F(1000/s.volume,2)+' L⁻¹'],['pV',F(p.pv/1000,2)+' J']]
 },
 mount:scene(syringe,{move:(k,s,x,y,o,dx)=>({volume:clamp(Math.round(o.volume+dx/6),20,80)})})
}

// A closed monatomic ideal gas with nR = 1 J/K, initially 100 kPa, 3 L, 300 K.
// W is work done on the gas. 1 kPa·L = 1 J.
export function thermo(s,fraction=1){
 const fixed=s.mode==='fixed',thermal=s.mode==='isothermal'
 const V=fixed?3:3+(s.vol-3)*fraction
 const T=fixed?300+(s.temp-300)*fraction:thermal?300:s.mode==='isobaric'?100*V:300*(3/V)**(2/3)
 const p=T/V,u=1.5*(T-300)
 const w=fixed?0:thermal?-300*Math.log(V/3):s.mode==='isobaric'?-100*(V-3):u
 return {V,T,p,u,w,q:u-w}
}
const processes=[['isobaric','等压'],['fixed','等容'],['isothermal','等温'],['insulated','绝热']]
function energyBar(y,k,value,c){
 const d=value*.38
 return label(482,y+6,k,c,20)+L(523,y,812,y,grid,1.5)+L(654,y-14,654,y+14,sub,1.3)+
  R(654+Math.min(0,d),y-9,Math.abs(d),18,6,c)+
  T(807,y-17,(round(value)>0?'+':'')+round(value,1)+' J',17,c,600,'end')
}
function gasChamber(s,v){
 const {V,T:temp,p,u,w,q}=thermo(s)
 if(v==='过程图'){
  return graph(154,74,570,268,5,240,'V / L','p / kPa',5,6)+
   curve(60,t=>{const a=thermo(s,t);return [154+114*a.V,342-a.p*268/240]})+
   point(496,342-100*268/240,sub)+label(498,342-100*268/240+29,'初态')+
   point(154+114*V,342-p*268/240,red)
 }
 const y=338-V*46, c=temp>300?red:temp<300?blue:aqua
 const insulated=s.mode==='insulated'
 return shadow(245,382,186,21)+R(92,363,294,20,7,dark)+R(83,346,312,22,6,base,'#60798f')+
  R(125,58,230,290,5,grad('glass'),'#8eafc4')+
  R(138,y,204,338-y,1,c+'27')+molecules(147,y+11,186,316-y)+
  R(229,47,22,y-47,4,metal)+
  G(0,0,R(190,40,100,18,4,silver,'#6e879b')+R(136,y-24,208,24,4,dark)+R(136,y-22,208,12,4,base),
    '',s.mode==='fixed'?'':drag('piston','ns-resize'))+
  L(147,68,147,331,'#ffffffb5',6)+
  (insulated?R(109,61,23,286,4,grad('wood'))+R(348,61,23,286,4,grad('wood')):'')+
  (s.mode==='fixed'?R(104,y-25,57,15,4,metal)+R(316,y-25,57,15,4,metal):'')+
  tag(240,(y+338)/2,132,F(temp,1)+' K',c)+label(238,415,F(V,2)+' L',ink)+
  card(433,37,422,352)+label(644,78,'ΔU  =  Q  +  W',ink,24)+
  energyBar(145,'Q',q,red)+energyBar(215,'W',w,blue)+L(463,250,827,250,grid,2)+energyBar(295,'ΔU',u,aqua)+
  label(540,357,'能量流出',sub,16)+label(754,357,'能量流入',sub,16)
}
const thermodynamics={
 id:'W08',lesson:'X3.3.2',title:'热力学第一定律',icon:'Thermometer',
 question:'气体吸热时，内能一定增加吗？',
 steps:['从 300 K、3 L、100 kPa 出发，先做等容加热，观察热量与内能的变化。','改为等温膨胀，比较气体吸收的热量与对外做的功。','改为绝热压缩，解释温度为何升高。'],
 principle:'以气体为系统，ΔU = Q + W。吸热 Q 为正，外界对气体做功 W 为正。取定量单原子理想气体 nR = 1 J/K，ΔU = 1.5 nR ΔT。各过程从同一初态缓慢进行，绝热过程可逆。',
 initial:{mode:'isobaric',vol:4,temp:400},views:['能量收支','过程图'],
 examples:[['等容加热',{mode:'fixed'}],['等压膨胀',{}],['等温吸热',{mode:'isothermal'}],['绝热压缩',{mode:'insulated',vol:2}]],
 controls:s=>[select('mode','变化过程',processes),s.mode==='fixed'?range('temp','末温度',200,450,5,'K'):range('vol','末体积',2,4.5,.1,'L',1),button('回到初态',()=>({vol:3,temp:300}))],
 hint:s=>s.mode==='fixed'?'等容时活塞锁定，调节末温度观察热量':'上下拖动活塞。向右的色条为正，向左为负',
 readouts(s){
  const a=thermo(s)
  return [['过程',processes.find(([key])=>key===s.mode)[1]],['末态体积 / 温度',round(a.V,1)+' L · '+F(a.T,1)+' K'],['热量 Q',round(a.q,1)+' J'],['外界做功 W',round(a.w,1)+' J'],['内能变化',round(a.u,1)+' J']]
 },
 mount:scene(gasChamber,{move:(k,s,x,y,o,dx,dy)=>({vol:clamp(round(o.vol-dy/46,1),2,4.5)})})
}
export default [oil,isothermal,thermodynamics]
