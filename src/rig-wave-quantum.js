import {photo,decay} from './hs-wave-quantum.js'
import {conductivity} from './materials.js'
import {lightClock} from './relativity.js'
import {rad,tau,step,fmt,clamp,arc,slate,white,coral,cyan,translucent,foot,title,badge} from './rig-wave-kit.js'

import {glow,spark,beam,note,bolt,fixed} from './parts-wave-kit.js'

// Infrared and UV are represented by red and violet respectively.
const sourceHue=f=>f<=4.8?'#e44c26':f<5.2?'#e59827':f<5.9?'#22b64b':f<6.9?'#167ee6':'#8153ef'
const cycleTarget=(s,dx,dy,click)=>click?{material:{Cs:'K',K:'Zn',Zn:'Cs'}[s.material]}:null
const phasePoint=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
function photons(k,s,entry,exit){
 const hue=sourceHue(s.freq)
 for(let j=0;j<s.intensity;j++){
  const z=.097*(j-(s.intensity-1)/2),a=entry(z),b=exit(z)
  beam(k,a,b,hue,.018)
  spark(k,phasePoint(a,b,(k.time*.986+.618*j+.228)%1),.038,hue)
 }
 if(s.intensity){
  spark(k,entry(0),.063,hue)
  k.ball(...exit(0),.107+.026*s.intensity,glow(hue,.17))
 }
}
// Uniform opposing field. Particles represent electrons launched at the
// maximum speed; below the stopping potential some reach the anode.
// Traversal times are rescaled, so this animation is not a current meter.
function electrons(k,s,p,place){
 if(!p.emits)return
 const ratio=Math.sqrt(Math.max(0,1-s.retard/p.max))
 const progress=t=>p.passes?t*(2-t*(1-ratio))/(1+ratio):4*t*(1-t)*p.max/s.retard
 const count=s.intensity*2
 for(let j=0;j<count;j++){
  const h=(j-(count-1)/2)*.085,z=.22*Math.sin(2.4*j+.4)
  const at=t=>place(progress(t),h,z)
  const t=(k.time*.59+j*.618034+.07)%1
  if(j%2===0)k.line([at(0),at(p.passes?1:.5)],'#5a95c5',.074)
  const v=at(t),tail=at(Math.max(0,t-.036))
  k.rod(tail,v,.029,glow('#008dd6',.363))
  spark(k,v,.057,'#0865df')
 }
}
function lamp(k,s){
 const hue=sourceHue(s.freq)
 const tip=[-1.425,3.583,0],tail=[-.31,4.556,0]
 const at=t=>phasePoint(tip,tail,t)
 const hot=o=>k.hot(o,(a,dx,dy,click)=>click?{intensity:a.intensity?0:3}:{freq:step(a.freq+dx*2.3,.1,3,15)},'ew-resize')
 hot(k.rod(at(0),at(1),.298,k.ink))
 for(const p of [.211,.301,.391,.481])hot(k.rod(at(p),at(p+.04),.321,slate))
 hot(k.rod(at(-.052),at(.121),.349,k.steel))
 hot(k.rod(at(-.065),at(-.05),.278,s.intensity?glow(hue):slate))
 hot(k.rod(at(.844),at(.916),.313,hue))
 hot(k.rod(at(1),at(1.044),.261,k.steel))
 k.cyl(.345,2.309,-1.01,.07,4.166,k.steel)
 k.box(.345,4.205,-1.01,.294,.319,.29,k.blue,.035)
 k.rod([.345,4.201,-1.01],at(.737),.073,k.steel)
 photons(k,s,z=>[-1.507,3.508,z],z=>[-3.009,2.19,z])
}
function phototube(k,s,p){
 const {cyl,box,ring,steel}=k,y=1.966
 for(const sign of [-1,1]){
  const x=-1.164+sign*2.407
  box(x,.838,0,.336,1.072,.719,slate,.055)
  box(x,.403,0,.588,.147,1.251,k.ink,.031)
  for(const z of [-.491,.491])bolt(k,x,.482,z,.081,true)
  cyl(x,y,0,.923,.318,steel,'x')
  cyl(x,y,0,.939,.177,k.ink,'x')
  cyl(x-sign*.292,y,0,.108,.283,steel,'x')
  cyl(x-sign*.232,y,0,.26,.13,white,'x')
  cyl(x+sign*.188,y,0,.421,.147,white,'x')
  cyl(x+sign*.251,y,0,.287,.119,sign>0?k.ink:k.red,'x')
  ring(x-sign*.19,y,0,.866,.034,'#609bc4','x')
  ring(x-sign*.26,y,0,.87,.015,slate,'x')
  for(let i=0;i<8;i++){
   const h=.737*Math.sin(i*tau/8),z=.737*Math.cos(i*tau/8)
   cyl(x+sign*.184,y+h,z,.057,.057,slate,'x')
  }
 }
 cyl(-1.164,y,0,.876,4.541,translucent('#80c9ef',.132),'x')
 for(const [a,r] of [[.84,.018],[1.015,.01],[-.446,.009]]){
  const h=y+.871*Math.sin(a),z=.871*Math.cos(a)
  k.rod([-3.283,h,z],[.954,h,z],r,translucent('#ffffff',.696))
 }
 const metal={Cs:k.gold,K:{color:'#a877b0',metalness:.54},Zn:'#7d9fbd'}[s.material]
 const active=k.cyl(-3.094,y,0,.648,.159,metal,'x')
 k.hot(active,cycleTarget,'pointer')
 ring(-3.172,y,0,.613,.036,steel,'x')
 ring(-3.016,y,0,.623,.028,k.gold,'x')
 cyl(.818,y,0,.603,.107,k.steel,'x')
 ring(.757,y,0,.57,.028,slate,'x')
 for(let j=0;j<4;j++)ring(.757,y,0,.124+j*.106,.009,slate,'x')
 k.label(-3.098,3.181,0,'阴极 · '+p.metal,.222,slate,true)
 k.label(.864,3.138,0,'阳极',.213,slate,true)
 electrons(k,s,p,(t,h,z)=>[-3.008+3.762*t,y+h,z])
}
function reverseVoltage(k,s,p){
 const x=3.058,z=.18
 k.box(x,1.615,z,2.351,2.491,1.579,k.ink,.13)
 k.box(x,1.608,z+.791,2.197,2.286,.093,k.steel,.062)
 k.box(x,2.175,z+.855,1.823,.736,.079,slate,.052)
 badge(k,x,2.184,z+.897,1.741,.619,'−'+s.retard.toFixed(1)+' V','#c7f7fc','#192d3e')
 const tx=x-.281,ty=1.127,tz=z+1.15
 const angle=(-135+60*s.retard)*rad
 const adjust=(o,dx,dy)=>({retard:step(o.retard+dx+dy,.1,0,4.5)})
 for(let j=0;j<19;j++){
  const a=(-135+j*15)*rad
  k.rod([tx+.441*Math.sin(a),ty+.441*Math.cos(a),z+.846],[tx+.5*Math.sin(a),ty+.5*Math.cos(a),z+.846],.013,slate)
 }
 k.hot(k.cyl(tx,ty,tz-.161,.384,.302,k.blue,'z'),adjust,'ew-resize')
 k.hot(k.cyl(tx,ty,tz,.316,.037,slate,'z'),adjust,'ew-resize')
 k.rod([tx,ty,tz+.029],[tx+.296*Math.sin(angle),ty+.296*Math.cos(angle),tz+.029],.023,white)
 k.cyl(x+.688,ty,z+.867,.143,.083,k.ink,'z')
 if(p.passes)spark(k,[x+.688,ty,z+.926],.104,'#08bd95')
 else k.ball(x+.688,ty,z+.926,.107,'#778899')
 k.label(x+.69,ty+.299,z+.92,'检流',.147,slate,true)
 const terminals=[[-3.631,'#e75242'],[1.353,'#233b54']]
 for(const [i,[X,c]] of terminals.entries()){
  const Z=i?-.324:.543,Y=1.966
  k.cyl(x-1.195,Y,Z,.132,.186,c,'x')
  k.tube([[x-1.259,Y,Z],[x-1.361,1.742,Z],[x-1.433,.683,Z],[X+(i?.21:-.433),.714,Z],[X+(i?.29:-.527),1.485,Z],[X,Y,0]],.046,c)
 }
}
// Incline the tube's axis in plan so the electrode faces can be inspected
// from the same camera position that frames the assembled experiment.
function photocellParts(k,s){
 const p=photo(s),q=22*rad,Y=2.542,hue=sourceHue(s.freq)
 const at=(u,h=0,z=0)=>[u*Math.cos(q)+z*Math.sin(q),Y+h,-u*Math.sin(q)+z*Math.cos(q)]
 const shift=u=>[u*Math.cos(q),0,-u*Math.sin(q)]
 const disc=(u,r,w,c,h=0,z=0)=>k.rod(at(u-w/2,h,z),at(u+w/2,h,z),r,c)
 const rim=(u,r,w,c)=>{
  const ring=k.ring(...at(u),r,w,c)
  ring.rotation.y=Math.PI/2+q
  return ring
 }
 const mark=(u,h,U,H,t,c=slate)=>note(k,at(u,h),at(U,H),t,c,.216)
 const changeLight=(o,dx,dy,click)=>click?{intensity:(o.intensity+1)%6}:{freq:step(o.freq+dx*2.3,.1,3,15)}
 const voltage=(o,dx,dy)=>({retard:step(o.retard+dx+dy,.1,0,4.5)})
 const active=o=>k.hot(o,cycleTarget,'pointer')
 const source=o=>k.hot(o,changeLight,'ew-resize')
 const collecting=o=>k.hot(o,voltage,'ew-resize')
 const metal={Cs:k.gold,K:{color:'#a179b5',metalness:.486},Zn:'#87a5c6'}[s.material]
 const closed=1-k.open
 k.part('真空管壳','管内抽成高真空，减少光电子与气体分子的碰撞。',fixed,()=>{
  disc(0,1.069,2.832,translucent('#499fcb',.148))
  for(const d of [-1,1]){
   rim(d*1.405,1.027,.051,'#7eafc6')
   rim(d*1.334,1.056,.019,'#5887a7')
  }
  for(const [a,r] of [[.698,.022],[.847,.011],[-.592,.011]]){
   const h=1.062*Math.sin(a),z=1.062*Math.cos(a)
   k.rod(at(-1.282,h,z),at(1.282,h,z),r,translucent('#ffffff',.771))
  }
 })
 for(const d of [-1,1]){
  const name=d<0?'阴极':'阳极'
  k.part(name+'端压圈','压紧密封面，帮助维持真空。',shift(-d*.408),()=>{
   rim(d*1.803,1.017,.046,k.steel)
   rim(d*1.859,.931,.037,slate)
  })
  k.part(name+'端盖','绝缘密封端盖上的导电引出端连接外部电路。',shift(-d*2.55),()=>{
   disc(d*4.175,1.071,.199,k.ink)
   disc(d*4.29,1.004,.096,k.steel)
   disc(d*4.059,.905,.077,k.steel)
   rim(d*4.009,.824,.041,slate)
   for(let i=0;i<8;i++){
    const h=Math.sin(tau*i/8)*.847,z=Math.cos(tau*i/8)*.847
    disc(d*4.363,.061,.054,slate,h,z)
    disc(d*4.394,.031,.019,k.steel,h,z)
   }
   disc(d*4.465,.423,.291,white)
   disc(d*4.64,.345,.111,d<0?k.red:k.ink)
   disc(d*4.89,.143,.412,k.gold)
   disc(d*5.11,.16,.095,k.steel)
  })
  k.part(name+'绝缘套管','陶瓷将金属导线与端盖隔开，防止电极短接。',shift(-d*1.915),()=>{
   disc(d*3.625,.305,.354,white)
   for(let i=0;i<3;i++)disc(d*(3.487+i*.127),.383,.059,'#c2d5e4')
   disc(d*3.222,.111,.454,k.steel)
  })
  if(k.open>.82){
   k.line([at(d*3.788),at(d*4.02)],slate,.055)
   k.line([at(d*2.61),at(d*3.001)],slate,.052)
   for(const f of [-1,1])k.line([at(d*1.437,f*.925),at(d*3.979,f*.925)],'#9bb5cb',.071)
  }
  const floor=at(d*(4.211-2.55*closed))
  k.shadow(floor[0],.024,floor[2],2.042,2.71,.215)
 }
 k.part('阴极衬底','金属支座承托光敏层并连接导线。',shift(1.787),()=>{
  active(disc(-2.88,.652,.125,k.steel))
  active(disc(-2.803,.574,.047,slate))
 })
 k.part('光敏阴极 K','点击更换金属。光子能量超过逸出功时，光电子逸出。',shift(1.501),()=>{
  active(disc(-2.424,.732,.138,metal))
  active(rim(-2.352,.702,.031,k.gold))
  for(let i=0;i<3;i++)active(rim(-2.5,.267+.157*i,.012,'#896aa0'))
 })
 k.part('收集阳极 A','施加反向电压后，只有动能足够大的光电子能到达阳极。',shift(-1.713),()=>{
  collecting(disc(2.538,.702,.128,k.steel))
  collecting(rim(2.456,.653,.039,slate))
  collecting(disc(2.442,.585,.023,'#7192a8'))
  collecting(disc(2.782,.324,.178,slate))
  collecting(disc(2.949,.211,.187,k.steel))
  collecting(disc(2.642,.106,.15,k.steel))
  for(let j=0;j<4;j++)collecting(rim(2.417,.16+j*.117,.009,k.steel))
 })
 k.part('单色光源','点击改变强度，横拖改变频率。红外和紫外用示意色。',shift(1.501),()=>{
  const tip=at(-1.245,1.383,.037),tail=at(-.156,2.354,.037)
  const along=t=>phasePoint(tip,tail,t)
  source(k.rod(tip,tail,.246,k.ink))
  for(let i=0;i<4;i++)source(k.rod(along(.136+i*.079),along(.168+i*.079),.264,k.steel))
  source(k.rod(along(.792),along(.869),.257,hue))
  source(k.rod(along(-.046),along(.101),.303,k.steel))
  source(k.rod(along(-.062),along(-.046),.243,s.intensity?glow(hue):slate))
  photons(k,s,z=>at(-1.329,1.304,z),z=>at(-2.335,.353,z))
 })
 const electrode=-2.304+1.501*closed,collector=2.386-1.713*closed
 electrons(k,s,p,(v,h,z)=>at(electrode+(collector-electrode)*v,h,z))
 const x=3.219,y=.931,z=.379
 k.shadow(x,.019,z,2.255,1.367,.245)
 k.part('反向电压控制器','转动旋钮，使阳极相对阴极电势降低，观察光电子折返。',fixed,()=>{
  k.box(x,y,z,2.16,1.026,.349,k.ink,.109)
  k.box(x,y,z+.178,2.04,.921,.032,k.steel,.039)
  const tx=x-.562,tz=z+.497,a=rad*(s.retard*60-135)
  collecting(k.cyl(tx,y,tz-.166,.316,.31,k.blue,'z'))
  collecting(k.cyl(tx,y,tz,.261,.038,slate,'z'))
  k.rod([tx,y,tz+.026],[tx+.199*Math.sin(a),y+.199*Math.cos(a),tz+.026],.019,white)
  for(let i=0;i<19;i++){
   const b=rad*(i*15-135)
   k.rod([tx+.349*Math.sin(b),y+.349*Math.cos(b),z+.201],[tx+.392*Math.sin(b),y+.392*Math.cos(b),z+.201],.011,slate)
  }
  badge(k,x+.362,y+.088,z+.201,1.087,.377,'−'+s.retard.toFixed(1)+' V','#c7f7fc','#192d3e')
  badge(k,x+.362,y-.222,z+.201,.959,.196,'反向电压',slate)
 })
 if(k.open<.82)return
 mark(-4.169,1.052,-4.758,2.041,'密封端盖')
 mark(-2.431,.726,-2.913,1.797,'光敏阴极 K · '+p.metal)
 mark(-3.647,-.386,-3.265,-1.529,'绝缘套管')
 mark(1.135,1.077,1.123,1.677,'玻璃管壳')
 mark(2.531,.72,2.859,1.642,'阳极 A')
 mark(5.018,.153,5.136,1.146,'引出端')
 mark(-.302,-1.073,-.641,-1.828,k.hidden||p.emits?'光电子路径示意':p.status,'#146ac4')
 k.label(...at(-1.664,2.227),'光源 · '+s.intensity+' 档',.193,slate,true)
}
const W09={
 detail:'拆解光电管',drawDetail:photocellParts,animateDetail:s=>s.intensity>0,
 detailFrame:{center:[0,2.629,0],height:6.153,span:10.528,pitch:12,yaw:-8},
 detailHint:'点击光源切换强度，拖动光源调频，点击阴极换材料，拖旋钮调反压',
 center:[0,2.462,0],height:5.41,span:10.14,yaw:-8,pitch:12,
 hint:'拖动旋钮改变反压，横拖光源调频，点击光源开关',
 animate:s=>s.intensity>0,
 draw(k,s){
  const p=photo(s)
  foot(k,0,0,9.17,2.869,.328)
  lamp(k,s);phototube(k,s,p);reverseVoltage(k,s,p)
 }
}

// Finite close-packed clusters illustrate only the proton/neutron counts.
// Both nuclei in a pair have the same mass number; one neutron changes type.
const species={carbon:[14,6],iodine:[131,53],phosphorus:[32,15]}
function cluster(A,Z){
 const sites=[]
 for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)for(let l=-6;l<=6;l++){
  if((i+j+l)%2===0)sites.push([i,j,l])
 }
 sites.sort((a,b)=>Math.hypot(...a)-Math.hypot(...b))
 sites.length=A
 sites.sort((a,b)=>b[2]-a[2])
 return sites.map(([i,j,l],n)=>({
  x:i*.314,y:j*.314,z:l*.314,
  proton:n>0&&Math.floor(n*Z/(A-1))>Math.floor((n-1)*Z/(A-1)),change:n===0
 }))
}
const clusters=Object.fromEntries(Object.entries(species).map(([key,[A,Z]])=>[key,cluster(A,Z)]))
function nucleus(k,s,p,side){
 const x=2.277*side,y=2.763
 const A=species[s.kind][0],Z=species[s.kind][1]+(side===1?1:0)
 const name=side<0?p.parent:p.daughter
 for(const a of clusters[s.kind]){
  const color=(a.proton||a.change&&side>0)?k.red:k.blue
  k.playable(k.ball(x+a.x,y+a.y,a.z,.212,color))
 }
 k.label(x,4.424,0,name+'  ·  '+Z+' 质子   '+(A-Z)+' 中子',.209,slate,true)
 k.shadow(x,.287,0,3.291,2.201,.284)
 const text=side<0?'母核':'子核'
 const share=side<0?p.remaining:1-p.remaining
 k.box(x,.608,.21,3.243,.19,.307,k.ink,.047)
 if(share>.0005)k.box(x-1.598*(1-share),.61,.378,3.196*share,.156,.039,side<0?k.blue:cyan,.012)
 k.label(x,1.013,.404,k.hidden?text:text+'  '+(100*share).toFixed(2)+'%',.223,side<0?'#1472c9':cyan,true)
}
const W10={
 center:[0,2.265,0],height:5.14,span:8.85,yaw:-7,pitch:12,
 hint:'点击任一原子核演示衰变，拖动前方滑钮改变时间',
 draw(k,s){
  const p=decay(s),z=1.107
  foot(k,0,0,8.126,2.373,.294)
  nucleus(k,s,p,-1);nucleus(k,s,p,1)
  k.arrow([-.764,2.725,0],[.764,2.725,0],slate,.043)
  k.label(0,3.211,0,'β⁻ 衰变',.229,slate,true)
  k.cyl(0,.344,z,.057,6.711,k.steel,'x')
  for(let i=-3;i<=3;i++)k.box(i*1.073,.345,z,.021,.149,.159,slate)
  k.hot(k.box((s.t-3)*1.073,.405,z,.282,.265,.282,k.blue,.064),(o,dx)=>({t:step(o.t+dx/1.073,.05,0,6),play:false}),'ew-resize')
  k.label(0,1.739,0,fmt(s.t,1)+' 个半衰期',.204,slate,true)
 }
}

const grains=[[-1.37,.84,-.25,16],[-.04,1.074,.27,49],[1.373,.513,-.281,103],[-1.231,-.79,.341,131],[.132,-.724,-.247,68],[1.528,-1.23,.222,2]]
export const grainColors=['#2585cd','#22998f','#946acd','#c2883a','#3585c0','#15a49e']
const sample=(x,y,z)=>Math.abs(x)<2.06&&Math.abs(y)<1.601&&Math.abs(z)<.923
export function singleCrystal(deg,cx=0,cy=0,cz=0){
 const θ=rad*deg,a=Math.cos(θ),b=Math.sin(θ)
 const points=[]
 for(let i=-8;i<=8;i++)for(let j=-11;j<=11;j++)for(let k=-3;k<=3;k++){
  const x=cx+i*.561*a-j*.438*b,y=cy+i*.561*b+j*.438*a,z=cz+k*.522
  if(sample(x,y,z))points.push([x,y,z])
 }
 return points
}
export const polycrystal=grains.flatMap(([x,y,z,deg],idx)=>{
 return singleCrystal(deg,x,y,z).filter(([a,b,d])=>{
  const D=Math.hypot(a-x,b-y,d-z)
  return grains.every(([u,v,w],i)=>idx===i||Math.hypot(a-u,b-v,d-w)>D+.207)
 }).map(p=>[...p,idx])
})
function irregularSites(){
 const sites=[]
 let seed=228369
 const rng=()=>((seed=seed*16807%2147483647)/2147483647)-.5
 for(let i=0;i<3200&&sites.length<185;i++){
  const x=4.05*rng(),y=3.15*rng(),z=1.79*rng()
  if(sites.every(([a,b,c])=>Math.hypot(a-x,b-y,c-z)>.385))sites.push([x,y,z])
 }
 return sites
}
export const unordered=irregularSites()
const crystalNames={single:'单晶',poly:'多晶',glass:'非晶体'}
function specimen(k,s){
 const cx=-2.062,cy=2.374
 const sites=s.kind==='glass'?unordered:s.kind==='poly'?polycrystal:singleCrystal(s.axis)
 const action=(o,dx,dy,click)=>click?{kind:{single:'poly',poly:'glass',glass:'single'}[o.kind]}:o.kind==='single'?{axis:step(o.axis+dx*49,5,0,180)}:null
 for(const [x,y,z,i] of sites){
  const c=s.kind==='poly'&&s.boundaries?grainColors[i]:k.blue
  k.hot(k.ball(cx+x,cy+y,z,.143,c),action,'grab')
 }
 const axis=(t,r)=>[cx+Math.cos(t*rad)*r,cy+Math.sin(t*rad)*r,1.103]
 if(s.kind==='single')k.line([axis(s.axis,-1.684),axis(s.axis,1.684)],cyan,.058)
 k.arrow(axis(s.angle,-1.569),axis(s.angle,1.569),coral,.031)
 k.label(cx,4.507,0,crystalNames[s.kind],.234,slate,true)
 k.shadow(cx,.004,0,5.302,3.035,.268)
 k.box(cx,.161,0,4.641,.263,2.408,k.ink,.093)
 k.box(cx,.307,0,4.567,.086,2.367,k.steel,.037)
}
function polarDisk(k,s){
 const x=2.467,y=2.196
 foot(k,x,0,2.224,1.284,.188)
 k.box(x,.567,0,1.457,.755,.751,slate,.093)
 const action=(o,dx,dy)=>({angle:step(o.angle+(dx+dy)*59,1,0,180)})
 k.hot(k.cyl(x,y,0,1.768,.308,k.steel,'z'),action,'ew-resize')
 k.cyl(x,y,.163,1.687,.102,slate,'z')
 k.cyl(x,y,.223,1.596,.045,white,'z')
 const disk=k.plate(x,y,.254,3.181,3.181,(c,W,H)=>{
  c.translate(W/2,H/2)
  for(let i=0;i<3;i++){
   c.beginPath();c.arc(0,0,W*(i+1)*.145,0,tau);c.strokeStyle='#98b0cb';c.lineWidth=W*.002;c.stroke()
  }
  for(let i=0;i<36;i++){
   c.rotate(tau/36);c.fillStyle='#476583';c.fillRect(-W*.002,-W*.483,W*.004,W*(i%3?.022:.044))
  }
 },'wave.polar')
 k.hot(disk,action,'ew-resize')
 const at=(a,r)=>[x+r*Math.cos(a*rad),y+r*Math.sin(a*rad),.278]
 const fixed={...s,axis:0}
 const polar=k.tube(arc(0,360,90,a=>{const r=.922*conductivity(fixed,a);return [r*Math.cos(a*rad),r*Math.sin(a*rad),0]}),.024,k.blue)
 polar.position.set(x,y,.279);polar.rotation.z=s.kind==='single'?s.axis*rad:0
 const radius=conductivity(s)*.922
 k.hot(k.rod(at(s.angle,-radius),at(s.angle,radius),.023,k.red),action)
 for(const f of [-1,1])k.hot(k.ball(...at(s.angle,radius*f),.085,k.red),action)
 k.label(x,4.355,0,'相对热导率',.208,slate)
 k.label(x,.518,.516,k.hidden?'?':conductivity(s).toFixed(2),.241,slate,true)
}
const A01={
 center:[0,2.232,0],height:5.12,span:9.73,pitch:13,yaw:-16,
 hint:'点击微粒切换结构，横拖单晶转动晶轴，拖圆盘改变测量方向',
 draw(k,s){specimen(k,s);polarDisk(k,s)}
}

function lightFrame(k,s,p,moving){
 const slope=s.beta*p.gamma
 // Both representations share one length scale. At high speed shrink both
 // together so the complete ground-frame photon track fits the apparatus.
 const H=Math.min(1.889+s.proper*.048,2.556/Math.max(.01,slope))
 const D=moving?H*slope:0,x=moving?1.425:-3.296
 const Y=2.39,lower=Y-H*.5,upper=Y+H*.5
 const w=1.418*(moving?p.ratio:1)
 const X=x+D*(2*p.phase-1),y=lower+H*(1-Math.abs(2*p.phase-1))
 const color=moving?cyan:k.blue
 const mirror=(cx,top)=>{
  const h=top?upper:lower,d=top?1:-1
  k.playable(k.box(cx,h+d*.147,0,w,.229,1.038,k.ink,.045))
  k.playable(k.box(cx,h+d*.051,0,w+.039,.096,1.091,k.steel,.035))
  k.box(cx,h,0,w*.883,.018,.973,color)
 }
 mirror(X,false);mirror(X,true)
 for(const sign of [-1,1])k.cyl(X+sign*w*.451,Y,-.464,.033,H+.162,k.steel)
 k.shadow(X,.244,0,1.836,1.325,.281)
 const width=moving?6.664:2.261
 k.box(x,.139,0,width,.211,1.584,k.ink,.057)
 k.box(x,.263,0,width-.041,.081,1.534,k.steel,.03)
 k.shadow(x,.007,0,width*1.217,2.125,.253)
 k.cyl(X,(lower+.046)/2,0,.094,lower-.564,slate)
 if(s.trace){
  const start=[x-D,lower,0],middle=[x,upper,0],finish=[x+D,lower,0],event=[X,y,0]
  k.line([start,middle,finish],'#729cbc',.078)
  if(p.phase>0)k.rod(start,p.phase<.5?event:middle,.026,color)
  if(p.phase>.5)k.rod(middle,event,.026,coral)
 }
 k.ball(X,y,0,.167,translucent('#ffcc51',.341))
 const pulse=k.ball(X,y,0,.098,'#ff9e13')
 if(D>.062)k.hot(pulse,(o,dx)=>({t:step(o.t+dx*50/D,1,0,100),play:false}),'ew-resize')
 else k.playable(pulse)
 k.label(x,4.507,0,moving?'地面系':'飞船系',.244,slate,true)
 const t=moving?p.groundTime:p.properTime
 k.label(x,.526,.607,k.hidden?'? ns':t.toFixed(1)+' ns',.215,moving?cyan:'#1176e6',true)
}
const A02={
 center:[0,2.271,0],height:5,span:10,pitch:9,yaw:-9,
 hint:s=>s.beta>.04?'点镜面演示，左右拖地面系光点控制进度':'点击任一镜面演示一次往返',
 draw(k,s){
  const p=lightClock(s)
  lightFrame(k,s,p,false);lightFrame(k,s,p,true)
 }
}
export default {W09,W10,A01,A02}
