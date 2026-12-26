import {az,base,circle,coral,cos,deep,dial,emitter,glow,hypot,light,pi,post,rad,round,samples,sea,sin,slide,sqrt,stamp,tau} from './exp-optics-kit.js'

function tank(k){
 base(k,0,8.826,5.388)
 k.box(0,.466,0,8.532,.172,5.12,sea,.071)
 for(const j of [-1,1]){
  k.box(0,.671,j*2.478,8.615,.271,.108,k.steel,.034)
  k.box(4.241*j,.671,0,.108,.271,5.027,k.steel,.034)
 }
}
const ripple={
 id:'SO06',lesson:'X1.3.4',also:['X1.3.1','X1.3.2'],title:'双源水波干涉槽',icon:'Waves',
 question:'两个同频同相的波源一起振动，为什么有些位置看起来一直不动？',
 principle:'两列同频同相、等振幅的波在路程差为整倍波长时加强，半奇数倍时减弱。取波速 30 cm/s，不计几何扩散和反射。槽底亮度表示合振幅大小，水面线条演示慢放的瞬时位移。',
 steps:['沿两波源中垂线移动黄色测点。','改变探针位置，寻找路程差接近半个波长的位置。','缩短波长，再比较加强区的疏密。'],
 ranges:[['d','波源间距',8,36,2,22,'cm'],['lambda','波长',4,14,.5,8,'cm'],['x','测点横坐标',-38,38,1,7,'cm']],
 read:s=>{const diff=Math.abs(hypot(s.x-s.d/2,31)-hypot(s.x+s.d/2,31));return [['波源频率',round(30/s.lambda),'Hz'],['两路程之差',round(diff),'cm'],['测点振幅与单源之比',round(2*Math.abs(cos(pi*diff/s.lambda)),3),'']]},
 center:[0,.98,0],height:6.15,span:10,pitch:48,yaw:-7,animate:true,hint:'横拖黄色测点，切换俯视比较干涉条纹',detail:'拆解水波槽',
 draw(k,s,t){
  const d=s.d*.05,w=tau/(s.lambda*.1),phase=w*.75*t
  k.lift('水槽和投影板','颜色越亮，稳定干涉图样中该点的合振幅越大。',[0,-.21,-.47],()=>{
   tank(k)
   k.plate(0,.564,0,8.38,4.84,(c,W,H)=>{
    const nx=194,ny=112
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
     const x=8.38*((i+.5)/nx-.5),z=4.84*((j+.5)/ny-.5)+1.49
     const q=Math.abs(cos(w*(hypot(x+d,z)-hypot(x-d,z))*.5))
     c.fillStyle='rgb('+[10+q*24,61+q*109,112+q*88].map(Math.round).join(',')+')'
     c.fillRect(i*W/nx,j*H/ny,W/nx+1,H/ny+1)
    }
   },'tank/'+[d,w]).rotation.x=-pi/2
   for(let j=0;j<=41;j++){
    const z=-2.32+j*.113
    k.line(samples(128,u=>{
     const x=(u-.5)*8.294
     const h=sin(w*hypot(x-d,z+1.49)-phase)+sin(w*hypot(x+d,z+1.49)-phase)
     return [x,.775+h*.078,z]
    }),{color:'#aeffff',opacity:.76})
   }
  })
  k.lift('同步振子','电机带动两根振杆同步接触水面。',[0,.982,-.433],()=>{
   for(const j of [-1,1]){
    k.cyl(j*2.751,1.29,-2.459,.066,1.241,k.steel)
    const x=j*d
    k.box(x,1.812,-1.996,.302,.234,1.254,light,.059)
    k.hot(k.cyl(x,1.719,-1.49,.228,.442,j===-1?az:coral),slide('d',20*j,8,36,2),'ew-resize')
    k.cyl(x,1.164-.069*sin(phase),-1.49,.033,.862,k.steel)
    k.ball(x,.744-.069*sin(phase),-1.49,.09,k.gold)
   }
   k.cyl(0,1.793,-2.459,.077,5.868,k.ink,'x')
  })
  k.lift('测量探针','黄色探针横向移动，测量位置到两个波源的路程差。',[0,.557,.847],()=>{
   const x=s.x*.1
   k.hot(k.ball(x,1.106,1.61,.125,k.gold),slide('x',10,-38,38),'ew-resize')
   k.rod([x,.718,1.61],[x,1.073,1.61],.028,deep)
   if(k.open<.04)for(const j of [-1,1])k.line([[x,1.011,1.61],[j*d,1.011,-1.49]],'#ffed63',.119)
  })
 }
}

const film={
 id:'OP12',lesson:'X1.4.3',title:'薄膜干涉与彩色条纹',icon:'Aperture',
 question:'透过同一束白光，厚度逐渐变化的肥皂膜为何出现彩色条纹？',
 principle:'在空气中的肥皂膜近似垂直照明时，两束反射光的光程差为 2nd，并有一次半波损失。反射加强满足 2nd = (m + 1/2)λ。模型取 n = 1.33，取红绿蓝三种波长近似合成颜色。高度以圆膜顶部为起点。',
 steps:['拖动测量标线比较不同厚度处的反射。','增大膜厚梯度，观察条纹间距。','切换单色光，寻找反射最弱的位置。'],
 ranges:[['gradient','每厘米增厚',40,200,5,120,'nm'],['h','测点高度坐标',0,10,.1,4.2,'cm']],
 choices:[['lambda','照明',[[0,'白光'],[630,'红光'],[540,'绿光'],[460,'蓝光']],0]],
 read:s=>{const d=s.h*s.gradient,l=s.lambda||540;return [['膜厚',round(d,1),'nm'],['几何光程差 2nd',round(2.66*d),'nm'],['相邻亮纹间距（选色或绿光）',round(l/2.66/s.gradient),'cm'],['相对反射强度（同上）',round(sin(pi*2.66*d/l)**2,3),'']]},
 center:[0,2.59,0],height:5.96,span:8.72,yaw:-9,pitch:8,detail:'拆解干涉架',hint:'上下拖动圆膜中的标线，比较膜厚与反射强度',
 draw(k,s){
  const x=.686,y=2.646,r=1.985
  k.lift('支架与皂液槽','皂膜上下厚度不一，在竖直方向形成彩色干涉条纹。',[0,0,-1.297],()=>{
   base(k,x,5.39,1.83)
   k.box(x,.513,0,4.482,.264,.81,sea,.061)
   k.cyl(x+2.562,2.663,0,.071,4.63,k.steel)
   k.rod([x+2.56,4.842,0],[x,4.842,0],.064,k.ink)
   k.cyl(x,4.844,0,.111,.371,k.steel)
   k.ball(x,5.086,0,.117,k.red)
  })
  k.lift('环形膜框','自由薄膜两侧是空气，上薄下厚。',[-.995,.492,.886],()=>{
   k.ring(x,y,0,r,.087,k.gold)
   k.ring(x,y,0,r+.114,.046,k.ink)
   const disc=k.cyl(x,y,0,r,.017,deep,'z')
   const adjust=slide('h',-5/r,0,10,.1,'y')
   k.hot(disc,adjust,'ns-resize')
   const pane=k.plate(x,y,.024,r*2,r*2,(c,W,H)=>{
    circle(c,W,H)
    for(let i=0;i<H;i++){
     const d=10*s.gradient*(i+.5)/H
     const rgb=[630,540,460].map(l=>Math.round(14+223*(!s.lambda||l===s.lambda?Math.abs(sin(pi*2.66*d/l)):0)))
     c.fillStyle='rgb('+rgb.join(',')+')';c.fillRect(-1,2*i/H-1,2,3/H)
    }
   },'film/'+[s.gradient,s.lambda])
   k.hot(pane,adjust,'ns-resize')
   k.ring(x,y+r*(1-s.h/5),.064,.117,.018,light)
   k.line([[x+.159,y+r*(1-s.h/5),.064],[x+r+.262,y+r*(1-s.h/5),.064]],light,.121)
  })
  k.lift('照明器','对比白光和单色光下的条纹。',[-.476,.151,.462],()=>{
   base(k,-3.141,1.691,1.461);post(k,-3.141,y)
   emitter(k,-3.141,y,({0:light,630:coral,540:'#2ce86a',460:az})[s.lambda])
   dial(k,-3.141,1.681,.233,.209,k.steel,s.lambda/240)
  })
 }
}

const polar={
 id:'OP13',lesson:'X1.4.6',title:'偏振片与消光现象',icon:'Aperture',
 question:'让两片偏振片的透振方向相互垂直，透射光怎样变化？',
 principle:'理想起偏器将自然光变成强度为原来一半的线偏振光。检偏器透射光强等于入射到检偏器的光强乘以两透振方向夹角的余弦平方。透镜上的金色直线表示透振方向。',
 steps:['两片平行时观察接收屏亮度。','转过 45°，比较透过第二片前后的光强。','继续转至 90° 和 180°，找出消光位置。'],
 ranges:[['a','两片夹角',0,180,1,42,'°'],['I','入射相对光强',10,100,5,100,'%']],
 read:s=>[['起偏后光强',s.I*.5,'%'],['检偏后光强',round(s.I*.5*cos(s.a*rad)**2),'%'],['相对起偏后的透过率',round(100*cos(s.a*rad)**2),'%']],
 center:[0,1.964,0],span:9.716,height:4.785,pitch:15,yaw:-32,detail:'拆解偏振光具座',hint:'横拖第二片转环改变夹角，观察右侧光斑',
 draw(k,s){
  const y=2.243,trans=s.I*.005*cos(s.a*rad)**2
  k.lift('自然光源和导轨','自然光通过第一片偏振片后成为线偏振光。',[0,-.238,-.39],()=>{
   base(k,0,8.811,1.741);post(k,-3.653,y);emitter(k,-3.653,y,'#ff5e3a')
   if(k.open<.049)for(const [x,X,v] of [[-3.054,-1.382,s.I/100],[-1.382,1.196,s.I*.005],[1.196,3.565,trans]]){
    if(v>.0002)k.rod([x,y,0],[X,y,0],.099,glow('#ff4000',sqrt(v)))
   }
  })
  for(let j=0;j<2;j++)k.lift(j?'检偏器':'起偏器',j?'改变第二片透振方向，检测振动分量。':'固定竖直的透振方向。',[j?.396:-.463,.751,j?.413:-.491],()=>{
   const x=j?1.196:-1.382,a=j?s.a*rad:0
   post(k,x,y-1.066)
   const ring=k.ring(x,y,0,1.157,.096,k.ink,'x')
   const film=k.cyl(x,y,0,1.139,.076,{color:'#48668c',opacity:.547},'x')
   k.ring(x-.071,y,0,1.16,.036,k.steel,'x')
   for(let i=0;i<24;i++){
    const w=i*tau/24
    k.rod([x-.084,y+cos(w)*1.061,sin(w)*1.061],[x-.084,y+cos(w)*1.156,sin(w)*1.156],.016,light)
   }
   const arrow=k.rod([x-.088,y+cos(a),sin(a)],[x-.088,y-cos(a),-sin(a)],.036,k.gold)
   if(j)for(const o of [ring,film,arrow])k.hot(o,slide('a',56,0,180),'ew-resize')
  })
  k.lift('接收屏','屏幕亮度用透射光强的平方根映射。',[.464,.373,-.537],()=>{
   post(k,3.67,y-1.08)
   k.box(3.678,y,0,.159,2.235,2.231,k.ink,.052)
   k.cyl(3.568,y,0,.553,.084,{color:'#142437',emissive:coral,emissiveIntensity:3*sqrt(trans)},'x')
  })
 }
}
const doppler={
 id:'SO07',lesson:'X1.3.5',also:['P2.2'],title:'移动声源与多普勒效应',icon:'Waves',
 question:'声源向右运动时，车前和车后的接收频率为什么不同？',
 principle:'设声速为 340 m/s，接收器固定，声源匀速向右。前方接收频率为 340f/(340−v)，后方为 340f/(340+v)。静止的空气中波前以相同速度扩散，圆圈由不同发声位置出发，按固定倍数慢放并循环。',
 steps:['先把声源速度降为零，比较左右波前间距。','增大车速，观察波前圆心位置。','保持车速不变，改变声源频率并比较两侧读数。'],
 ranges:[['v','声源速度',0,170,5,85,'m/s'],['f','声源频率',200,500,10,300,'Hz']],
 read:s=>[['前方接收频率',round(340*s.f/(340-s.v),1),'Hz'],['后方接收频率',round(340*s.f/(340+s.v),1),'Hz'],['前方波长',round((340-s.v)/s.f,3),'m']],
 center:[0,1.905,0],height:6.515,span:10,yaw:-4,pitch:11,animate:true,detail:'分开声源与接收器',hint:'向右拖动小车，提高速度，观察前方波面间距',
 draw(k,s,t){
  const phase=t*s.f/160,ratio=s.v/340,L=187/s.f,x=ratio*(187/160)*(t%6-3),y=1.942
  k.lift('匀速小车与声源','红色球代表随车移动的声源，模型自动重放。',[0,.68,.672],()=>{
   k.hot(k.box(x,y-.448,0,1.561,.382,.786,coral,.113),slide('v',61,0,170,5),'ew-resize')
   k.box(x+.126,y-.183,0,.692,.196,.644,light,.054)
   for(const i of [-1,1])for(const j of [-1,1]){
    k.cyl(x+i*.458,y-.648,j*.338,.214,.16,k.ink,'z')
    k.cyl(x+i*.458,y-.648,j*.412,.126,.041,k.steel,'z')
   }
   k.ball(x,y,0,.176,k.red)
   if(k.open<.05)for(let j=0;j<8;j++){
    const r=(j+phase%1)*L
    if(r<.1||r>1.91)continue
    k.line(samples(72,u=>[x-r*ratio+r*cos(u*tau),y+r*sin(u*tau),0]),{color:az,opacity:1-r/1.97})
   }
  })
  k.lift('声源轨道','以前进方向区分前方与后方。',[0,-.397,-.494],()=>{
   base(k,0,8.843,1.361)
   k.box(0,.682,0,8.13,.612,.79,deep,.079)
   k.box(0,1.031,0,8.23,.103,1.159,k.steel,.043)
   k.arrow([-.764,.698,.409],[.764,.698,.409],light,.04)
  })
  for(const j of [-1,1])k.lift(j===1?'前方接收器':'后方接收器','固定位置的接收器统计单位时间通过的波前数。',[.549*j,.143,.34],()=>{
   const u=3.917*j
   k.cyl(u,1.61,0,.069,1.394,k.steel)
   k.cyl(u,y,0,.236,.521,k.ink,'x')
   k.ball(u-.285*j,y,0,.206,k.steel)
   stamp(k,u,2.546,0,1.627,.302,k.hidden?'Hz':round(340*s.f/(340-j*s.v),1)+' Hz')
  })
 }
}
export default [ripple,film,polar,doppler]
