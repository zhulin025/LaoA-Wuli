import {blue,ink,sub,aqua,red,grid,rad,dash,card,label,point,arrow,curve,repeat,scene,select,range,toggle,drag,G,C,R,L,P,F} from './hs-wave-kit.js'

const structures={
 single:['单晶','整体周期排列'],
 poly:['多晶','各晶粒内部有序'],
 glass:['非晶体','无长程周期性']
}
// A uniaxial grain has principal conductivities 1.4 and 0.6 (arbitrary
// units). The aggregate is a schematic untextured bulk, not a fit to data.
export function conductivity(s,angle=s.angle){
 const theta=(angle-s.axis)*rad
 return s.kind==='single'?1+.4*Math.cos(2*theta):1
}
const seeds=[
 [-111,-94,23],[10,-97,61],[117,-64,132],[-140,13,78],[-21,5,7],
 [125,68,46],[-92,92,165],[20,102,105]
]
const colors=['#e4f2fd','#dcf5f3','#f1e8fc','#ffeeda']
const dots=['#3489cf','#1a978b','#946ac6','#bd8030']
const atom=(x,y,c)=>C(x,y,5.2,c,'#ffffff',.8)+C(x-1.4,y-1.8,1.6,'#ffffffae')
const border=[[-177,-136],[177,-136],[177,136],[-177,136]]
// Clip each grain by the perpendicular bisectors of the seed pairs.
function grain(seed){
 let vertices=border
 for(const other of seeds){
  if(seed===other)continue
  const [x,y]=seed,[u,v]=other
  const signed=([a,b])=>(a-(x+u)/2)*(u-x)+(b-(y+v)/2)*(v-y)
  const result=[]
  for(const [i,A] of vertices.entries()){
   const B=vertices[(i+1)%vertices.length],a=signed(A),b=signed(B)
   if(a<=0)result.push(A)
   if((a<=0)!==(b<=0))result.push(A.map((z,j)=>z+(B[j]-z)*a/(a-b)))
  }
  vertices=result
 }
 return vertices
}
function inside([x,y],polygon){
 return polygon.every(([u,v],i)=>{
  const [a,b]=polygon[(i+1)%polygon.length]
  return (a-u)*(y-v)-(b-v)*(x-u)>5.3*Math.hypot(a-u,b-v)
 })
}
function lattice(seed,polygon,c){
 const [x,y,degrees]=seed,t=degrees*rad
 let svg=''
 for(let i=-13;i<=13;i++)for(let j=-16;j<=16;j++){
  const u=x+24*i*Math.cos(t)+18*j*Math.sin(t)
  const v=y-24*i*Math.sin(t)+18*j*Math.cos(t)
  if(inside([u,v],polygon))svg+=atom(u,v,c)
 }
 return svg
}
function disorder(){
 // Fixed sampling keeps the same short-range exclusion when a probe rotates.
 let seed=99241
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const sites=[]
 for(let n=0;n<3000&&sites.length<211;n++){
  const x=342*(random()-.5),y=260*(random()-.5)
  if(sites.every(([a,b])=>(a-x)**2+(b-y)**2>14**2))sites.push([x,y])
 }
 return sites.map(([x,y])=>atom(x,y,dots[0])).join('')
}
const amorphous=disorder()
const grains=seeds.map(seed=>grain(seed))
function micro(s){
 if(s.kind==='glass')return amorphous
 if(s.kind==='single')return lattice([0,0,s.axis],border,dots[0])
 return grains.map((polygon,i)=>{
  const c=i%4
  return (s.boundaries?P('M'+polygon.map(p=>p.join(' ')).join('L')+' Z',colors[c],'#91acc3',1.5):'')+
    lattice(seeds[i],polygon,s.boundaries?dots[c]:dots[0])
 }).join('')
}
function sample(s){
 return R(-181,-140,362,280,6,'#edf6fd','#94b7d1',1.4)+micro(s)
}
function polar(s){
 const theta=s.angle*rad,r=conductivity(s)*95
 const x=r*Math.cos(theta),y=-r*Math.sin(theta)
 const axis=s.axis*rad
 return G(670,224,
  [1,2,3].map(i=>C(0,0,47.5*i,'none',grid,1.4)).join('')+
  repeat(6,i=>G(0,0,L(-144,0,144,0,grid,1.4),'rotate('+(30*i)+')'))+
  L(-150,0,150,0,sub,1.1)+L(0,-150,0,150,sub,1.1)+
  label(175,6,'0°')+label(0,-159,'90°')+label(-180,6,'180°')+
  (s.kind==='single'?L(-145*Math.cos(axis),145*Math.sin(axis),145*Math.cos(axis),-145*Math.sin(axis),aqua,2,dash):'')+
  curve(180,u=>{
   const a=360*u,k=95*conductivity(s,a)
   return [k*Math.cos(a*rad),-k*Math.sin(a*rad)]
  },blue,3.4)+
  L(-x,-y,x,y,red,2.5)+C(0,0,4,ink)+
  [-1,1].map(sign=>G(x*sign,y*sign,point(0,0,red)+C(0,0,25,'transparent'),'',drag('direction','grab'))).join(''))
}
function materialStage(s,v){
 if(v==='排列对照')return Object.keys(structures).map((kind,i)=>{
  const meta=structures[kind]
  return G(161+289*i,214,card(-139,-161,278,330)+label(0,-117,meta[0],kind===s.kind?blue:ink,22)+
   G(0,0,sample({...s,kind}),'scale(.7)')+label(0,141,meta[1],sub,17))
 }).join('')
 const meta=structures[s.kind]
 return card(35,23,418,390)+label(244,59,meta[0]+' · '+meta[1],ink,20)+
  G(244,220,sample(s)+
   (s.kind==='single'?G(0,0,L(-118,0,118,0,aqua,2.5,dash),'rotate('+(-s.axis)+')'):'')+
   G(0,0,L(-122,0,122,0,'#fff',6)+arrow(-122,0,122,0,red,3.2)+C(-122,0,4,red),'rotate('+(-s.angle)+')'))+
  (s.kind==='single'?label(147,394,'晶轴  '+s.axis+'°',aqua):'')+
  label(s.kind==='single'?318:244,394,'测量方向  '+s.angle+'°',red)+
  label(672,28,'相对热导率 · 方向图',ink,20)+polar(s)+
  label(670,405,'沿红线读半径    '+F(conductivity(s),2),red)
}
const material={
 id:'A01',lab:'A01',lesson:'X3.2.4',title:'晶体与非晶体',icon:'Atom',
 question:'同一种晶体制成的材料，沿不同方向传热的能力一定相同吗？',
 steps:['在排列对照中比较三种样品，找出多晶中的晶粒边界。','选择单晶，固定晶轴，拖动方向图上的红点，对比相互垂直的两个方向。','转动晶轴，观察曲线取向。改用无择优取向的多晶，比较局部排列和宏观性质。'],
 principle:'单晶具有长程周期性，某些性质随方向而变。这里选取主热导率为 1.4、0.6 的二维例子，方向值为 1.4 cos²θ + 0.6 sin²θ，θ 相对晶轴。多晶各晶粒内部有序，无择优取向时宏观可近似各向同性。非晶体无长程周期性。两者示意曲线归一到 1，不代表实际热导率相等。微观图是二维示意，色块仅区分晶粒。',
 initial:{kind:'single',axis:30,angle:0,boundaries:true},
 views:['微观与方向图','排列对照'],
 examples:[['沿晶轴',{angle:30}],['垂直晶轴',{angle:120}],['无择优取向的多晶',{kind:'poly'}],['非晶态玻璃',{kind:'glass'}]],
 controls:s=>[
  select('kind','样品结构',Object.entries(structures).map(([k,a])=>[k,a[0]])),
  range('angle','测量方向',0,180,1,'°'),range('axis','单晶晶轴方向',0,180,5,'°',0,s.kind!=='single'),
  toggle('boundaries','多晶着色与晶界')
 ],
 hint:(s,v)=>v==='排列对照'?'切换晶界着色，辨认不同晶粒内的周期排列':'拖动方向图红点，半径表示该方向的相对热导率',
 readouts(s){
  const a=structures[s.kind]
  return [['样品',a[0]],['晶轴方向',s.kind==='single'?s.axis+'°':'—'],['测量方向',s.angle+'°'],['相对热导率',F(conductivity(s),2)],['方向特性',s.kind==='single'?'各向异性':'近似各向同性']]
 },
 mount:scene(materialStage,{move(k,s,x,y){
  if(Math.hypot(x-670,y-224)<5)return
  const a=Math.atan2(224-y,x-670)/rad
  return {angle:Math.round(a<0?a+180:a)}
 }})
}
export default [material]
