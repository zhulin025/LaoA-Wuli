import {resultant,hooke} from './hs-motion-forces.js'
import {orbitState,energyData,freeData} from './hs-motion-energy.js'
import {intervalData} from './hs-motion-linear.js'
import {projectileState} from './hs-motion-projectile.js'

const tau=Math.PI*2,navy='#18385b',sky='#116ad6',sea='#008575',copper={color:'#d97a3a',metalness:.65,roughness:.26},ivory='#e9f0f8'
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const snap=(x,l,h,d=1)=>Math.max(l,Math.min(h,+(Math.round(x/d)*d).toFixed(5)))
const sides=[-1,1]
function note(k,text,p,q){
 if(k.open<.8)return
 k.line([p,q],'#607d9e',.054)
 k.ball(...p,.043,k.gold)
 k.label(...q,text,.205,navy,true)
}
function screw(k,x,y,z,r=.079){
 k.cyl(x,y,z,r,.075,k.steel,'z')
 k.box(x,y,z+.039,1.28*r,.018,.006,k.ink).rotation.z=.62
}
function plinth(k,x,z,w,d){
 k.shadow(x,.001,z,w*1.48,d*1.7,.29)
 k.box(x,.16,z,w,.25,d,k.ink,.085)
 k.box(x,.308,z,w-.065,.09,d-.076,k.steel,.039)
 for(const i of sides)for(const j of sides){
   const px=x+i*(w*.5-.21),pz=z+j*(d*.5-.205)
   k.cyl(px,.361,pz,.073,.036,k.ink)
   k.box(px,.379,pz,.089,.012,.019,k.steel)
 }
}
function helix(k,start,end,r,turns,gauge,color,axis='x'){
 const n=turns*20
 return k.tube(seq(n+1,i=>{
   const a=i*tau/20,p=(end-start)*i/n+start,b=Math.cos(a)*r,c=Math.sin(a)*r
   return axis==='x'?[p,b,c]:[b,p,c]
 }),gauge,color)
}
function spring(k,s){
 const {box,cyl,ink,steel,gold}=k,y=4.55-hooke(s).length*.112
 const drag=(a,dx,dy)=>({mass:snap(a.mass-dy*a.k/.112,0,300,25)})
 k.lift('支架与夹头','固定弹簧上端，保证测量时悬点不动。',[-1.55,0,-.35],()=>{
   plinth(k,-.62,0,3,1.58)
   cyl(-1.6,2.62,0,.088,4.6,steel)
   cyl(-1.6,.55,0,.172,.42,ink)
   box(-1.6,4.82,0,.49,.38,.49,ink,.056)
   screw(k,-1.6,4.82,.271,.136)
   cyl(-.73,4.82,0,.078,1.93,steel,'x')
   box(0,4.81,0,.315,.184,.349,k.blue,.036)
   k.ring(0,4.62,0,.118,.023,gold)
 })
 k.lift('螺旋弹簧','在弹性限度内，伸长量和弹力大小成正比。',[0,0,0],()=>{
   const coil=helix(k,y,4.55,.316,15,.044,steel,'y')
   k.hot(coil,drag,'ns-resize')
   for(const h of [y,4.55]){
     cyl(0,h,0,.33,.079,ink)
     k.ring(0,h,0,.319,.024,gold,'y')
   }
   note(k,s.k+' N/m',[-.326,3.89,0],[-1.33,3.73,.43])
 })
 k.lift('指针与挂钩','视线与刻度面垂直，按指针位置读出长度。',[.64,-.36,.52],()=>{
   k.hot(cyl(0,y-.12,0,.32,.163,k.blue),drag,'ns-resize')
   k.ring(0,y-.32,0,.119,.027,steel)
   k.arrow([.16,y-.087,0],[.95,y-.087,0],k.red,.046)
 })
 k.lift('毫米刻度尺','分别记录原长和挂码后的长度，再相减。',[1.69,0,-.17],()=>{
   box(1.12,2.93,-.16,.76,3.49,.157,steel,.056)
   box(1.12,4.81,-.16,.8,.25,.3,ink,.037)
   screw(k,1.12,4.81,.028)
   k.plate(1.12,2.87,-.078,.662,3.36,(c,W,H)=>{
     c.fillStyle='#fcfdff';c.fillRect(0,0,W,H)
     c.fillStyle=navy;c.font='bold '+W*.29+'px Arial'
     for(let i=0;i<=300;i++){
       c.fillRect(0,i*H/300,i%10?i%5?.162*W:.266*W:.413*W,i%10?1.3:2.6)
       if(i%50===0)c.fillText(String(i/10),.49*W,Math.max(38,Math.min(H-8,i*H/300+19)))
     }
   },'spring-300')
 })
 k.lift('钩码','挂上钩码后，平衡时弹力大小等于所挂钩码的重力。',[-.86,-.56,.21],()=>{
   k.ring(0,y-.484,0,.103,.027,steel,'x')
   const h=.18+.00135*s.mass
   k.hot(cyl(0,y-.58-h/2,0,.398,h,s.mass?gold:k.glass),drag,'ns-resize')
   for(const d of [.035,h-.035])k.ring(0,y-.58-d,0,.396,.018,ink,'y')
   k.label(0,y-.595-h/2,.48,s.mass?s.mass+' g':'空载',.172,navy,true)
 })
}
function composition(k,s){
 const m=.52,A=s.a*m,{x,y,f}=resultant(s),B=(x-s.a)*m,Y=y*m,X=x*m
 const x0=-(Math.min(0,B)+Math.max(A,X))*.5,y0=2.49-Y*.46
 const at=(x,y,z)=>[x+x0,y+y0,z]
 k.lift('作用点','将两条分力的起点对齐在同一点。',[0,0,-1.81],()=>{
   k.box(0,2.48,-.128,6.49,4.11,.18,k.ink,.109)
   k.box(0,2.48,-.021,6.26,3.96,.05,ivory,.023)
   for(let i=-11;i<=11;i++)k.rod([i*.26,.55,.01],[i*.26,4.39,.01],.005,'#bed2e4')
   for(let i=-7;i<=7;i++)k.rod([-3.04,2.5+i*.26,.01],[3.04,2.5+i*.26,.01],.005,'#bed2e4')
   k.cyl(...at(0,0,.18),.128,.327,k.gold,'z')
   for(const i of sides)for(const j of sides)screw(k,i*3.11,2.47+j*1.85,.029)
 })
 k.lift('两条分力','拖动绿色端点调夹角，用两条分力作邻边。',[0,0,0],()=>{
   for(const [dx,dy,z,c] of [[A,0,.14,k.blue],[B,Y,.33,sea]]){
     k.arrow(at(0,0,z),at(dx,dy,z),c,.043)
     const pin=k.ball(...at(dx,dy,z),.109,c)
     if(z>.2)k.hot(pin,(_a,u,v)=>({b:snap(Math.hypot(B+u,Math.max(0,Y+v))/m,1,5,.1),angle:snap(Math.atan2(Math.max(0,Y+v),B+u)*360/tau,0,180)}))
   }
   k.ring(...at(0,0,.26),.157,.035,k.gold)
   k.label(...at(A,-.61,.16),'F₁',.218,sky,true)
   k.label(...at(B,Y+.42,.36),'F₂',.218,sea,true)
 })
 k.lift('合力与辅助线','平行四边形从作用点出发的对角线表示合力。',[0,0,1.85],()=>{
   k.box(0,2.47,.468,6.36,4.01,.042,k.glass,.02)
   k.line([at(A,0,.5),at(X,Y,.5),at(B,Y,.5)],navy,.09)
   k.cyl(...at(0,0,.54),.12,.063,k.red,'z')
   if(f)k.arrow(at(0,0,.56),at(X,Y,.56),k.red,.043)
   k.label(...at(X,Y+.4,.56),k.hidden?'F':'F = '+f.toFixed(2)+' N',.22,'#b83e22',true)
 })
}
function cart(k,s){
 const {box,cyl,ink,steel,blue,gold}=k
 k.lift('导轨','限制运动方向，调平后减小重力沿轨道的分量。',[0,0,0],()=>{
   plinth(k,0,0,7.2,2.46)
   for(const d of sides)cyl(0,.436,.92*d,.091,7.03,steel,'x')
   for(let i=0;i<=60;i++)box((i-30)*.11,.21,1.234,.014,i%5?.057:.13,.008,ivory)
 })
 k.lift('轮轴','两根轮轴保持平行，车轮沿导轨滚动。',[0,.39,0],()=>{
   for(const i of sides)cyl(1.16*i,1.029,0,.109,2.187,steel,'z')
 })
 for(const j of sides)k.lift(j>0?'近侧车轮':'远侧车轮','轮毂绕轮轴转动，滚动可减小运动阻力。',[0,.39,j*1.19],()=>{
   for(const i of sides){
     const x=i*1.16,z=j*.93
     cyl(x,1.028,z,.505,.365,ink,'z')
     cyl(x,1.028,z+j*.172,.378,.067,steel,'z')
     k.ring(x,1.028,z+j*.212,.32,.026,blue)
     for(let a=0;a<6;a++){
       const t=a*tau/6-s.t*s.t*s.force/s.mass
       cyl(x+.227*Math.cos(t),1.028+.227*Math.sin(t),z+j*.211,.045,.021,ink,'z')
     }
     screw(k,x,1.028,z+j*.233,.118)
   }
 })
 k.lift('车身','车身与砝码一起运动，二者都要计入总质量。',[0,1.23,0],()=>{
   box(0,1.254,0,3.82,.46,1.403,ink,.087)
   box(0,1.57,0,3.66,.478,1.46,blue,.13)
   box(0,1.825,0,2.79,.095,1.32,steel,.04)
   for(const d of sides){
     box(d*1.877,1.513,0,.18,.363,1.36,steel,.067)
     screw(k,d*1.41,1.578,.742)
   }
   k.ring(2.04,1.42,0,.119,.036,gold)
   k.arrow([2.25,1.42,0],[2.51+s.force*.733,1.42,0],k.red,.056)
   k.label(2.83,1.85,0,s.force+' N',.2,navy,true)
 })
 k.lift('配重块','每块增加 50 g。保持合力不变，比较不同质量的加速度。',[0,2.05,0],()=>{
   const n=Math.round((s.mass-.2)/.05)
   for(let i=0;i<Math.max(1,n);i++){
     const x=(i%4-1.5)*.643,y=1.985+Math.floor(i/4)*.217
     k.hot(box(x,y,0,.608,.203,1.144,n?gold:k.glass,.032),(a,u,v)=>({mass:snap(a.mass+v*.25,.2,1,.05)}),'ns-resize')
     if(n)box(x,y,.574,.319,.051,.01,ink)
   }
   k.label(0,4.996-2.05,.22,'总质量 '+s.mass+' kg',.22,navy,true)
 })
}
function launcher(k,s){
 const {ink,blue,cyl,box,steel,gold}=k,y=2.55
 const {t,end}=projectileState(s),phase=t/end,stroke=.14*Math.min(1,phase*20)
 k.lift('同步触发器','同一触发机构同时释放两球，保证下落时间可比较。',[-1.07,0,0],()=>{
   box(-1.81,y,0,1.05,1.477,2.966,ink,.178)
   box(-1.86,y,0,.995,1.123,2.99,blue,.154)
   for(const i of sides){
     for(const j of sides)screw(k,-1.86+i*.292,y+j*.36,1.502,.076)
     cyl(-1.22,y,i*.73,.444,.29,steel,'x')
     k.ring(-1.087,y,i*.73,.344,.042,gold,'x')
   }
   cyl(-1.81,y+.793,0,.263,.15,steel)
   k.playable(cyl(-1.81,y+.91-(t?.089:0),0,.202,.13,k.red))
   note(k,'同步触发',[-1.81,y+.95,0],[-1.49,4.28,.086])
 })
 k.lift('弹簧推杆','弹簧经推杆给蓝球水平初速度。左右拖动弹簧可改初速度。',[.46,0,.47],()=>{
   const left=-.97+.068*(s.speed-3),tip=.28+stroke
   cyl((tip-1.18)/2,y,.73,.071,tip+1.18,steel,'x')
   cyl(left+.095,y,.73,.336,.097,ink,'x')
   const hel=helix(k,left+.122,tip-.1,.274,9,.046,copper)
   hel.position.set(0,y,.73)
   k.hot(hel,(a,u)=>({speed:snap(a.speed+u,1,5,.1)}),'ew-resize')
   cyl(tip,y,.73,.344,.175,gold,'x')
   note(k,'弹簧推杆',[tip,y,.997],[.37,1.602,1.687])
 })
 k.lift('水平导向套','轴线水平，发射瞬间蓝球的竖直速度为零。',[1.65,0,.477],()=>{
   cyl(-.237,y,.73,.438,1.735,k.glass,'x')
   for(const x of [-1.057,.558]){
     k.ring(x,y,.73,.395,.069,steel,'x')
     k.ring(x+.076,y,.73,.395,.032,ink,'x')
   }
   for(const d of sides)cyl(-.25,y+d*.428,.73,.038,1.59,steel,'x')
   note(k,'导向套',[.48,y+.43,.73],[.745,3.674,.819])
 })
 k.lift('自由落体释放端','撤去约束时，金色球从静止开始下落。',[.64,0,-.76],()=>{
   cyl(-.361,y,-.73,.389,1.41,steel,'x')
   for(let i=0;i<6;i++)k.ring(-.884+i*.128,y,-.73,.387,.026,ink,'x')
   cyl(.397-stroke,y,-.73,.318,.229,blue,'x')
   note(k,'释放端',[-.16,y+.35,-.73],[.46,3.785,-.962])
 })
 k.lift('对照双球','两球竖直初速度相同，忽略空气阻力时它们同时落地。',[2.18,0,0],()=>{
   for(const j of sides){
     const x=.97+(j>0?phase*.172*s.speed:0),h=y-1.28*phase**2,z=(.73+.282*k.open)*j
     k.playable(k.ball(x,h,z,.449,j>0?blue:gold))
     k.line([[.97,y,z],[.97,1.27,z]],'#7d92aa',.07)
     k.label(x,h+j*(-.739),z,j>0?s.speed+' m/s':'0 m/s',.199,navy,true)
   }
 })
 if(k.open>.8)k.line([[-3.88,y,1.195],[3.15,y,1.195]],'#89a1ba',.081)
}
function centrifuge(k,s){
 const {ink,cyl,steel,ring,blue}=k,R=s.r*3.5,a=s.w*s.t
 const point=(r,y)=>[r*Math.cos(a),y,-r*Math.sin(a)]
 k.lift('驱动底座','支撑转盘，驱动转轴以设定的角速度旋转。',[0,0,0],()=>{
   plinth(k,0,0,4.72,2.97)
   cyl(0,.574,0,1.11,.49,blue)
   for(let i=0;i<3;i++)ring(0,.42+i*.132,0,1.11,.02,steel,'y')
   for(const i of sides)for(const j of sides)cyl(i*1.84,.407,j*1.02,.093,.112,k.gold)
   k.label(0,.564,1.18,s.w+' rad/s',.199,navy,true)
 })
 k.lift('转轴与轴承','同轴转动的各点角速度相等，线速度与半径成正比。',[0,.52,0],()=>{
   cyl(0,1.208,0,.123,1.075,steel)
   cyl(0,.904,0,.64,.194,ink)
   for(let i=0;i<14;i++)k.ball(.489*Math.cos(i*tau/14),1,.489*Math.sin(i*tau/14),.076,k.gold)
   ring(0,.969,0,.378,.083,steel,'y')
 })
 k.lift('转盘','同心圆标记不同轨道，点按圆盘可启动或暂停。',[0,1.34,0],()=>{
   k.playable(cyl(0,1.163,0,2.981,.294,ink))
   k.playable(cyl(0,1.336,0,2.973,.096,steel))
   for(const r of [.7,1.4,2.1,2.625,2.901])ring(0,1.39,0,r,.014,navy,'y')
   ring(0,1.176,0,2.981,.029,blue,'y')
   for(let i=0;i<48;i++){
     const p=i*tau/48,m=r=>[r*Math.cos(p),1.397,r*Math.sin(p)]
     k.rod(m(2.87),m(i%4?2.786:2.681),.014,ink)
   }
 })
 k.lift('径向杆','径向约束提供向心力，使小球的速度方向不断改变。',[0,2.43,0],()=>{
   k.rod(point(-2.74,1.44),point(2.74,1.44),.066,blue)
   cyl(0,1.568,0,.243,.421,ink)
   cyl(0,1.81,0,.154,.076,k.gold)
   k.rod(point(0,1.795),point(R,1.795),.052,steel)
 })
 k.lift('配重球','拖动配重改变半径。保持角速度不变时，向心力随半径增大。',[0,2.43,0],()=>{
   const ball=k.ball(...point(R,1.795),.251+.29*s.mass,k.gold)
   k.hot(ball,(a,dx,dy)=>({r:snap(a.r+dx/3.5,.2,.75,.05)}),'ew-resize')
   k.label(...point(R,2.491),s.mass+' kg',.238,navy,true)
 })
 if(k.open>.79){
   note(k,'转盘',[-2.62,2.742,.39],[-3.77,3.328,.54])
   note(k,'轴承',[-.52,1.527,.29],[-3.45,1.27,.395])
 }
}
function satellite(k,s){
 const {gold,cyl,ink,steel,box}=k
 k.lift('星体平台','容纳控制和供电设备。轨道运动由万有引力决定。',[0,0,0],()=>{
   box(0,2.41,0,1.71,1.44,1.51,gold,.094)
   for(const d of sides){
     box(0,2.41+d*.733,0,1.784,.122,1.551,ink,.031)
     for(const j of sides){
       box(d*.804,2.41,j*.747,.103,1.367,.098,steel,.024)
       screw(k,d*.812,2.41+j*.597,.806,.048)
     }
   }
   for(let i=0;i<7;i++)box(-.602+i*.2,2.41,.757,.161,1.227,.034,i%2?gold:copper,.016)
 })
 for(const d of sides)k.lift(d<0?'左太阳翼':'右太阳翼','电池片把太阳能转化为电能，为星上仪器供电。',[d*.817,0,0],()=>{
   const x=d*2.419
   cyl(d*1.087,2.42,0,.113,.576,steel,'x')
   cyl(d*1.172,2.42,0,.176,.25,gold,'x')
   box(x,2.42,0,2.26,1.435,.107,steel,.033)
   for(let i=0;i<6;i++)for(let j=0;j<4;j++){
     const X=x+(i-2.5)*.362,Y=2.42+(j-1.5)*.332
     box(X,Y,0,.344,.313,.143,(j+i)%2?'#123574':'#13438e',.017)
     box(X,Y,.074,.011,.308,.004,'#9dc2ea')
   }
   if(d<0)note(k,'太阳翼',[x,3.09,.071],[x-.397,3.923,.121])
 })
 k.lift('通信天线','与地面站交换遥测数据和指令。',[0,.925,0],()=>{
   cyl(0,3.414,0,.124,.533,steel)
   for(let i=0;i<9;i++)cyl(0,3.58+i*.031,0,.193+Math.sqrt(i)*.221,.041,steel)
   k.ring(0,3.838,0,.817,.048,k.gold,'y')
   for(const x of sides)k.rod([.616*x,3.823,0],[0,4.22,0],.021,ink)
   cyl(0,4.224,0,.088,.138,ink)
   note(k,'通信天线',[.53,3.849,.37],[1.85,3.761,.414])
 })
 k.lift('光学载荷','镜头和传感器接收光信号，形成观测数据。',[0,-.45,1.035],()=>{
   for(const [r,z,d,c] of [[.592,.837,.171,steel],[.494,1.142,.51,ink],[.517,1.355,.153,steel],[.393,1.449,.069,'#07365c']])cyl(0,2.404,z,r,d,c,'z')
   k.ring(0,2.404,1.494,.4,.041,k.gold)
   k.ball(0,2.404,1.422,.384,{color:'#1984d0',opacity:.31,roughness:.13})
   note(k,'光学载荷',[.478,2.321,1.229],[1.95,1.559,1.324])
 })
 if(!k.hidden)k.label(0,.247,0,'轨道高度 '+s.h+' km   ·   速度 '+orbitState(s).v.toFixed(2)+' km/s',.228,navy,true)
}
function tape(k,s){
 const {ink,steel,cyl,box}=k
 const data=energyData(s),y=3.827-2.486*data.x
 k.lift('压纸导板','让纸带沿竖直方向通过，减小与纸带间的摩擦。',[-1.93,0,-.293],()=>{
   box(0,4.31,-.289,1.805,1.158,.339,ink,.079)
   for(const j of sides){
     box(0,4.32+j*.482,-.142,1.7,.149,.24,steel,.037)
     for(const i of sides)screw(k,i*.713,4.32+j*.482,.02)
   }
   k.label(0,5.247,0,'导板',.21,navy,true)
 })
 k.lift('记录纸带','每隔 0.02 s 留下一点，点距随重物速度增大。',[0,0,0],()=>{
   box(0,(5.106+y)/2,0,.504,5.106-y,.048,'#fff7da',.019)
   for(let i=0;i<=Math.round(data.t/.02);i++){
     const h=y+2.486*4.9*(1-s.loss)*(.02*i)**2
     cyl(0,h,.032,i%5?.028:.052,.019,i%5?ink:k.red,'z')
   }
   k.label(0,5.48,.085,'纸带',.21,navy,true)
 })
 k.lift('电磁打点器','线圈驱动振片周期振动，打点针透过复写纸留下墨点。',[2.06,0,.48],()=>{
   box(0,4.277,1.295,1.327,1.104,.442,k.blue,.078)
   for(const i of sides){
     for(const j of sides)screw(k,i*.524,4.277+j*.41,1.525,.051)
     cyl(i*.304,4.938,1.26,.15,.271,steel)
     cyl(i*.304,5.056,1.26,.142,.127,i<0?k.red:ink)
     cyl(i*.304,5.124,1.26,.081,.03,k.gold)
   }
   box(0,4.288,1.52,.919,.429,.048,ink,.027)
   for(let i=0;i<13;i++)k.ring(0,4.29,.455+i*.052,.387,.031,copper)
   cyl(0,4.29,.642,.294,1.022,ink,'z')
   cyl(0,4.29,.122,.046,.182,steel,'z')
   k.label(0,4.29,1.56,'50 Hz',.204,'#f7fcff')
   k.label(0,5.502,.627,'打点器',.21,navy,true)
 })
 k.lift('重物与纸夹','重物牵引纸带下落。拖动重物逐点查看能量变化。',[-1.51,-.12,.176],()=>{
   box(0,y,0,.681,.105,.314,ink,.044)
   cyl(0,y-.161,0,.093,.277,steel)
   const h=.223+s.mass*.51
   k.hot(cyl(0,y-.241-h/2,0,.447,h,k.gold),(a,u,v,click)=>click?{play:!a.play,t:a.t>=.48?0:a.t}:{play:false,t:snap(Math.sqrt(Math.max(0,a.t**2-v/(4.9*2.486*(1-a.loss)))),0,.48,.02)},'ns-resize')
   k.ring(0,y-.223-h,0,.443,.027,ink,'y')
   k.label(0,y-.241-h/2,.545,Math.round(s.mass*1000)+' g',.188,navy,true)
 })
 if(!k.hidden&&k.open>.8){
   for(const [i,v,key,c] of [[0,data.p,'势能减少',sky],[1,data.k,'动能增加',sea]]){
     const w=2.94*v/(s.mass*9.8*4.9*.48**2)
     k.box(2.26,2.074-i*1.049,0,2.94,.186,.181,k.glass,.064)
     k.box(.79+w/2,2.074-i*1.049,0,w,.184,.174,c,.059)
     k.label(2.26,2.51-i*1.049,.33,key+'  '+v.toFixed(3)+' J',.203,c,true)
   }
 }
}
function gate(k,s){
 const {box,cyl,steel,ink,blue}=k,D=intervalData(s),w=s.width*.014
 const x=14*(s.v0*s.t+s.a*s.t**2/2)-w/2,y=2.691
 k.lift('门架','固定发射端和接收端，使两端光轴重合。',[0,0,0],()=>{
   plinth(k,0,0,2.86,3.625)
   for(const d of sides){
     cyl(0,1.391,d*1.445,.143,2.106,steel)
     cyl(0,.575,d*1.445,.246,.49,ink)
     box(0,y,d*1.445,.853,.978,.54,blue,.147)
     for(const j of sides)screw(k,j*.26,y+.307,d*1.445+.287,.055)
   }
 })
 for(const d of sides)k.lift(d<0?'发射端':'接收端',d<0?'光源发出窄光束，无遮挡时光束进入接收端。':'将光强变化转化成计时开始与结束信号。',[d*2.278,0,-d*.18],()=>{
   cyl(0,y,d*.992,.316,.541,ink,'z')
   for(let j=0;j<4;j++)k.ring(0,y,d*(.877+j*.074),.313,.016,steel)
   cyl(0,y,d*.717,.296,.127,steel,'z')
   cyl(0,y,d*.638,.211,.095,d<0?k.red:'#162652','z')
   k.ball(0,y,d*.651,.171,k.glass)
   note(k,d<0?'发射端':'接收端',[0,y+.317,d*.79],[.593*d,3.862,d*.815])
 })
 k.lift('遮光片','遮光片宽度除以遮光时间得到这段运动的平均速度。',[0,1.023,0],()=>{
   const fn=(a,u)=>({width:snap(a.width+u/.014,5,200,5)})
   k.hot(box(x,y,0,w,1.587,.09,ink,.038),fn,'ew-resize')
   k.hot(box(x,y+.784,0,w+.02,.071,.121,k.gold,.019),fn,'ew-resize')
   box(x,y-.914,0,.528,.272,.43,steel,.051)
   k.label(x,3.851,.112,s.width+' mm',.224,navy,true)
 })
 const a=k.open*2.278,z=.616-k.open*.18
 k.rod([-a,y,-z],[0,y,0],.018,'#fb4f35')
 if(s.t>=D.dt||k.open>.77)k.rod([0,y,0],[a,y,z],.018,'#fb4f35')
 if(k.open>.8&&!k.hidden)k.label(2.97,1.228,0,(s.t*1000).toFixed(2)+' ms',.22,sky,true)
}
function falling(k,s){
 const {box,cyl,ink,steel,gold}=k,x=-.856,y=.856+1.894*s.h,q=freeData(s)
 k.lift('立柱','固定电磁铁和接触开关，保证两者在同一竖直线上。',[-1.12,0,-.349],()=>{
   plinth(k,-1.48,0,2.77,1.573)
   cyl(-2.43,2.763,0,.111,4.829,steel)
   box(-2.43,y+.58,0,.442,.425,.55,ink,.085)
   screw(k,-2.43,y+.58,.28,.115)
   cyl(-1.639,y+.58,0,.077,1.627,steel,'x')
 })
 k.lift('电磁铁','通电时吸住钢球，断电时释放并开始计时。',[0,.526,0],()=>{
   const h=y+.634
   const drag=(a,u,v)=>({h:snap(a.h+v/1.894,.3,1.8,.05)})
   k.hot(cyl(x,h,0,.251,.747,ink),drag,'ns-resize')
   for(const d of sides)cyl(x,h+d*.313,0,.47,.096,steel)
   for(let i=0;i<9;i++)k.hot(k.ring(x,h-.24+.06*i,0,.392,.036,copper,'y'),drag,'ns-resize')
   note(k,'电磁铁',[x+.36,h,0],[x+1.443,h+.223,.078])
 })
 k.lift('钢球','从静止释放。忽略空气阻力，下降高度与时间平方成正比。',[1.15,0,.28],()=>{
   k.playable(k.ball(x,y-q.x*1.894,0,.261,steel))
   k.line([[x,.874,0],[x,y,0]],sky,.085)
 })
 k.lift('接触开关','钢球碰到上表面时触发停止信号。',[0,0,0],()=>{
   cyl(x,.469,0,.594,.233,ink)
   cyl(x,.587,0,.531,.049,s.t>=q.end?gold:k.red)
   k.ring(x,.584,0,.538,.02,steel,'y')
 })
 k.lift('电子计时器','记录从释放到触地的时间。用两倍下落高度除以时间平方求 g。',[.598,.812,.381],()=>{
   box(1.96,.91,0,2.533,1.412,1.41,k.blue,.12)
   box(1.96,1.033,.707,2.29,.846,.103,ink,.063)
   k.label(1.96,1.033,.764,k.hidden?'—':s.t.toFixed(3)+' s',.307,'#8ef6f8')
   k.playable(cyl(2.75,.436,.725,.123,.105,k.red,'z'))
   for(let i=0;i<2;i++)cyl(1.176+i*.42,.444,.725,.113,.116,i?ink:gold,'z')
   k.label(1.96,2.036,0,'电子计时器',.217,navy,true)
 })
}
const detail=(name,draw,hint,options={})=>({detail:name,drawDetail:draw,detailHint:hint,
 detailFrame:{center:[0,2.56,0],height:5.8,pitch:14,yaw:-14,span:10,...options}})
export default {
 M02:detail('拆解弹簧装置',spring,'上下拖动弹簧或钩码，观察弹簧长度变化',{pitch:8,span:8.3}),
 M03:detail('分层看合力',composition,'拖动绿色端点改变夹角，合拢三层看平行四边形',{yaw:-39,pitch:15}),
 M04:detail('拆解小车',cart,'上下拖动配重块调整总质量，观察轮轴和车轮如何装配',{pitch:21,yaw:-21,height:6.23}),
 M05:detail('拆解发射器',launcher,'横拖弹簧调整初速度，点按红色按钮试射 · 双球位移按示意缩放',{pitch:24,yaw:24,height:5.18,center:[0,2.525,0]}),
 M06:detail('拆解转盘',centrifuge,'点击转盘开始或暂停，拖动配重球改变半径',{pitch:25,height:6.71}),
 M07:detail('拆解卫星',satellite,'卫星为结构示意，调节轨道高度可对照轨道速度',{pitch:10}),
 M08:detail('拆解打点装置',tape,'点按重物播放，沿竖直方向拖动可逐点分析纸带',{pitch:13,yaw:-30,span:9.5,height:6.01}),
 M09:detail('拆解光电门',gate,'横向拖动遮光片改变宽度，合拢看遮光过程',{yaw:-32,pitch:17}),
 M10:detail('拆解落体装置',falling,'上下拖动线圈调节高度，点按钢球释放',{pitch:13,height:6.4,center:[0,2.75,0]})
}
