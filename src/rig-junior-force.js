import {tau,path,snap,ink,aqua,blue,red,paper,ice,silver,maple,plinth,bolt,stand,clampHead,print,text,ticks,vTicks,stroke,onClick} from './rig-junior-kit.js'

function spring(k,s){
 const x=.084,H=4.919,over=s.mass>s.max*100,t=over?0:(s.mass/100+s.zero)/s.max
 const b=plinth(k,-.68,-.089,4.242,1.655,.196)
 stand(k,-1.931,-.337,H+.17,b)
 clampHead(k,-1.931,H,-.337,x,0)
 k.ring(x,H-.145,0,.153,.037,k.steel)
 k.cyl(x,H-.32,0,.044,.136,k.steel)
 k.box(x,3.254,0,1.585,2.651,.432,k.blue,.19)
 k.box(x,3.253,.209,1.418,2.44,.103,paper,.102)
 k.box(x-.39,3.214,.269,.493,2.198,.031,'#c9d8e6',.013)
 const y0=3.917,y=y0-1.666*t
 const coil=x-.392,top=4.288
 k.tube(path(118,a=>[coil+.149*Math.sin(tau*8*a),top-(top-y)*a,.304+.129*Math.cos(tau*8*a)]),.021,k.ink)
 k.rod([coil,top,.319],[coil,4.362,.319],.041,k.steel)
 k.rod([coil,y,.315],[coil,2.171,.315],.024,k.steel)
 k.rod([coil,2.171,.315],[x,2.171,.315],.024,k.steel)
 const marks=print(k,x+.287,3.226,.266,.757,2.257,'vertical-force-'+s.max,(c,w,h)=>{
  text(c,'N',w*.58,28,30)
  vTicks(c,27,h/2+(3.226-y0)*200,333.2,25,5,i=>s.max*i/25,1,48,30)
 })
 const pointer=k.box(x-.198,y,.455,.746,.044,.038,k.red,.014)
 const knob=k.cyl(x-.395,4.419,.329,.099,.108,k.gold,'z')
 bolt(k,x-.395,4.421,.39,.069)
 const zero=(a,dx,dy,click)=>!a.mass?{zero:click?0:snap(a.zero-dy,-.4,.4,.1)}:null
 const adjust=(a,dx,dy,click)=>!a.zero?{mass:click?(a.mass>=a.max*100?0:a.mass+50):snap(a.mass-dy*200,0,500,50)}:null
 if(!s.mass)k.hot(knob,zero)
 for(const obj of [marks,pointer])k.hot(obj,s.zero?zero:adjust)
 const hook=1.716-.47*t
 k.cyl(x,(2.14+hook)/2,.086,.039,2.14-hook,k.steel)
 const metalHook=k.tube([[x,hook,.086],[x+.008,hook-.13,.086],[x+.111,hook-.16,.086],[x+.19,hook-.092,.086],[x+.19,hook,.086]],.034,k.steel)
 if(!s.zero)k.hot(metalHook,adjust)
 if(s.mass&&!over){
  const cx=x+.11
  k.hot(k.ring(cx,hook-.225,.084,.108,.026,k.gold),adjust)
  k.cyl(cx,hook-.371,.084,.108,.127,k.gold)
  const m=k.cyl(cx,hook-.571,.084,.366,.377,k.gold)
  k.hot(m,adjust)
  k.ring(cx,hook-.748,.084,.351,.016,'#966533','y')
  k.label(cx,hook-.569,.482,s.mass+' g',.158,'#684110')
 }
 // An enlarged graduated scale uses the same normalised pointer position.
 const left=1.702,topY=4.217,Y=topY-2.886*t
 k.box(2.518,2.839,-.114,1.772,4.187,.181,ice,.106)
 k.box(2.518,2.84,-.017,1.675,4.087,.052,paper,.022)
 const detailed=print(k,2.526,2.839,.018,1.674,4.062,'force-detail-'+s.max,(c,w,h)=>{
  text(c,'示数 / N',w/2,49,39)
  vTicks(c,138,h/2+(2.839-topY)*200,577.2,25,5,i=>s.max*i/25,1,75,38)
  text(c,'每格 '+(s.max/25).toFixed(1)+' N',w/2,h-48,32)
 })
 k.hot(detailed,s.zero?zero:adjust)
 k.arrow([left+.077,Y,.071],[left+.661,Y,.071],k.red,.044)
 k.line([[x+.254,y,.289],[left+.089,Y,.071]],'#98adbf',.06)
 k.label(2.527,.429,0,over?'超量程 · 未加载':s.zero?'空载调零':'沿轴线挂钩码',.193,over||s.zero?red:aqua,true)
}

const surface={
 glass:['#acedff',.15,'玻璃'],wood:[maple,.3,'木板'],cloth:[{color:'#79b7b4',surface:'linen',metalness:0,roughness:.93},.5,'棉布']
}
function friction(k,s){
 const [color,mu,name]=surface[s.surface],p=s.pressure,t=s.t
 const dx=t<=.8?0:t<1.3?s.velocity*(t-.8)**2:s.velocity*(t-1.05)
 const force=t<.8?p*(mu+.08)*t/.8:t<1.3?p*(mu+s.velocity/500):mu*p
 const x=-3.736+dx*.06,y=1.458
 plinth(k,0,0,9.485,1.693,.32)
 k.box(0,.675,0,9.381,.593,1.633,k.ink,.076)
 const surf=k.box(0,.954,0,9.311,.228,1.587,color,.047)
 onClick(k,surf,a=>({surface:{wood:'cloth',cloth:'glass',glass:'wood'}[a.surface]}))
 k.box(0,.693,.81,8.967,.189,.033,paper,.011)
 print(k,0,.693,.83,8.92,.191,'friction-edge',(c,w)=>ticks(c,13,0,w-26,100,10,null,1,34))
 if(s.surface!=='glass'){
  const grain=print(k,0,1.073,0,9.22,1.495,'friction-'+s.surface,(c,w,h)=>{
   if(s.surface==='cloth'){
    for(let i=0;i<w;i+=12){
     c.fillStyle=i%24?'#a9d9d2':'#75aba5';c.fillRect(i,0,4,h)
    }
    c.fillStyle='#18545031'
    for(let i=0;i<h;i+=9)c.fillRect(0,i,w,3)
   }else{
    c.lineWidth=1.9;c.strokeStyle='#90692d44'
    for(let i=0;i<24;i++){
     c.beginPath();c.moveTo(0,i*13)
     c.bezierCurveTo(.18*w,i*13+27*Math.sin(i),.85*w,i*13-22*Math.sin(i),w,i*13)
     c.stroke()
    }
   }
  })
  grain.rotation.x=-Math.PI/2
 }
 const block=k.box(x,y,0,1.425,.778,1.14,maple,.044)
 k.playable(block)
 for(let i=-1;i<=1;i++)k.box(x,y+i*.211,.575,1.351,.012,.018,'#c89155')
 k.label(x,y,.623,'木块',.186,'#714717')
 const setPressure=(a,dx,dy,click)=>({pressure:click?(a.pressure>=8?3:a.pressure+1):snap(a.pressure+dy/.25,3,8)})
 for(let i=0;i<p-3;i++){
  const plate=k.box(x,1.923+.158*i,0,1.03,.15,.743,k.gold,.036)
  k.hot(plate,setPressure)
  k.box(x,1.922+.158*i,.375,.735,.025,.012,'#98611d')
 }
 k.hot(k.label(x,2.726,0,p+' N',.216,ink,true),setPressure)
 k.ring(x+.795,y,0,.081,.025,k.steel)
 const A=x+1.436+.092*force
 k.rod([x+.864,y,0],[A-.282,y,0],.019,k.ink)
 k.rod([A-.282,y,0],[A,y,0],.03,k.steel)
 k.playable(k.box(A+1.403,y,0,2.882,.758,.651,k.blue,.106))
 k.playable(k.box(A+1.406,y,.314,2.717,.641,.082,paper,.032))
 print(k,A+1.424,y+.098,.362,2.645,.398,'friction-gauge',(c,w,h)=>{
  ticks(c,96,h-7,394,25,5,i=>i/5,-1,29,30)
  text(c,'N',39,26,28)
 })
 const indicator=A+.582+force*.394
 // Static local geometry, translated and stretched with the reading.
 const helix=k.tube(path(124,u=>[u,.06*Math.cos(10*tau*u),.055*Math.sin(10*tau*u)]),.012,k.ink)
 helix.position.set(A+.18,y-.177,.407);helix.scale.x=indicator-A-.18
 k.rod([indicator,y-.178,.416],[A+2.729,y-.178,.416],.021,k.steel)
 k.rod([indicator,y-.231,.457],[indicator,y+.022,.457],.023,k.red)
 k.ring(A+2.969,y,0,.122,.038,k.steel)
 k.arrow([A+2.858,y+.588,0],[A+3.301,y+.588,0],k.red,.027)
 k.label(A+1.319,2.399,0,!k.hidden?force.toFixed(2)+' N':'拉力',.224,blue,true)
 // A fixed recorder above the track plots actual tension through start-up,
 // acceleration and steady sliding. Draw the trace as geometry, not a texture per frame.
 const end=1.05+60/s.velocity,X=t=>-1.268+4.576*t/end,Y=f=>2.836+.217*f
 for(const u of [-3.226,3.226])k.cyl(u,1.853,-.937,.052,2.432,k.steel)
 k.box(0,3.342,-.931,7.613,1.624,.149,k.ink,.086)
 k.box(0,3.342,-.849,7.475,1.503,.069,paper,.032)
 print(k,0,3.342,-.811,7.413,1.479,'force-plot-'+s.velocity,(c,w,h)=>{
  const ox=w/2+X(0)*200,oy=h/2+(3.342-Y(0))*200
  c.fillStyle='#e6f7f5';c.fillRect(w/2+X(1.3)*200,oy-217,(X(end)-X(1.3))*200,217)
  for(let i=0;i<=5;i++)stroke(c,ox,oy-i*43.4,w/2+X(end)*200,oy-i*43.4,1.75,'#ccdfed')
  stroke(c,ox,oy-217,ox,oy,3)
  stroke(c,ox,oy,w/2+X(end)*200,oy,3)
  text(c,'5 N',ox-42,oy-203,32)
  text(c,'0',ox-22,oy,30)
  text(c,'时间 / s',w-85,h-18,29)
  text(c,'1.3',w/2+X(1.3)*200,h-18,28,ink)
  text(c,'匀速段',w-171,oy-184,31,aqua)
 })
 k.label(-2.72,3.775,-.76,name+'表面',.181,ink)
 k.label(-2.72,3.357,-.76,!t?'待牵引':t<.8?'尚未滑动':t<1.3?'加速阶段':'匀速阶段',.194,t>=1.3?aqua:ink)
 k.label(-2.72,2.942,-.76,t.toFixed(2)+' s',.208,ink)
 const accel=p*(mu+s.velocity/500)
 const points=[[0,0]]
 if(t>=.8)points.push([.8,p*(mu+.08)],[.8,accel])
 if(t>=1.3)points.push([1.3,accel],[1.3,p*mu])
 points.push([t,force])
 for(let i=1;i<points.length;i++){
  const pt=([dt,f])=>[X(dt),Y(f),-.792]
  k.rod(pt(points[i-1]),pt(points[i]),.017,k.blue)
 }
 k.ball(X(t),Y(force),-.791,.044,k.red)
}
export default {
 '4.1.6':{draw:spring,detail:'拆解测力计',detailHint:'点击调零旋钮，拖动指针或挂钩改变负载',drawDetail:springParts,span:7.61,height:5.65,center:[.463,2.558,0],pitch:8,yaw:-9,hint:s=>s.zero?'点击测力计左上方金色旋钮调零':'点击或上下拖动挂钩、钩码，改变负载'},
 '4.2.2':{draw:friction,span:10.31,height:5.416,center:[0,2.082,0],pitch:20,yaw:-12,hint:'点击木块启动或暂停，拖动砝码改变压力，点击底板换表面'}
}

// In this exploded view the unstrained spring length stays constant when the
// zero adjuster moves. The force, pointer, shank and hook share one displacement.
function springParts(k,s){
 const x=-.26,rail=1.948,outer=-2.212,front=3.381
 const overload=s.mass>s.max*100,load=overload?0:s.mass/100
 const range=1.515,datum=3.608,y=datum-(load+s.zero)*range/s.max
 const top=4.416-s.zero*range/s.max
 const zero=(a,dx,dy,click)=>a.mass?null:{zero:click?0:snap(a.zero-dy*a.max/range,-.4,.4,.1)}
 const change=(a,dx,dy,click)=>a.zero?null:{mass:click?(a.mass>=a.max*100?0:a.mass+50):snap(a.mass-dy*a.max*100/range,0,500,50)}
 const control=s.zero?zero:change
 const marker='#7894b0'
 const label=(X,Y,Z,name,color=ink)=>{const m=k.label(X,Y,Z,name,.191,color,true);m.visible=k.open>.77;return m}
 // Back shell, stiffening ribs and mounting eye.
 k.part('外壳与提环','提环固定测力计，外壳保护内部弹簧。',[.26-outer,0,.15],()=>{
  k.shadow(outer,.01,-.683,2.32,1.283,.17)
  k.box(outer,2.881,-.713,1.287,3.337,.268,k.blue,.124)
  k.box(outer,2.884,-.56,1.091,3.133,.068,'#306397',.031)
  for(const dir of [-1,1]){
   k.box(outer+.586*dir,2.88,-.448,.111,3.224,.342,k.blue,.045)
   k.box(outer,2.88+dir*1.592,-.432,1.176,.122,.351,k.blue,.051)
   for(const side of [-1,1])bolt(k,outer+.442*side,2.881+dir*1.432,-.397,.064)
   k.box(outer+.281*dir,2.807,-.504,.074,2.126,.102,'#539bdb',.029)
  }
  k.box(outer,4.546,-.612,.348,.139,.315,k.steel,.037)
  k.ring(outer,4.815,-.627,.227,.051,k.steel)
  k.rod([outer+.262,4.84,-.627],[outer+.641,5.05,-.627],.009,marker)
  label(outer+.989,5.05,-.627,'提环')
  label(outer,.859,-.52,'外壳')
 })
 // Display registration guides between the disassembled parts.
 if(k.open>.85)for(const h of [1.517,4.244]){
  k.line([[outer+.57,h,-.451],[x-.28,h,-.046]],marker,.053)
  k.line([[x+.283,h,.002],[rail-.51,h,.191]],marker,.053)
  k.line([[rail+.51,h,.266],[front-.523,h,.553]],marker,.053)
 }
 // Adjusting screw, top anchor and the actual helix.
 k.part('调零旋钮','空载旋转旋钮，使指针与零刻度对齐。',[0,0,0],()=>{
  k.shadow(x,.012,0,1.749,1.334,.17)
  const screwY=top+.307
  const knob=k.cyl(x,screwY,.026,.18,.244,k.gold,'z')
  k.hot(knob,zero)
  k.ring(x,screwY,.145,.154,.023,k.gold)
  k.box(x,screwY,.154,.226,.027,.011,'#9c671b',.004).rotation.z=s.zero*2.8
  k.cyl(x,top+.161,0,.052,.28,k.steel)
  k.cyl(x,top+.033,0,.149,.084,silver)
  k.rod([x,top,.012],[x,top-.057,.202],.026,k.ink)
  k.hot(label(x+.811,screwY,.029,'调零旋钮','#956117'),zero)
  k.line([[x+.21,screwY,.043],[x+.39,screwY,.043]],marker)
 })
 k.part('弹簧','在弹性限度内，伸长量与弹力成正比。',[0,0,0],()=>{
  const coil=k.tube(path(176,t=>[x+.202*Math.sin(8*tau*t),top-.057+(y+.12-top+.057)*t,.202*Math.cos(8*tau*t)]),.032,k.ink)
  k.hot(coil,control)
  k.rod([x,y+.12,.202],[x,y+.045,0],.028,k.ink)
  const mid=(top+y)/2
  k.line([[x-.215,mid,.03],[x-.474,mid+.104,.03]],marker)
  k.hot(label(x-.784,mid+.104,.03,'弹簧'),control)
  k.cyl(x,y+.03,0,.145,.108,k.steel)
 })
 // The index against the graduated panel is aligned to the spring at every load.
 k.part('指针','从与刻度盘垂直的方向读数，避免视差。',[0,0,.226],()=>{
  k.hot(k.box(x+.354,y,.16,.955,.081,.108,k.red,.029),control)
  k.hot(k.arrow([x+.732,y,.16],[x+1.047,y,.16],k.red,.039),control)
  if(k.open>.83)k.line([[x+1.041,y,.166],[rail-.466,y,.271]],red,.065)
  k.hot(label(x+.643,y+.273,.296,'指针',red),control)
 })
 k.part('挂钩与钩码','钩码静止时，拉力等于它所受的重力。',[0,0,0],()=>{
  const tip=y-.704
  k.hot(k.cyl(x,(tip+y)/2,0,.043,y-tip,k.steel),control)
  const hook=k.tube([[x,tip,0],[x+.014,tip-.126,0],[x+.135,tip-.208,0],[x+.281,tip-.14,0],[x+.296,tip-.017,0]],.039,k.steel)
  k.hot(hook,control)
  k.line([[x-.03,tip-.043,.035],[x-.405,tip-.162,.053]],marker)
  k.hot(label(x-.722,tip-.162,.075,'挂钩'),control)
  if(load){
   const anchor=x+.142
   k.hot(k.ring(anchor,tip-.285,0,.101,.027,k.gold),change)
   k.cyl(anchor,tip-.402,0,.093,.155,k.gold)
   k.hot(k.cyl(anchor,tip-.639,0,.341,.364,k.gold),change)
   k.ring(anchor,tip-.798,0,.331,.016,'#ad7a28','y')
   k.label(anchor,tip-.65,.384,s.mass+' g',.15,'#704618')
  }
 })
 // A removable scale and transparent cover with four screw bosses.
 k.part('刻度板','先看量程和分度值，测量时不能超过量程。',[.346-rail,0,.026],()=>{
  k.shadow(rail,.012,.179,1.367,1.034,.134)
  k.box(rail,2.873,.203,1.091,3.162,.103,ice,.051)
  k.box(rail,2.877,.252,1.022,3.083,.044,paper,.02)
  const face=print(k,rail,2.877,.277,.987,2.995,'spring-parts-'+s.max,(c,w,h)=>{
   text(c,'N',w/2,66,43)
   vTicks(c,43,h/2+(2.877-datum)*200,range*200,25,5,i=>s.max*i/25,1,52,31)
   text(c,'分度值',w/2,h-78,28)
   text(c,(s.max/25).toFixed(1)+' N',w/2,h-37,27)
  })
  k.hot(face,control)
  k.hot(k.arrow([rail-.552,y,.313],[rail-.303,y,.313],k.red,.037),control)
  label(rail,.958,.198,'刻度板')
 })
 k.part('透明面盖','保护刻度和指针，防止接触干扰。',[.26-front,0,-.04],()=>{
  k.shadow(front,.012,.525,1.621,.981,.135)
  k.box(front,2.882,.564,1.185,3.187,.087,k.glass,.041)
  for(const dir of [-1,1]){
   k.box(front+dir*.581,2.882,.581,.045,3.187,.097,silver,.022)
   k.box(front,2.882+dir*1.576,.581,1.164,.062,.097,silver,.021)
   for(const side of [-1,1])bolt(k,front+.45*side,2.882+dir*1.429,.637,.068)
  }
  label(front,.962,.572,'透明面盖')
 })
 if(overload)label(1.238,.374,.297,'超量程 · 未加载',red)
}
