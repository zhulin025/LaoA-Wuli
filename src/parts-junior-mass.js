import {view,off,note,axis,rad,clamp,snap,ink,blue,paper,ice,red,amber,silver,plinth,mass,print,text,ticks,vTicks,dial,sphere,vessel,bolt,onClick} from './parts-junior-kit.js'

// The beam is lifted off its pivot by 0.60 units. The two trays stay level.
function balance(k,s){
 const samples={blank:0,stone:54,empty:32.2,water:84.6}
 const tilt=-rad*clamp(3.1*(s.weight+s.rider+s.zero-samples[s.sample]),-6,6)
 const X=(x,y=0)=>Math.cos(tilt)*x-Math.sin(tilt)*y
 const Y=(x,y=0)=>Math.sin(tilt)*x+Math.cos(tilt)*y+2.084
 const bar=(x,y,z,w,h,d,c,r=.017)=>{
  const b=k.box(X(x,y),Y(x,y),z,w,h,d,c,r)
  b.rotation.z=tilt
  return b
 }
 k.part('底座与支点','支点承托横梁，左右两盘到支点的距离相等。',off,()=>{
  const b=plinth(k,0,-.31,4.483,1.491,.221,k.blue)
  k.box(0,.499,-.32,1.451,.364,1.071,k.ink,.071)
  for(const d of [-1,1])k.rod([d*.565,b+.193,-.242],[0,1.436,-.242],.095,k.steel)
  k.cyl(0,1.484,-.197,.192,.977,k.ink,'z')
  bolt(k,0,1.484,.306,.14)
  k.label(0,.502,.249,'量程 100 g',.154,paper)
  note(k,[-.181,1.451,.241],[-1.142,1.046,.37],'支点')
 })
 k.part('分度盘','空盘时指针应指在中央刻度。',[0,-.6,.665],()=>{
  k.box(0,3.612,-1.11,1.818,.808,.201,silver,.093)
  k.box(0,3.604,-.99,1.725,.748,.061,paper,.039)
  k.box(0,2.467,-1.174,.183,1.608,.113,k.steel,.023)
  print(k,0,3.624,-.95,1.716,.712,'parts-needle',(c,w,h)=>{
   dial(c,w/2,h/2+315,334,-.4,.4,18,3)
   text(c,'0',w/2,25,27,blue)
  })
  note(k,[0,4,-.994],[0,4.427,-1.008],'分度盘')
 })
 k.part('横梁与平衡螺母','空盘时调整右端平衡螺母，使横梁水平。',[0,-.6,0],()=>{
  bar(0,0,0,5.889,.223,.242,k.blue,.042)
  bar(0,.082,.121,5.821,.034,.018,ice,.007)
  k.rod([X(-3.307),Y(-3.307),0],[X(3.307),Y(3.307),0],.044,k.steel)
  for(const d of [-1,1]){
   const x=3.117*d+(d>0?s.zero*.103:0)
   const knob=bar(x,0,0,.201,.363,.366,k.steel)
   for(let i=-1;i<=1;i++)bar(x+.058*i,0,.183,.024,.342,.016,k.ink)
   if(d>0&&s.sample==='blank')k.hot(knob,(a,dx,dy,click)=>({zero:click?0:snap(a.zero+dx/.443,-1,1,.2)}))
   k.cyl(X(d*2.476),Y(d*2.476)+.153,0,.073,.345,k.steel)
  }
  k.ring(0,2.084,0,.176,.056,silver)
  k.rod([0,2.084,-.051],[X(0,1.589),Y(0,1.589),-.051],.021,k.red)
  note(k,[X(3.12),Y(3.12),.178],[3.547,1.327,.261],'平衡螺母',blue)
 })
 k.part('标尺与游码','游码左边沿所对的刻度表示应加上的质量。',[0,-.242,-.527],()=>{
  bar(1.305,-.632,.696,2.207,.448,.12,silver)
  bar(1.305,-.63,.759,2.156,.401,.021,paper)
  const face=print(k,X(1.305,-.637),Y(1.305,-.637),.775,2.15,.39,'parts-slider',(c,w)=>ticks(c,25,7,w-50,25,5,i=>i/5,1,28,28))
  face.rotation.z=tilt
  const pos=.355+.38*s.rider
  const tab=bar(pos+.089,-.465,.815,.178,.347,.174,k.gold)
  bar(pos,-.54,.912,.023,.444,.028,k.red,.004)
  if(s.sample!=='blank')for(const obj of [tab,face])k.hot(obj,(a,dx)=>({rider:snap(a.rider+dx/.38,0,5,.2)}))
  note(k,[X(pos,-.769),Y(pos,-.769),.915],[1.436,.81,.919],'游码',amber)
 })
 for(const d of [-1,1]){
  const left=d<0,xx=X(d*2.476)+d*.869,y=Y(d*2.476)+.939
  const cycle=a=>left?(!a.zero?{sample:({blank:'stone',stone:'empty',empty:'water',water:'blank'})[a.sample]}:null):
   (a.sample!=='blank'?{weight:a.weight===95?0:a.weight+5}:null)
  k.part(left?'左托盘':'右托盘',left?'把待测物放在左盘，称量时不要再动平衡螺母。':'用镊子增减砝码，先放大砝码，再换小砝码。',[-d*.869,-.886,0],()=>{
   k.cyl(xx,y-.178,0,.114,.317,k.steel)
   k.cyl(xx,y-.111,0,.467,.102,k.ink)
   onClick(k,k.cyl(xx,y,0,.937,.148,silver),cycle)
   k.ring(xx,y+.092,0,.916,.039,k.steel,'y')
   if(left){
    if(s.sample==='stone')onClick(k,sphere(k,xx,y+.473,0,.441,.401,.352,'#586e87'),cycle)
    if(s.sample==='empty'||s.sample==='water')onClick(k,vessel(k,xx,y+.081,0,.419,.875,s.sample==='water'?.524:0),cycle)
   }else{
    let total=s.weight,i=0
    for(const value of [50,20,20,10,5])if(value<=total){
     const a=i*2.4
     onClick(k,mass(k,xx+.412*Math.cos(a),y+.071,.413*Math.sin(a),.153+.0024*value,.218+.008*value),a=>({weight:a.weight-value}))
     total-=value;i++
    }
   }
   note(k,[xx+d*.598,y+.104,.586],[d*4.038,y+.577,.693],left?'左托盘':'右托盘')
  })
  axis(k,[xx,y-.33,0],[X(d*2.476),Y(d*2.476)+.321,0])
 }
}

// A strain-gauge balance, shown beneath the same sample used for displacement.
function density(k,s){
 const solid=s.sample==='stone',x=-1.941,r=2.031
 const mass=solid?(s.done?0:54):132-(s.done?1.2*s.volume:0)
 const volume=solid?(s.done?(s.error?62:60):40):(s.done?s.volume-(s.error?2:0):0)
 const flip=a=>({done:!a.done})
 k.part('显示与去皮','先去皮，再读取样品或烧杯与液体的总质量。',off,()=>{
  plinth(k,x,0,3.115,1.88,.197)
  onClick(k,k.box(x,.493,0,3.111,.51,1.856,ice,.091),flip)
  k.box(x,.495,.94,1.68,.414,.074,k.ink,.032)
  k.label(x,.495,.989,mass.toFixed(1)+' g',.246,'#86fde1')
  onClick(k,k.cyl(x+1.176,.485,.948,.123,.085,k.blue,'z'),flip)
  note(k,[x-1.399,.615,.561],[-4.092,.955,.649],'显示屏')
 })
 k.part('称重传感器','受力使弹性体轻微形变，传感器把形变转换为电信号。',[0,-.572,0],()=>{
  k.box(x,1.564,0,1.774,.433,.557,silver,.055)
  for(const d of [-1,1]){
   k.cyl(x+.228*d,1.57,.285,.143,.021,k.ink,'z')
   k.ring(x+.228*d,1.57,.307,.136,.018,k.steel)
   bolt(k,x+.639*d,1.568,.29,.063)
  }
  k.box(x,1.784,0,.656,.021,.382,k.gold,.008)
  k.tube([[x-.158,1.799,0],[x-.619,1.844,0],[x-.961,1.519,.021],[x-1.014,1.173,.077]],.023,k.red)
  note(k,[x-.767,1.674,.166],[-3.945,1.946,.284],'称重传感器')
 })
 k.part('称量盘','样品放在盘内，静止后读数。',[0,-.964,0],()=>{
  k.cyl(x,2.294,0,.372,.239,k.ink)
  onClick(k,k.cyl(x,2.482,0,1.121,.148,silver),flip)
  k.ring(x,2.565,0,1.09,.037,k.steel,'y')
  if(solid&&!s.done){
   const m=k.box(x,2.977,0,.744,.855,.776,'#67778c',.247)
   m.rotation.y=.443;onClick(k,m,flip)
  }
  if(!solid)onClick(k,vessel(k,x,2.559,0,.579,1.247,.013*(78-(s.done?s.volume:0)),'#18b8bf'),flip)
  note(k,[x-.862,2.558,.677],[-3.873,2.964,.773],'称量盘')
 })
 k.part('量筒','平视凹液面最低处，前后示数之差就是排液体积。',off,()=>{
  const top=.335+.035*volume
  k.shadow(r,.009,0,2.788,1.926)
  k.cyl(r,.146,0,1.008,.264,silver)
  const glass=vessel(k,r,.28,0,.618,3.925,volume*.035,solid?'#3c9df6':'#18b8bf')
  onClick(k,glass,flip)
  print(k,r,.335+1.75,.628,.854,3.722,'parts-volume',(c,w,h)=>vTicks(c,w-71,h-22.2,-700,100,10,i=>i,-1,35,24))
  if(volume){
   k.line([[r+.166,top,.633],[r+1.182,top,.633]],blue,.063)
   note(k,[r+.374,top,.633],[r+1.715,top,.65],k.hidden?'液面':volume+' mL',blue)
  }
  if(solid&&s.done){
   k.box(r,.788,0,.744,.855,.776,'#67778c',.247).rotation.y=.443
   k.rod([r,.902,0],[r,4.511,0],.012,ink)
   if(s.error)k.ball(r+.151,1.309,.085,.162,paper)
  }
  if(!solid&&s.done&&s.error)sphere(k,r-1.351,.062,.154,.308,.053,.241,'#5bc9cf')
  note(k,[r+.615,3.848,0],[r+1.447,4.086,.027],'量筒')
 })
 axis(k,[x,1.866,0],[x,2.166,0])
}
export default {
 '4.1.1':view('拆解天平',balance,'点击螺母调零，再点击左右托盘增减载荷',10.3,5.4,[0,2.324,0],10,-8),
 '4.1.2':view('拆解电子天平',density,'点击称量盘或量筒，对照质量和体积的变化',10,5.3,[0,2.121,0],13,-16)
}
