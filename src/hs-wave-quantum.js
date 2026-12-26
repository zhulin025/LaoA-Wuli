import {blue,ink,sub,red,aqua,clamp,F,repeat,G,R,E,C,T,P,L,grad,metal,silver,dark,base,drag,tag,shadow,range,select,button,replay,scene,graph,
 dash,purple,round,point,label,card,arrow,curve,timed} from './hs-wave-kit.js'

// Photon energies in eV; the input frequency unit is 10¹⁴ Hz.
const h=.41356677
const targets={Cs:['铯',2.0],K:['钾',2.3],Zn:['锌',4.3]}
export function photo(s){
 const [metal,work]=targets[s.material]
 const photon=h*s.freq, threshold=work/h
 const emits=s.intensity>0&&photon>work
 const max=emits?photon-work:0
 const passes=emits&&max>s.retard
 return {metal,work,photon,threshold,emits,max,passes,
  status:!s.intensity?'未照射':!emits?'未逸出':passes?'到达阳极':'被反压遏止'}
}
function photonColor(f){
 return f<=4.8?'#ed4d3b':f<5.2?'#e69d16':f<5.9?'#21ab62':f<6.9?'#287cd9':purple
}
function photoBench(s,view){
 const a=photo(s)
 if(view==='能量图'){
  const x=f=>156+f*39,y=k=>343-k*52
  return graph(156,83,585,260,15,5,'ν / 10¹⁴ Hz','最大初动能 / eV',5,5)+
   L(x(a.threshold),343,x(15),y(15*h-a.work),blue,3)+
   L(x(a.threshold),343,x(a.threshold),303,sub,1.6,dash)+label(x(a.threshold),293,'极限频率',sub,16)+
   (a.emits?point(x(s.freq),y(a.max),red):tag(314,117,171,a.status,red))
 }
 const color=photonColor(s.freq)
 const blockedLength=432*a.max/(s.retard||1)
 const n=s.intensity
 return shadow(444,404,362,17)+
  P('M135 201 H78 V351 H820 V201 H725','none','#50687c',5)+
  R(125,107,635,179,89,'#dff3fc9f','#7fa0bc',2)+R(132,113,621,167,83,'none','#ffffffdc',5)+
  R(179,133,553,20,10,'#ffffff7d')+
  R(200,127,28,140,7,metal,'#62788d')+R(220,130,8,134,3,dark)+R(138,192,63,17,3,metal)+
  R(660,127,22,140,7,silver,'#617280')+R(676,192,72,17,3,metal)+
  label(208,90,'阴极 K · '+a.metal,ink)+label(675,90,'阳极 A',ink)+
  G(414,79,R(-15,-25,136,48,12,dark)+R(-20,-26,24,50,3,metal)+R(-26,-18,12,35,3,n?color:sub)+R(17,-20,91,9,4,'#ffffff4d'),'rotate(-24)')+
  repeat(n,i=>{
   const rise=(i-(n-1)/2)*11
   return arrow(396,87+rise,230,171+rise,color,2.6)
  })+
  (a.emits?repeat(n,i=>{
   const y=177+i*15
   if(!a.passes){
    const x=228+blockedLength
    return P('M228 '+y+' Q'+(228+2*blockedLength)+' '+(y+6)+' 228 '+(y+12),'none',blue,1.6)+
      C(x,y+6,4,blue)+arrow(231+blockedLength*.35,y+11,229,y+12,blue,1.8)
   }
   return arrow(230,y,657,y,blue,1.6)+C(275+(i*101)%327,y,4.5,blue,'#fff',1.2)
  }):'')+
  R(239,321,212,60,12,base,'#839bab')+R(247,329,196,44,8,'#22374a')+
  label(345,358,'反压  '+F(s.retard,1)+' V','#b3ecff',20)+label(219,357,'+',red,24)+label(471,357,'−',blue,25)+
  C(641,350,55,silver,'#6f849a')+C(641,350,48,'white')+
  label(641,330,'检流',sub,15)+C(641,355,13,a.passes?aqua:'#bdcbd6')+C(636,350,5,'#ffffff9c')+
  label(641,385,a.passes?'有':'无',ink,15)
}
const effect={
 id:'W09',lesson:'X3.4.2',title:'光电效应与遏止电压',icon:'Zap',
 question:'入射光频率低于极限频率，提高光强能使电子逸出吗？',
 steps:['选择阴极材料，把反向电压置零。低频照射时增大光强，观察检流指示。','提高频率至电子逸出，再逐渐增加反压，直到电流消失。','切换能量图，比较不同材料的极限频率和直线斜率。'],
 principle:'单光子模型中 hν > W₀ 才有具有正初动能的逸出电子，Eₖ,max = hν − W₀ = eU遏。光强影响电子数，不改变最大初动能。逸出功取示例值。图示最快电子的运动方向和电流有无，未模拟电流大小，红外与紫外以伪色表示。',
 initial:{material:'K',freq:8,intensity:3,retard:.4},views:['光电管','能量图'],
 examples:[['低频强光',{freq:4,intensity:5,retard:0}],['高频弱光',{intensity:1,retard:0}],['加反压',{retard:1.1}],['换锌阴极',{material:'Zn'}]],
 controls:s=>[select('material','阴极材料',Object.entries(targets).map(([k,[t,w]])=>[k,t+' · '+F(w)+' eV'])),
  range('freq','入射光频率',3,15,.1,'×10¹⁴ Hz',1),range('intensity','相对光强',0,5,1,'档'),range('retard','反向电压',0,4.5,.1,'V',1)],
 readouts(s){
  const a=photo(s)
  return [['光子能量',s.intensity?F(a.photon,2)+' eV':'—'],['极限频率',F(a.threshold,2)+' ×10¹⁴ Hz'],['最大初动能',a.emits?F(a.max,2)+' eV':'—'],['遏止电压',a.emits?F(a.max,2)+' V':'—'],['电子状态',a.status]]
 },
 hint:s=>photo(s).emits?'调大反向电压，区分电子已逸出和电流为零':'保持材料不变，分别调节光强和频率',
 mount:scene(photoBench)
}

const nuclides={
 carbon:['¹⁴C','¹⁴N',5730,'年'],
 iodine:['¹³¹I','¹³¹Xe',8.02,'天'],
 phosphorus:['³²P','³²S',14.3,'天']
}
export function decay(s){
 const [parent,daughter,half,unit]=nuclides[s.kind]
 const remaining=2**(-s.t)
 return {parent,daughter,half,unit,remaining,elapsed:half*s.t,count:Math.round(128*remaining)}
}
function decayBase(s){
 const a=decay(s)
 return card(44,66,379,303)+label(234,112,'β⁻ 衰变',ink,21)+
  point(119,327,blue)+label(164,333,a.parent,ink,19)+point(277,327,'#bdcbdc')+label(333,333,a.daughter,ink,19)+
  graph(503,110,317,202,6,100,'t / T½','剩余母核 / %',6,4)+
  curve(120,r=>[503+317*r,312-202*2**(-6*r)],blue,3.3)+
  repeat(5,i=>point(503+317*(i+1)/6,312-202*2**(-i-1),aqua))+
  label(229,409,'128 个图标表示一份样品',sub,16)+label(664,409,'T½ 为半衰期',sub,16)
}
function decayFront(s){
 const a=decay(s)
 const x=503+317*s.t/6,y=312-202*a.remaining
 return repeat(128,i=>{
  const left=(73*i+19)%128<a.count
  return C(76+21*(i%16),154+Math.floor(i/16)*19,7.3,left?grad('body'):'#c6d3dd',left?'#2970b6':'#afc4d4',.8)
 })+
 L(x,312,x,y,red,1.5,dash)+L(503,y,x,y,red,1.5,dash)+
 G(x,y,point(0,0,red)+C(0,0,23,'transparent'),'',drag('time'))+
 tag(662,45,267,'经过 '+round(a.elapsed,2)+' '+a.unit)
}
const halfLife={
 id:'W10',lesson:'X3.5.2',title:'放射性衰变与半衰期',icon:'Atom',
 question:'经过两个半衰期，母核还剩多少？',
 steps:['选择一种核素，拖动曲线红点至一个半衰期，观察蓝色母核的比例。','再经过同样长的时间，比较两次减少的数量。','切换核素，比较剩余比例相同时经历的实际时间。'],
 principle:'大量原子核的统计规律为 N/N₀ = (1/2)^(t/T½)。每经一个半衰期，剩余母核数再减半。图标按理论比例取整，排列和变色次序仅作示意，不能据此预言单个原子核的衰变时刻。半衰期取近似值。',
 initial:{kind:'carbon',t:1,play:false},views:['母核与衰变曲线'],
 examples:[['一个半衰期',{}],['两个半衰期',{t:2}],['碘 131',{t:3,kind:'iodine'}],['磷 32',{kind:'phosphorus',t:4}]],
 controls:s=>[select('kind','母核种类',Object.entries(nuclides).map(([k,[name]])=>[k,name])),range('t','半衰期倍数',0,6,.05,'倍',2,s.play),
  replay(s,6,'演示衰变'),button('回到初态',()=>({t:0,play:false}))],
 normalize:(s,p)=>timed(s,p,6,['kind']),
 hint:()=> '拖动红点，观察相同时间间隔内母核数的变化',
 readouts(s){
  const p=decay(s)
  return [['核素变化',p.parent+' → '+p.daughter],['半衰期',p.half+' '+p.unit],['经过时间',round(p.elapsed,2)+' '+p.unit],['剩余比例',F(p.remaining*100,2)+'%'],['衰变比例',F((1-p.remaining)*100,2)+'%']]
 },
 mount:scene(decayBase,{overlay:decayFront,end:()=>6,speed:()=>.5,move:(k,s,x,y,o,dx)=>({t:round(clamp(Math.round((o.t+dx*6/317)*20)/20,0,6)),play:false})})
}
export default [effect,halfLife]
