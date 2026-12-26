import {R,abs,amber,asin,az,base,circle,coral,cos,deep,dial,glow,gold,grid,lamp,light,max,min,mint,model,panel,pi,post,rad,rail,samples,sea,sin,slide,sqrt,stamp,tan,tau,text} from './supp-optics-kit.js'

// Four visible Balmer lines, in nm. Width of the selected interval belongs
// to the instrument, and does not describe natural broadening of the lines.
const balmer=[410.2,434.0,486.1,656.3]
const colors=['#8e68ff','#6260ff','#29c9fa','#ff453a']
const picked=s=>balmer.filter(a=>abs(s.l-a)<=s.w/2+1e-8)
const spectrum=model(21,'X3.4.4','氢光谱管与吸收暗线','改用连续光源照射含激发态氢原子的气体，暗线位置与发光时的亮线有什么关系？',
'选取氢原子巴耳末系的四条可见谱线。气体发光时，电子从较高能级跃迁到第二能级。反向吸收需要处在第二能级的氢原子，所需光子能量与对应发射线相同。两条光谱从 380 nm 到 700 nm，线宽、颜色仅作示意。',
'对齐上方亮线和下方暗线。|将标线移至 486 nm，缩窄选取窗口。|再移至 656 nm，比较选中谱线的光子能量。',
[['l','选取窗口中心',380,700,1,486,'nm'],['w','窗口宽度',2,80,2,20,'nm']],
s=>{const a=picked(s);return [['窗口内谱线数',a.length,'条'],['窗口中心光子能量',R(1239.84/s.l,3),'eV'],['选中波长',a.length?a.join('、'):'无',a.length?'nm':'']]},
(k,s)=>{
 const x=-3.112
 k.lift('氢放电光谱管','低压氢气受到激发，细管中央发出特征辉光。',[-.659,.695,.126],()=>{
  base(k,x,2.372,2.085);k.box(x,.738,0,1.972,.68,1.463,deep,.076)
  k.cyl(x,2.535,0,.223,2.26,k.glass)
  k.cyl(x,2.535,0,.087,2.232,glow('#ff759f'))
  for(const j of [-1,1]){
   k.ball(x,2.534+j*1.098,0,.423,k.glass)
   k.cyl(x,2.534+j*1.134,0,.119,.426,k.steel)
   k.cyl(x,2.534+j*1.474,0,.278,.273,k.ink)
  }
  k.tube([[x,4.119,0],[x-.314,4.268,-.206],[x-.734,4.111,-.453],[x-.867,1.059,-.487]],.047,deep)
  lamp(k,x-.553,.706,.749);stamp(k,x+.191,.719,.742,.776,.313,'H')
 })
 k.lift('狭缝与准直镜筒','分光系统将不同波长的光按波长顺序展开。',[.159,.943,-.747],()=>{
  base(k,-1.498,.846,1.751);post(k,-1.493,2.147)
  k.cyl(-1.539,2.561,0,.442,1.25,k.ink,'x')
  k.cyl(-2.008,2.561,0,.476,.135,k.steel,'x')
  for(let j=0;j<5;j++)k.ring(-1.403+.067*j,2.561,0,.446,.026,k.gold,'x')
  if(k.open<.08)k.rod([x,2.561,0],[-2.176,2.561,0],.034,glow('#ff85ac'))
 })
 k.lift('光谱对照屏','上下对应同一波长。框内光子能量可与能级差比较。',[.717,.333,.379],()=>{
  base(k,1.796,5.555,2.273)
  k.box(1.808,2.332,-.19,5.359,3.919,1.269,deep,.153)
  const face=panel(k,1.808,2.567,.468,4.826,2.94,'balmer/'+[s.l,s.w],(c,w,h)=>{
   c.fillStyle='#081522';c.fillRect(0,0,w,h)
   const x=a=>w*(a-380)/320
   const grad=c.createLinearGradient(0,0,w,0)
   for(const [i,v] of ['#704ade','#4949db','#308bee','#2db4cf','#53c95a','#efcf39','#e67938','#e43b32','#ac262d'].entries())grad.addColorStop(i/8,v)
   c.fillStyle=grad;c.fillRect(0,.562*h,w,.267*h)
   balmer.forEach((a,i)=>{
    c.fillStyle=colors[i];c.fillRect(x(a)-4,.163*h,8,.26*h)
    c.fillStyle='#061429';c.fillRect(x(a)-4,.562*h,8,.267*h)
   })
   for(let i=400;i<=680;i+=40)text(c,w,h,i,x(i)/w,.933,light,.057)
   text(c,w,h,'发射',.097,.079,mint,.077)
   text(c,w,h,'吸收',.097,.491,mint,.077)
   text(c,w,h,'nm',.909,.079,light,.065)
   c.strokeStyle=gold;c.lineWidth=4;c.strokeRect(x(s.l-s.w/2),.126*h,w*s.w/320,.717*h)
  })
  k.hot(face,slide('l',320/4.826,380,700),'ew-resize')
  dial(k,3.826,.781,.476,.241,k.steel,s.l*.04)
  stamp(k,.322,.766,.458,1.831,.346,s.l+' nm',mint)
 })
},{also:['B3.13.5'],pitch:9,yaw:-8,center:[0,2.222,0],height:5.367,hint:'横拖光谱上的金色窗口，观察同一波长处的亮线和暗线'})

// Electron wavelength in pm, accelerating potential in kV. The small
// relativistic correction is retained for the upper range of the tube.
const matterWave=s=>1226.4/sqrt(1000*s.U*(1+s.U/1022))
const ringRadius=(s,d)=>s.L*tan(2*asin(matterWave(s)/(2*d)))
const electron=model(22,'X3.4.5','石墨电子衍射管','提高加速电压，屏上的电子衍射环会扩大还是缩小？',
'电子经加速穿过多晶石墨薄片，形成衍射环。由 λ = h/p 和 2d sinθ = λ 求一级衍射角，屏上环半径为 L tan(2θ)。取两组晶面间距为 213 pm 和 123 pm，使用平面屏近似。荧光点显示大量单次探测的累积效果。',
'从荧光屏一侧观察两圈亮点。|保持屏距，提高虚拟加速电压。|仅增大屏距，比较波长和环半径各自的变化。',
[['U','加速电压',2,5,.1,3.5,'kV'],['L','石墨片到屏距离',80,160,5,125,'mm']],
s=>[['电子波长',R(matterWave(s),2),'pm'],['内环半径',R(ringRadius(s,213)),'mm'],['外环半径',R(ringRadius(s,123)),'mm']],
(k,s)=>{
 const x=-1.428,y=2.439,X=x+.031*s.L
 rail(k,9.039,2.783)
 k.lift('电子枪与阳极','加速电压越高，电子动量越大。',[-.711,.741,-.56],()=>{
  post(k,-3.243,1.836)
  k.cyl(-3.951,y,0,.676,.512,k.ink,'x');k.cyl(-2.618,y,0,.572,2.253,k.glass,'x')
  k.tube(samples(65,u=>[-3.776+.492*u,y+.113*cos(u*tau*6),.113*sin(u*tau*6)]),.035,glow(amber))
  for(const p of [-3.17,-2.86,-2.41]){
   k.ring(p,y,0,.193,.101,k.steel,'x')
   k.rod([p,y-.19,0],[p,y-.546,0],.042,k.steel)
  }
  k.rod([-3.256,y,0],[x,y,0],.019,glow(mint))
  stamp(k,-3.342,1.428,.223,1.703,.351,s.U+' kV')
 })
 k.lift('多晶石墨靶','许多取向的微晶产生围绕入射束的衍射圆锥。',[-.253,.881,.723],()=>{
  post(k,x,1.713);k.cyl(x,y,0,.786,.132,deep,'x')
  k.ring(x+.076,y,0,.33,.072,k.gold,'x');k.cyl(x+.095,y,0,.233,.055,'#46515a','x')
 })
 k.lift('真空管与支承','减少空气分子对电子传播的干扰。',[.179,-.194,-1.014],()=>{
  const z=(x+X)/2
  k.cyl(z,y,0,1.497,X-x,k.glass,'x')
  k.ring(x+.087,y,0,1.493,.059,k.steel,'x')
  k.cyl(x+.067,y,0,1.503,.066,k.glass,'x')
  if(k.open<.038&&!k.hidden)for(const d of [123,213])for(const j of [-1,1])k.line([[x,y,0],[X,y+.031*j*ringRadius(s,d),0]],mint,.083)
 })
 k.lift('荧光屏与标尺','屏面刻线间隔 5 mm，荧光亮环由大量电子落点构成。',[.849,.253,.334],()=>{
  post(k,X,.91)
  const edge=k.ring(X,y,0,1.476,.095,deep,'x')
  k.hot(edge,slide('L',1/.031,80,160,5),'ew-resize')
  k.cyl(X,y,0,1.403,.033,{color:'#071828',opacity:.856},'x')
  k.plate(X+.023,y,0,2.787,2.787,(c,w,h)=>{
   circle(c,w,h);c.fillStyle='#071d28';c.fillRect(-1,-1,2,2)
   for(const d of [123,213]){
    const r=.031*ringRadius(s,d)/1.3935
    c.strokeStyle='#66ffbc5f';c.lineWidth=.026;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
    c.fillStyle=mint
    for(let j=0;j<1467;j++){
     const a=j*2.399981,b=r+.017*sin(j*.47)*sin(j*3.741)
     c.fillRect(b*cos(a),b*sin(a),.005,.005)
    }
   }
   c.fillStyle=light;c.beginPath();c.arc(0,0,.028,0,tau);c.fill()
   c.fillRect(-.987,0,1.974,.003)
   for(let j=-8;j<=8;j++)c.fillRect(j*.155/1.3935,-.033,.004,.066)
  },'matter/'+[s.U,s.L]).rotation.y=pi/2
 })
},{icon:'Orbit',pitch:13,yaw:34,center:[0,2.073,0],height:5.281,span:10.545,hint:'旋转到荧光屏一侧观察亮环，横拖黑色外框移动屏幕'})

const radius=s=>s.p/(2.998*s.B)
const cloud=model(23,'X3.5.2','扩散云室中的带电粒子径迹','速度方向相同的电子和正电子，在同一磁场里向哪侧弯曲？',
'带电粒子使沿途气体电离，过饱和蒸气凝结成微滴，留下可见径迹。粒子从左向右入射，匀强磁场竖直向下。速度与磁场垂直，半径 r = p/(|q|B)。忽略能量损失和散射，微滴大小及生成时间放大示意。',
'俯视粒子从左侧进入云室。|切换粒子种类，比较弯曲方向。|保持粒子动量，增加磁场强度，比较半径。',
[['p','粒子动量',.6,1.8,.05,1.05,'MeV/c'],['B','磁感应强度',.03,.09,.005,.065,'T']],
s=>[['径迹半径',R(radius(s)),'cm'],['电荷符号',s.plus?'正':'负',''],['经过 6 cm 的偏转角',R(6/radius(s)/rad,1),'°']],
(k,s,t)=>{
 const y=1.193,r=radius(s),sign=s.plus?-1:1
 const at=u=>[-1.223+.417*r*sin(6*u/r),y,sign*.417*r*(1-cos(6*u/r))]
 k.lift('冷板与照明底座','低温底板附近形成可以留下径迹的过饱和层。',[0,-.161,-.463],()=>{
  k.shadow(0,0,0,7.231,7.146);k.cyl(0,.448,0,3.026,.833,deep)
  k.ring(0,.743,0,2.942,.073,k.steel,'y')
  k.cyl(0,.895,0,2.679,.102,'#10212c')
  for(let i=0;i<40;i++){
   const a=i*tau/40
   k.rod([2.429*cos(a),.966,2.429*sin(a)],[(i%5?2.551:2.614)*cos(a),.966,(i%5?2.551:2.614)*sin(a)],.014,light)
  }
  for(const j of [-1,1])k.box(0,1.083,2.298*j,1.265,.117,.134,glow('#98dcff'),.031)
 })
 k.lift('透明观察罩','用侧面照明观察薄层内的微滴，粒子本身不可见。',[.447,1.384,-.589],()=>{
  k.cyl(0,1.772,0,2.779,1.791,k.glass)
  for(const h of [.986,2.676])k.ring(0,h,0,2.779,.068,k.steel,'y')
  k.ring(0,2.441,0,2.64,.113,deep,'y')
 })
 k.lift('磁场标记与入射通道','蓝色箭头标示磁场方向，粒子从标记的通道沿水平方向入射。',[-.742,.369,.621],()=>{
  k.cyl(-1.884,y,0,.141,1.292,k.steel,'x')
  k.cyl(-1.311,y,0,.176,.195,k.gold,'x')
  k.arrow([-1.914,2.427,0],[-1.914,1.449,0],az,.054)
 })
 k.lift('云滴径迹','微滴沿粒子曾经经过的路径形成，轨迹曲率反映动量大小。',[.367,.738,1.05],()=>{
  k.ball(...at(0),.053,amber)
  const s0=min(1,t%4*.575+.095)
  for(let j=0;j<115*s0;j++){
   const [x,Y,z]=at(j/115)
   k.ball(x+.029*sin(j*162.831),Y+.034*cos(j*1.774),z+.035*sin(j*3.873),.031+.013*cos(j*.971),glow(light))
  }
  if(!k.hidden)k.arrow(at(.01),at(.176),amber,.018)
 })
},{also:['X3.5.5','X2.1.3'],icon:'Orbit',choices:[['plus','粒子',[[0,'电子'],[1,'正电子']],0]],animate:true,center:[0,1.326,0],pitch:49,yaw:-9,span:8.127,height:6.709,detailFrame:{height:8.64}})

const coincidence=model(24,'X3.5.5','正负电子湮没与符合探测','两个探测器记录到达时间不同，能确定湮没事件更靠近哪一侧吗？',
'电子与正电子总动量近似为零，湮没成两个方向相反、能量各约 511 keV 的光子。探测器环半径 40 cm，光速取 30 cm/ns。以朝橙色探测器为正，事件偏移量为蓝端与橙端到达时差乘光速的一半。动画慢放。',
'把事件放在圆心，观察两个光子到达的时刻。|向橙端移动发生点，判断哪一侧先响应该事件。|转动这对探测器，保持偏移量，比较到达时差。',
[['x','沿直径偏移',-25,25,1,13,'cm'],['a','探测器方位',0,165,15,30,'°']],
s=>[['橙端到达时间',R((40-s.x)/30,3),'ns'],['蓝端到达时间',R((40+s.x)/30,3),'ns'],['蓝端减橙端',R(2*s.x/30,3),'ns'],['单光子能量',511,'keV']],
(k,s,t)=>{
 const x=-1.392,y=2.596,u=t%4,a=s.a*rad
 const at=(d,z=0)=>[x+d*cos(a),y+d*sin(a),z]
 k.lift('环形支架','探测器等间距排列，只选取直径两端的一对。',[-.574,.104,-.851],()=>{
  base(k,x,4.319,2.391)
  k.ring(x,y,-.25,2.124,.103,deep)
  for(let i=0;i<24;i++){
   const b=i*tau/24
   if(i%12===s.a/15)continue
   k.box(x+2.001*cos(b),y+2.001*sin(b),0,.387,.429,.671,k.steel,.068).rotation.z=b
  }
 })
 for(const j of [-1,1])k.lift(j>0?'橙色探测器':'蓝色探测器','闪烁体把入射光子的能量转换为可记录的电信号。',[.763*j,.285,.935],()=>{
  const reached=u>=(40-j*s.x)/30
  k.box(...at(2.008*j),.406,.433,.761,j>0?amber:az,.055).rotation.z=a
  k.ball(...at(2.008*j,.441),.092,reached?glow(mint):deep)
 })
 k.lift('湮没位置与光子','用两个亮点追踪相反方向的光子。',[.192,.814,1.17],()=>{
  const marker=k.ball(...at(.045*s.x),.107,coral)
  k.hot(marker,slide('x',13,-25,25),'ew-resize')
  k.line([at(-1.803),at(1.803)],deep,.069)
  for(const j of [-1,1])if(u<(40-j*s.x)/30)k.ball(...at(.045*(s.x+j*u*30)),.074,glow(j>0?amber:az))
 })
 k.lift('双通道符合记录仪','两条记录共用时间轴，横向满幅为 3 ns。',[.669,.424,-.144],()=>{
  base(k,2.676,3.282,1.984)
  k.box(2.676,2.011,0,3.119,3.24,1.289,deep,.137)
  panel(k,2.676,2.306,.662,2.696,1.856,'coincidence/'+s.x,(c,w,h)=>{
   grid(c,w,h)
   for(const j of [1,-1]){
    c.fillStyle=j>0?gold:'#67bcff'
    c.fillRect(0,h*(.744-.248*j),w,5)
    c.fillRect(w*(40-j*s.x)/90,h*(.416-.248*j),.023*w,h*.333)
   }
   text(c,w,h,'3 ns',.866,.137,light,.112)
  })
  dial(k,3.648,.919,.727,.286,k.steel,a)
  stamp(k,2.079,.904,.682,1.565,.338,'511 keV')
 })
},{also:['X3.5.2'],icon:'Orbit',animate:true,center:[0,2.407,0],height:5.638,pitch:8,yaw:-6,hint:'横拖红色发生点改变偏移量，比较两端灯亮的先后'})
export default [spectrum,electron,cloud,coincidence]
