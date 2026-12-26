import {C,R,L,T,G,P,tag,blue,sub,ink,red,aqua,metal,select,toggle,repeat,scene} from './measure-tools.js'

// Rounded classroom examples in MeV per nucleon. Connecting segments are
// visual guides, not interpolation for the binding energy of other nuclides.
const nuclei=[
 ['氘','²H',2,1,1.11],['氦','⁴He',4,2,7.07],['碳','¹²C',12,6,7.68],
 ['氧','¹⁶O',16,8,7.98],['铁','⁵⁶Fe',56,26,8.79],['铅','²⁰⁸Pb',208,82,7.87]
]
export function nuclide(s){
 const [name,symbol,mass,z,energy]=nuclei[s.kind]
 return {name,symbol,mass,z,n:mass-z,energy}
}
function balls(s){
 const {name,symbol,mass,z}=nuclide(s)
 const r=Math.min(36,107/Math.sqrt(mass))
 const order=Array.from({length:mass},(_,i)=>i).sort((a,b)=>Math.sin(a*7)-Math.sin(b*7))
 const cluster=order.map(i=>{
   const angle=i*2.39996
   const radius=1.96*r*Math.sqrt(i+.16)
   const x=radius*Math.cos(angle),y=radius*Math.sin(angle)
   const proton=Math.floor((i+1)*z/mass)>Math.floor(i*z/mass)
   return G(x,y,C(1,2,r*1.1,'#29446224')+C(0,0,r,proton?red:blue,'#ffffffaa',1)+C(-r*.24,-r*.36,r*.55,'#ffffff44')+
     (r>=18?T(0,6,proton?'p':'n',18,'white',600):''))
 }).join('')
 return tag(176,46,222,name+' · '+symbol,ink)+C(176,219,144,'#ffffffb8','#cedceb')+G(176,219,cluster)+
  C(88,396,7,red)+T(128,403,'质子',18)+C(210,396,7,blue)+T(250,403,'中子',18)
}
function plot(s){
 const x=i=>420+i*79,y=e=>353-30*e
 const lines=repeat(6,i=>L(401,y(2*i),845,y(2*i),'#c6d8ea',1.2)+T(385,y(2*i)+6,i*2,16,sub))
 return balls(s)+T(609,28,'平均每个核子的结合能 / MeV',19,ink,600)+lines+
    P('M'+nuclei.map((v,i)=>x(i)+' '+y(v[4])).join('L'),'none','#8ba8c9',2,'stroke-dasharray="6 5"')+
    nuclei.map((v,i)=>{
     const active=s.kind===i,X=x(i),Y=y(v[4])
     return T(X,386,v[1],20,active?blue:sub,600)+C(X,Y,active?11:6,active?red:blue,'white',2)+
       T(X,Y-20,v[4],17,active?red:sub,600)
    }).join('')+T(620,424,'按质量数排序的样本，横轴等间距示意',15,sub)
}
const binding={
 id:'A04',lab:'A04',lesson:'X3.5.3',icon:'Atom',title:'原子核与比结合能',
 question:'为什么比较原子核的结合紧密程度时，要把结合能除以核子数？',
 steps:['依次选择氘、氦和铁，观察质子数与中子数如何变化。','比较铁与铅，判断总结合能较大的原子核是否也有较大的比结合能。','观察图上轻核和重核向中等质量区域变化时，比结合能总体怎样变化。'],
 principle:'质量数是质子数与中子数之和。把核子完全分开需要的能量称为结合能。比结合能是结合能除以质量数。总核子数守恒时，产物总结合能增大可伴随能量释放。图中仅列举六个近似样本，连接线不代表其他核素的实测值。球团只示意组成。',
 initial:{kind:4},views:['核子组成'],
 examples:[['轻核',{kind:1}],['铁核',{kind:4}],['重核',{kind:5}]],
 controls:()=>[select('kind','核素',nuclei.map(([name,symbol],i)=>[i,name+' · '+symbol]))],
 readouts(s){
  const {mass,z,n,energy}=nuclide(s)
  return [['质量数',mass],['质子数',z],['中子数',n],['结合能约',(energy*mass).toFixed(1)+' MeV'],['比结合能约',energy.toFixed(2)+' MeV']]
 },
 hint:()=> '选择不同核素，对照总结合能与比结合能',mount:scene(plot)
}

export const family=[['质子',['u','u','d'],1],['中子',['u','d','d'],0],['电子',['e'], -1]]
const charges={u:2,d:-1,e:-3}
function particles(s){
 const [name,parts]=family[s.particle],single=parts.length===1
 const charge=n=>n>0?'+2/3':n===-3?'−1':'−1/3'
 const cluster=parts.map((k,i)=>{
   const [x,y]=single?[0,0]:[[0,-71],[-71,51],[71,51]][i]
   const color=k==='u'?red:k==='e'?aqua:blue
   return G(x,y,C(0,0,59,color,'white',3)+C(-15,-22,28,'#ffffff31')+T(0,s.labels?0:11,k,35,'white',700)+(s.labels?T(0,30,charge(charges[k])+' e',18,'white',600):''))
 }).join('')
 return tag(257,39,237,name+' · '+(single?'轻子':'重子'))+
  (single?'':C(257,225,158,'#d3e9fc89','#9cc5fa',1.8))+
  G(257,225,cluster)+R(473,80,374,276,24,'#ffffffdb','#c7d9ed')+
  T(660,129,'电荷量合计',22,ink,600)+
  T(660,201,parts.map(k=>charge(charges[k])+' e').join('   '),25,blue,600)+
  L(506,239,815,239,'#cedbea')+T(660,300,single?'电子没有已知内部结构':'仅示意三个价夸克',20,sub)
}
const familyTask={
 id:'A05',lab:'A05',lesson:'X3.5.5',title:'从夸克到核子',icon:'Atom',
 question:'中子不带净电荷，它的组成粒子也都不带电吗？',
 steps:['选质子，观察两个上夸克和一个下夸克的电荷。','换成中子，求三个价夸克的电荷代数和。','换成电子，区分轻子与由夸克组成的强子。'],
 principle:'上夸克带 +2e/3，下夸克带 −e/3。质子和中子的价夸克组成都给出整数倍的元电荷。电子属于轻子。颜色只区分粒子种类，不表示色荷。模型省略胶子与海夸克，位置和大小均为示意。',
 initial:{particle:1,labels:true},views:['粒子模型'],
 controls:()=>[select('particle','观察对象',family.map(([name],i)=>[i,name])),toggle('labels','标出电荷')],
 examples:[['质子',{particle:0}],['中子',{particle:1}],['电子',{particle:2}]],
 readouts(s){
  const [name,parts,q]=family[s.particle]
  return [['粒子',name],['类别',parts.length===1?'轻子':'重子'],['价夸克',parts.length===1?'无':parts.join('')],['净电荷',['−e','0','+e'][q+1]]]
 },
 hint:()=> '用元电荷 e 为单位，把图中的电荷量相加',mount:scene(particles)
}
export default [binding,familyTask]
