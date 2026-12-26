import {rad,tau,path,snap,ink,aqua,blue,red,paper,ice,rim,silver,tint,plinth,stand,clampHead,print,text,vTicks,vessel,onClick} from './rig-junior-kit.js'
import {pressureValues} from './statics.js'

const bulbY={air:2.189,liquid:1.019,base:.452}
function probe(k,s,heating){
 const x=-1.667,bottom=heating?.827:.265,level=1.357
 const bulb=heating?1.449:bulbY[s.position]
 const max=heating?110:100
 const boilingPoint=({80:93.5,101.3:100,120:104.8})[s.pressure]
 const temp=heating?Math.min(boilingPoint,s.start+s.power*s.t/420):
  s.from+(s.target-s.from)*(s.t>=6?1:1-Math.exp(-s.t*.98))
 const boiling=heating&&temp>=boilingPoint-1e-8
 const base=plinth(k,x-.482,-.15,4.331,2.852,.174)
 stand(k,x-1.636,-.682,4.869,base)
 const grip=heating?4.51:3.473
 clampHead(k,x-1.636,grip,-.682,x,-.11)
 k.ring(x,grip,-.11,.126,.039,k.ink,'y')
 if(heating){
  k.playable(k.box(x,.469,0,2.862,.411,2.317,k.ink,.104))
  k.playable(k.cyl(x,.686,0,1.129,.218,k.steel))
  const hot=s.t>0
  for(let i=0;i<4;i++)k.ring(x,.807,0,.354+.229*i,.026,hot?'#ef6537':'#868f9f','y')
  k.label(x-.273,.482,1.183,s.power+' W',.181,paper)
  k.playable(k.cyl(x+.669,.476,1.172,.119,.092,hot?k.red:k.blue,'z'))
 }
 const jar=vessel(k,x,bottom,0,1.023,2.018,level)
 k.playable(jar)
 const grad=print(k,x-.548,bottom+1.01,.874,.499,1.658,'beaker-grad',(c,w,h)=>{
  vTicks(c,51,h-26,-260,10,2,null,-1,46)
 })
 grad.rotation.y=-.541
 const thermX=x,thermZ=-.091
 const zero=bulb+.528,columnTop=zero+2.25*temp/max
 // The bulb and stem are a single draggable glass instrument. The separate
 // enlarged scale carries every one-degree division, including above 100 °C.
 const bind=obj=>{
  if(heating)k.playable(obj)
  else k.hot(obj,(a,dx,dy,click)=>{
   const yy=bulbY[a.position]+dy
   const position=yy<.735?'base':yy>1.602?'air':'liquid'
   return position===a.position?null:{position}
  })
 }
 bind(k.cyl(thermX,bulb+1.54,thermZ,.115,2.938,k.glass))
 bind(k.ball(thermX,bulb,thermZ,.133,k.red))
 bind(k.cyl(thermX,(bulb+columnTop)/2,thermZ,.038,columnTop-bulb,k.red))
 bind(k.cyl(thermX,bulb+2.989,thermZ,.117,.146,k.ink))
 k.ring(thermX,bulb+3.118,thermZ,.085,.021,k.steel)
 bind(print(k,x+.026,zero+1.125,.035,.164,2.301,'thermometer-'+max,(c,w,h)=>{
  vTicks(c,w-1,h-5,-450,max,10,null,-1,29)
 }))
 const top=bottom+.055+level
 if(heating&&temp>boilingPoint-18){
  const count=boiling?23:Math.ceil((temp-boilingPoint+18)*.52)
  for(let i=0;i<count;i++){
   const a=tau*i*.381966,r=.302+(i%4)*.16,u=(s.t*(.134+.009*(i%7))+i*.3707)%1
   const y=bottom+.165+u*(level-.126)*(boiling?1:.674)
   const radius=boiling?.026+u*(.044+(i%4)*.012):.043*(1-u*.755)
   k.ball(x+Math.cos(a)*r+.02*Math.sin(i+u*tau),y,r*Math.sin(a),radius,tint('#f5ffff',.68))
  }
  if(boiling)for(let i=0;i<7;i++){
   const phase=(s.t*.147+i/7)%1
   const a=tau*i/7
   k.ball(x+.642*Math.cos(a)+.084*Math.sin(tau*phase),top+phase*1.469,.418*Math.sin(a),.078+.073*phase,tint('#d5e6f1',.32))
  }
 }
 // The magnified thermometer is linked to the real liquid column by a leader.
 const left=.967,zeroY=.766,span=3.633,y=zeroY+span*temp/max
 k.box(1.956,2.604,-.19,2.247,4.765,.203,ice,.135)
 k.box(1.956,2.604,-.076,2.105,4.656,.048,paper,.052)
 const board=print(k,1.956,2.604,-.049,2.081,4.625,'thermal-detail-'+max,(c,w,h)=>{
  text(c,'温度 / ℃',w/2,52,45)
  vTicks(c,158,h/2+(2.604-.766)*200,-span*200,max,10,i=>i,1,71,33)
 })
 k.playable(board)
 k.cyl(1.426,2.608,.015,.078,3.932,ice)
 k.cyl(1.426,(y+.672)/2,.04,.058,y-.672,k.red)
 k.ball(1.426,.635,.03,.119,k.red)
 k.arrow([left+.013,y,.05],[1.318,y,.05],k.red,.028)
 k.line([[x+.128,columnTop,.095],[left,y,.062]],'#7797af',.057)
 if(!k.hidden)k.label(2.662,y,.067,temp.toFixed(1),.18,red,true)
 const status=heating?(boiling?'沸腾':s.t?'升温中':'等待加热'):({liquid:'浸在水中',air:'离开液面',base:'接触杯底'})[s.position]
 k.label(x+.691,bottom+2.265,-.189,status,.183,heating||s.position==='liquid'?aqua:red,true)
 if(heating)k.label(x-1.56,5.087,-.642,s.pressure+' kPa',.174,ink,true)
}
function pressure(k,s){
 const p=pressureValues(s),pitch=.103
 const A=-2.254,base=.252,top=3.386,probeY=top-pitch*s.depth
 plinth(k,A,0,2.944,2.694,.16)
 vessel(k,A,base,0,1.212,3.643,top-base-.055,p.liquid.color)
 const cycle=a=>({fluid:({water:'salt',salt:'oil',oil:'water'})[a.fluid]})
 onClick(k,k.cyl(A,base+.054,0,1.181,.078,silver),cycle)
 const grad=print(k,A-.559,top-1.353,1.076,.579,2.909,'depth-ruler',(c,w,h)=>{
  vTicks(c,w-2,h/2-270.6,515,25,5,i=>i,-1,34,26)
 })
 grad.rotation.y=-.477
 onClick(k,k.label(A,.514,1.271,p.liquid.label,.203,p.liquid.labelColor,true),cycle)
 const drag=(a,dx,dy,click)=>{
  if(click)return {face:({left:'up',up:'right',right:'down',down:'left'})[a.face]}
  return {depth:snap(a.depth-dy/pitch,3,25,.5)}
 }
 const x=A+.102,z=.283
 const a=({left:180,up:90,right:0,down:-90})[s.face]*rad
 const Q=t=>[x+Math.cos(a)*t,probeY+Math.sin(a)*t,z]
 k.hot(k.rod(Q(-.263),Q(-.126),.241,k.ink),drag)
 k.hot(k.rod(Q(-.126),Q(-.024),.294,silver),drag)
 k.hot(k.rod(Q(-.024),Q(.019),.265,k.red),drag)
 k.hot(k.rod(Q(-.297),Q(-.263),.08,k.steel),drag)
 k.hot(k.rod([x,probeY,-.367],[x,probeY,z],.064,k.ink),drag)
 k.hot(k.rod([x,probeY,-.367],[x,4.389,-.367],.062,silver),drag)
 k.hot(k.cyl(x,4.25,-.367,.103,.376,k.blue),drag)
 k.hot(k.label(x,4.727,-.36,'探头  '+s.depth+' cm',.19,blue,true),drag)
 const C=2.131,arm=.703,L=C-arm,R=C+arm,center=2.42,scale=.105
 const bottom=.452,open=4.323
 plinth(k,C,0,2.91,1.463,.173)
 k.box(C,2.44,-.282,2.491,4.422,.142,ice,.142)
 k.box(C,2.432,-.193,2.328,4.291,.067,paper,.067)
 k.label(C,4.338,-.121,'cm',.178,ink)
 print(k,C,center,-.152,1.147,3.482,'pressure-cm',(c,w,h)=>{
  const top=h/2-15*scale*200
  for(const dir of [-1,1])vTicks(c,dir>0?4:w-4,top,630,60,10,null,dir,53)
  for(let i=-15;i<=15;i+=5)text(c,Math.abs(i),w/2,h/2+i*scale*200,32)
 })
 // Only the left arm is connected to the probe. The right arm vents to air.
 k.tube([[x,4.377,-.367],[x+.119,4.633,-.367],[x+.58,4.723,-.398],[-.61,3.796,-.35],[.265,4.559,-.054],[L-.221,4.75,.013],[L,4.583,0],[L,open,0]],.052,k.ink)
 k.cyl(L,open,0,.144,.139,k.ink)
 k.ring(R,open,0,.105,.022,rim,'y')
 const low=center-p.diff*scale*.5,high=center+p.diff*scale*.5
 const bend=[[L,bottom+.3,0],[L+.096,bottom+.09,0],[L+.3,bottom,0],[R-.3,bottom,0],[R-.096,bottom+.09,0],[R,bottom+.3,0]]
 k.tube(bend,.107,k.glass)
 for(const X of [L,R])k.cyl(X,(bottom+.3+open)/2,0,.107,open-bottom-.3,k.glass)
 k.tube(bend,.075,k.red)
 for(const [X,q] of [[L,low],[R,high]])k.cyl(X,(q+bottom+.3)/2,0,.075,q-bottom-.3,k.red)
 if(s.guides){
  k.line([[L,low,0],[3.861,low,0]],red,.058)
  k.line([[R,high,0],[3.861,high,0]],red,.058)
  k.rod([3.813,low,0],[3.813,high,0],.013,k.red)
  for(const Y of [low,high])k.rod([3.731,Y,0],[3.891,Y,0],.016,k.red)
  if(!k.hidden)k.label(3.85,center,.07,p.diff.toFixed(2)+' cm',.174,red,true)
 }
}
export default {
 '4.1.3':{draw:(k,s)=>probe(k,s,false),span:8.087,height:5.819,center:[-.421,2.658,0],pitch:10,yaw:-11,
  hint:'上下拖动温度计改变玻璃泡位置，点击烧杯开始测量'},
 '4.2.1':{draw:(k,s)=>probe(k,s,true),span:8.087,height:5.819,center:[-.421,2.572,0],pitch:12,yaw:-11,
  hint:'点击烧杯或加热器启动与暂停，观察气泡和液柱'},
 '4.2.3':{draw:pressure,span:9.872,height:5.461,center:[.207,2.354,0],pitch:10,yaw:-8,
  hint:'拖动探头调节深度，点击探头换朝向，点击液体名称切换液体'}
}
