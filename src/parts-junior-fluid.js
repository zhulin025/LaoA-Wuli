import {pressureValues} from './statics.js'
import {equilibrium} from './buoyancy.js'
import {view,off,axis,note,rad,tau,path,snap,ink,blue,red,paper,ice,amber,silver,tint,plinth,bolt,print,text,vTicks,sphere,vessel,onClick} from './parts-junior-kit.js'

function thermometer(k,s){
 const temperature=s.from+(s.target-s.from)*(s.t>=6?1:1-Math.exp(-s.t*.98))
 const zero=1.478,length=2.617,y=zero+temperature*length/100
 const pos={liquid:.704,air:1.594,base:.392}
 const dy=pos[s.position]-.704
 const shift=(a,dx,v)=>{
  const h=pos[a.position]+v
  const position=h>1.159?'air':h<.534?'base':'liquid'
  return position===a.position?null:{position}
 }
 const glass=tint('#8bd0ee',.285)
 k.part('盛水烧杯','玻璃泡要完全浸没，不能碰杯壁或杯底。',[3.142,0,0],()=>{
  k.shadow(-3.142,.01,0,2.421,1.958)
  k.playable(vessel(k,-3.142,.122,0,.979,1.864,1.194))
  k.playable(k.cyl(-3.142,.087,0,1.093,.092,k.ink))
  note(k,[-3.619,1.306,.711],[-3.427,2.438,.672],s.water+' ℃ 水样',blue)
 })
 k.part('玻璃泡','薄壁玻璃泡内装有测温液体，受热时液体膨胀。',[-.223,0,0],()=>{
  k.hot(sphere(k,.223,.704+dy,0,.208,.218,.192,glass),shift)
  k.hot(sphere(k,.223,.704+dy,0,.175,.189,.161,k.red),shift)
  note(k,[.371,.713+dy,.084],[1.049,.553+dy,.074],'玻璃泡',red)
 })
 k.part('毛细管与液柱','细管把测温液体微小的体积变化转成可见的高度变化。',[-.223,0,0],()=>{
  k.hot(k.cyl(.223,2.61+dy,0,.117,3.581,glass),shift)
  k.hot(k.cyl(.223,(.836+y)/2+dy,0,.044,y-.836,k.red),shift)
  k.cyl(.223,4.408+dy,0,.115,.121,k.ink)
  k.ring(.223,4.521+dy,0,.091,.022,silver)
  note(k,[.188,3.139+dy,.082],[-.838,3.503+dy,.179],'毛细管')
  note(k,[.193,1.42+dy,.078],[-.789,1.243+dy,.113],'液柱',red)
 })
 k.part('刻度标尺','待液柱稳定后平视液面，按每小格 1 ℃ 读数。',[-1.92,0,0],()=>{
  k.playable(k.box(2.247,2.768+dy,-.162,1.201,3.211,.152,paper,.063))
  k.playable(print(k,2.25,2.775+dy,-.082,1.183,3.153,'temp-detail',(c,w,h)=>{
   vTicks(c,79,h/2+(2.775-zero)*200,-length*200,100,10,i=>i,1,52,30)
   text(c,'℃',w/2,24,30)
  }))
  k.arrow([1.65,y+dy,.016],[2.009,y+dy,.016],k.red,.031)
  note(k,[2.774,3.628+dy,-.103],[3.559,3.884+dy,-.029],'刻度板')
  if(!k.hidden)k.label(3.521,2.092+dy,-.025,temperature.toFixed(1)+' ℃',.229,red,true)
 })
 axis(k,[.27,y+dy,.046],[1.624,y+dy,.046])
}

function boiling(k,s){
 const boilingPoint=({80:93.5,101.3:100,120:104.8})[s.pressure]
 const temp=Math.min(boilingPoint,s.start+s.power*s.t/420),boiling=temp>=boilingPoint
 const x=-.252
 k.part('电热器底座','有效功率越大，同质量的水升高相同温度所需时间越短。',off,()=>{
  plinth(k,x,0,3.743,2.387,.216)
  k.playable(k.box(x,.582,0,3.712,.625,2.366,k.ink,.092))
  k.label(x-.404,.607,1.205,s.power+' W',.233,paper)
  const knob=k.cyl(x+.995,.581,1.224,.242,.243,silver,'z')
  k.hot(knob,(a,dx,dy,click)=>({power:click?(a.power===700?280:a.power+70):snap(a.power+dx*210,280,700,70)}))
  const angle=(s.power-490)*.009
  k.rod([x+.995,.581,1.364],[x+.995+.185*Math.sin(angle),.581+.185*Math.cos(angle),1.364],.018,k.ink)
  note(k,[x+1.208,.551,1.261],[2.995,.644,1.258],'功率旋钮')
 })
 k.part('螺旋电热丝','电流通过电热丝时，电能转化为内能。',[0,-.542,0],()=>{
  k.cyl(x,1.502,0,1.336,.118,ice)
  k.cyl(x,1.566,0,1.242,.011,k.ink)
  const wire=path(180,t=>{
   const r=.229+.946*t
   return [x+r*Math.cos(t*tau*5),1.618,r*Math.sin(t*tau*5)]
  })
  k.playable(k.tube(wire,.053,s.t>0?'#f25b2d':'#99adbc'))
  for(const p of [wire[0],wire.at(-1)])k.rod(p,[p[0],1.316,p[2]],.039,k.steel)
  k.ring(x,1.571,0,1.291,.041,silver,'y')
  note(k,[x-1.113,1.617,.418],[-3.196,1.466,.663],'电热丝',red)
 })
 k.part('导热板','导热板将热量传给烧杯，扩大接触面积。',[0,-1.066,0],()=>{
  k.playable(k.cyl(x,2.282,0,1.39,.178,silver))
  for(let i=0;i<5;i++)k.ring(x,2.374,0,.294+i*.233,.012,k.steel,'y')
  note(k,[x+1.271,2.345,.147],[2.468,2.346,.256],'导热板')
 })
 k.part('烧杯与水','水沸腾时持续吸热，气压不变时温度保持稳定。',[0,-1.623,0],()=>{
  k.playable(vessel(k,x,2.927,0,1.075,1.516,.978))
  if(temp>boilingPoint-15){
   const n=boiling?19:6
   for(let i=0;i<n;i++){
    const phase=(i*.447+s.t*.135)%1,r=.25+.208*(i%4),angle=i*2.4
    k.ball(x+r*Math.cos(angle),3.056+phase*(boiling?.879:.54),r*Math.sin(angle),boiling?.024+.067*phase:.057*(1-phase),tint('#ebfdff',.73))
   }
  }
  note(k,[x-.959,4.282,.382],[-3.059,4.088,.471],'烧杯与水',blue)
  if(!k.hidden)k.label(x,3.539,1.107,temp.toFixed(1)+' ℃',.199,blue,true)
 })
 k.part('温度探头','把玻璃泡浸没在水中，防止贴底或碰壁。',[-1.591,-1.623,0],()=>{
  k.playable(k.cyl(1.768,4.042,0,.095,1.426,k.glass))
  k.cyl(1.768,3.438+temp*.005,0,.036,.262+temp*.01,k.red)
  k.ball(1.768,3.317,0,.115,k.red)
  k.cyl(1.768,4.771,0,.11,.124,k.ink)
  note(k,[1.824,4.316,.074],[2.914,4.146,.087],'温度探头')
 })
 for(const u of [-1.084,1.084])axis(k,[x+u,.921,0],[x+u,2.901,0])
}

function pressure(k,s){
 const p=pressureValues(s),cycle=a=>({face:({left:'up',up:'right',right:'down',down:'left'})[a.face]})
 const depth=(a,dx,dy,click)=>click?cycle(a):{depth:snap(a.depth-dy/.106,3,25,.5)}
 const y=3.65-.106*s.depth,r=.572
 // Local cross-section, shown with the inlet toward the viewer. The dial
 // orientation is drawn separately so rotation changes no pressure reading.
 k.part('橡皮膜','液体压强使薄膜向探头内凹，压缩腔内空气。',[2.036,0,-.652],()=>{
  // Local normal is +z. The rim stays fixed while increasing pressure
  // pushes the centre of the membrane into the air cavity, towards -z.
  const bulge=.018+.223*p.pressure/3000
  const skin={color:'#d75948',roughness:.74,metalness:0}
  for(let i=0;i<17;i++){
   const q=(i+.5)/17
   k.ring(-3.276,y,.806-bulge*(1-q*q),q*r,.023,skin)
  }
  k.hot(k.cyl(-3.276,y,.834,.563,.022,tint('#ee7265',.039),'z'),depth)
  k.hot(k.ring(-3.276,y,.779,.609,.064,k.ink),depth)
  note(k,[-3.72,y+.327,.832],[-3.682,y+.936,.909],'橡皮膜',red)
  const a=({up:90,left:180,down:270,right:0})[s.face]*rad
  k.arrow([-3.276,y,1.065],[-3.276+.417*Math.cos(a),y+.417*Math.sin(a),1.065],paper,.035)
 })
 k.part('探头气腔','膜内气压的变化由软管传到压强计左管。',[0,0,0],()=>{
  k.hot(k.cyl(-1.24,y,-.302,.655,.246,k.ink,'z'),depth)
  k.ring(-1.24,y,.049,.544,.059,silver)
  k.cyl(-1.24,y,-.149,.495,.017,'#316384','z')
  for(const z of [-.135,-.056,.022])k.ring(-1.24,y,z,.568,.088,k.ink)
  k.ring(-1.24,y,.104,.552,.057,k.steel)
  for(let i=0;i<6;i++){
   const a=tau*i/6
   bolt(k,-1.24+.607*Math.sin(a),y+.607*Math.cos(a),.065,.043)
  }
  k.hot(k.cyl(-1.24,(4.24+y)/2,-.381,.07,4.24-y,k.steel),depth)
  k.hot(k.cyl(-1.24,4.124,-.381,.15,.406,k.blue),depth)
  note(k,[-1.093,y-.416,.087],[-.279,y-.441,.22],'气腔')
  k.label(-2.404,4.597,-.38,'深度 '+s.depth+' cm',.192,blue,true)
 })
 k.part('密封软管','保持软管气密，漏气会使液面高度差偏小。',off,()=>{
  k.tube([[-1.24,4.229,-.381],[-.875,4.605,-.419],[.32,3.849,-.47],[1.11,4.554,-.081],[1.391,4.184,.031]],.063,k.ink)
  k.cyl(1.391,4.169,.031,.149,.191,k.ink)
  note(k,[.101,3.933,-.287],[.255,3.218,-.137],'密封软管')
 })
 k.part('U 形管','两侧液面高度差越大，探头处液体压强越大。',off,()=>{
  const cx=2.244,L=1.391,R=3.097,H=2.333
  plinth(k,cx,-.181,2.946,1.211,.207)
  k.box(cx,2.348,-.251,2.316,4.007,.172,ice,.118)
  k.box(cx,2.352,-.11,2.181,3.863,.132,paper,.064)
  print(k,cx,H,-.036,1.223,3.497,'tube-grad',(c,w,h)=>{
   for(const d of [-1,1])vTicks(c,d===1?2:w-2,h/2-315,630,60,10,null,d,46)
   for(let i=-15;i<=15;i+=5)text(c,Math.abs(i),w/2,h/2+21*i,31)
  })
  const bend=[[L,.716,.031],[L+.075,.539,.031],[L+.299,.441,.031],[R-.299,.441,.031],[R-.075,.539,.031],[R,.716,.031]]
  k.tube(bend,.129,k.glass)
  k.tube(bend,.08,k.red)
  for(const [a,q] of [[L,H-.0525*p.diff],[R,H+.0525*p.diff]]){
   k.cyl(a,2.419,.031,.129,3.406,k.glass)
   k.cyl(a,(q+.716)/2,.031,.081,q-.716,k.red)
   if(s.guides)k.line([[a,q,.031],[3.949,q,.031]],red,.061)
  }
  k.ring(R,4.129,.031,.127,.017,k.steel,'y')
  note(k,[2.828,.438,.147],[3.731,.553,.27],'U 形管')
  if(!k.hidden&&s.guides)k.label(3.86,H,.107,p.diff.toFixed(2)+' cm',.179,red,true)
 })
 axis(k,[-2.636,y,.624],[-1.842,y,.139])
}

function buoyancy(k,s){
 const p=equilibrium(s),color=p.liquid.color,u=.178,level=2.051,bottom=level-9*u
 const actualBottom=level-p.actual*u,c=-1.342
 const drag=(a,dx,dy)=>({depth:snap(a.depth-dy/u,-2.5,9,.1)})
 const cycle=a=>({fluid:({water:'salt',salt:'oil',oil:'water'})[a.fluid]})
 const x=-3.235
 const gaugeY=4.688-(p.actual+2.5)*.17
 k.part('弹簧测力计','静止悬挂且不触底时，重力减示数得到浮力。',[c-x,0,0],()=>{
  const y=gaugeY
  k.hot(k.box(x,y,.061,.569,1.437,.338,k.blue,.094),drag)
  k.hot(k.box(x,y,.233,.463,1.301,.072,paper,.027),drag)
  k.hot(print(k,x,y,.276,.427,1.235,'buoyancy-gauge',(c,w,h)=>vTicks(c,7,14,h-28,25,5,i=>i/5,1,28,22)),drag)
  k.box(x,y+.5475-.219*p.tension,.295,.417,.044,.051,k.red,.014)
  k.ring(x,y+.821,.071,.115,.029,k.steel)
  k.hot(k.ring(x,y-.803,.042,.092,.024,k.steel),drag)
  note(k,[x-.252,y+.246,.157],[-4.243,y+.419,.289],'测力计')
  if(s.magnify&&!k.hidden)k.label(x,y-1.162,.054,p.tension.toFixed(2)+' N',.194,blue,true)
 })
 k.part('实验圆柱','圆柱高 5 cm。浸入越深，排开液体的体积增大，直至全浸没。',off,()=>{
  const y=actualBottom+2.5*u,r=Math.sqrt(20/Math.PI)*u
  k.hot(k.cyl(c,y,0,r,5*u,k.gold),drag)
  for(const a of [-1,1])k.ring(c,y+a*.41,0,r-.017,.018,amber,'y')
  k.hot(k.ring(c,y+.504,0,.078,.021,k.steel),drag)
  const hook=gaugeY-.895
  const top=y+.581
  if(hook>top){
   if(p.slack)k.tube([[c,hook,0],[c-.408,(top+hook)/2,.059],[c,top,0]],.013,ink)
   else k.rod([c,hook,0],[c,top,0],.014,ink)
  }
  if(k.open>.787)k.line([[x+.099,hook+.09,0],[c,hook+.09,0],[c,hook,0]],'#729db9',.058)
  note(k,[c-.271,y,.385],[c-.898,y-.31,.55],'圆柱',amber)
 })
 k.part('溢水杯与托网','浮力等于排开液体的重力。触底时托网也提供支持力。',off,()=>{
  plinth(k,c,0,2.773,2.169,.187)
  vessel(k,c,bottom-.114,0,1.097,1.967,level-bottom+.059,color)
  for(let i=-7;i<=7;i++){
   const x=.131*i,d=Math.sqrt(.972-x*x)
   k.rod([c+x,bottom-.014,-d],[c+x,bottom-.014,d],.013,k.steel)
   k.rod([c-d,bottom-.025,x],[c+d,bottom-.025,x],.012,k.steel)
  }
  k.ring(c,bottom-.015,0,.987,.023,k.steel,'y')
  onClick(k,k.label(c,.552,1.142,p.liquid.name,.196,p.liquid.labelColor||blue,true),cycle)
  note(k,[c+.978,1.806,.156],[.408,1.518,.269],'溢水杯',blue)
 })
 k.part('溢水管','溢水口的高度决定初始液面，先加满液体再浸入圆柱。',[0,-.376,-.077],()=>{
  const pipe=[[c+1.046,level+.449,.077],[.426,level+.449,.077],[.734,level+.359,.077],[1.075,level+.187,.077],[1.136,level+.036,.077]]
  k.tube(pipe,.098,k.glass)
  k.ring(...pipe[0],.106,.017,silver,'x')
  k.ring(...pipe.at(-1),.098,.017,silver,'y')
  note(k,[.487,2.544,.079],[.761,3.163,.125],'溢水管')
 })
 k.part('收集杯与电子秤','收集杯已去皮，读数就是排开液体的质量。',[-1.579,0,0],()=>{
  const x=2.721
  plinth(k,x,0,2.392,1.917,.193)
  k.box(x,.454,0,2.369,.402,1.836,ice,.078)
  k.box(x,.455,.912,1.644,.344,.067,k.ink,.035)
  k.label(x,.46,.966,p.displaced.toFixed(1)+' g',.216,'#92ffe6')
  k.cyl(x,.716,0,.941,.138,silver)
  const jar=vessel(k,x,.786,0,.677,.785,.00577*p.volume,color)
  onClick(k,jar,cycle)
  print(k,x+.066,1.126,.688,.51,.683,'buoyancy-collector',(c,w,h)=>vTicks(c,w-4,h-11,-115.4,10,5,i=>i*10,-1,29,21))
  note(k,[x+.579,1.492,.233],[3.634,2.007,.409],'收集杯')
  if(!k.hidden)k.label(x,2.986,0,'排液 '+p.volume.toFixed(1)+' mL',.195,blue,true)
  axis(k,[1.152,level+.035,.077],[2.614,1.614,.027])
 })
}
export default {
 '4.1.3':view('拆解温度计',thermometer,'上下拖动玻璃泡，点击右侧标尺开始测量',9.834,6.037,[0,2.623,0],9,-12),
 '4.2.1':view('拆解加热装置',boiling,'点击烧杯开始加热，拖动旋钮改变功率',9.352,5.59,[0,2.27,0],16,-16),
 '4.2.3':view('拆解压强计',pressure,'拖动探头改变深度，点击切换探头方向',10,5.55,[0,2.397,0],11,-12),
 '4.2.4':view('拆解溢水装置',buoyancy,'上下拖动圆柱或测力计，点击收集杯切换液体',10.076,6.189,[0,2.645,0],12,-12)
}
