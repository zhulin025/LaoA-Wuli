import {film,gas,thermo} from './hs-wave-thermal.js'
import {rad,tau,step,fmt,slate,white,coral,cyan,translucent,foot,needle,dial,title,badge} from './rig-wave-kit.js'

function dish(k,s){
 const x=-1.419,u=.172,D=32*u
 k.shadow(x,.007,0,7.76,7.38,.35)
 k.box(x,.167,0,D+.53,.29,D+.53,k.steel,.133)
 k.box(x,.313,0,D+.282,.131,D+.282,white,.062)
 for(const side of [-1,1]){
  k.box(x+side*(D+.25)/2,.49,0,.156,.52,D+.381,'#b8d8e7',.062)
  k.box(x,.49,side*(D+.25)/2,D+.377,.52,.16,'#b8d8e7',.058)
  k.box(x+side*(D+.25)/2,.749,0,.098,.025,D+.343,white,.012)
  k.box(x,.749,side*(D+.25)/2,D+.355,.025,.098,white,.012)
 }
 k.box(x,.459,0,D+.12,.207,D+.12,'#8fdaf0',.046)
 k.box(x,.547,0,D+.13,.106,D+.13,translucent('#48adff',.28),.044)
 const {rx,ry}=film(s)
 const drop=(o,dx,dy,click)=>click?{spread:!o.spread}:null
 if(s.spread){
  const oil=k.cyl(x,.615,0,rx*u,.028,'#ffcd63')
  oil.scale.z=ry*u
  const rim=k.ring(x,.636,0,rx*u,.015,'#cf871e','y')
  rim.scale.y=ry*u
  k.hot(oil,drop,'pointer')
 }
 const sheet=k.plate(x,.645,0,D,D,(c,W,H)=>{
  for(let i=0;i<=32;i+=s.cell){
   c.fillStyle=i%4===0?'#205580ba':'#35698e70'
   const lw=i%4===0?.0022:.0015
   c.fillRect(W*i/32-W*lw/2,0,W*lw,H)
   c.fillRect(0,H*i/32-H*lw/2,W,H*lw)
  }
  title(c,W*.085,H*.045,s.cell+' cm',W*.033)
 },'wave.filmgrid.'+s.cell)
 sheet.rotation.x=-Math.PI/2
 k.hot(sheet,drop,'pointer')
 k.label(x,.475,3.032,'32 cm',.192,slate,true)
}
function pipette(k,s){
 const a=[.31,1.18,-.408],b=[1.834,3.511,-.865]
 const tip=t=>a.map((v,j)=>v+t*(b[j]-v))
 const part=o=>k.hot(o,(p,dx,dy,click)=>click?{spread:!p.spread}:null,'pointer')
 part(k.rod(tip(0),tip(.251),.061,k.glass))
 part(k.rod(tip(.202),tip(.818),.137,translucent('#a7def9',.31)))
 k.rod(tip(.025),tip(.652),.044,'#eba42e')
 k.rod(tip(.224),tip(.657),.096,'#f4c353')
 for(let i=0;i<10;i++)k.rod(tip(.282+i*.044),tip(.286+i*.044),.14,slate)
 part(k.rod(tip(.796),tip(.844),.216,k.ink))
 part(k.rod(tip(.84),tip(1.05),.194,k.red))
 part(k.ball(...tip(1.05),.195,k.red))
 if(!s.spread){
  const bead=k.ball(a[0],a[1]-.163,a[2],.079,k.gold)
  bead.scale.y=.128;part(bead)
 }
}
function measureOil(k,s){
 const x=3.186,z=.385
 foot(k,x,z,1.365,1.31,.23)
 k.cyl(x,1.718,z,.409,2.95,translucent('#bce9ff',.242))
 k.ring(x,3.195,z,.413,.042,k.steel,'y')
 k.ring(x,.317,z,.41,.04,k.steel,'y')
 const liquid=k.cyl(x,1.498,z,.384,2.28,translucent('#ffc054',.61))
 k.cyl(x,2.637,z,.383,.012,'#ffcc5e')
 const scale=k.plate(x,1.499,z+.42,.73,2.53,(c,W,H)=>{
  for(let i=0;i<=20;i++){
   const y=(.125+i*.114)/2.53*H
   c.fillStyle='#314969';c.fillRect(.03*W,y,W*(i%5?.202:.355),.004*H)
   if(i%5===0)title(c,.714*W,y,((20-i)/20).toFixed(2),.059*H)
  }
 },'wave.graduate')
 const change=(a,dx,dy)=>({drops:step(a.drops+dy*10,1,35,70)})
 k.hot(scale,change,'ns-resize');k.hot(liquid,change,'ns-resize')
 k.label(x,3.613,z,'1 mL · '+s.drops+' 滴',.209,slate,true)
}
const W06={
 center:[0,1.23,0],pitch:40,yaw:-11,span:10.54,height:6.36,
 hint:'点击滴管或浅盘铺膜和清洗，上下拖量筒调节滴数',
 draw(k,s){dish(k,s);pipette(k,s);measureOil(k,s)}
}

// The same sample of 36 illustrative particles is shown at every volume.
// Its locations are fixed in reduced coordinates; no molecular dynamics fit.
const particles=Array.from({length:36},(_,i)=>{
 const r=.88*Math.sqrt((.29+i*.569840291)%1),a=tau*((.41+i*.754877666)%1)
 return [r*Math.sin(a),r*Math.cos(a),(.31+i*.418788)%1]
})
const W07={
 center:[.27,2.004,0],pitch:13,yaw:-9,height:4.89,span:10.66,
 hint:'左右拖动蓝色活塞柄，点击表盘恢复到 300 K',
 draw(k,s){
  const {box,cyl,steel,ink,ring,hot}=k
  const y=1.31,z=.36,left=-3.515,x=left+s.volume*.0575,tip=x+4.041
  const p=gas(s)
  const adjust=(o,dx)=>({volume:step(o.volume+dx/.0575,1,20,80)})
  const part=o=>hot(o,adjust,'ew-resize')
  k.shadow(-.635,.007,0,8.11,2.42,.28)
  for(const X of [-3.34,.809]){
   foot(k,X,z,.933,1.82,.246)
   box(X,.566,z,.364,.75,.849,slate,.062)
   ring(X,y,z,.703,.049,steel,'x')
  }
  cyl(-1.078,y,z,.681,5.05,k.glass,'x')
  cyl(left-.12,y,z,.705,.181,steel,'x')
  cyl(left-.389,y,z,.223,.477,ink,'x')
  cyl(left-.572,y,z,.255,.072,steel,'x')
  const gasColor=s.temp>300?coral:s.temp<300?cyan:'#197cdd'
  cyl((left+x)/2,y,z,.648,x-left,translucent(gasColor,.089),'x')
  for(const [a,b,f] of particles)k.ball(left+.057+(x-left-.115)*f,y+a*.606,z+b*.606,.047,gasColor)
  part(cyl(x+.117,y,z,.66,.235,ink,'x'))
  part(cyl(x+.131,y,z,.667,.06,slate,'x'))
  part(cyl(x+.274,y,z,.631,.112,steel,'x'))
  part(cyl((x+.308+tip)/2,y,z,.24,tip-x-.308,steel,'x'))
  part(box((x+.308+tip)/2,y,z,tip-x-.308,.77,.124,white,.024))
  box(1.475,y,z,.109,1.946,1.185,steel,.052)
  part(cyl(tip,y,z,.79,.184,k.blue,'x'))
  part(cyl(tip+.087,y,z,.632,.055,slate,'x'))
  part(ring(tip+.121,y,z,.551,.03,steel,'x'))
  for(let j=0;j<=80;j++){
   const X=left+j*.0575
   if(j%5===0){
    k.rod([X,y+.296,z+.616],[X,y+.543,z+.437],.013,slate)
    if(j%10===0)k.label(X,y+.713,z+.396,''+j,.147,slate)
   }else k.line([[X,y+.303,z+.618],[X,y+.419,z+.54]],'#40627f')
  }
  k.label(-4.036,y+.697,z+.397,'mL',.15,slate)
  const tx=2.542,ty=3.026,tz=-.959
  foot(k,tx,tz,1.566,1.067,.205)
  cyl(tx,1.066,tz,.122,1.75,steel)
  k.tube([[-4.123,y,z],[-4.406,y,z],[-4.545,y+.277,-.185],[-4.478,2.485,-.792],[-3.725,2.929,-1.236],[.121,2.86,-1.244],[1.422,ty,tz]],.063,ink)
  dial(k,tx,ty,tz,1.215,true).forEach(o=>hot(o,(a,dx,dy,click)=>click?{temp:300}:null,'pointer'))
  needle(k,tx,ty,tz+.206,1.215,(p.pressure-125)*rad)
  badge(k,tx,ty-.493,tz+.13,.71,.246,s.temp+' K',slate,'#f8fcff')
 }
}

function calorimeter(k,s,V,T){
 const {box,cyl,ring,steel,ink}=k
 const x=-1.965,y=.633+V*.653
 const color=T>300?coral:T<300?'#1983e1':cyan
 const closed=s.mode==='fixed'
 const drag=(a,dx,dy)=>closed?{temp:step(a.temp+dy*75,5,200,450)}:{vol:step(a.vol+dy/.653,.1,2,4.5)}
 const part=o=>k.hot(o,drag,'ns-resize')
 foot(k,x,0,3.691,3.304,.243)
 cyl(x,.402,0,1.562,.327,ink)
 cyl(x,.57,0,1.466,.127,steel)
 ring(x,.414,0,1.551,.039,color,'y')
 for(let i=0;i<12;i++)box(x-.531+.094*i,.408,1.573,.039,.126,.064,ink,.01)
 cyl(x,2.247,0,1.237,3.249,translucent('#b3e1f9',.169))
 for(const Y of [.665,3.874])ring(x,Y,0,1.249,.061,steel,'y')
 const air=translucent(color,.126)
 cyl(x,(.633+y)/2,0,1.205,y-.633,air)
 for(const [a,b,f] of particles)k.ball(x+a*1.207,.716+(y-.801)*f,b*1.207,.06,color)
 for(const side of [-1,1]){
  cyl(x+side*1.315,2.274,0,.067,3.439,steel)
  cyl(x+side*1.315,3.93,0,.091,.166,slate)
  if(s.mode==='insulated'){
   for(let j=0;j<4;j++)cyl(x+side*1.311,1.085+j*.784,0,.173,.749,'#d89c53')
  }else if(closed)box(x+side*1.216,y+.174,0,.526,.14,.301,k.red,.022)
 }
 part(cyl(x,y+.143,0,1.217,.283,steel))
 for(const rise of [.049,.219])part(ring(x,y+rise,0,1.195,.033,ink,'y'))
 part(cyl(x,y+.707,0,.165,.952,steel))
 part(cyl(x,y+1.168,0,.63,.136,closed?slate:k.blue))
 part(box(x,y+1.253,0,.677,.063,.296,k.steel,.026))
 badge(k,x,.428,1.632,1.088,.265,fmt(T,1)+' K',white,'#193c58')
}
function energyConsole(k,s,a){
 const {box,steel}=k
 const x=2.264
 foot(k,x,0,2.751,1.499,.253)
 k.cyl(x,.623,0,.177,.895,steel)
 box(x,2.568,0,3.488,3.372,.358,k.ink,.143)
 box(x,2.568,.173,3.324,3.208,.097,white,.061)
 badge(k,x,3.749,.23,2.846,.462,'ΔU = Q + W','#114472','#eaf1fa')
 const list=[['Q',a.q,coral],['W',a.w,'#1468bd'],['ΔU',a.u,cyan]]
 for(let i=0;i<3;i++){
  const [name,value,color]=list[i],y=3.034-i*.686
  const w=Math.abs(value)*.003
  badge(k,x-.997,y+.201,.24,.562,.278,name,color,'#f1f6fb')
  badge(k,x+.872,y+.201,.24,1.16,.269,k.hidden?'? J':fmt(value,1)+' J',color,'#f1f6fb')
  box(x,y-.09,.24,2.561,.128,.046,'#c5d4e1',.021)
  box(x,y-.09,.288,.024,.21,.047,slate,.01)
  if(w>.001)box(x+.5*value*.003,y-.09,.296,w,.12,.041,color,.016)
 }
 for(const [i,mode] of ['isobaric','fixed','isothermal','insulated'].entries()){
  const X=x-.951+.634*i
  const b=box(X,1.181,.267,.549,.238,.096,s.mode===mode?k.blue:slate,.049)
  k.hot(b,(a,dx,dy,click)=>click?{mode}:null,'pointer')
  badge(k,X,1.185,.318,.485,.196,['等压','等容','等温','绝热'][i],'#ffffff',s.mode===mode?'#086de2':'#39516c')
 }
}
const W08={
 center:[0,2.478,0],pitch:14,yaw:-12,height:5.69,span:9.15,
 hint:s=>s.mode==='fixed'?'活塞锁定，竖拖灰色把手调节末温度':'上下拖蓝色活塞柄，轻点能量表下方按钮切换过程',
 draw(k,s){
  const a=thermo(s)
  calorimeter(k,s,a.V,a.T)
  energyConsole(k,s,a)
 }
}
export default {W06,W07,W08}
