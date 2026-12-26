import {amber,asin,az,base,circle,coral,cos,deep,emitter,glow,lens,light,panel,pi,post,rad,round,sea,sin,slide,tan,tau} from './exp-optics-kit.js'

const color=l=>l<440?'#905ef1':l<495?'#2988ea':l<565?'#1cb370':l<600?'#f2b40d':'#ee4c35'
const grating={
 id:'OP18',lesson:'X1.4.5',also:['X1.4.3','P4.5'],title:'衍射光栅分光仪',icon:'Aperture',
 question:'照射同一块光栅，波长更长的光偏离中央亮纹更远吗？',
 principle:'单色光正入射到理想透射光栅，亮纹方向满足 d sinθ = mλ。这里展示零级和正负一级，刻线间距 d 由每毫米刻线数决定。光栅条纹数量为示意。',
 steps:['选择 500 nm 左右的光，观察左右两个一级光斑。','保持刻线数不变，将波长调至红光区域。','增大每毫米的刻线数，比较一级衍射角。'],
 ranges:[['l','光波长',400,680,5,530,'nm'],['lines','每毫米刻线数',150,900,10,600,'条']],
 read:s=>[['光栅常数',round(1000/s.lines,3),'μm'],['一级衍射角',round(asin(s.l*s.lines/1e6)/rad),'°'],['两一级光束夹角',round(2*asin(s.l*s.lines/1e6)/rad),'°']],
 center:[0,1.309,0],height:6.122,span:9.78,pitch:44,yaw:-14,detail:'拆解分光仪',hint:'横拖光栅调整刻线密度，俯视观察一级光束',
 draw(k,s){
  const c=color(s.l),a=asin(s.l*s.lines/1e6),y=1.369
  k.lift('准直光源','滤出所选波长的光，使之垂直入射光栅。',[-.45,.534,.272],()=>{
   base(k,-2.537,3.714,1.51);post(k,-3.537,y);emitter(k,-3.537,y,c)
   post(k,-1.822,.947);lens(k,-1.822,y,.421)
   if(k.open<.07)k.rod([-2.93,y,0],[0,y,0],.028,glow(c))
  })
  k.lift('透射光栅','等间距的窄缝使不同方向的光相互干涉。',[.074,1.162,-.426],()=>{
   base(k,0,1.483,2.041);post(k,0,.896)
   k.hot(k.box(0,y,0,.146,1.363,1.706,k.glass),slide('lines',255,150,900,10),'ew-resize')
   const n=Math.round(s.lines/28)
   for(let j=0;j<=n;j++)k.cyl(0,y,1.41*(j/n-.5),.017,1.227,deep)
   for(const j of [-1,1])k.box(0,y+.654*j,0,.202,.114,1.769,k.steel)
  })
  k.lift('弧形接收屏','屏上三个亮点分别对应负一级、零级和正一级。',[.64,.386,.018],()=>{
   const at=(u,r,h)=>[r*cos(u),h,r*sin(u)]
   for(let i=0;i<24;i++){
    const b=(i-11.5)*.066
    k.box(...at(b,3.67,y),.084,1.845,.257,deep).rotation.y=-b
    k.rod(at(b,3.608,2.148),at(b,3.608,i%3?2.24:2.292),.009,light)
   }
   for(const j of [-1,1])k.cyl(...at(.621*j,3.67,.238),.134,.473,k.steel)
   if(k.open<.05)for(const j of [-1,0,1]){
    const p=at(j*a,3.603,y)
    k.rod([0,y,0],p,.024,glow(c));k.ball(...p,.094,glow(c))
   }
  })
 }
}

const stereo={
 id:'OP19',lesson:'X1.4.6',title:'偏振眼镜与立体放映',icon:'Eye',
 question:'两台放映机叠加在同一屏幕上，左右眼怎样分别看到不同画面？',
 principle:'两台放映机的线偏振方向互相垂直，银幕理想保持偏振。两片检偏镜也相互垂直。转动检偏镜后，正确图像的强度占比为 cos²θ，另一幅图的占比为 sin²θ。这里用两幅颜色不同的山景演示串扰。',
 steps:['将眼镜角度设为 0°，分别观察左右圆窗。','转至 45° 后比较两窗图像。','继续转至 90°，看两幅图如何交换。'],
 ranges:[['a','眼镜转角',0,90,1,15,'°'],['d','画面视差',0,12,1,7,'%']],
 read:s=>[['目标通道透过率',round(100*cos(s.a*rad)**2,1),'%'],['另一通道透过率',round(100*sin(s.a*rad)**2,1),'%']],
 center:[0,2.126,0],height:5.288,span:9.583,pitch:11,yaw:-4,hint:'水平拖动检偏镜，观察两种颜色的重影',detail:'拆开立体放映系统',
 draw(k,s){
  const q=sin(s.a*rad)**2
  function picture(c,W,H,j){
   if(j)circle(c,W,H);else{c.translate(W/2,H/2);c.scale(W/2,H/2)}
   c.fillStyle='#92d2f6';c.fillRect(-1,-1,2,2)
   c.fillStyle='#4385a9';c.beginPath();c.moveTo(-1,0);c.lineTo(-.6,-.43);c.lineTo(.18,.38);c.lineTo(.66,-.2);c.lineTo(1,.09);c.lineTo(1,1);c.lineTo(-1,1);c.fill()
   for(const sign of [-1,1]){
    c.globalAlpha=j?(j===sign?1-q:q):.68
    c.fillStyle=sign===1?'#ffb73a':'#db3d3e'
    c.beginPath();c.arc(sign*s.d*.02,-.233,.336,0,tau);c.fill()
    c.fillRect(sign*s.d*.02-.125,.168,.25,.16)
   }
  }
  k.lift('保偏银幕','两路投影在银幕上重叠，但保持不同的偏振方向。',[0,.723,-.423],()=>{
   base(k,0,8.611,3.511);panel(k,0,2.449,-1.393,4.912,3.671,'stereo/'+s.d,(c,w,h)=>picture(c,w,h,0))
  })
  for(const j of [-1,1]){
   k.lift(j===-1?'左眼放映机':'右眼放映机','两路投影经过正交起偏器。',[.41*j,1.079,.21],()=>{
    const x=3.594*j
    post(k,x,1.461);k.box(x,1.745,.018,1.216,.873,1.49,deep,.078)
    k.cyl(x,1.792,-.783,.368,.347,k.steel,'z')
    k.rod([x,1.792,-.896],[0,2.469,-1.26],.051,glow(j<0?coral:amber,.477))
    for(let i=0;i<5;i++)k.box(x-.387+.19*i,1.755,.771,.062,.451,.046,k.ink)
   })
   k.lift(j===-1?'左眼检偏镜':'右眼检偏镜','按转角筛选两个偏振通道。',[.726*j,-.06,.695],()=>{
    const x=1.064*j,y=1.551
    k.cyl(x,y,1.299,.927,.093,deep,'z')
    const plane=k.plate(x,y,1.368,1.69,1.69,(c,W,H)=>picture(c,W,H,j),'lens/'+[s.d,q,j])
    k.hot(plane,slide('a',37,0,90),'ew-resize')
    k.ring(x,y,1.36,.909,.09,deep)
    const a=s.a*rad+(j===1?pi/2:0)
    k.rod([x+.816*sin(a),y+.816*cos(a),1.424],[x+.979*sin(a),y+.979*cos(a),1.424],.046,k.gold)
    k.box(.087*j,y,1.326,.201,.12,.114,k.ink)
   })
  }
 }
}

const diffraction={
 id:'OP20',lesson:'X1.4.5',title:'圆孔衍射与分辨本领',icon:'Aperture',
 question:'孔径变大，远处一对相邻点光源更容易分辨吗？',
 principle:'单色光通过理想圆孔，第一暗环角半径近似为 1.22λ/D。一对等亮点光源的角距离达到这个值时满足瑞利判据。光屏以固定比例显示中央斑和暗环的示意轮廓，亮度分布不作定量测量。',
 steps:['让双点光源角距保持不变，观察较小孔径下的合并光斑。','增大孔径直至满足判据。','改用更长波长，比较最小分辨角。'],
 ranges:[['d','圆孔直径',1,5,.1,2,'mm'],['l','波长',420,660,10,550,'nm'],['angle','两点角距',100,700,10,300,'μrad']],
 read:s=>{const limit=1.22*s.l/s.d;return [['最小分辨角',round(limit,1),'μrad'],['瑞利判据',s.angle>=limit?'达到':'未达到','']]},
 center:[0,2.13,0],height:4.862,span:9.537,pitch:12,yaw:-13,hint:'横拖圆孔调节有效孔径，观察两个光斑的分离程度',detail:'拆解圆孔仪',
 draw(k,s){
  const r=.16*s.d,y=2.281,c=color(s.l)
  k.lift('双点光源','改变两点的夹角，模拟远处两个等亮光源。',[-.63,.162,.682],()=>{
   base(k,0,8.778,1.766);post(k,-3.571,y)
   k.box(-3.571,y,0,.449,1.998,.927,deep,.047)
   for(const j of [-1,1])k.cyl(-3.303,y+j*s.angle*.001,0,.085,.141,glow(c),'x')
  })
  k.lift('可变圆孔','孔径的改变影响中央斑大小和分辨本领。',[0,.743,-.47],()=>{
   post(k,-1.395,1.196)
   const disc=k.cyl(-1.395,y,0,1.194,.22,k.ink,'z')
   k.ring(-1.395,y,.112,1.106,.037,k.steel)
   k.cyl(-1.395,y,.123,r,.03,glow(c),'z')
   k.hot(disc,slide('d',1.6,1,5,.1),'ew-resize')
   k.ring(-1.395,y,.156,r,.021,k.steel)
  })
  k.lift('衍射斑观察屏','两个中央斑半径由瑞利判据决定。',[.49,.316,.198],()=>{
   post(k,2.064,.844)
   panel(k,2.064,y,0,3.956,2.85,'airy/'+[s.d,s.l,s.angle],(ctx,w,h)=>{
    ctx.fillStyle='#061324';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='lighter'
    const scale=w/2200,R=1.22*s.l/s.d*scale
    for(const sign of [-1,1]){
     const X=w/2+sign*.5*s.angle*scale,Y=h/2
     const g=ctx.createRadialGradient(X,Y,0,X,Y,R)
     g.addColorStop(0,c);g.addColorStop(.42,c+'78');g.addColorStop(1,c+'00')
     ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
     for(let i=1;i<=3;i++){
      ctx.beginPath();ctx.arc(X,Y,R*(.493+.82*i),0,tau)
      ctx.strokeStyle=c+'26';ctx.lineWidth=R*.17/i;ctx.stroke()
     }
    }
   })
  })
 }
}

const michelson={
 id:'OP21',lesson:'X1.4.3',title:'迈克耳孙干涉仪测微移',icon:'Aperture',
 question:'把反射镜移动半个波长，为什么屏幕中心会完成一次明暗变化？',
 principle:'光经分光镜分为两束，在各自的臂中往返一次后相遇。移动反射镜 Δx 会改变 2Δx 光程，条纹移动量 N = 2Δx/λ。取初始中心为亮纹；观察屏用示意的倾斜条纹表示相位变化，位移在模型中放大。',
 steps:['将测微镜位移调至零，观察中央刻线。','用 500 nm 的光把反射镜移过 250 nm。','改变光源波长，比较同样位移下的条纹移动量。'],
 ranges:[['dx','测微镜位移',0,1500,5,400,'nm'],['l','单色光波长',400,680,5,500,'nm']],
 read:s=>[['光程改变量',2*s.dx,'nm'],['条纹移动量',round(2*s.dx/s.l),'条'],['中心相对亮度',round(cos(tau*s.dx/s.l)**2,3),'']],
 center:[0,1.461,0],height:6.855,span:10.322,pitch:38,yaw:-14,detail:'拆解干涉仪',hint:'横拖右侧测微镜，俯视两条相互垂直的光路',
 draw(k,s){
  const y=1.456,x=-.832,X=1.477+s.dx*.000619,col=color(s.l)
  k.lift('相干光源与底座','同一束单色光被分成两路。',[0,-.249,0],()=>{
   base(k,0,8.912,6.336)
   post(k,-3.548,y);emitter(k,-3.548,y,col)
   if(k.open<.068)k.rod([-2.938,y,0],[X,y,0],.027,glow(col))
  })
  k.lift('分光镜','将入射光分为反射光和透射光，再使两路返回的光重合。',[-.549,1.163,.121],()=>{
   post(k,x,.882)
   k.box(x,y,0,1.618,1.18,.105,k.glass,.017).rotation.y=pi/4
   k.box(x,y+.603,0,1.669,.075,.127,k.steel).rotation.y=pi/4
   if(k.open<.067)k.rod([x,y,-2.421],[x,y,2.409],.028,glow(col))
  })
  k.lift('固定镜','保持参考臂长度不变。',[.251,.687,-.741],()=>{
   post(k,x,.873,-2.439);k.box(x,y,-2.439,1.247,1.249,.116,k.steel,.04)
  })
  k.lift('移动测微镜','调节臂长，比较往返光程差的改变。',[.756,.542,.312],()=>{
   post(k,X,.923)
   k.hot(k.box(X,y,0,.141,1.236,1.246,k.steel,.042),slide('dx',1250,0,1500,5),'ew-resize')
   k.cyl(X+.51,y,0,.163,.997,k.steel,'x')
   k.cyl(X+1.124,y,0,.301,.445,deep,'x')
   for(let i=0;i<5;i++)k.ring(X+.974+.064*i,y,0,.301,.019,k.ink,'x')
  })
  k.lift('条纹屏','观察条纹相对中心标记的漂移。',[0,.486,.662],()=>{
   post(k,x,.822,2.397)
   panel(k,x,y,2.418,2.737,1.778,'interference/'+[s.l,s.dx],(c,w,h)=>{
    c.fillStyle=deep;c.fillRect(0,0,w,h)
    c.translate(w/2,h/2);c.rotate(-.118);c.fillStyle=col
    for(let i=-680;i<=680;i++){
     c.globalAlpha=cos(pi*(i/146-2*s.dx/s.l))**2
     c.fillRect(i,-h,1.3,h*2)
    }
    c.globalAlpha=1;c.fillStyle=light;c.fillRect(-1,-h,2,h)
   })
  })
 }
}

const stabilizer={
 id:'OP22',lesson:'P5.2',title:'相机传感器位移防抖',icon:'Aperture',
 question:'发生同样的角度抖动时，为什么长焦摄影更容易出现拖影？',
 principle:'远处目标的像相对于固定相机产生约 f tanθ 的位移。传感器沿像移方向补偿可减少残余位移。读数取峰值，图中小球和传感器位移放大示意，忽略实际响应延迟。',
 steps:['将补偿率设为零，比较两种焦距。','开启 80% 补偿，观察光点和中心线的相对位置。','将补偿率调到 100%，观察理想情况。'],
 ranges:[['f','镜头焦距',25,200,5,100,'mm'],['tilt','抖动角峰值',.1,1,.05,.65,'°'],['q','补偿率',0,100,5,70,'%']],
 read:s=>{const x=s.f*tan(s.tilt*rad);return [['原始像移',round(x,3),'mm'],['补偿行程峰值',round(x*s.q/100,3),'mm'],['剩余像移',round(x*(1-s.q/100),3),'mm']]},
 center:[0,2.086,0],height:4.884,span:9.35,pitch:12,yaw:-14,detail:'拆解防抖机构',hint:'横拖传感器模块改变补偿率，看光点与中心线相对运动',animate:true,
 draw(k,s,t){
  const x=1.665,y=2.323,d=.311*s.f*tan(s.tilt*rad*sin(tau*.766*t)),X=x+d*s.q/100
  k.lift('镜头和测量平台','远景成像的位置随相机抖动周期变化。',[-.41,0,-.781],()=>{
   base(k,0,8.591,1.922)
   post(k,-2.542,y)
   k.cyl(-2.542,y,0,.899,1.964,deep,'x')
   for(let j=0;j<8;j++)k.ring(-3.53+.164*j,y,0,.898,.041,j?k.ink:k.red,'x')
   lens(k,-3.581,y,.836)
   if(k.open<.045)k.rod([-1.557,y,.016],[x+d,y,.384],.035,glow(amber))
  })
  k.lift('水平执行器','导杆限制传感器沿水平方向移动。',[0,.294,-1.05],()=>{
   k.box(x,y,0,4.848,3.478,.291,k.ink,.088)
   for(let j of [-1,1]){
    k.cyl(x,y+j*1.298,.247,.061,4.679,k.steel,'x')
    k.box(x+j*2.113,y,.241,.384,1.771,.394,amber,.061)
   }
  })
  k.lift('可动感光模块','传感器中心用白色竖线标记，光点用橙色表示。',[.446,.12,1.253],()=>{
   k.hot(k.box(X,y,.223,1.651,2.258,.171,sea,.083),slide('q',41,0,100,5),'ew-resize')
   for(let j of [-1,1])k.cyl(X,y+j*1.298,.247,.124,.998,k.steel,'x')
   for(let j=-5;j<=5;j++)k.box(X+j*.136,y,.319,.019,1.986,.014,j?'#156c7c':light)
   if(k.open<.054)k.ball(x+d,y,.391,.094,glow(amber))
  })
 }
}

const corner={
 id:'OP23',lesson:'P4.2',also:['P4.3'],title:'直角双镜与回射器',icon:'Aperture',
 question:'光线经过两块互相垂直的镜面后，返回方向与入射方向有什么关系？',
 principle:'在垂直于两镜交线的平面内，每次反射都改变垂直于相应镜面的速度分量方向。两次反射后的方向与入射方向相反。这里用二维截面演示角反射原理，实际三维角锥常用三面镜。',
 steps:['从正面跟踪光线两次转向。','改变入射方向，比较入射和回射箭头。','改变落点，观察回射光束平移。'],
 ranges:[['a','入射角',32,57,1,42,'°'],['h','第一落点距顶角',6,14,1,10,'cm']],
 read:s=>[['第二次入射角',90-s.a,'°'],['第二落点距顶角',round(s.h/tan(s.a*rad)),'cm'],['入射和回射夹角',180,'°']],
 center:[0,2.44,0],span:8.56,height:5.458,yaw:-8,pitch:8,detail:'拆开双面镜',hint:'横拖红色入射光束调整角度，对比返回方向',
 draw(k,s){
  const a=s.a*rad,L=4.12,x=2.635,y=.67,u=.143*s.h,v=u/tan(a),R=Math.min(3.57,(4.68-y-v)/cos(a))
  const A=[x-u,y,0],B=[x,y+v,0]
  const P=[A[0]-L*sin(a),A[1]+L*cos(a),0],Q=[B[0]-R*sin(a),B[1]+R*cos(a),0]
  k.lift('水平反射镜','第一次反射改变光线沿竖直方向的分量。',[0,-.242,.554],()=>{
   base(k,0,6.371,1.873)
   k.box(.496,y-.097,0,4.278,.193,1.602,k.steel,.041)
  })
  k.lift('竖直反射镜','第二次反射改变光线沿水平方向的分量。',[.837,.155,-.571],()=>{
   k.box(x+.092,2.641,0,.184,3.941,1.603,k.steel,.047)
   for(let j=0;j<3;j++)k.box(x+.199,1.333+j*1.27,0,.098,.211,1.672,deep,.038)
  })
  k.lift('入射和回射光路','在两次反射点之间，光线斜向右上方传播。',[-.866,.536,.385],()=>{
   const src=P.map((q,i)=>q+.195*(q-A[i]))
   k.hot(k.rod(src,P,.157,k.red),slide('a',-10,32,57),'ew-resize')
   k.hot(k.arrow(P,A,glow(coral),.031),slide('a',-10,32,57),'ew-resize')
   k.arrow(A,B,glow(amber),.031)
   k.arrow(B,Q,glow(az),.029)
  })
 }
}
// Two refractions and one internal reflection in a spherical water drop.
function rainbowRay(s){
 const n=1.323+3400/s.l**2,i=s.a*rad,r=asin(sin(i)/n)
 return {n,i,r,offset:4*r-2*i}
}
const rainbow={
 id:'OP24',lesson:'P4.5',also:['P4.4','X1.4.1'],title:'水滴与主虹光路',icon:'Sun',
 question:'光线进入雨滴，经过一次内部反射后，以什么方向离开？',
 principle:'主虹由两次折射和一次内部反射的光线形成。给定波长和入射角，按折射定律逐面追迹。回射方向偏离入射反向的角度为 4r−2i，其中 r 是首次折射角。折射率用水在可见光区的近似色散关系，水滴在模型中放大。',
 steps:['切换正视图，辨认入射、内部反射和出射三处。','固定入射角，对比红光与紫光的出射角度。','在参数图中扫描入射角，寻找偏离角最大的方向。'],
 ranges:[['a','入射角',40,78,1,59,'°'],['l','波长',400,700,5,650,'nm']],
 read:s=>{const {n,r,offset}=rainbowRay(s);return [['水的近似折射率',round(n,4),''],['折射角',round(r/rad,2),'°'],['偏离反向的角度',round(offset/rad,2),'°']]},
 center:[0,2.571,0],height:5.787,span:9.4,yaw:-4,pitch:7,detail:'分开主虹光路',hint:'上下拖动入射器改变入射角，比较不同波长',
 draw(k,s){
  const {i,r,offset}=rainbowRay(s),x=.983,y=2.909,R=1.761,c=color(s.l)
  const at=b=>[x+R*cos(b),y+R*sin(b),0]
  const A=at(pi-i),B=at(2*r-i),C=at(pi+4*r-i),Q=[C[0]-1.44*cos(offset),C[1]-1.44*sin(offset),0]
  k.lift('水滴截面','使用水滴的圆形截面，标出三条半径作为法线。',[.433,0,-.741],()=>{
   k.ball(x,y,0,R,k.glass);k.ring(x,y,0,R,.024,'#62b9ed')
   k.ball(x,y,0,.052,deep)
   for(const p of [A,B,C])k.line([[x,y,0],p],'#6697a7',.076)
  })
  k.lift('入射器','在不同高度送入平行光束，改变水滴表面处的入射角。',[-.517,.154,.486],()=>{
   base(k,-3.28,1.627,1.56);post(k,-3.28,A[1])
   emitter(k,-3.28,A[1],c)
   k.hot(k.arrow([-2.67,A[1],0],A,glow(c),.026),slide('a',29,40,78,1,'y'),'ns-resize')
   k.hot(k.cyl(-3.28,A[1],0,.357,.519,{color:c,opacity:.09},'x'),slide('a',29,40,78,1,'y'),'ns-resize')
  })
  k.lift('雨滴内的光路','到达水滴后表面的光只有一部分被反射；这里跟踪这一支。',[.722,.602,.675],()=>{
   k.arrow(A,B,glow(c),.024);k.arrow(B,C,glow(c),.024);k.arrow(C,Q,glow(c),.027)
   for(const p of [A,B,C])k.ball(...p,.058,k.gold)
  })
 }
}
export default [grating,stereo,diffraction,michelson,stabilizer,corner,rainbow]
