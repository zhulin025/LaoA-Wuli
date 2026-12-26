import {film,gas,thermo} from './hs-wave-thermal.js'
import {slate,cyan,coral,white,rad,tau,step,fmt,dial,needle,translucent,ruler} from './rig-wave-kit.js'
import {note,bolt,clicked,fixed,glow} from './parts-wave-kit.js'

function monolayer(k,s){
 const {rx,ry,cells,size}=film(s),x=-2.355,a=.131,w=a*32
 const spread=clicked(o=>({spread:!o.spread})),scale=clicked(o=>({cell:3-o.cell}))
 k.shadow(x,.01,0,6.213,6.477,.271)
 k.part('浅盘与水面','滴入稀溶液，等酒精挥发后观察水面。',fixed,()=>{
  k.hot(k.box(x,.277,0,w+.512,.326,w+.512,slate,.144),spread,'pointer')
  k.hot(k.box(x,.446,0,w+.287,.095,w+.287,white,.065),spread,'pointer')
  k.hot(k.box(x,.685,0,w+.063,.397,w+.063,translucent('#2eaff2',.487),.072),spread,'pointer')
  for(let i=0;i<4;i++){
   const b=i%2?1:-1,m=i>1
   const X=x+(m?b*(w+.217)/2:0),Z=m?0:b*(w+.217)/2
   k.box(X,.69,Z,m?.166:w+.351,.581,m?w+.351:.166,k.steel,.038)
   k.box(X,.989,Z,m?.18:w+.351,.033,m?w+.351:.18,'#96b4c9',.014)
  }
 })
 if(s.spread)k.part('单分子油膜','把铺开的纯油酸近似看成紧密排列的单分子层。',[0,-.886,0],()=>{
  const layer=k.cyl(x,1.789,0,1,.038,translucent('#ff9b3c',.697))
  layer.scale.x=rx*a;layer.scale.z=ry*a
  k.hot(layer,spread,'pointer')
  const rim=k.ring(x,1.813,0,1,.013,'#e58c21','y')
  rim.scale.x=rx*a;rim.scale.y=ry*a
 })
 k.part('透明方格板','格心落在膜内就计一格，比较两种网格的精度。',[0,-1.757,0],()=>{
  const full=k.box(x,2.728,0,w,.088,w,translucent('#78cdf9',.132),.033)
  k.hot(full,scale,'pointer')
  for(const d of [-1,1]){
   k.box(x,2.725,d*w/2,w,.094,.047,k.ink,.012)
   k.box(x+d*w/2,2.725,0,.047,.094,w,k.ink,.012)
  }
  const grid=k.plate(x,2.778,0,w,w,(c,W,H)=>{
   const b=W/32
   c.fillStyle='rgba(248,153,34,.277)'
   for(const [i,j] of cells)c.fillRect((16+i)*b,(16+j)*b,b*s.cell,b*s.cell)
   for(let i=0;i<=32;i+=s.cell){
    c.fillStyle=i%4?'rgba(40,90,130,.61)':'rgba(32,85,123,.89)'
    const w=i%4?1.38:2.48
    c.fillRect(i*b,0,w,H);c.fillRect(0,i*b,W,w)
   }
  },'oil.grid.'+[s.cell,s.spread,rx].join('-'))
  grid.rotation.x=-Math.PI/2
  k.hot(grid,scale,'pointer')
 })
 // This magnified cross section stays separate when the apparatus closes.
 // The kinks indicate the bent hydrocarbon tails, not an atom count.
 k.part('水面局部放大','亲水的羧基朝向水，疏水的烃链伸向空气。',fixed,()=>{
  k.shadow(2.502,.035,.092,5.285,2.669,.217)
  k.hot(k.box(2.499,1.084,0,4.058,.916,1.466,translucent('#298ee3',.517),.064),spread,'pointer')
  k.box(2.499,1.549,0,4.058,.032,1.466,'#62bfe0',.013)
  k.box(2.499,.557,0,4.184,.179,1.514,k.steel,.055)
  if(!s.spread)return
  for(let n=0;n<9;n++){
   const q=.84+.383*n,z=.048+.164*(n%2)
   const head=[q,1.563,z]
   k.hot(k.ball(...head,.173,coral),spread,'pointer')
   for(const d of [-1,1])k.ball(q+d*.096,1.451,z+.035,.092,'#ffe0c9')
   let prev=head
   for(let j=1;j<=8;j++){
    const point=[q+.051*(j%2)+(j>4?.053*(j-4):0),1.629+.162*j,z+.055*Math.sin(j)]
    k.rod(prev,point,.058,k.gold)
    k.hot(k.ball(...point,.079,'#eaac38'),spread,'pointer')
    prev=point
   }
  }
 })
 if(k.open<.82)return
 note(k,[x-.861,2.781,-1.334],[-3.29,3.433,-1.726],s.cell+' cm 方格板')
 note(k,[x-1.924,.809,1.903],[-3.762,.661,2.625],'浅盘与水面')
 if(s.spread){
  note(k,[x+.216,1.813,ry*a],[-1.931,1.781,2.569],'油膜')
  note(k,[1.123,2.873,.099],[1.085,3.775,.113],'疏水端')
  note(k,[3.881,1.578,.044],[4.07,.881,1.039],'亲水端',coral)
  k.label(2.51,4.282,0,'单分子层 · 放大示意',.209,slate,true)
  k.label(2.296,.357,1.138,k.hidden?'d ≈ V / S':'d ≈ '+size.toFixed(2)+' nm',.209,cyan,true)
 }else k.label(2.564,2.271,0,'点击水面铺膜',.246,cyan,true)
}

function syringe(k,s){
 const {pressure}=gas(s)
 const x=-2.236,y=2.834,w=3.273,x1=x+w,u=x+s.volume*w/80,Y=1.127
 const move=(a,dx)=>({volume:step(a.volume+dx*80/w,1,20,80)})
 const hot=o=>k.hot(o,move,'ew-resize')
 k.shadow(-.101,.013,0,11.242,3.683,.249)
 k.part('绝对压强表','指针表示密闭状态下的绝对压强。点击表盘恢复到 300 K。',fixed,()=>{
  const x=-3.827,Y=2.932
  for(const o of dial(k,x,Y,0,.918,true))k.hot(o,clicked(()=>({temp:300})),'pointer')
  for(const d of [-1,1])k.cyl(x,Y+d*.968,0,.116,.101,k.steel)
  needle(k,x,Y,.196,.918,(pressure-125)*rad)
  k.ring(x,Y,.244,.849,.044,k.steel)
  k.cyl(x,Y,.238,.824,.049,k.glass,'z')
  k.cyl(x,1.959,0,.141,.196,k.gold)
  for(let i=0;i<=3;i++)k.cyl(x,1.788+i*.039,0,.137,.021,k.steel)
 })
 k.part('连接软管','将针筒与压力表相连，模型中忽略软管的容积。',[0,.282,0],()=>{
  k.tube([[-3.827,1.55,0],[-3.819,1.033,0],[-3.412,.874,0],[-2.956,1.036,0],[-2.872,2.352,0],[-2.642,y-.282,0]],.081,'#2b465b')
  k.cyl(-3.827,1.48,0,.128,.239,slate)
  k.cyl(-2.659,y-.282,0,.146,.231,k.steel,'x')
  k.cyl(-2.607,y-.282,0,.167,.137,cyan,'x')
 })
 k.part('带刻度针筒','深色密封圈靠近气体的一侧对准体积刻度。',fixed,()=>{
  k.cyl(x+.5*w+.209,y,0,.673,w+.418,k.glass,'x')
  for(const X of [x,x1+.418]){
   k.ring(X,y,0,.649,.042,'#6998b8','x')
   k.ring(X+.035,y,0,.675,.019,k.steel,'x')
  }
  k.cyl(x-.037,y,0,.673,.092,k.steel,'x')
  k.cyl(x-.242,y,0,.135,.373,k.steel,'x')
  k.cyl(x-.169,y,0,.201,.172,k.ink,'x')
  k.box(x1+.421,y,0,.14,2.034,1.213,k.steel,.078)
  k.cyl(x1+.423,y,0,.621,.158,k.ink,'x')
  k.cyl(x1+.423,y,0,.522,.173,'#aacce1','x')
  ruler(k,x+w/2,y-.313,.609,w,.284,40,5,i=>2*i,'gas-cylinder','mL')
  k.rod([x+.082,y+.437,.496],[x1+.266,y+.437,.496],.019,translucent('#ffffff',.853))
 })
 k.part('密封圈与活塞','保持气体质量不变，移动活塞改变密闭体积。',[0,y-Y,0],()=>{
  hot(k.cyl(u+.143,Y,0,.606,.288,k.ink,'x'))
  for(const d of [.045,.234]){
   hot(k.ring(u+d,Y,0,.602,.043,slate,'x'))
   k.ring(u+d,Y,0,.62,.011,'#aacde6','x')
  }
  hot(k.cyl(u+.316,Y,0,.432,.093,k.steel,'x'))
  hot(k.cyl(u+.396,Y,0,.206,.091,k.gold,'x'))
 })
 k.part('推杆和手柄','等温条件下压缩封闭气体，压强增大。',[-.434,y-Y,0],()=>{
  const a=u+.871,b=a+2.792
  hot(k.cyl(a+.239,Y,0,.171,.598,k.steel,'x'))
  for(const d of [-1,1])hot(k.box((a+b)/2,Y,0,b-a,d>0?.079:.562,d>0?.562:.079,'#9ab8d6',.027))
  for(let j=0;j<5;j++)hot(k.cyl(a+.053*j,Y,0,.186,.024,k.steel,'x'))
  hot(k.cyl(b,Y,0,.641,.158,k.blue,'x'))
  hot(k.cyl(b+.095,Y,0,.571,.056,slate,'x'))
  hot(k.ring(b+.135,Y,0,.468,.016,k.steel,'x'))
 })
 const run=u-x
 k.cyl(x+.5*run,y,0,.595,run,translucent('#449eee',.107),'x')
 for(let j=0;j<31;j++){
  const q=tau*j*.381966,r=.499*Math.sqrt((j*.73205+.15)%1)
  k.ball(x+.055+(run-.11)*((j*.414214+.123)%1),y+r*Math.sin(q),r*Math.cos(q),.048,s.temp>300?coral:k.blue)
 }
 if(k.open<.82)return
 hot(k.cyl(u+.047,y,0,.604,.094,translucent('#345c87',.47),'x'))
 k.line([[u,Y+.61,0],[u,y+.19,0]],slate,.052)
 k.line([[u+.446,Y,0],[u+.858,Y,0]],slate,.046)
 note(k,[-3.775,3.794,.021],[-3.423,4.355,.175],'绝对压强表')
 note(k,[-3.433,.873,.013],[-3.514,.349,.649],'连接软管')
 note(k,[.863,3.379,.011],[.398,4.222,.153],'带刻度针筒')
 note(k,[u+.16,.619,.09],[u-.067,.324,.614],'密封活塞')
 note(k,[u+3.654,1.704,.029],[u+3.322,2.123,.438],'推杆')
 k.label(3.379,3.464,.286,'密闭时 · '+s.volume+' mL',.211,cyan,true)
}

function cylinder(k,s){
 const {V,T,q,w}=thermo(s)
 const x=-.494,base=.841,stop=base+V*.607,locked=s.mode==='fixed',isolated=s.mode==='insulated'
 const move=(o,dx,dy)=>locked?{temp:step(o.temp+dy*89,5,200,450)}:{vol:step(o.vol+dy/.607,.1,2,4.5)}
 const cycle=clicked(o=>({mode:{isobaric:'fixed',fixed:'isothermal',isothermal:'insulated',insulated:'isobaric'}[o.mode]}))
 const color=T>300?coral:T<300?'#127ade':cyan
 const hot=o=>k.hot(o,move,'ns-resize')
 k.shadow(.059,.017,0,10.832,3.625,.214)
 k.part('透明气缸','封闭定量气体，示意气缸截面积保持不变。',fixed,()=>{
  k.cyl(x,2.34,0,1.126,2.992,k.glass)
  for(const y of [base,3.841]){
   k.ring(x,y,0,1.129,.082,k.steel,'y')
   k.ring(x,y+.078,0,1.085,.031,slate,'y')
  }
  for(const a of [-1,1]){
   k.cyl(x+a*1.164,2.357,0,.056,3.212,k.steel)
   for(const y of [.812,3.933])k.cyl(x+a*1.164,y,0,.111,.138,k.ink)
  }
  for(let i=0;i<10;i++)k.box(x-.665,base+i*.3035,.929,i%2?.132:.263,.023,.037,slate)
  k.rod([x+.693,base+.102,.89],[x+.693,3.728,.89],.024,translucent('#ffffff',.761))
 })
 k.part('气体系统','内能变化只与初、末温度有关，微粒颜色表示末温相对高低。',fixed,()=>{
  const h=stop-base
  k.cyl(x,base+h/2,0,1.027,h,translucent(color,.098))
  for(let i=0;i<48;i++){
   const q=2.4*i,r=.981*Math.sqrt((.326+i*.528)%1)
   k.ball(x+r*Math.sin(q),base+.098+(h-.196)*((i*.414214+.526)%1),r*Math.cos(q),.054,color)
  }
 })
 k.part('活塞与密封环',locked?'活塞固定，气体体积不变，外界不做体积功。':'压缩时外界做正功，膨胀时外界做负功。',[-3.383,0,0],()=>{
  const cx=x+3.383
  hot(k.cyl(cx,stop+.152,0,1.036,.303,k.steel))
  for(const dy of [.053,.206])hot(k.ring(cx,stop+dy,0,1.014,.063,k.ink,'y'))
  hot(k.cyl(cx,stop+.347,0,.357,.102,slate))
  hot(k.cyl(cx,stop+.676,0,.139,.604,k.steel))
  hot(k.cyl(cx,stop+.964,0,.773,.132,locked?slate:k.blue))
  for(let j=0;j<6;j++)bolt(k,cx+.631*Math.sin(j*tau/6),stop+.313,.631*Math.cos(j*tau/6),.069,true)
 })
 k.part('底座和热接触面',isolated?'隔热层阻断热交换，Q = 0。':'点击底座切换过程，金属底面允许气体与热源交换热量。',[3.02,0,0],()=>{
  const cx=x-3.02,hue=isolated?slate:q>0?coral:q===0?cyan:'#368adc'
  for(const d of [.247,.366,.485,.611])k.hot(k.cyl(cx,d,0,1.19,.079,k.steel),cycle,'pointer')
  k.hot(k.cyl(cx,.436,0,1.088,.514,slate),cycle,'pointer')
  k.hot(k.cyl(cx,.727,0,1.156,.221,isolated?k.ink:k.gold),cycle,'pointer')
  for(const d of [.311,.426,.552])k.ring(cx,d,0,1.085,.041,glow(hue,1,.215),'y')
  if(isolated)k.cyl(cx,.823,0,1.169,.054,white)
 })
 if(k.open<.82)return
 k.line([[x+1.107,stop,0],[x+2.347,stop,0]],slate,.05)
 k.line([[x-1.107,base,0],[x-1.867,base,0]],slate,.05)
 note(k,[x-.537,3.839,.855],[x-.529,4.481,.92],'气缸')
 note(k,[x+3.831,stop+.238,.82],[x+4.525,stop+.619,.928],'活塞')
 note(k,[x-3.323,.748,.918],[x-3.482,1.666,.991],isolated?'隔热层':'热接触面')
 const heat=q>0?'吸热':q<0?'放热':'无热交换'
 const work=w>0?'外界做正功':w<0?'外界做负功':'不做体积功'
 if(Math.abs(q)>.001){
  const a=[-3.389,2.677,0],b=[-1.867,2.677,0]
  k.arrow(q>0?a:b,q>0?b:a,q>0?coral:cyan,.047)
 }
 if(Math.abs(w)>.001){
  const a=[2.877,1.397,0],b=[2.877,.61,0]
  k.arrow(w>0?a:b,w>0?b:a,k.blue,.047)
 }
 k.label(-3.172,3.178,0,k.hidden?'热量 Q':heat+' · Q',.223,slate,true)
 k.label(2.93,.414,.739,k.hidden?'外界做功 W':work+' · W',.223,slate,true)
 k.label(x,.53,1.066,k.hidden?'气体系统':fmt(T,1)+' K',.214,slate,true)
}
export default {
 W06:{detail:'分层看油膜',drawDetail:monolayer,detailHint:'点击浅盘铺膜或清洗，点击方格板切换网格大小',detailFrame:{span:10.61,height:6.096,center:[-.094,1.976,0],pitch:24,yaw:-10}},
 W07:{detail:'拆解注射器',drawDetail:syringe,detailHint:'横拖活塞改变密闭体积，点击压力表恢复至 300 K',detailFrame:{span:10.96,height:5.549,center:[0,2.156,0],pitch:13,yaw:-17}},
 W08:{detail:'拆解热力气缸',drawDetail:cylinder,detailHint:'点击底座切换过程，上下拖活塞调末体积，等容时调末温',detailFrame:{span:10.71,height:5.782,center:[-.169,2.246,0],pitch:14,yaw:-14}}
}
