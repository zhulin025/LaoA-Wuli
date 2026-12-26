import {amber,az,base,circle,coral,cos,deep,glow,lens,light,panel,pi,post,round,samples,sea,sin,slide,stamp,tau} from './exp-optics-kit.js'

// A simple original subject with asymmetric features makes inversion obvious.
function landscape(c,w,h,mag=1,invert=false){
 c.fillStyle='#091b2b';c.fillRect(0,0,w,h)
 c.translate(w/2,h/2);c.scale(w*mag*(invert?-1:1),h*mag*(invert?-1:1))
 c.translate(-Math.min(.143,(1-1/mag)*.5),0)
 c.fillStyle='#99dcf4';c.fillRect(-.5,-.5,1,1)
 c.fillStyle='#fff5a9';c.beginPath();c.ellipse(-.241,-.225,.093,.134,0,0,tau);c.fill()
 for(let j=0;j<2;j++){
  c.fillStyle=j?'#3a879c':'#96afce'
  c.beginPath();c.moveTo(-.5,.46)
  for(let i=0;i<=32;i++)c.lineTo(i/32-.5,.09+.069*j+.109*cos(.417*i+2.5*j)+.047*sin(i*.74))
  c.lineTo(.5,.47);c.fill()
 }
 c.fillStyle='#245872';c.fillRect(-.5,.306,1,.194)
 c.fillStyle='#db543a';c.fillRect(.084,-.307,.122,.619)
 c.fillStyle='#f7fffc';c.fillRect(.084,-.183,.122,.131);c.fillRect(.084,.064,.122,.119)
 c.fillStyle='#143149';c.fillRect(.047,-.341,.196,.072);c.fillRect(.11,-.419,.065,.082)
 c.fillRect(.123,.217,.045,.091)
}
const camera={
 id:'OP14',lesson:'P5.2',also:['P5.3'],title:'相机焦距与取景范围',icon:'Aperture',
 question:'相机位置不变时，切换长焦镜头会让照片里出现更多景物吗？',
 principle:'采用宽 36 mm 的全画幅薄透镜相机，传感器随物距自动对焦。像距 v 由 1/f = 1/u + 1/v 确定；取景宽度等于 36u/v。右屏显示相机校正方向后的照片，景物平面用固定宽度的海岸画表示。',
 steps:['在 10 m 处用 50 mm 焦距取景。','保持相机位置，拉长镜头，比较取景宽度。','保持焦距不变，缩短拍摄距离。'],
 ranges:[['f','镜头焦距',24,120,2,50,'mm'],['u','拍摄距离',6,18,.5,10,'m']],
 read:s=>{const v=1000*s.u*s.f/(1000*s.u-s.f);return [['对焦像距',round(v),'mm'],['取景宽度',round(36*s.u/v),'m'],['传感器上成像','倒立实像','']]},
 center:[0,1.995,0],span:9.856,height:4.979,pitch:18,yaw:-21,hint:'横拖镜头调焦距，观察监视器的取景范围',detail:'拆解相机',
 draw(k,s){
  const x=-2.124,y=2.173,L=.908+.00867*s.f
  k.lift('相机机身','固定镜头和快门，隔绝周围的杂散光。',[-.581,.225,-1.143],()=>{
   base(k,x,3.875,2.322)
   k.box(x,.773,0,.824,.838,1.274,k.steel,.099)
   k.box(x,y,0,3.493,2.163,.973,deep,.226)
   k.box(x-1.395,y,.404,.765,2.168,1.056,k.ink,.221)
   k.box(x,3.267,0,1.434,.763,.908,k.ink,.156)
   k.cyl(x-1.288,3.313,.307,.267,.191,k.steel)
   k.cyl(x+1.17,3.319,0,.353,.204,k.ink)
   stamp(k,x,3.425,.471,1.112,.224,'PHOTO')
  })
  k.lift('感光元件','传感器直接记录倒像，电子取景器会校正方向。',[1.25,1.217,.81],()=>{
   k.box(x,y,.502,1.479,1.09,.085,sea,.054)
   k.plate(x,y,.558,1.258,.856,(c,w,h)=>landscape(c,w,h,crop(s),true),'negative/'+[s.f,s.u])
   for(const j of [-1,1])k.box(x+.687*j,y,.571,.049,.845,.034,k.gold)
  })
  k.lift('变焦镜头','镜头向前伸出表示焦距增大，实际相机也有内变焦设计。',[-.369,-.259,1.569],()=>{
   k.hot(k.cyl(x,y,.577+L/2,.875,L,deep,'z'),slide('f',32,24,120,2),'ew-resize')
   for(let i=0;i<7;i++)k.ring(x,y,.618+.068*i,.871,.034,i===0?k.red:k.ink)
   k.cyl(x,y,L+.577,.91,.236,k.ink,'z')
   k.ring(x,y,L+.73,.789,.049,k.steel)
   k.cyl(x,y,L+.721,.714,.048,'#136182','z')
   for(let j=0;j<5;j++)k.ring(x,y,L+.753,.56-j*.045,.012,deep)
   k.cyl(x,y,L+.756,.332,.024,deep,'z')
   k.ball(x-.207,y+.26,L+.784,.133,{color:'#90d9fd',opacity:.49}).scale.z=.048
  })
  k.lift('电子取景器','长焦镜头的视角小，取景范围随拍摄距离增加而扩大。',[.541,.064,-.691],()=>{
   base(k,2.396,4.074,1.525);post(k,2.396,.94)
   panel(k,2.396,2.179,0,3.845,2.639,'photo/'+[s.f,s.u],(c,w,h)=>landscape(c,w,h,crop(s)))
   stamp(k,2.377,3.806,0,1.449,.332,s.f+' mm')
  })
 }
}
function crop(s){return Math.max(1,1.14*18/(s.u-.001*s.f)*s.f/24)}
const projector={
 id:'OP15',lesson:'P5.2',also:['P5.3'],title:'幻灯机的放大实像',icon:'Aperture',
 question:'图案卡要怎样插入幻灯机，幕布上的图案才能正立？',
 principle:'将幻灯片放在凸透镜的一倍焦距与二倍焦距之间，透镜在另一侧形成放大的倒立实像。这里幕布跟随像距，光路尺寸按同一比例缩放，幻灯片和幕布正面另作展示。',
 steps:['观察倒放的幻灯片投射出的图案方向。','切换幻灯片方向，比较幕布上方的天空。','把幻灯片向焦点靠近，记录幕距和放大倍数。'],
 ranges:[['f','透镜焦距',8,12,.5,10,'cm'],['ratio','物距与焦距之比',1.25,1.8,.05,1.4,'']],
 choices:[['flip','图案卡方向',[[1,'倒放'],[0,'正放']],1]],
 read:s=>[['物距',round(s.ratio*s.f),'cm'],['幕距',round(s.ratio*s.f/(s.ratio-1)),'cm'],['放大倍数',round(1/(s.ratio-1)),'×'],['幕上图案',s.flip?'正立':'倒立','']],
 center:[0,2.051,0],span:10.745,height:5.269,pitch:13,yaw:-38,hint:'水平拖动图案卡，观察幕布位置和放大倍数',detail:'拆解幻灯机',
 draw(k,s){
  const y=2.311,x=-1.911,u=s.ratio*s.f*.092,v=u/(s.ratio-1),X=x+v,b=.287,H=b*v/u
  k.lift('照明与导轨','灯泡照亮幻灯片，聚光装置将更多光送入成像镜头。',[0,-.267,-.684],()=>{
   base(k,0,9.719,1.667)
   post(k,-4.397,y-.592)
   k.box(-4.397,y,0,.678,1.604,1.54,deep,.073)
   k.cyl(-4.024,y,0,.473,.093,glow(amber),'x')
   for(let i=0;i<4;i++)k.box(-4.593+i*.12,y,.774,.048,1.085,.035,k.ink)
  })
  k.lift('图案卡','下端朝上放入，经过凸透镜倒置后才能看见正立图案。',[-.067,.947,.649],()=>{
   post(k,x-u,y-.388)
   const slidePlate=k.box(x-u,y,0,.066,.872,1.246,deep,.022)
   k.hot(slidePlate,slide('ratio',-1/(s.f*.092),1.25,1.8,.05),'ew-resize')
   k.plate(x-u-.047,y,0,b*3,b*2,(c,w,h)=>landscape(c,w,h,1,!!s.flip),'slide/'+s.flip).rotation.y=-pi/2
  })
  k.lift('投影物镜','焦距决定物距和像距满足的关系。',[.365,.343,-1.42],()=>{
   post(k,x,y-.617);lens(k,x,y,.732)
   if(k.open<.052)for(const j of [-1,1]){
    const P=[x-u,y+j*b,0],Q=[x,y+j*b,0],R=[X,y-j*H,0],col=glow(j>0?coral:amber,.639)
    k.rod(P,Q,.014,col);k.rod(Q,R,.014,col);k.rod(P,R,.012,col)
   }
  })
  k.lift('调焦幕布','移动到像距处接收清晰实像。',[.531,.076,.542],()=>{
   post(k,X,.954)
   k.box(X+.05,y,0,.091,2.761,3.827,k.ink,.026)
   k.box(X-.014,y,0,.022,2.615,3.666,light)
   k.plate(X-.039,y,0,H*3,H*2,(c,w,h)=>landscape(c,w,h,1,!s.flip),'project/'+s.flip).rotation.y=-pi/2
  })
 }
}
const magnifier={
 id:'OP16',lesson:'P5.2',also:['P5.3'],title:'放大镜下的印刷网格',icon:'Search',
 question:'物体在一倍焦距以内逐渐接近焦点时，放大倍数怎样变化？',
 principle:'物距 u 小于焦距 f 时，凸透镜所成的像为正立放大的虚像，线放大率 f/(f−u)。窗内按线放大率绘制网格，未模拟人眼的观察距离与角放大率。',
 steps:['把网格移近镜片，记录虚像距离。','增大物距，对比镜内和镜外的间距。','增大焦距，保持物距，观察放大率变化。'],
 ranges:[['u','网格到镜片',1,8,.5,6,'cm'],['f','放大镜焦距',9,18,.5,10,'cm']],
 read:s=>[['虚像到镜片',round(s.u*s.f/(s.f-s.u)),'cm'],['线放大率',round(s.f/(s.f-s.u)),'×'],['像的性质','正立虚像','']],
 center:[0,.828,0],height:6.12,span:9.768,pitch:61,yaw:-9,detail:'拆解放大镜',hint:'前后拖动镜片调节网格间距，俯视比较放大效果',
 draw(k,s){
  const y=.617+s.u*.161,m=s.f/(s.f-s.u)
  function paper(c,w,h,scale,disk){
   if(disk)circle(c,w,h);else {c.translate(w*.401,h*.552);c.scale(w/4.725,h/2.779)}
   c.scale(scale,scale);c.lineWidth=.008;c.fillStyle='#fff6d8';c.fillRect(-3,-2,6,4)
   for(let i=-12;i<=12;i++){
    c.strokeStyle=i%4?'#94b6c3':az
    c.beginPath();c.moveTo(.247*i,-2);c.lineTo(.247*i,2);c.moveTo(-3,.247*i);c.lineTo(3,.247*i);c.stroke()
   }
   c.fillStyle=coral;c.font='bold .221px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('F',0,0)
  }
  k.lift('方格样本','网格实际间隔固定，比较镜内外的大小。',[0,-.18,-.378],()=>{
   base(k,0,8.671,5.191)
   k.plate(0,.392,0,8.316,4.892,(c,w,h)=>paper(c,w,h,1,false),'sheet16').rotation.x=-pi/2
  })
  k.lift('观察镜','物距处于焦距以内时，方格形成正立虚像。',[-.465,.956,-.462],()=>{
   k.ball(-.826,y,0,1.76,k.glass).scale.y=.162
   const disk=k.plate(-.826,y+.166,0,3.526,3.526,(c,w,h)=>paper(c,w,h,m,true),'zoom/'+m)
   disk.rotation.x=-pi/2;k.hot(disk,slide('u',4,1,8,.5,'y'),'ns-resize')
  })
  k.lift('压圈与手柄','固定镜片，沿主光轴方向改变与样本的距离。',[.638,.156,.755],()=>{
   k.ring(-.826,y+.087,0,1.816,.098,k.steel,'y')
   k.cyl(1.218,y+.087,0,.185,.533,k.gold,'x')
   k.cyl(2.638,y+.087,0,.269,2.456,deep,'x')
   for(let j=0;j<12;j++)k.ring(1.678+.172*j,y+.087,0,.269,.023,k.ink,'x')
   k.cyl(3.899,y+.087,0,.266,.082,k.steel,'x')
  })
 }
}
const mirror={
 id:'OP17',lesson:'P4.2',also:['P5.1'],title:'凹面镜与太阳能聚光',icon:'Sun',
 question:'同样大小的镜面，哪一种弯曲程度能使平行光在更近处会聚？',
 principle:'采用抛物面反射镜的轴截面。平行于对称轴的入射光反射后通过同一焦点。理想聚光功率按辐照度乘圆形口径面积再乘 80% 反射率估算，忽略遮挡及其他损耗。',
 steps:['从正面沿各条反射光寻找交点。','增大焦距，观察镜面曲率及接收器位置。','保持焦距，改变口径并比较估算功率。'],
 ranges:[['f','焦距',20,60,1,36,'cm'],['d','圆镜口径',25,56,1,48,'cm'],['I','入射辐照度',200,1000,50,800,'W/m²']],
 read:s=>[['镜面深度',round(s.d**2/(16*s.f)),'cm'],['有效口径面积',round(pi*(s.d/200)**2,3),'m²'],['焦点收集功率',round(.8*s.I*pi*(s.d/200)**2),'W']],
 center:[0,2.45,0],height:5.36,span:9.864,pitch:14,yaw:-27,detail:'拆解聚光镜',hint:'横拖接收器调节焦距，再改变反射面口径',
 draw(k,s){
  const x=3.134,y=2.622,r=s.d*.037,F=.074*s.f
  const surface=(h,a=0)=>[x-h*h/(4*F),y+h*cos(a),h*sin(a)]
  k.lift('光具台','支架使入射光方向与镜面轴线一致。',[0,-.24,-.671],()=>{
   base(k,0,8.37,1.822);post(k,x+.24,y);k.cyl(x+.14,y,0,.279,.289,k.steel,'x')
  })
  k.lift('抛物面镜','镜面使平行于光轴的光线聚于焦点。',[.906,.635,-.075],()=>{
   for(let i=1;i<=17;i++){
    const h=r*i/17
    k.ring(x-h*h/(4*F),y,0,h,r*.032,i===17?deep:k.steel,'x')
   }
   for(let j=0;j<8;j++)k.tube(samples(16,u=>surface(u*r,tau*j/8)),.019,deep)
  })
  k.lift('焦点处的接收器','截获多条反射光线，把光能转为内能。',[-.463,.479,.67],()=>{
   post(k,x-F,y)
   k.hot(k.ball(x-F,y,0,.189,glow(amber)),slide('f',-1/.074,20,60),'ew-resize')
   if(k.open<.06)for(let j=-4;j<=4;j++)if(j){
    const [X,Y]=surface(j*r*.229)
    k.arrow([-3.891,Y,0],[X,Y,0],glow('#ec9f00',s.I/1000),.024)
    k.rod([X,Y,0],[x-F,y,0],.019,glow(coral,s.I/1000))
   }
  })
 }
}
export default [camera,projector,magnifier,mirror]
