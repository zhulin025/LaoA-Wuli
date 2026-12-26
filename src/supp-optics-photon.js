import {R,abs,amber,asin,atan,az,base,circle,coral,cos,curve,deep,dial,emitter,exp,glow,gold,grid,lamp,light,mint,model,panel,pi,post,rad,rail,samples,sea,sin,slide,sqrt,stamp,tan,tau,text} from './supp-optics-kit.js'

const color=l=>l<490?'#5787ff':l<566?'#52e193':l<600?'#ffcb46':'#ff6345'

const rings=model(17,'X1.4.3','牛顿环与曲率测量','曲率半径越大，平凸透镜与平板之间的暗环更密还是更疏？',
'单色光近似垂直入射。平凸透镜与平板之间的空气层从中心向外逐渐变厚，两束反射光相遇时有一次半波损失。接触处为暗点，第 m 个暗环半径满足 r² = mλR。视场直径 5 mm，黄色短线标出第四暗环。',
'沿光轴观察透镜和平板之间的薄气层。|记录第一和第四暗环直径，比较倍数。|增加曲率半径，再改变波长，观察各暗环位置。',
[['R','曲率半径',.5,1.5,.05,.9,'m'],['l','单色光波长',440,660,5,580,'nm']],
s=>{const d=2*sqrt(s.R*s.l*.001);return [['第一暗环直径',R(d,3),'mm'],['第四暗环直径',R(2*d,3),'mm'],['两直径平方差',R(3*d*d,3),'mm²']]},
(k,s)=>{
 const x=-2.038,c=color(s.l),y=2.256
 k.lift('读数显微镜','垂直观察透镜下方薄气层的反射干涉。',[-.698,.724,-.539],()=>{
  base(k,x,3.882,2.778)
  k.cyl(-3.391,2.336,-.434,.112,3.846,k.steel)
  k.box(-2.611,3.183,-.227,1.902,.379,.823,deep,.079)
  k.cyl(x,3.493,0,.344,1.517,light)
  for(const [h,r] of [[2.737,.316],[2.881,.381],[4.288,.36],[4.476,.222],[4.635,.303]])k.cyl(x,h,0,r,.175,k.ink)
  dial(k,-3.319,3.181,.366,.343,k.steel,.135*s.R)
 })
 k.lift('单色光与分光片','分光片将水平光束折向正下方。',[-.276,.336,.967],()=>{
  k.cyl(-3.351,y,0,.271,.854,deep,'x')
  k.rod([-2.947,y,0],[x,y,0],.058,glow(c))
  k.box(x,y,0,.997,.064,.921,k.glass).rotation.z=-pi/4
  if(k.open<.047)k.rod([x,1.175,0],[x,2.707,0],.036,glow(c))
 })
 k.lift('牛顿环样片','透镜凸面朝下，仅中心与玻璃平板接触。',[.634,.176,1.162],()=>{
  k.cyl(x,.654,0,1.196,.541,deep)
  k.cyl(x,.988,0,1.07,.133,k.glass)
  const a=.269/s.R
  for(let i=1;i<=20;i++)k.cyl(x,1.054+(i-.5)*a/20,0,1.011*sqrt(i/20),a/20,k.glass)
  k.ring(x,1.054+a,0,1.034,.067,k.steel,'y')
  for(let j=0;j<3;j++){
   const X=x+1.126*cos(tau*j/3),z=1.126*sin(tau*j/3)
   k.cyl(X,1.194,z,.053,.797,k.steel)
   k.cyl(X,1.14+a,z,.113,.121,k.gold)
  }
 })
 k.lift('放大视场','第四暗环与第一暗环的直径比为二。',[.826,.419,.248],()=>{
  const X=2.093,Y=2.442
  base(k,X,3.655,1.818)
  k.cyl(X,Y,0,1.981,.253,deep,'z')
  k.ring(X,Y,.143,1.926,.044,k.steel)
  const screen=k.plate(X,Y,.148,3.688,3.688,(ctx,w,h)=>{
   circle(ctx,w,h)
   ctx.fillStyle='#0d1b27';ctx.fillRect(-1,-1,2,2)
   const g=ctx.createRadialGradient(0,0,0,0,0,1)
   for(let i=0;i<=736;i++){
    const u=i/736,q=sin(pi*(u*2.5)**2/(.001*s.R*s.l))**2
    g.addColorStop(u,c+Math.round(q*255).toString(16).padStart(2,'0'))
   }
   ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2)
   ctx.fillStyle='#ffffffbb';ctx.fillRect(-1,-.003,2,.006)
   for(let i=-24;i<=24;i++)ctx.fillRect(.04*i,0,.003,i%5?.031:.064)
   if(!k.hidden)for(const j of [-1,1]){
    ctx.fillStyle=gold;ctx.fillRect(j*sqrt(.004*s.R*s.l)/2.5-.009,-.106,.018,.211)
   }
  },'rings/'+[s.R,s.l,k.hidden])
  k.hot(screen,slide('R',.354,.5,1.5,.05),'ew-resize')
 })
},{center:[0,2.374,0],pitch:10,height:5.527,span:10.107,hint:'横拖放大视场改变透镜曲率半径，比较第四暗环的位置'})

const first=s=>1e3*1.2*tan(asin(1e-6*s.l/s.a))
const slit=model(18,'X1.4.5','可调单缝与中央亮纹','缝越窄，为什么中央最亮区域反而越宽？',
'激光垂直入射单缝，观察屏距为 1.2 m。第一暗纹满足 a sinθ = λ，中央亮纹宽度为两侧第一暗纹间距。右窗展示 40 mm 范围内的远场图样及归一化强度曲线，缝宽和光路偏角放大显示。',
'找到两条第一暗纹。|把缝宽从 0.24 mm 调为 0.12 mm。|保持缝宽不变，将波长从蓝光调到红光。',
[['a','单缝宽度',.08,.4,.01,.16,'mm'],['l','光波长',440,660,5,540,'nm']],
s=>[['第一暗纹角',R(asin(s.l*1e-6/s.a)/rad,3),'°'],['中央亮纹宽',R(2*first(s),3),'mm']],
(k,s)=>{
 const y=2.304,c=color(s.l)
 rail(k,9.095)
 k.lift('单色准直光源','入射光沿着导轨指向竖直单缝。',[-.541,.438,-.814],()=>{
  post(k,-3.629,y-.263);emitter(k,-3.629,y,c)
  k.rod([-3.041,y,0],[-1.341,y,0],.065,glow(c))
 })
 k.lift('对称狭缝刀口','两片刀口同步反向移动，缝的中心保持不动。',[.21,.815,.841],()=>{
  const x=-1.341
  post(k,x,1.163)
  k.box(x,1.189,0,1.93,.154,1.737,deep,.042)
  for(const d of [-1,1]){
   const X=x+(.344+s.a*.634)*d
   k.hot(k.box(X,y,0,.688,2.074,.188,k.steel,.034),slide('a',d*.143,.08,.4,.01),'ew-resize')
   k.box(X-d*.319,y,.101,.043,2.033,.048,deep)
  }
  k.cyl(x,3.457,0,.097,2.497,k.steel,'x')
  k.cyl(x+1.113,3.457,0,.175,.453,deep,'x')
  if(k.open<.026)for(const j of [-1,1])k.rod([x,y,.137],[.372,y+.103*first(s)*j,.098],.016,glow(c))
 })
 k.lift('衍射图样与光强曲线','主峰两侧的第一个零点给出中央亮纹宽度。',[.658,.549,-.084],()=>{
  post(k,2.375,.863)
  panel(k,2.375,2.388,0,3.792,2.891,'slit-pattern/'+[s.a,s.l],(ctx,w,h)=>{
   const I=u=>{
    const z=(u-.5)*40,b=pi*s.a*1e6*z/Math.hypot(1200,z)/s.l
    return abs(b)<1e-10?1:(sin(b)/b)**2
   }
   grid(ctx,w,h)
   ctx.fillStyle='#071628';ctx.fillRect(0,0,w,h*.46)
   ctx.fillStyle=c
   for(let j=0;j<w;j++){ctx.globalAlpha=I(j/w)**.4;ctx.fillRect(j,0,1,h*.46)}
   ctx.globalAlpha=1;ctx.strokeStyle=c;curve(ctx,u=>[u*w,(.912-.402*I(u))*h],732)
   ctx.fillStyle=light
   for(let i=0;i<=40;i++)ctx.fillRect(w*i/40,h*.463,2,h*(i%5?.019:.044))
   text(ctx,w,h,'−20',.078,.935,light,.066);text(ctx,w,h,'20 mm',.891,.935,light,.066)
  })
 })
},{also:['X1.4.6'],pitch:10,yaw:-7,hint:'拖动两片刀口改变缝宽，观察中央亮纹和旁瓣'})

const hz=s=>1000/(tau*sqrt(s.L*s.C))
const response=s=>1/sqrt(1+(10*(hz(s)/45-45/hz(s)))**2)
const hertz=model(19,'B3.13.4','赫兹火花振子与检波环','两个互不接触的回路为什么会在相近频率下出现明显响应？',
'仅作虚拟演示。火花激发的衰减振荡通过空间传播，接收环在共振附近响应较强。把发射器简化为 LC 振荡器，接收频率固定为 45 MHz，品质因数取 10。亮度按归一化幅度示意，闪烁慢放。',
'观察两个回路之间有无线缆。|改变电容，使发射频率接近 45 MHz。|保持电容，再增大电感，观察接收端亮度。',
[['C','等效电容',12,50,.5,25,'pF'],['L','等效电感',.25,.85,.05,.5,'μH']],
s=>[['发射频率',R(hz(s)),'MHz'],['真空波长',R(300/hz(s)),'m'],['接收相对幅度',R(response(s)*100,1),'%']],
(k,s,t)=>{
 const x=-2.461,y=2.731,p=exp(-3.4*(t%1)),amp=response(s),X=2.351
 k.lift('振荡回路与底座','电场和磁场能量交替转换，形成高频振荡。',[-.466,-.131,-.691],()=>{
  base(k,x,3.916,2.317);post(k,x,y-.465,-.619)
  k.box(x,.947,.054,2.872,.926,1.559,deep,.082)
  dial(k,x+.895,.96,.957,.308,k.steel,s.L*4.135)
  stamp(k,x-.465,.994,.842,1.452,.326,R(hz(s),1)+' MHz')
  for(const j of [-1,1])k.tube([[x+.591*j,1.417,-.074],[x+.676*j,1.779,-.119],[x+.647*j,y,0]],.047,j>0?coral:deep)
 })
 k.lift('发射振子','球间火花指示发射端受到激励。',[.284,.976,.788],()=>{
  for(const j of [-1,1]){
   k.cyl(x+.987*j,y,0,.079,1.462,k.steel,'x')
   k.ball(x+.311*j,y,0,.231,k.gold)
   k.hot(k.cyl(x+1.658*j,y,0,.626+s.C*.008,.092,k.steel,'x'),slide('C',11,12,50,.5),'ew-resize')
  }
  k.tube([[x-.099,y,0],[x-.01,y+.066,.038],[x+.013,y-.046,0],[x+.099,y,0]],.023,glow('#d8f9ff',p))
 })
 k.lift('开口检波环','变化的磁通量在开口两端产生感应电压，亮度表示相对响应。',[.686,.788,.106],()=>{
  base(k,X,3.664,2.054);post(k,X,y-1.318)
  const arc=samples(68,u=>[X+1.344*sin(.206+(tau-.412)*u),y+1.344*cos(.206+(tau-.412)*u),0])
  k.tube(arc,.083,k.gold)
  for(const j of [-1,1])k.ball(X+.256*j,y+1.316,0,.151,k.steel)
  k.rod([X-.126,y+1.316,0],[X+.126,y+1.316,0],.057,glow('#56e9ff',p*amp))
  for(let i=0;i<9;i++)lamp(k,X+(i-4)*.231,.687,.361,amp*9>i+.5)
  k.box(X,.687,.254,2.234,.474,.189,k.ink,.057)
 })
},{also:['X2.4.1','X2.4.2'],animate:true,hint:'拖动振子两端圆板调节电容，观察检波环和指示灯'})

const receiver=model(20,'X2.4.2','微波收发与天线方向','把接收天线转过直角，为什么指针会接近零？',
'在理想远场中，发射天线的电场方向竖直。接收振子只响应沿振子轴线的电场分量，检波后功率与夹角余弦的平方成正比。以 1 m 处同向接收为基准，忽略其他反射。',
'让两根天线平行，记录功率。|旋转接收天线至 45° 和 90°，比较仪表示数。|恢复同向，增大两天线间距。',
[['a','天线夹角',0,90,1,30,'°'],['d','收发间距',1,3,.1,2.5,'m']],
s=>[['接收电场相对值',R(cos(s.a*rad)/s.d,3),''],['相对功率',R(100*(cos(s.a*rad)/s.d)**2,2),'%']],
(k,s)=>{
 const y=2.546,x=-3.662,X=x+2.047*s.d,a=s.a*rad
 rail(k,8.983,2.478)
 k.lift('竖直发射天线','双臂振子产生沿竖直方向偏振的电磁波。',[-.339,.647,.297],()=>{
  post(k,x,y,-.287)
  k.box(x,y,-.114,.417,.476,.438,deep,.038)
  for(const j of [-1,1])k.cyl(x,y+.717*j,0,.077,1.184,k.gold)
  if(k.open<.04)for(let i=1;i<6;i++){
   const p=x+(X-x)*i/6
   k.arrow([p,y-.433,0],[p,y+.433,0],az,.021)
  }
 })
 k.lift('旋转接收振子','沿轴向的电场分量驱动振子中的电荷。',[.221,.73,-.991],()=>{
  post(k,X,y-1.281)
  k.ring(X,y,0,1.326,.063,deep,'x')
  for(let i=0;i<36;i++){
   const u=i*tau/36
   k.cyl(X,y+1.312*cos(u),1.312*sin(u),.024,i%3?.172:.257,k.steel,'x')
  }
  for(const j of [-1,1])k.hot(k.rod([X,y,0],[X,y+j*1.262*cos(a),j*1.262*sin(a)],.078,k.gold),slide('a',38,0,90),'ew-resize')
  k.cyl(X,y,0,.187,.341,az,'x')
 })
 k.lift('平方律检波表','同向接收且相距 1 m 时为满量程。',[.925,-.141,1.026],()=>{
  k.box(3.639,1.424,0,1.511,1.931,1.062,sea,.136)
  k.tube([[X,y,.016],[X,1.881,-.441],[X+.317,.717,-.647],[3.628,.716,-.535]],.032,deep)
  const a=((cos(s.a*rad)/s.d)**2-.5)*2.31
  k.cyl(3.639,1.584,.533,.674,.092,light,'z')
  for(let j=-5;j<=5;j++)k.cyl(3.639+.589*sin(j*.231),1.584+.589*cos(j*.231),.596,.024,.067,deep,'z')
  k.rod([3.639,1.584,.626],[3.639+.535*sin(a),1.584+.535*cos(a),.626],.021,coral)
  stamp(k,3.639,.753,.549,.857,.265,'P / P₀')
 })
},{also:['X2.4.3','X1.4.6'],pitch:17,yaw:-27,span:10.672,hint:'拖动接收环内的金色振子，观察夹角对接收功率的影响'})

const divergence=model(25,'X1.4.6','激光方向性与发散角测量','比较两个位置的光斑直径，能否估算光束的发散角？',
'仅作虚拟测量。用同一光强阈值界定光斑直径，近屏直径固定为 2 mm。把远场光束边缘视为直线，两屏位置相距 L，发散全角为 2 arctan[(D₂−D₁)/(2L)]。光斑横向放大，图中叠加两次测量。',
'先读近屏和远屏的直径。|保持测量间距，比较两组远屏光斑对应的发散角。|把间距和直径增量同时加倍，检验发散角。',
[['D','远屏光斑直径',2,10,.25,5,'mm'],['L','两测点间距',1,4,.25,2,'m']],
s=>[['直径增量',R(s.D-2,2),'mm'],['发散全角',R(2000*atan((s.D-2)/(2000*s.L)),4),'mrad'],['每米增宽',R((s.D-2)/s.L,3),'mm/m']],
(k,s)=>{
 const x=-1.997,X=x+1.387*s.L,y=2.031
 rail(k,9.294)
 k.lift('模拟激光器','选择两处远场截面作直径差测量。',[-.524,.724,-.417],()=>{
  post(k,-3.841,y);emitter(k,-3.841,y,coral)
  if(k.open<.025){
   k.rod([-3.257,y,0],[X,y,0],.024,glow(coral))
   for(const j of [-1,1])k.rod([x,y+.212*j,0],[X,y+.106*s.D*j,0],.013,coral)
  }
 })
 for(const [pos,d,i] of [[x,2,0],[X,s.D,1]])k.lift(i?'远端光斑靶':'近端光斑靶','以同一阈值的圆边界读取直径，刻度间距为 1 mm。',[i?.654:-.38,.544,i?1.032:-.982],()=>{
  post(k,pos,.844)
  const frame=k.ring(pos,y,0,1.242,.091,deep,'x')
  if(i)k.hot(frame,slide('L',1/1.387,1,4,.25),'ew-resize')
  k.cyl(pos,y,0,1.178,.038,k.glass,'x')
  k.cyl(pos-.027,y,0,.106*d,.026,glow(coral,.662),'x')
  k.ring(pos-.044,y,0,.106*d,.018,coral,'x')
  for(let m=-5;m<=5;m++)k.rod([pos-.079,y+m*.212,-.435],[pos-.079,y+m*.212,m?.056:.428],.013,deep)
  if(!k.hidden)k.label(pos,3.656,0,d+' mm',.184,deep,true)
 })
},{pitch:15,yaw:-32,span:10.737,height:5.255,hint:'拖动远靶改变测量间距，旋转视角读光斑的直径'})

export {divergence}
export default [rings,slit,hertz,receiver]
