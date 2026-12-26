import {rad,tau,clamp,snap,ink,aqua,amber,blue,red,paper,ice,silver,plinth,bolt,mass,vessel,print,text,ticks,vTicks,dial,sphere,onClick} from './rig-junior-kit.js'

function stone(k,x,y,z){
 // Irregular rounded facets keep the sample visibly distinct from a metal ball.
 const facets=[
  [0,.518,0,.731,.925,.649,.258,.073,.203,'#646e7e'],
  [-.095,.773,.056,.576,.515,.546,.141,-.216,-.18,'#6c7888'],
  [.089,.325,.086,.579,.527,.582,.149,-.201,.088,'#606a78'],
  [.207,.564,.167,.314,.427,.352,.1,.272,-.152,'#697282']
 ]
 let m
 for(const [u,v,w,a,b,d,r,theta,tilt,color] of facets){
  const f=k.box(x+u,y+v,z+w,a,b,d,{color,roughness:.987,metalness:0},r)
  f.rotation.y=theta;f.rotation.z=tilt
  if(!m)m=f
 }
 for(let i=0;i<12;i++){
  const a=i*2.39996,b=.45+i*.13
  k.ball(x+.25*Math.cos(a),y+.471+.204*Math.sin(b),z+.325+.04*Math.sin(a),.012+.006*(i%2),i%2?'#a6b7c0':'#545d71')
 }
 return m
}
const samples={blank:0,stone:54,empty:32.2,water:84.6}
function balance(k,s){
 const delta=s.weight+s.rider+s.zero-samples[s.sample],angle=-rad*clamp(3.1*delta,-6,6)
 const X=(x,y=0)=>x*Math.cos(angle)-y*Math.sin(angle)
 const Y=(x,y=0)=>1.72+x*Math.sin(angle)+y*Math.cos(angle)
 const bar=(x,y,z,w,h,d,c,r)=>{
  const b=k.box(X(x,y),Y(x,y),z,w,h,d,c,r)
  b.rotation.z=angle
  return b
 }
 const floor=plinth(k,0,0,7.08,1.83,.24,k.blue)
 k.box(0,.62,0,1.47,.61,1.19,k.blue,.13)
 k.box(0,1.19,-.09,.75,1.16,.73,k.ink,.08)
 k.box(0,2.53,-.29,.22,2.35,.23,k.steel,.04)
 k.box(0,3.64,-.23,1.64,.91,.14,k.steel,.11)
 k.box(0,3.64,-.148,1.54,.82,.04,paper,.065)
 print(k,0,3.61,-.124,1.52,.72,'balance-face',(c,w,h)=>{
  dial(c,w/2,h/2+378,390,-.315,.315,18,3)
  text(c,'0',w/2,34,32,blue)
 })
 k.rod([0,Y(0),.058],[X(0,1.93),Y(0,1.93),.058],.021,k.red)
 k.rod([0,Y(0),.058],[X(0,.83),Y(0,.83),.058],.058,k.steel)
 k.rod([X(-4.06),Y(-4.06),0],[X(4.06),Y(4.06),0],.062,k.steel)
 bar(0,0,0,6.89,.29,.35,k.blue,.045)
 bar(0,.089,.18,6.81,.047,.022,ice,.01)
 k.cyl(0,Y(0),.17,.299,.56,k.ink,'z')
 k.cyl(0,Y(0),.464,.233,.035,silver,'z')
 bolt(k,0,Y(0),.49,.117)
 // The rider is read at its left edge, in twenty-five divisions of 0.2 g.
 bar(1.67,-.339,.022,2.66,.52,.152,silver,.034)
 bar(1.67,-.329,.104,2.59,.445,.032,paper,.018)
 const marks=print(k,X(1.67,-.345),Y(1.67,-.345),.129,2.6,.441,'rider',(c,w)=>{
  ticks(c,20,14,w-40,25,5,i=>i/5,1,29,29)
 })
 marks.rotation.z=angle
 const start=.47+.48*s.rider
 const slider=bar(start+.088,.006,.213,.176,.423,.192,k.gold,.022)
 bar(start,-.05,.321,.024,.58,.016,k.red,.003)
 if(s.sample!=='blank')k.hot(slider,(a,dx)=>({rider:snap(a.rider+dx/.48,0,5,.2)}))
 k.label(0,.62,.66,'量程 100 g',.171,paper)
 for(const sign of [-1,1]){
  const p=3.72*sign+(sign>0?s.zero*.16:0)
  const knob=bar(p,0,0,.23,.422,.457,k.steel,.044)
  for(let j=-1;j<=1;j++)bar(p+j*.06,0,.231,.026,.375,.014,k.ink)
  if(sign>0&&s.sample==='blank')k.hot(knob,(a,dx,dy,click)=>({zero:click?0:snap(a.zero+dx/.62,-1,1,.2)}))
  const x=X(sign*2.97),y=Y(sign*2.97)
  k.cyl(x,y+.29,0,.101,.58,k.steel)
  k.cyl(x,y+.431,0,.307,.119,k.ink)
  k.cyl(x,y+.58,0,1.057,.118,silver)
  const pan=k.cyl(x,y+.65,0,1.149,.091,k.steel)
  k.ring(x,y+.687,0,1.12,.047,silver,'y')
  const top=y+.695
  if(sign<0){
   if(s.sample==='stone')stone(k,x,top,0)
   if(s.sample==='water'||s.sample==='empty')vessel(k,x,top,0,.62,1.235,s.sample==='water'?.735:0)
   if(!s.zero)onClick(k,pan,a=>({sample:({blank:'stone',stone:'empty',empty:'water',water:'blank'})[a.sample]}))
  }else{
   let total=s.weight
   const pieces=[]
   for(const w of [50,20,20,10,5])if(w<=total){pieces.push(w);total-=w}
   const add=a=>({weight:a.weight===95?0:a.weight+5})
   if(s.sample!=='blank')onClick(k,pan,add)
   pieces.forEach((w,i)=>{
    const q=tau*i/pieces.length+Math.PI*.22,r=pieces.length===1?0:.539
    const obj=mass(k,x+r*Math.cos(q),top,r*Math.sin(q),.178+w*.00365,.32+.014*w)
    onClick(k,obj,a=>({weight:a.weight-w}))
   })
  }
 }
 if(!s.zero)k.label(3.74,1.05,.49,'点按螺母调零',.191,amber,true)
 else if(s.sample==='blank')k.label(-3.01,2.91,0,'点击左盘放样品',.198,blue,true)
 else k.label(-2.97,1.023,.46,Math.abs(delta)<.01?'指针居中':delta>0?'右盘偏重':'左盘偏重',.191,Math.abs(delta)<.01?aqua:amber,true)
 k.shadow(0,.015,0,8.6,2.5,.11)
}

function density(k,s){
 const solid=s.sample==='stone',start=solid?54:132
 const final=solid?0:132-1.2*s.volume
 const volume=solid?40+(s.done?20+(s.error?2:0):0):s.done?s.volume-(s.error?2:0):0
 const x=-2.05,z=-.05,b=.268,jar=2.11
 const change=a=>({done:!a.done})
 plinth(k,x,z,3.46,2.35,.23)
 const deck=k.box(x,.62,z,3.48,.68,2.36,ice,.127)
 k.box(x,.627,1.123,2.14,.467,.048,k.ink,.053)
 k.label(x,.628,1.181,(s.done?final:start).toFixed(1)+' g',.297,'#85ffde')
 onClick(k,k.cyl(x+1.365,.633,1.148,.14,.093,k.blue,'z'),change)
 k.cyl(x,1.018,z,.87,.157,k.ink)
 const pan=k.cyl(x,1.166,z,1.237,.173,silver)
 k.ring(x,1.224,z,1.206,.037,k.steel,'y')
 onClick(k,pan,change);onClick(k,deck,change)
 if(solid&&!s.done)onClick(k,stone(k,x,1.253,z),change)
 if(!solid){
  const q=s.done?78-s.volume:78
  const body=vessel(k,x,1.253,z,.736,1.671,.0172*q,'#18b8bf')
  onClick(k,body,change)
  print(k,x,2.112,.698,.65,1.45,'cup80',(c,w,h)=>vTicks(c,w*.33,h-22,-h+38,16,4,i=>i*5,1,12,23))
 }
 k.shadow(jar,.01,0,2.59,1.93)
 k.cyl(jar,.097,0,1.04,.182,ice)
 k.cyl(jar,.208,0,.858,.131,silver)
 const glass=vessel(k,jar,b,0,.624,4.03,volume*.0365,solid?'#43a6fb':'#18b8bf')
 onClick(k,glass,change)
 const ref=b+.055,top=ref+volume*.0365
 print(k,jar+.106,ref+1.825,.641,.948,3.9,'cylinder100',(c,w,h)=>{
  vTicks(c,92,h-25,-730,100,10,i=>i,-1,45,24)
  text(c,'mL',146,27,30)
 })
 if(s.done&&solid){
  const obj=stone(k,jar,ref+.035,0)
  onClick(k,obj,change)
  k.rod([jar,ref+.89,0],[jar,4.59,0],.009,ink)
  if(s.error){
   k.ball(jar+.31,ref+1.05,.14,.167,'#daefff')
   k.ball(jar-.194,ref+1.137,.067,.109,'#e0f6ff')
  }
 }else if(s.done&&s.error){
  sphere(k,jar-1.35,.045,.31,.34,.04,.19,'#72d8df')
  sphere(k,jar-1.16,.035,.76,.1,.03,.067,'#72d8df')
 }
 if(volume){
  k.line([[jar+.38,top,.602],[jar+1.16,top,.602]],blue,.069)
  if(!k.hidden)k.label(jar+1.608,top,.602,volume+' mL',.198,blue,true)
 }
 k.label(x,3.65,z,solid?'石块':'盐水与烧杯',.222,ink,true)
}
export default {
 '4.1.1':{draw:balance,center:[0,2.11,0],pitch:10,yaw:-8,span:9.5,height:4.83,
  hint:s=>s.zero?'点击横梁最右端的螺母调零':s.sample==='blank'?'点击左盘依次放上样品':'点击右盘增加 5 g，点砝码移除，拖动金色游码微调'},
 '4.1.2':{draw:density,center:[0,2.25,0],pitch:10,yaw:-12,span:9.25,height:5.18,
  hint:s=>s.done?'点击量筒恢复测量前状态':s.sample==='stone'?'点击石块，观察量筒中水面上升':'点击烧杯，将盐水倒入量筒'}
}
