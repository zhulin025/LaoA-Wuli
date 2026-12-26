import {scene,range,select,replay,toggle,R,T,L,P,C,G,repeat,drag,blue,red,sub,ink,aqua,F,clamp,grad} from './measure-tools.js'

// Distances in fm, energies in MeV. k e² ≈ 1.44 MeV·fm. The incident
// direction is +x; b is the y-coordinate of the incoming asymptote.
export function rutherford(s){
 const a=1.44*s.z/s.energy, b=s.b, d=Math.hypot(a,b)
 return {a,d,angle:2*Math.atan2(a,b)*180/Math.PI,closest:a+d}
}
export function pathPoint(s,h){
 const {a,d}=rutherford(s),b=s.b
 // Rotate the repulsive Kepler hyperbola into the laboratory frame.
 return {x:-a+(-a*a*Math.cosh(h)+b*b*Math.sinh(h))/d,
         y:b+a*b*Math.exp(h)/d}
}
const cx=336,cy=249,scale=1.86
const screen=(s,h)=>{
 const p=pathPoint(s,h)
 return [cx+scale*p.x,cy-scale*p.y]
}
export function bounds(s){
 return [-1,1].map(sign=>{
   let lo=0,hi=6
   for(let k=0;k<26;k++){
     const h=(lo+hi)/2,[x,y]=screen(s,h*sign)
     if(x<45||x>628||y<37||y>402)hi=h
     else lo=h
   }
   return lo*sign
 })
}
// Time of flight from closest approach in units of fm / incident speed.
export function parameter(s){
 const {a,d}=rutherford(s),time=h=>d*Math.sinh(h)+a*h
 let [lo,hi]=bounds(s)
 const target=time(lo)*(1-s.t)+time(hi)*s.t
 for(let k=0;k<22;k++){
   const mid=(lo+hi)/2
   if(time(mid)<target)lo=mid
   else hi=mid
 }
 return (lo+hi)/2
}
function curve(s,finish){
 const [lo,hi]=bounds(s)
 const h=finish??hi
 return repeat(141,i=>{
   const [x,y]=screen(s,lo+(h-lo)*i/140)
   return (i?'L':'M')+F(x,2)+' '+F(y,2)
 })
}
const dash='stroke-dasharray="7 7"'
const nuclei={47:'银',79:'金',82:'铅'}
function draw(s){
 const {angle,closest}=rutherford(s),y=cy-s.b*scale
 const [px,py]=screen(s,0)
 let o=R(21,16,628,404,20,'#ffffff85','#cbdeed')
 o+=repeat(17,i=>L(cx+(i-8)*20*scale,28,cx+(i-8)*20*scale,406,'#deeaf5'))
 o+=repeat(10,i=>L(33,cy+(i-5)*20*scale,637,cy+(i-5)*20*scale,'#deeaf5'))
 o+=L(39,cy,628,cy,sub,1.4,dash)+L(42,y,621,y,blue,1.5,dash)
 if(s.b>0)o+=L(124,y,124,cy,blue,2)+L(119,y,129,y,blue,2)+L(119,cy,129,cy,blue,2)+T(138,(y+cy)/2+5,'b',18,blue,600)
 o+=G(59,y,C(0,0,18,'#e4f2ff',blue,1.6)+P('M-7 -5L7 0L-7 5Z',blue)+C(0,0,24,'transparent'),'',drag('aim','ns-resize'))
 if(s.compare){
  for(const b of [0,12,30,65])if(b!==s.b)o+=P(curve({...s,b}),'none','#9eafc8',1.8,dash)
 }
 o+=P(curve(s),'none','#8ac2f4',3)+L(cx,cy,px,py,aqua,2,dash)+C(px,py,5,aqua,'white',1.5)
 o+=C(cx,cy,26,'#f582461c')+C(cx,cy,16,grad('red'),'#bc4926',1.5)+T(cx,cy+7,'+',21,'white',700)
 o+=T(cx,cy+49,nuclei[s.z]+'核  +'+s.z+'e',18,ink,600)+L(54,380,54+20*scale,380,sub,3)+T(76,402,'20 fm',15,sub)
 o+=R(669,43,212,350,22,'#ffffffc9','#c8daeb')
 o+=T(775,84,'散射角 θ',19,sub,600)+T(775,127,F(angle)+'°',33,blue,700)
 const a=angle*Math.PI/180
 o+=L(704,240,846,240,sub,2,dash)+P('M836 235L846 240L836 245Z',sub)
 o+=P(repeat(41,i=>(i?'L':'M')+(775+39*Math.cos(a*i/40))+' '+(240-39*Math.sin(a*i/40))),'none',red,2.4)
 o+=G(775,240,L(0,0,70,0,blue,3)+P('M58 -6L72 0L58 6Z',blue),'rotate('+(-angle)+')')+C(775,240,4,ink)
 return o+T(775,304,'最近距离',18,sub,600)+T(775,348,F(closest,2)+' fm',25,aqua,650)
}
function overlay(s){
 const h=parameter(s),[x,y]=screen(s,h)
 return G(0,0,P(curve(s,h),'none',blue,3.4)+G(x,y,C(0,0,15,'#207cf522')+C(0,0,9,grad('body'),'white',2)+T(0,5,'α',13,'white',700)),'','pointer-events="none"')
}
const scattering={
 id:'A03',lab:'A03',lesson:'X3.4.3',icon:'Orbit',title:'α 粒子散射',
 question:'保持初速度不变，怎样才能让 α 粒子发生大角度偏转？',
 steps:['选金核，保持入射动能 5 MeV，从较大的瞄准距离开始发射。','向下拖动蓝色箭头，逐步减小瞄准距离，比较散射角和最近距离。','设为正碰，再对比相同非零瞄准距离下银核和金核的散射角。'],
 principle:'瞄准距离 b 是原子核到入射渐近线的距离。把原子核近似为静止的点电荷，忽略电子屏蔽、核反冲、强相互作用和多重散射。经典库仑斥力给出双曲线轨迹，令 a = k(2e)(Ze)/(2E)，则 θ = 2 arctan(a/b)，正碰时原路返回。少数大角度散射表明正电荷集中在很小的原子核中。符号大小为示意，长度单位 1 fm = 10⁻¹⁵ m。各次飞行均慢放到约 5 秒。',
 initial:{b:30,z:79,energy:5,t:0,play:false,compare:false},
 views:['散射轨迹'],
 controls:s=>[replay(s,1,'发射 α 粒子'),range('b','瞄准距离',0,75,1,'fm'),select('z','靶原子核',[[47,'银核  +47e'],[79,'金核  +79e'],[82,'铅核  +82e']]),range('energy','入射动能',4,8,.5,'MeV',1),toggle('compare','对比多条轨迹')],
 normalize(s,p){return !('t' in p)&&['b','z','energy'].some(k=>k in p)?{...s,t:0,play:false}:s},
 readouts(s){
  const a=rutherford(s)
  return [['靶核',nuclei[s.z]+'核'],['入射动能',F(s.energy)+' MeV'],['瞄准距离',s.b+' fm'],['散射角',F(a.angle)+'°'],['最近距离',F(a.closest,2)+' fm']]
 },
 hint:s=>s.b===0?'正碰时粒子先减速至静止，再沿原路返回':'上下拖动左侧箭头，虚线表示入射渐近线',
 examples:[['远离金核',{b:65}],['掠过金核',{b:10}],['正碰返回',{b:0}],['对比多条轨迹',{compare:true,b:20}]],
 mount:scene(draw,{overlay,end:()=>1,speed:()=>.2,move:(k,s,x,y)=>({b:clamp(Math.round((cy-y)/scale),0,75)})})
}
export default [scattering]
