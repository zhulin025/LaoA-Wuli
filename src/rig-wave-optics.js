import {note,fixed,glow,beam,spark} from './parts-wave-kit.js'
import {plate,fringe} from './hs-wave-optics.js'
import {rad,tau,clamp,step,arc,slate,coral,cyan,white,title,ruler,track,translucent} from './rig-wave-kit.js'

function pin(k,x,z,id,c,action){
 const top=k.ball(x,1.366,z,.104,c)
 const stem=k.cyl(x,.84,z,.017,.99,k.steel)
 k.cyl(x,1.246,z,.045,.065,k.steel)
 k.ring(x,.349,z,.062,.012,c,'y')
 k.shadow(x,.351,z,.28,.24,.23)
 if(action){
  k.hot(top,action,'ew-resize')
  k.hot(stem,action,'ew-resize')
 }
 k.label(x+(z<0?-.239:.239),1.659,z,id,.186,'#294660',true)
}
function ruledSheet(k,s){
 k.shadow(0,0,0,11.36,6.86,.29)
 k.box(0,.158,0,9.34,.271,5.65,slate,.099)
 k.box(0,.288,0,9.29,.106,5.61,white,.054)
 const grid=k.plate(0,.345,0,9.2,5.55,(c,W,H)=>{
  c.fillStyle='#f1f6fb';c.fillRect(0,0,W,H)
  c.translate(W/2,H/2)
  const u=W/9.2,v=H/5.55
  for(let i=-22;i<=22;i++){
   c.fillStyle=i%5?'#d3e1ed':'#acc4da'
   c.fillRect(i*.2*u,-H/2,1,H)
   if(Math.abs(i)<14)c.fillRect(-W/2,i*.2*v,W,1)
  }
  c.translate(-.36*u,-.85*v)
  for(let i=0;i<=18;i++){
   const a=-rad*5*i
   c.save();c.rotate(a);c.fillStyle='#779bbf'
   c.fillRect(-.007*u,-1.41*v,.014*u,(i%3?.068:.137)*v)
   if(!(i%3))title(c,0,-1.546*v,i*5,.114*v,'#3d6283')
   c.restore()
  }
  c.lineWidth=.008*u;c.strokeStyle='#83a9c4';c.beginPath()
  c.arc(0,0,1.41*u,Math.PI,1.5*Math.PI);c.stroke()
 },'wave.paper')
 grid.rotation.x=-Math.PI/2
 grid.renderOrder=-2
}
const W04={
 center:[0,.66,0],height:6.18,span:10.22,pitch:53,yaw:-7,
 hint:'横拖红针调入射角，横拖 P₄ 对齐出射线',
 draw(k,s){
  ruledSheet(k,s)
  const {i,r,tangent}=plate(s)
  const x0=-.36,x1=x0+1.7*Math.tan(r)
  const A=d=>x0-d*tangent,B=d=>x1+d*tangent
  const brick=k.box(0,.779,0,7.29,.858,1.70,translucent('#4388bb',.28),.022)
  k.hot(brick,(a,dx,dy,click)=>click?{index:a.index===1.5?1.7:1.5}:null,'pointer')
  for(const sign of [-1,1]){
   for(const y of [.356,1.207]){
    k.rod([-3.645,y,sign*.85],[3.645,y,sign*.85],.014,'#4f84ac')
    k.rod([sign*3.645,y,-.85],[sign*3.645,y,.85],.014,'#4f84ac')
   }
   for(const z of [-.85,.85])k.cyl(3.645*sign,.783,z,.017,.856,'#4f84ac')
  }
  k.label(-2.744,1.235,.034,s.index===1.5?'玻璃 A':'玻璃 B',.216,'#19648d',true)
  if(s.guides){
   k.line([[x0,.81,-2.69],[x0,.81,.731]],slate,.073)
   k.line([[x1,.81,.44],[x1,.81,2.635]],slate,.073)
   const p=[A(1.588),.81,-2.438],q=[x0,.81,-.85],u=[x1,.81,.85],v=[B(1.573),.81,2.423]
   for(const [a,b,c] of [[p,q,coral],[q,u,'#106fe4'],[u,v,coral]]){
    k.rod(a,b,.019,c)
    k.arrow(a,a.map((n,j)=>n+.61*(b[j]-n)),c,.024)
   }
   k.line(arc(0,i,25,t=>[x0-.81*Math.sin(t),.811,-.85-.81*Math.cos(t)]),coral)
   k.line(arc(0,r,22,t=>[x0+.81*Math.sin(t),.811,-.85+.81*Math.cos(t)]),'#126edb')
  }
  pin(k,A(1.214),-2.064,'P₁',k.red,(o,dx)=>({angle:step(Math.atan(Math.tan(o.angle*rad)-dx/1.214)/rad,1,15,65)}))
  pin(k,A(.321),-1.171,'P₂',k.red,(o,dx)=>({angle:step(Math.atan(Math.tan(o.angle*rad)-dx/.321)/rad,1,15,65)}))
  pin(k,B(.303),1.153,'P₃',cyan)
  pin(k,B(1.149)+s.error*.087,1.999,'P₄',s.error?k.gold:cyan,(o,dx)=>({error:step(o.error+dx/.087,.5,-5,5)}))
  if(s.error)k.line([[B(.303),.814,1.153],[B(1.149)+s.error*.087,.814,1.999]],slate,.048)
 }
}

const spectrum={405:'#875cff',470:'#3895ff',530:'#2bd27d',590:'#ffb736',650:'#fc5241'}
function saddle(k,x,top){
 k.box(x,.758,0,.573,.196,1.347,k.ink,.044)
 k.box(x,.841,0,.602,.112,1.369,k.steel,.03)
 k.cyl(x,.977,0,.177,.252,k.ink)
 k.cyl(x,(top+1.02)/2,0,.097,top-1.02,k.steel)
 k.cyl(x,.983,.219,.102,.251,k.steel,'z')
 k.cyl(x,.983,.351,.107,.082,k.blue,'z')
}
function brightField(s,d,c,W,H){
 const hue=spectrum[s.lambda],background=[16,33,53]
 const rgb=[1,3,5].map(i=>parseInt(hue.slice(i,i+2),16))
 const n=Math.min(W,900)
 const gradient=c.createLinearGradient(0,0,W,0)
 for(let i=0;i<=n;i++){
  const p=Math.PI*20*(i/n-.5)/d
  const intensity=s.single?(p===0?1:(Math.sin(p)/p)**2):Math.cos(p)**2
  const val=Math.sqrt(intensity) // approximate display transfer for dark fringes
  const col=rgb.map((x,j)=>Math.round(background[j]+(x-background[j])*val))
  gradient.addColorStop(i/n,'rgb('+col.join(',')+')')
 }
 c.fillStyle=gradient;c.fillRect(0,0,W,H)
 c.fillStyle='#e5eef9';c.fillRect(0,H*.822,W,H*.178)
 for(let i=0;i<=100;i++){
  c.fillStyle='#314c70'
  c.fillRect(i*W/100,H*.822,W*.0015,H*(i%5?.027:.056))
  if(i%10===0)title(c,i*W/100,H*.935,i/5,H*.081,'#243b52',600,i===0?'left':i===100?'right':'center')
 }
}
function slitPanel(k,s,x,y,color){
 const spacing=s.d*.79,w=.095
 const gap=s.single?s.d*.43:w
 const inner=s.single?0:spacing-w
 const edge=inner/2+gap
 const toggle=(o,dx,dy,click)=>click?{single:!o.single}:{d:step(o.d-dy*.1,.05,.4,.6)}
 for(const sign of [-1,1]){
  k.hot(k.box(x,y,sign*(.595+edge)/2,.049,1.376,.595-edge,slate,.012),toggle)
  k.box(x,y,sign*.611,.113,1.432,.052,k.steel,.016)
  k.box(x,y+sign*.705,0,.125,.08,1.267,k.steel,.019)
 }
 if(inner>0)k.hot(k.box(x,y,0,.051,1.352,inner,slate,.01),toggle)
 for(const z of (s.single?[0]:[-spacing/2,spacing/2])){
  k.box(x,y,z,.036,1.255,gap,glow(color,.584,.393),.008)
 }
 k.label(x,3.128,0,s.single?'单缝':'双缝',.19,slate,true)
}
// The sheet of light and a few sampled rays visualise the paths to the
// maxima. Single-slit off-axis maxima solve tan(u)=u, not u=mπ.
function projectedLight(k,s,Y,slit,screen,spacing,unit,pitch,color,zoom=1){
 const orders=s.single?[-3.47089,-2.45902,-1.43030,0,1.43030,2.45902,3.47089]:[-4,-3,-2,-1,0,1,2,3,4]
 for(const z of s.single?[0]:[-spacing,spacing]){
  const from=[slit,Y,z]
  for(const j of orders){
   if(Math.abs(j*pitch)>10)continue
   const r=(j===0?.013:.008)*zoom
   const to=[screen,Y,unit*pitch*j]
   k.rod(from,to,r*3.1,glow(color,.037,.56))
   k.rod(from,to,r,glow(color,j===0?.653:s.single?.21:.342,.41))
  }
  spark(k,from,.037*zoom,color)
 }
}
function opticalParts(k,s){
 const Y=2.301,screen=3.62+1.86*(s.L-1.2),slit=-.873
 const color=spectrum[s.lambda],{pitch}=fringe(s)
 const switchSource=(a,dx,dy,click)=>{
  const colors=Object.keys(spectrum).map(Number)
  return click?{lambda:colors[(colors.indexOf(a.lambda)+1)%colors.length]}:null
 }
 const changeSlit=(a,dx,dy,click)=>click?{single:!a.single}:{d:step(a.d+dy*.12,.05,.4,.6)}
 const adjustScreen=(a,dx)=>({L:step(a.L+dx/1.524,.05,.8,1.5)})
 const cap=(x,r,h,c)=>k.hot(k.cyl(x,Y,0,r,h,c,'x'),switchSource,'pointer')
 const show=k.open>.82,closed=1-k.open
 k.shadow(0,-.057,0,12.1,2.396,.283)
 k.part('带尺导轨','各支架沿轨道移动，调节光屏与缝片之间的距离。',fixed,()=>{
  k.box(0,.093,0,10.762,.259,1.019,k.ink,.048)
  for(const a of [-1,1]){
   k.box(0,.234,.319*a,10.621,.068,.207,k.steel,.015)
   k.box(5.328*a,.121,0,.101,.414,1.147,slate,.028)
  }
  ruler(k,0,.099,.519,10.371,.187,100,10,i=>i,'expanded-optics')
 })
 k.part('滑座与支杆','调节支杆高度，使激光器、缝片和光屏中心在同一直线上。',[0,-.126,0],()=>{
  for(const x of [-4.723,.628,screen+.353]){
   const top=x<0?1.961:1.449
   k.box(x,.47,0,.667,.148,1.305,k.steel,.044)
   k.box(x,.563,0,.547,.096,1.069,k.ink,.019)
   k.cyl(x,.744,0,.169,.341,slate)
   k.cyl(x,(top+.851)/2,0,.085,top-.851,k.steel)
   k.cyl(x,.739,.173,.067,.286,k.steel,'z')
   k.cyl(x,.739,.331,.113,.087,k.blue,'z')
   k.cyl(x,top-.044,0,.128,.093,slate)
  }
 })
 k.part('激光器外壳','固定发光芯片和透镜，调节光源使光束照到缝片上。',[.107,0,0],()=>{
  cap(-4.83,.475,.926,k.ink)
  for(const x of [-5.26,-5.143,-4.488,-4.389])cap(x,.483,.044,k.steel)
  for(let i=0;i<5;i++)cap(-5.023+i*.066,.491,.033,slate)
  cap(-4.679,.483,.042,color)
 })
 k.part('供电端盖','引脚与电源相连，为激光器供电。',[.513,0,0],()=>{
  cap(-5.789,.466,.155,k.steel)
  cap(-5.879,.348,.05,k.ink)
  for(const z of [-.158,.158])k.cyl(-6.007,Y,z,.044,.221,k.gold,'x')
 })
 k.part('发光芯片','点击切换激光波长，观察同一装置下条纹间距的变化。',[-.267,0,0],()=>{
  cap(-3.89,.372,.197,k.steel)
  for(const z of [-.125,.125])k.cyl(-4.113,Y,z,.037,.275,k.gold,'x')
  cap(-3.748,.221,.121,k.gold)
  cap(-3.658,.126,.064,glow(color))
  spark(k,[-3.619,Y,0],.084,color)
 })
 k.part('准直透镜','发光点位于透镜焦点附近，出射光束近似平行。',[-1.064,0,0],()=>{
  const lens=k.ball(-2.726,Y,0,.488,translucent('#53c7f3',.36))
  lens.scale.x=.12
  k.hot(lens,switchSource,'pointer')
  k.ring(-2.726,Y,0,.49,.03,'#769fbf','x')
  k.ring(-2.738,Y,0,.448,.009,translucent('#ffffff',.808),'x')
 })
 k.part('镜片压圈','从透镜前方旋入镜筒，压紧镜片边缘。',[-1.282,0,0],()=>{
  for(const x of [-2.403,-2.307])k.ring(x,Y,0,.496,.067,x< -2.36?k.ink:k.steel,'x')
 })
 const gap=s.single?s.d*.704:.142
 const halfInner=s.single?0:(s.d*1.379-gap)/2
 const outer=halfInner+gap
 const blade=o=>k.hot(o,changeSlit,'ns-resize')
 k.part('可换缝片',s.single?'单缝产生衍射，中央亮纹比两侧亮纹宽。':'两缝提供相干光源，缝距越大，相邻亮纹越靠近。',[1.306,0,0],()=>{
  for(const a of [-1,1]){
   blade(k.box(slit,Y,a*(outer+1)/2,.083,1.672,1-outer,slate,.016))
   blade(k.box(slit,Y+a*.805,0,.094,.118,2.039,k.steel,.017))
   for(const b of [-1,1]){
    const y=Y+.789*a,z=b*.921
    k.cyl(slit-.081,y,z,.059,.115,k.steel,'x')
    k.cyl(slit-.158,y,z,.071,.042,k.ink,'x')
   }
  }
  if(halfInner)blade(k.box(slit,Y,0,.083,1.53,2*halfInner,slate,.009))
  for(const z of s.single?[0]:[-s.d*.6895,s.d*.6895])blade(k.box(slit,Y,z,.031,1.496,gap,glow(color,.517,.423)))
 })
 k.part('缝片卡框','定位销将缝片固定在光路中央。',fixed,()=>{
  for(const a of [-1,1]){
   k.box(.628,Y+a*.901,0,.219,.159,2.253,k.ink,.034)
   k.box(.628,Y,a*1.051,.213,1.827,.151,k.ink,.034)
   for(const b of [-1,1]){
    const y=Y+.789*a,z=b*.921
    k.cyl(.534,y,z,.05,.201,k.steel,'x')
    if(show)k.line([[slit+.067,y,z],[.436,y,z]],'#7992ae',.059)
   }
  }
 })
 k.part('刻度光屏','移动屏距 L 或测量标线，利用多个条纹间距求平均。',[.217,0,0],()=>{
  const face=k.plate(screen-.063,Y,0,1.532,.91,(c,W,H)=>brightField(s,pitch,c,W,H),'wave.split.'+[s.single,pitch,s.lambda].join('-'))
  face.rotation.y=-Math.PI/2
  face.scale.multiplyScalar(2)
  k.hot(face,adjustScreen,'ew-resize')
  k.hot(k.box(screen,Y,0,.112,1.966,3.228,k.ink,.037),adjustScreen,'ew-resize')
  if(!s.single)for(const [key,c] of [['start',k.blue],['finish',k.red]]){
   const z=.1532*s[key]*pitch
   const slide=(o,dx)=>{
    const offset=Math.round(dx/(.088*fringe(o).pitch))
    return key==='start'?{start:clamp(o.start+offset,-4,o.finish-1)}:{finish:clamp(o.finish+offset,o.start+1,4)}
   }
   k.hot(k.box(screen-.092,Y+.152,z,.025,1.678,.023,white),slide,'ew-resize')
   k.hot(k.box(screen-.129,Y+.978,z,.165,.176,.109,c,.021),slide,'ew-resize')
  }
 })
 k.part('光屏背框','托住光屏，让屏面与光轴垂直。',[-.122,0,0],()=>{
  for(const a of [-1,1]){
   k.box(screen+.475,Y,a*1.552,.124,1.918,.116,k.steel,.029)
   k.box(screen+.475,Y+.921*a,0,.148,.125,3.162,k.steel,.018)
   if(show)k.line([[screen+.061,Y-.896,1.524*a],[screen+.416,Y-.896,1.524*a]],slate,.044)
  }
 })
 // Recompute each intersection in the moving frame rather than attaching
 // the entire ray to one part during assembly.
 const diode=-3.619-.267*closed,lens=-2.726-1.064*closed,mask=slit+1.306*closed,display=screen+.217*closed
 for(const a of [-1,1]){
  k.rod([diode,Y,0],[lens,Y,a*.361],.014,glow(color,.386))
  k.rod([lens,Y,a*.361],[mask,Y,a*.361],.014,glow(color,.386))
 }
 k.cyl((mask+lens)/2,Y,0,.369,mask-lens,glow(color,.046),'x')
 beam(k,[diode,Y,0],[mask,Y,0],color,.029)
 projectedLight(k,s,Y,mask+.057,display-.064,s.d*.6895,.1532,pitch,color,1.108)
 note(k,[-4.76,Y+.476,0],[-4.982,4.597,0],'单色激光器')
 note(k,[-3.891,Y-.361,0],[-3.594,.989,0],'发光芯片')
 note(k,[-2.726,Y+.488,0],[-2.844,4.289,0],'准直透镜')
 note(k,[slit,Y+.849,0],[slit,4.134,0],s.single?'单缝片':'双缝片')
 note(k,[.635,Y+.935,0],[.939,3.953,0],'卡框')
 note(k,[screen,Y+.992,1.247],[screen+.17,3.826,1.451],'刻度光屏')
 note(k,[.628,.743,.386],[.748,-.08,1.88],'滑座')
}
const W05={
 detail:'拆解光具座',drawDetail:opticalParts,
 detailHint:'点击光源换色，点击缝片切换单缝或双缝，横拖光屏调屏距',
 center:[0,1.86,0],span:10.74,height:5.52,pitch:15,yaw:-35,
 hint:'横拖光屏调节屏距，拖动标线，点击缝板切换单缝',
 draw(k,s){
  const {pitch}=fringe(s),color=spectrum[s.lambda]
  const slit=-1.43,screen=slit+3.43*s.L,Y=2.207
  const adjust=(o,dx)=>({L:step(o.L+dx/2.81,.05,.8,1.5)})
  track(k)
  ruler(k,.285,.444,.653,8.575,.243,100,10,i=>(i-30)/40,'optics','m')
  saddle(k,-3.504,Y);saddle(k,slit,1.545)
  const changeLight=(o,dx,dy,click)=>{
   const colors=Object.keys(spectrum).map(Number)
   return click?{lambda:colors[(colors.indexOf(o.lambda)+1)%colors.length]}:null
  }
  k.hot(k.cyl(-3.49,Y,0,.365,1.528,k.ink,'x'),changeLight,'pointer')
  for(const x of [-4.19,-3.971,-2.822])k.cyl(x,Y,0,.38,.079,k.steel,'x')
  for(let j=0;j<7;j++)k.hot(k.cyl(-3.85+.109*j,Y,0,.381,.044,slate,'x'),changeLight,'pointer')
  k.cyl(-2.955,Y,0,.371,.049,color,'x')
  k.cyl(-2.636,Y,0,.324,.309,k.steel,'x')
  k.ring(-2.466,Y,0,.306,.035,k.ink,'x')
  k.cyl(-2.47,Y,0,.271,.042,glow(color,.895),'x')
  const lens=k.ball(-2.419,Y,0,.272,k.glass)
  lens.scale.x=.067
  spark(k,[-2.395,Y,0],.064,color)
  beam(k,[-2.413,Y,0],[slit,Y,0],color,.032)
  k.cyl(-1.919,Y,0,.266,.978,glow(color,.069),'x')
  slitPanel(k,s,slit,Y,color)
  const x=screen-.11,unit=.18
  projectedLight(k,s,Y,slit+.031,x-.002,s.d*.395,unit,pitch,color)
  saddle(k,screen,1.197)
  k.hot(k.box(screen,Y,0,.165,2.45,3.83,k.ink,.069),adjust,'ew-resize')
  const display=k.plate(x,Y-.009,0,1.8,1.077,(c,W,H)=>brightField(s,pitch,c,W,H),'wave.stripes.'+[s.single,pitch,s.lambda].join('-'))
  display.scale.multiplyScalar(2)
  display.rotation.y=-Math.PI/2
  k.hot(display,adjust,'ew-resize')
  if(!s.single){
   for(const [key,c] of [['start',k.blue],['finish',k.red]]){
    const z=unit*pitch*s[key]
    const change=(o,dx)=>{
     const offset=Math.round(dx/(.574*unit*fringe(o).pitch))
     return key==='start'?{start:clamp(o.start+offset,-4,o.finish-1)}:{finish:clamp(o.finish+offset,o.start+1,4)}
    }
    k.hot(k.box(x-.031,Y+.145,z,.017,1.947,.022,white),change,'ew-resize')
    k.hot(k.box(x-.071,Y+1.167,z,.177,.231,.111,c,.026),change,'ew-resize')
   }
  }
  k.label(screen,4.032,0,'L = '+s.L.toFixed(2)+' m',.21,slate,true)
 }
}
export default {W04,W05}
