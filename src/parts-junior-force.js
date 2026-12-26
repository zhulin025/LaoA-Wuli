import {view,off,axis,note,tau,path,snap,ink,amber,aqua,blue,paper,red,ice,silver,maple,tint,copper,plinth,bolt,print,text,ticks,dial,onClick} from './parts-junior-kit.js'

function friction(k,s){
 const mu={wood:.3,glass:.15,cloth:.5}[s.surface]
 const t=s.t,p=s.pressure,velocity=s.velocity
 const d=t<=.8?0:t<1.3?velocity*(t-.8)**2:velocity*(t-1.05)
 const F=t<.8?p*(mu+.08)*t/.8:t<1.3?p*(mu+velocity/500):p*mu
 const x=-2.497+d*.036,y=2.336
 const surface=a=>({surface:({wood:'cloth',cloth:'glass',glass:'wood'})[a.surface]})
 const setWeight=(a,dx,dy,click)=>({pressure:click?(a.pressure===8?3:a.pressure+1):snap(a.pressure+dy/.204,3,8)})
 k.part('水平底板','底板保持水平，使木块对接触面的压力等于总重力。',off,()=>{
  plinth(k,0,0,8.386,1.946,.24)
  k.box(0,.414,0,8.331,.158,1.886,silver,.035)
  for(const a of [-1,1])for(const b of [-1,1])k.cyl(a*3.92,.586,b*.807,.048,.186,k.steel)
  note(k,[3.736,.411,.847],[3.868,.138,1.073],'水平底板')
 })
 k.part('可换接触面','压力不变，比较玻璃、木板与棉布表面的滑动摩擦力。',[0,-.545,0],()=>{
  const mat=({wood:maple,cloth:{color:'#72b2ab',surface:'linen',metalness:0,roughness:.93},glass:tint('#75b9ec',.521)})[s.surface]
  onClick(k,k.box(0,1.143,0,8.257,.219,1.822,mat,.04),surface)
  const face=print(k,0,1.258,0,8.195,1.766,'friction-'+s.surface,(c,w,h)=>{
   if(s.surface==='wood'){
    for(let i=0;i<35;i++){
     c.beginPath();c.strokeStyle='#8e572941';c.lineWidth=1.7
     c.moveTo(0,i*11);c.bezierCurveTo(w*.33,i*11+23*Math.sin(i*.52),w*.66,i*11-12*Math.cos(i),w,i*11)
     c.stroke()
    }
   }else if(s.surface==='cloth'){
    c.fillStyle='#d0fff885'
    for(let i=0;i<w;i+=9)c.fillRect(i,0,3,h)
    c.fillStyle='#0b5d685a'
    for(let i=0;i<h;i+=9)c.fillRect(0,i,w,3)
   }else{
    c.fillStyle='#f9ffff71'
    for(let i=0;i<4;i++){
     c.save();c.translate(193+i*422,0);c.rotate(.54);c.fillRect(0,-321,54,879);c.restore()
    }
   }
  })
  face.rotation.x=-Math.PI/2
  onClick(k,face,surface)
  note(k,[3.447,1.285,.724],[3.527,1.622,.693],{glass:'玻璃',wood:'木板',cloth:'棉布'}[s.surface],aqua)
 })
 k.part('木块','匀速滑动时，水平拉力与滑动摩擦力大小相等。',[0,-1.205,0],()=>{
  k.playable(k.box(x,y,0,1.731,.839,1.221,maple,.057))
  for(let i=-1;i<=1;i++)k.box(x,y+.237*i,.616,1.593,.021,.013,'#bf8950')
  k.ring(x+.974,y,0,.118,.026,k.steel)
  k.label(x,y,.651,'木块',.188,'#784314')
  note(k,[x-.793,y+.264,.445],[x-1.08,y+.695,.528],'受力木块')
 })
 k.part('附加砝码','每增加一块砝码，木块对接触面的压力增加 1 N。',[0,-1.761,0],()=>{
  const count=p-3
  if(count){
   for(let i=0;i<count;i++){
    k.hot(k.box(x,3.403+i*.179,0,1.211,.174,.853,k.gold,.025),setWeight)
    k.box(x,3.39+i*.179,.438,.784,.018,.015,'#895825')
   }
  }else k.hot(k.box(x,3.36,0,1.212,.172,.842,tint('#f3bc51',.164),.026),setWeight)
  if(k.open>.81)k.hot(k.label(x,3.56+.18*count,.096,count?'总压力 '+p+' N':'点击加砝码',.186,amber,true),setWeight)
 })
 const gauge=x+1.627+.079*F
 k.part('弹簧测力计','只有木块匀速滑动时，示数才等于滑动摩擦力。',[0,-1.205,0],()=>{
  k.rod([x+1.084,y,0],[gauge,y,0],.023,k.ink)
  k.playable(k.box(gauge+1.414,y,0,2.929,.747,.449,k.blue,.099))
  k.playable(k.box(gauge+1.42,y,.216,2.768,.641,.059,paper,.027))
  const dial=print(k,gauge+1.421,y+.103,.254,2.664,.396,'friction-gauge-parts',(c,w,h)=>{
   ticks(c,96,h-6,394,25,5,i=>i/5,-1,29,30);text(c,'N',39,26,28)
  })
  k.playable(dial)
  const mark=gauge+.569+F*.394
  const helix=k.tube(path(121,u=>[u,.071*Math.cos(8*tau*u),.071*Math.sin(8*tau*u)]),.012,k.ink)
  helix.position.set(gauge+.138,y-.176,.317);helix.scale.x=mark-gauge-.138
  k.rod([mark,y-.175,.317],[gauge+2.741,y-.175,.317],.018,k.steel)
  k.rod([mark,y-.227,.382],[mark,y+.038,.382],.023,k.red)
  k.ring(gauge+3.006,y,0,.131,.033,k.steel)
  k.arrow([gauge+2.449,y+.623,0],[gauge+3.109,y+.623,0],k.red,.027)
  note(k,[gauge+1.714,y+.342,.254],[gauge+1.625,3.416,.168],'测力计',blue)
  if(!k.hidden)k.label(gauge+1.562,1.806,.026,F.toFixed(2)+' N',.184,ink,true)
 })
 axis(k,[x,1.273,0],[x,y-.438,0])
}

// The galvanometer's own permanent field stays fixed. Flipping the external
// field changes the induced current, hence the coil torque and needle angle.
function galvanometer(k,s){
 const moving=s.motion==='left'||s.motion==='right'
 const current=moving&&s.closed?(s.motion==='right'?1:-1)*(s.flipped?-1:1):0
 const turn=current*s.speed*.18
 const reverse=a=>({motion:a.motion==='right'?'left':'right'})
 const switchCircuit=a=>({closed:!a.closed})
 const H=2.131
 k.part('表壳与接线柱','接线柱连入外电路。断开开关时，没有持续感应电流。',[3.022,0,.184],()=>{
  k.box(-3.022,2.319,-.748,2.545,3.084,.534,k.ink,.19)
  k.box(-3.022,2.337,-.489,2.346,2.883,.136,ice,.083)
  k.box(-3.022,2.281,-.406,2.148,2.564,.051,'#637f99',.056)
  for(const d of [-1,1]){
   for(const v of [-1,1])bolt(k,-3.022+d*.964,2.263+v*1.158,-.345,.064)
   const x=-3.022+d*.691
   onClick(k,k.cyl(x,1.344,-.23,.165,.326,d<0?k.ink:k.red,'z'),switchCircuit)
   onClick(k,k.cyl(x,1.344,-.048,.084,.134,k.gold,'z'),switchCircuit)
   k.label(x,1.715,-.181,d<0?'−':'+',.235,paper)
  }
  note(k,[-3.683,1.224,-.092],[-3.76,.608,.051],'接线柱')
  note(k,[-3.843,3.597,-.374],[-3.466,4.208,-.251],'表壳')
 })
 k.part('永久磁体','表内磁体提供稳定磁场，使通电线圈受到力矩。',[0,0,.183],()=>{
  k.cyl(0,H,-.085,.358,.455,k.steel,'z')
  for(const d of [-1,1]){
   const magnet=k.box(d*.964,H,-.085,.465,1.082,.618,d===1?k.blue:k.red,.088)
   onClick(k,magnet,reverse)
   k.label(d*.959,H,.265,d===1?'S':'N',.208,paper)
   k.box(d*.718,H,-.092,.124,.984,.549,silver,.031)
  }
  k.box(0,H-.698,-.418,2.339,.189,.257,k.ink,.044)
  note(k,[-1.097,H+.448,.043],[-.989,3.369,.108],'永久磁体')
 })
 k.part('可动线圈','感应电流反向时，线圈所受力矩与偏转方向都改变。',[0,0,-.711],()=>{
  // The shaft is along z. Opposite axial sides of every turn sit in
  // the radial field, so reversing current reverses torque about the shaft.
  const A=Math.sin(turn),B=Math.cos(turn)
  for(let i=0;i<8;i++){
   const r=.423+i*.017,h=.291+.003*i
   const corner=(d,z)=>[d*r*B,H-d*r*A,.728+z*h]
   for(const d of [-1,1]){
    onClick(k,k.rod(corner(d,1),corner(d,-1),.014,copper),reverse)
    onClick(k,k.rod(corner(1,d),corner(-1,d),.014,copper),reverse)
   }
  }
  k.cyl(0,H,.738,.053,.952,k.steel,'z')
  k.tube(path(118,t=>[.319*t*Math.cos(5*t*tau-turn),H+.319*t*Math.sin(5*t*tau-turn),1.13]),.012,k.gold)
  note(k,[.481*B,H-.481*A,.952],[.721,.958,.848],'可动线圈',amber)
 })
 k.part('指针与分度盘','零刻线两侧表示相反的电流方向，此处只示意偏转。',[-2.94,0,-.638],()=>{
  k.box(2.94,2.488,.963,2.485,2.309,.146,paper,.103)
  print(k,2.94,2.456,1.043,2.385,2.197,'parts-meter',(c,w,h)=>{
   dial(c,w/2,h/2+65,241,-.9,.9,20,2,i=>i===10?'0':'')
   text(c,'−',37,h*.439,43,blue);text(c,'+',w-37,h*.439,43,red)
   text(c,'G',w*.5,h*.832,45,ink)
  })
  const needle=k.rod([2.94,H,1.109],[2.94+1.152*Math.sin(turn),H+1.152*Math.cos(turn),1.109],.022,k.red)
  onClick(k,needle,reverse)
  bolt(k,2.94,H,1.162,.102)
  note(k,[2.94,3.584,1.118],[3.201,4.112,1.119],'分度盘')
  note(k,[2.94+.689*Math.sin(turn),H+.689*Math.cos(turn),1.137],[4.391,2.589,1.219],'指针',red)
 })
 axis(k,[-1.761,H,-.168],[-1.21,H,.074]);axis(k,[1.168,H,.064],[1.685,H,.932])
}
export default {
 '4.2.2':view('拆解摩擦装置',friction,'点击接触面换材料，拖动砝码调整压力，点击木块启动',10.27,5.91,[.021,2.237,0],15,-13),
 '4.2.10':view('拆解电流计',galvanometer,'点击接线柱切换通断，点击线圈改变导体切割方向',10.92,5.796,[.017,2.317,.061],13,-14)
}
