import {bounds,parameter,pathPoint,rutherford} from './atom.js'
import {nuclide,family} from './nuclei.js'

const navy='#253e59',red='#c73729',blue='#136dec',tau=2*Math.PI
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const glass=(color,opacity)=>({color,opacity,roughness:.16,metalness:.08})

// Packing sites of a face-centred cubic lattice. The number of occupied
// sites is the mass number, never a statistical approximation.
const sites=[]
for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++)for(let l=-5;l<=5;l++)
 if((i+j+l)%2===0)sites.push([i,j,l])
sites.sort((p,q)=>Math.hypot(...p)-Math.hypot(...q))
function cluster(k,count,z,x,y,scale,fn,gold=false){
 for(const [i,[X,Y,Z,r]] of lattice(count,scale).entries()){
   const proton=Math.floor((i+1)*z/count)>Math.floor(i*z/count)
   const particle=k.ball(x+X,y+Y,Z,r,proton?(gold?k.gold:k.red):(gold?k.steel:k.blue))
   if(fn)k.hot(particle,fn,'pointer')
 }
}
function stage(k,x,r,c){
 k.shadow(x,-.135,0,r*3.32,r*2.58,.24)
 k.cyl(x,.022,0,r,.152,k.ink)
 k.cyl(x,.13,0,r*.97,.073,k.steel)
 k.cyl(x,.184,0,r*.83,.06,'#e2edf8')
 k.ring(x,.218,0,r*.72,.018,c,'y')
 k.shadow(x,.234,0,r*1.75,r*1.65,.22)
}
function binding(k,s){
 const {symbol,z,mass,n,energy}=nuclide(s),cx=-2.19
 const next=(a,x,y,click)=>click?{kind:(a.kind+1)%6}:null
 stage(k,cx,1.77,blue)
 cluster(k,mass,z,cx,2.346,1.64,next)
 k.label(cx,4.62,0,symbol+'    '+z+' 质子   '+n+' 中子',.255,navy,true)
 const h=4.38/10
 for(let i=0;i<6;i++){
   const e=nuclide({kind:i}),x=.035+i*.82,height=e.energy*h
   const active=i===s.kind,color=active?k.gold:glass('#2783da',.63)
   const set=(a,dx,dy,clicked)=>clicked?{kind:i}:null
   k.shadow(x,-.098,0,1.12,1.55,.3)
   k.box(x,.083,0,.76,.2,.99,k.ink,.043)
   k.hot(k.box(x,.19+height/2,0,.56,height,.69,color,.061),set,'pointer')
   k.hot(k.label(x,-.224,.48,e.symbol,.2,active?red:navy,true),set,'pointer')
   if(active&&!k.hidden)k.label(x,.491+height,0,energy.toFixed(2),.212,red,true)
 }
 k.label(2.03,4.971,0,'比结合能  /  MeV',.212,navy,true)
}
function quarks(k,s){
 const [name,parts]=family[s.particle]
 const at=[[-.3,3.634,.38],[-1.14,1.737,-.51],[1.059,1.953,.255]]
 const lone=parts.length===1
 const change=(a,x,y,clicked)=>clicked?{particle:(a.particle+1)%3}:null
 stage(k,0,1.946,lone?'#018478':blue)
 if(!lone){
   k.ball(0,2.63,0,2.13,glass('#95cfff',.118))
   for(let i=0;i<3;i++)k.rod(at[i],at[(i+1)%3],.024,'#9eafce')
 }
 for(const [i,q] of parts.entries()){
   const [x,y,z]=lone?[0,2.572,0]:at[i]
   const c=q==='u'?k.red:q==='d'?k.blue:'#03988c'
   k.hot(k.ball(x,y,z,lone?1.24:.715,c),change,'pointer')
   const label=q+(s.labels?'    '+({u:'+2e/3',d:'−e/3',e:'−e'})[q]:'')
   k.hot(k.label(x,y,z+(lone?1.26:.73),label,.236,navy,true),change,'pointer')
 }
 k.label(0,5.21,0,name+(lone?' · 轻子':' · 价夸克组成'),.252,navy,true)
}
function scattering(k,s){
 const scale=.0229,cy=2.201,beamY=cy+s.b*scale
 const pos=(a,h)=>{const p=pathPoint(a,h);return [p.x*scale,cy+p.y*scale,0]}
 const curve=(a,to)=>{
   const [lo,hi]=bounds(a)
   return seq(85,i=>pos(a,lo+((to??hi)-lo)*i/84))
 }
 const aim=(a,dx,dy)=>({b:Math.min(75,Math.max(0,Math.round(a.b+dy/scale)))})
 const fire=(a,x,y,click)=>click?{play:!a.play,t:a.t>=1?0:a.t}:null
 // Two intersecting planes for the chamber and the scattering plane.
 k.shadow(0,-.19,0,10.25,3.01)
 k.box(0,-.032,0,9.85,.253,1.687,k.ink,.125)
 k.box(0,.108,0,9.71,.075,1.634,k.steel,.03)
 k.cyl(-4.595,2.272,0,.072,4.362,k.steel)
 k.hot(k.cyl(-4.29,beamY,0,.302,1.007,k.blue,'x'),aim,'ns-resize')
 k.hot(k.cyl(-3.815,beamY,0,.24,.29,k.ink,'x'),aim,'ns-resize')
 for(let i=0;i<3;i++)k.cyl(-4.27-.14*i,beamY,0,.306,.043,k.steel,'x')
 k.hot(k.arrow([-3.71,beamY,0],[-3.091,beamY,0],k.blue,.029),aim,'ns-resize')
 k.line([[-3.7,beamY,0],[3.53,beamY,0]],'#8798aa',.068)
 k.line([[-3.634,cy,0],[3.637,cy,0]],'#a8bdcf',.086)
 if(s.compare)for(const b of [0,10,20,40,65])k.line(curve({...s,b}),'#76b2dc',.092)
 const h=parameter(s),p=pos(s,h)
 k.line(curve(s),'#e88b37',.071)
 k.line(curve(s,h),blue)
 const r=.18+.074*(s.z/79)
 const core=k.ball(0,cy,0,r,s.z===79?k.gold:k.steel)
 k.hot(core,fire,'pointer')
 for(const rad of [.535,.897,1.295])k.ring(0,cy,0,rad,.009,glass('#e8a34c',.45))
 k.label(0,cy-.53,.21,'+'+s.z+'e',.222,navy,true)
 k.hot(k.ball(...p,.124,k.blue),fire,'pointer')
 k.ball(...p,.211,glass('#38a3ff',.17))
 k.label(p[0],p[1]+.265,.28,'α',.215,blue)
 if(!k.hidden)k.label(2.65,4.61,.16,'θ = '+rutherford(s).angle.toFixed(1)+'°',.231,navy,true)
}
// The two clouds classify nucleons by charge. Interpolate each occupied
// lattice site to its destination so the collapsed view forms one nucleus.
function lattice(count,scale){
 const pts=sites.slice(0,count)
 const c=[0,1,2].map(d=>pts.reduce((n,p)=>n+p[d],0)/count)
 const R=Math.max(...pts.map(p=>Math.hypot(...p.map((x,i)=>x-c[i]))))
 const step=scale/(R+.66)
 return pts.map(p=>[...p.map((v,i)=>(v-c[i])*step),step*.697])
}
function constituents(k,s){
 const {symbol,z,mass,n}=nuclide(s),f=k.open
 const merged=lattice(mass,1.858)
 const next=(a,x,y,click)=>click?{kind:(a.kind+1)%6}:null
 const delta=2.376*f
 for(const sign of [-1,1]){
   const proton=sign<0,count=proton?z:n,x=delta*sign
   const group=lattice(count,1.496),color=proton?red:blue
   if(f>.39)stage(k,x,1.67*Math.min(1,(f-.39)/.51),color)
   k.part(proton?'质子':'中子',proton?'每个质子带一个单位正电荷，质子数决定元素种类。':'中子不带电，中子数等于质量数减去质子数。',[0,0,0],()=>{
     let j=0
     for(const [i,p] of merged.entries()){
       if((Math.floor((i+1)*z/mass)>Math.floor(i*z/mass))!==proton)continue
       const target=group[j++]
       const [X,Y,Z,r]=p.map((v,d)=>v+(target[d]-v)*f)
       k.hot(k.ball(x+X,2.429+Y,Z,r,proton?k.red:k.blue),next,'pointer')
     }
     k.label(x,4.59,0,(proton?'质子':'中子')+'  ×  '+count,.252,color,true)
   })
 }
 if(f<.61)stage(k,0,1.98*Math.min(1,(.61-f)/.48),navy)
 k.label(0,2.457,0,symbol,.33,navy,true)
 k.label(0,1.916,0,'组成示意',.194,navy,true)
}
function chamber(k,s){
 const {ink,steel,gold,cyl,box}=k,y=2.371
 const plate=({47:'银',79:'金',82:'铅'})[s.z]
 const pick=(a,x,y,click)=>click?{z:({47:79,79:82,82:47})[a.z]}:null
 k.lift('粒子源舱','用窄束 α 粒子入射，观察散射后运动方向的变化。',[-1.182,0,0],()=>{
   cyl(-2.01,y,0,.691,1.282,ink,'x')
   for(const i of [-1,1]){
     cyl(-2.01+i*.615,y,0,.736,.103,steel,'x')
     k.ring(-2.01+i*.518,y,0,.695,.033,gold,'x')
   }
   cyl(-1.371,y,0,.414,.184,ink,'x')
   k.playable(cyl(-1.273,y,0,.191,.038,gold,'x'))
   k.label(-2.028,3.557,0,'α 粒子源',.228,navy,true)
 })
 k.lift('准直孔','让接近指定方向的粒子通过，从而形成窄束。',[-.612,0,0],()=>{
   for(let j=0;j<2;j++){
     const x=-.981+j*.257
     for(const d of [-1,1]){
       box(x,y+d*.479,0,.12,.748,1.482,steel,.025)
       box(x,y,d*.426,.12,.215,.635,ink,.022)
     }
     for(let i=0;i<4;i++){
       const a=i*tau/4+Math.PI/4
       cyl(x+.068,y+.753*Math.cos(a),.753*Math.sin(a),.058,.049,gold,'x')
     }
   }
   k.label(-.846,.963,0,'准直孔',.212,navy,true)
 })
 k.lift('靶箔','点按薄箔切换材料。相同条件下，核电荷数越大，偏转角越大。',[.173,0,0],()=>{
   for(const d of [-1,1]){
     box(0,y+d*.841,0,.115,.1,1.728,ink,.031)
     box(0,y,d*.817,.115,1.694,.093,ink,.02)
   }
   const target=({47:steel,79:gold,82:{color:'#677184',metalness:.65,roughness:.34}})[s.z]
   k.hot(box(0,y,0,.012,1.61,1.596,target),pick,'pointer')
   k.label(.007,3.717,0,plate+'箔',.222,navy,true)
 })
 k.lift('荧光屏','记录散射粒子到达的位置。示意屏只画出部分角度。',[1.225,0,0],()=>{
   const pt=(a,r)=>[r*Math.cos(a),y+r*Math.sin(a),0],min=-1.028,max=1.028
   for(let i=0;i<42;i++){
     const a=min+(i+.5)*(max-min)/42
     const item=box(...pt(a,1.89),.132,.098,1.19,ink)
     item.rotation.z=a
     const face=box(...pt(a,1.803),.038,.093,1.08,'#9bedca')
     face.rotation.z=a
     if(i%2===0){
       const point=r=>[...pt(a,r).slice(0,2),.61]
       k.rod(point(1.873),point(i%6?2:2.132),.015,steel)
     }
   }
   k.label(1.985,4.53,0,'弧形荧光屏',.22,navy,true)
 })
 const pivot=.173*k.open
 const angle=rutherford(s).angle*tau/360
 const dest=[pivot+Math.cos(angle)*1.751, y+Math.sin(angle)*1.751,.01]
 k.line([[-1.29-1.182*k.open,y,0],[pivot,y,0]],blue,.06)
 k.arrow([pivot,y,0],dest,k.red,.025)
 k.ball(pivot,y,0,.083,k.red)
 const d=s.t<.5?[(-1.29-1.182*k.open)*(1-2*s.t)+2*s.t*pivot,y,0]:dest.map((v,i)=>v+(1-s.t)*2*([pivot,y,0][i]-v))
 k.playable(k.ball(...d,.081,k.gold))
 if(!k.hidden)k.label(.94,.411,.04,'θ = '+rutherford(s).angle.toFixed(1)+'°    ·    方向示意',.215,navy,true)
}
function charges(k,s){
 const [name,parts,q]=family[s.particle],lone=parts.length===1
 const cycle=(a,x,y,click)=>click?{particle:(a.particle+1)%3}:null
 const at=[[-.13,3.44,.094],[-.984,1.93,-.137],[.95,1.958,.18]]
 const origin=lone?[[0,2.634,0]]:at
 const shell=2.145
 if(!lone){
   k.ball(0,2.6,0,shell,glass('#79beff',.117*(1-k.open)))
   k.ring(0,2.6,0,shell,.012,glass('#0c93df',.32*(1-k.open)))
 }
 for(const [i,flavor] of parts.entries()){
   const up=flavor==='u',color=lone?'#00938c':up?k.red:k.blue
   const [x,y,z]=origin[i],px=lone?0:2.637*(i-1)
   const title=lone?'电子':(up?'上夸克':'下夸克')+' '+(i+1)
   const desc=lone?'电子是轻子，目前没有发现内部结构。':(up?'每个上夸克带 +2e/3 电荷。':'每个下夸克带 −e/3 电荷。')+'这里按电荷计数，未模拟分离夸克。'
   k.lift(title,desc,[px-x,2.634-y,-z],()=>{
     const r=lone?1.03:.717
     k.hot(k.ball(x,y,z,r,color),cycle,'pointer')
     k.label(x,y,z+r+.077,flavor,.341,navy,true)
     if(s.labels)k.label(x,y-1.219,z,lone?'−e':up?'+2e/3':'−e/3',.239,up?red:blue,true)
   })
 }
 if(lone){
   // Reference rings belong to the diagram only, not to the electron.
   k.part('电荷标尺','一份元电荷的大小为 e，电子带一个单位负电荷。',[0,0,0],()=>{
     k.ring(0,2.64,0,1.18+k.open*.63,.014,'#00938c')
     k.label(2.792,2.654,0,'轻子',.237,navy,true)
   })
 }else if(k.open>.8)for(const d of [-1,1])k.label(d*1.309,2.633,.139,'+',.313,navy,true)
 k.label(0,4.696,0,name+(s.labels&&!k.hidden?'   ·   净电荷 '+['−e','0','+e'][q+1]:''),.271,navy,true)
 k.label(0,.539,0,lone?'电子没有已知内部结构':'仅表示价夸克的电荷求和',.216,navy,true)
}
export default {
 A03:{draw:scattering,detail:'拆解散射装置',drawDetail:chamber,detailHint:'点按薄箔切换靶材料 · 装置和偏转方向为示意，精确轨迹见整机',detailFrame:{pitch:16,yaw:32,height:5.8,span:9.7},pitch:10,yaw:-13,center:[0,2.39,0],height:5.67,span:10.32,hint:'上下拖动发射器瞄准，点按蓝色粒子开始或暂停'},
 A04:{draw:binding,detail:'分开核子',drawDetail:constituents,detailHint:'点按球组更换核素 · 两组分别计数，仅示意核子组成',pitch:11,yaw:-9,center:[.03,2.389,0],height:6.1,span:10.87,hint:'点按能量柱切换核素，红色是质子，蓝色是中子'},
 A05:{draw:quarks,detail:'分解电荷',drawDetail:charges,detailHint:'点击粒子换对象 · 展开只为比较电荷，不代表夸克能独立存在',detailFrame:{center:[0,2.552,0],pitch:9,yaw:-11,height:5.6,span:8.94},pitch:13,yaw:-18,center:[0,2.56,0],height:5.99,span:7.2,hint:'点击粒子切换观察对象，球体大小和位置为示意'}
}
