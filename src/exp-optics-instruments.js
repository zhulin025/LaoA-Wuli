import {amber,az,base,circle,coral,cos,deep,dial,glow,hypot,light,panel,pi,post,rad,round,sin,slide,stamp,tan,tau} from './exp-optics-kit.js'

// Paraxial telescope. Use an actual parabolic section for the primary and
// intersect the reflected ray with the 45-degree diagonal before folding it.
const reflector={
 id:'OP25',lesson:'P5.5',also:['P4.2','P5.1'],title:'牛顿式反射望远镜',icon:'Aperture',
 question:'把目镜装到镜筒侧面，为什么还能看到远方的星体？',
 principle:'焦距 600 mm 的抛物面主镜把平行光反射会聚。倾斜 45° 的平面副镜把光路折向侧方，目镜将焦平面上的像放大。忽略副镜遮挡和反射损耗，集光面积按主镜圆孔计算。',
 steps:['正视镜筒，沿着黄色光线找到两次反射。','保持口径，换用短焦目镜，比较角放大率。','把口径加倍，观察集光面积和放大率各自的变化。'],
 ranges:[['D','主镜口径',80,180,5,150,'mm'],['fe','目镜焦距',10,40,1,25,'mm']],
 read:s=>[['主镜集光面积',round(pi*s.D**2/400,1),'cm²'],['角放大率',round(600/s.fe),'×'],['焦比',round(600/s.D),'']],
 center:[-.18,2.41,0],height:5.54,span:9.19,pitch:9,yaw:-13,detail:'拆解反射望远镜',hint:'拖动右端主镜改变口径，观察光束在副镜处转向',
 draw(k,s){
  const p=2.978,y=2.454,f=5.5,h=1.388,b=p-f+h,r=f*s.D/1200,e=f*s.fe/600
  k.lift('经纬支架','两侧耳轴托住镜筒，底座提供俯仰支承。',[0,-.24,-.91],()=>{
   base(k,0,3.199,2.879)
   k.cyl(0,.564,0,1.268,.36,deep)
   for(const j of [-1,1]){
    k.box(0,1.598,j*1.117,.597,1.822,.19,light,.088)
    k.cyl(0,y,j*1.172,.317,.36,k.steel,'z')
   }
   dial(k,0,y,1.433,.286,deep,.97)
  })
  k.lift('剖开镜筒','开放一侧便于从侧面观察主光路。',[-.63,.42,-.629],()=>{
   for(const x of [-3.102,-2.958,.02,p-.103,p+.125])k.ring(x,y,0,.982,.071,deep,'x')
   for(const a of [.04*pi,.5*pi,.96*pi])k.cyl(.015,y+.976*cos(a),-.976*sin(a),.05,6.291,k.steel,'x')
   for(let j=-5;j<=5;j++){
    const a=j*.278
    k.box(.021,y+.983*sin(a),-.983*cos(a),6.16,.279,.046,light).rotation.x=a
   }
  })
  k.lift('抛物面主镜','轴上平行光经反射后原本会聚在主镜焦点。',[.81,.22,.437],()=>{
   k.cyl(p+.113,y,0,.962,.164,k.ink,'x')
   const mirror=k.cyl(p+.021,y,0,r,.049,k.steel,'x')
   k.hot(mirror,slide('D',34,80,180,5),'ew-resize')
   for(let i=1;i<=11;i++){
    const d=r*i/11
    k.ring(p-d*d/(4*f),y,0,d,.047*r,k.steel,'x')
   }
   for(let i=-1;i<=1;i++)k.cyl(p+.249,y+.591*i,0,.107,.145,k.gold,'x')
  })
  k.lift('平面副镜','副镜安装在主镜焦点之前，把光束折转 90°。',[-.644,-.388,1.025],()=>{
   k.cyl(b,y,0,.032,1.901,k.ink,'z')
   k.box(b,y,0,.83,.069,.586,k.steel,.029).rotation.z=-pi/4
  })
  k.lift('侧向调焦座与目镜','中间像处在目镜的前焦平面，来自同一点的光以平行光出射。',[.388,.924,.254],()=>{
   for(const q of [1.004,1.148,h+e])k.ring(b,y+q,0,.338,.059,k.ink,'y')
   k.cyl(b,y+h+e,0,.318,.089,k.glass)
   for(const j of [-1,1])k.cyl(b+j*.332,y+(1+h+e)/2,0,.048,h+e-1,k.steel)
   if(!k.hidden)k.label(b+.962,y+h+e,0,s.fe+' mm',.187,deep,true)
  })
  if(k.open<.03&&!k.hidden)for(const j of [-1,-.77,.77,1]){
   const d=.958*j*r,x=p-d*d/(4*f),slope=d/(x-p+f),u=h*slope/(1+slope)
   const q=[x,y+d,0],m=[b-u,y+u,0],v=[b+e*slope,y+h+e,0]
   k.arrow([-3.759,y+d,0],[-2.276,y+d,0],amber,.016)
   k.rod([-2.276,y+d,0],q,.013,amber)
   k.rod(q,m,.014,glow(coral));k.rod(m,v,.014,glow(coral));k.rod(v,[v[0],v[1]+.45,0],.012,az)
  }
 }
}

const disk={
 id:'OP26',lesson:'P4.5',title:'牛顿色盘与视觉混色',icon:'Sun',
 question:'三色扇区高速交替经过同一位置，时间平均颜色由什么决定？',
 principle:'采用三色简化色盘，绿色和蓝色平分红色之外的扇区。按理想红、绿、蓝等强照明估计三个通道的时间平均值，右侧圆窗显示整圈积分后的近似颜色。左盘以 1/30 速度慢放，实际纸面颜色受颜料与照明影响。',
 steps:['把红色扇区设为 120°，比较左盘和右窗。','加快转速，观察周期和平均颜色。','增大红色扇区，比较各通道占比。'],
 ranges:[['red','红色扇区',30,300,5,120,'°'],['n','转速',300,1800,30,1200,'转/分']],
 read:s=>[['红色时间占比',round(s.red/3.6,1),'%'],['绿色时间占比',round((360-s.red)/7.2,1),'%'],['转动周期',round(60000/s.n,1),'ms']],
 animate:true,pitch:8,yaw:-8,center:[0,2.379,0],height:5.412,span:9.052,hint:'横拖色盘改变红色扇区，比较右窗的平均颜色',detail:'拆解旋转色盘',
 draw(k,s,t){
  const x=-1.624,y=2.486,q=s.red/360,theta=t*tau*s.n/1800
  k.lift('变速电机','控制盘面每转一圈所需的时间。',[0,0,-1.153],()=>{
   base(k,-.11,7.168,2.28)
   post(k,x,y,-.545)
   k.cyl(x,y,-.591,.621,1.12,deep,'z')
   for(let i=0;i<5;i++)k.ring(x,y,-1.023+i*.125,.629,.042,k.steel)
   k.cyl(x,y,.11,.118,.577,k.steel,'z')
  })
  k.lift('三色盘','每一转里，扇形角越大的颜色经过固定点的时间越长。',[-.271,.289,1.393],()=>{
   k.cyl(x,y,.17,1.88,.126,k.ink,'z')
   const disc=k.plate(x,y,.243,3.653,3.653,(c,w,h)=>{
    circle(c,w,h)
    const turns=[0,q,(q+1)/2,1]
    for(let j=0;j<3;j++){
     c.fillStyle=['#ec342d','#20b967','#2e64e7'][j]
     c.beginPath();c.moveTo(0,0);c.arc(0,0,1,turns[j]*tau,turns[j+1]*tau);c.fill()
    }
   },'newton/'+s.red)
   disc.rotation.z=-theta
   k.hot(disc,slide('red',80,30,300,5),'ew-resize')
   k.cyl(x,y,.304,.213,.135,k.steel,'z')
   k.cyl(x,y,.384,.111,.065,k.gold,'z')
   k.rod([x,y,.428],[x+.084*cos(theta),y-.084*sin(theta),.428],.016,deep)
  })
  k.lift('积分色样窗','右窗显示一整圈内的平均颜色。',[.724,.496,.13],()=>{
   post(k,2.023,1.091)
   k.cyl(2.023,y,0,1.361,.362,deep,'z')
   k.ring(2.023,y,.183,1.243,.071,k.steel)
   k.plate(2.023,y,.196,2.363,2.363,(c,w,h)=>{
    circle(c,w,h)
    c.fillStyle='rgb('+[q,(1-q)/2,(1-q)/2].map(a=>Math.round(255*a**(1/2.2))).join(',')+')'
    c.fillRect(-1,-1,2,2)
   },'avg/'+s.red)
   stamp(k,2.023,.871,.215,1.751,.351,'整圈平均')
  })
 }
}

function sundialAngles(s){
 const phi=s.phi*rad,H=(s.hour-12)*15*rad
 return {phi,H,a:Math.atan(sin(phi)*tan(H)),alt:Math.asin(cos(phi)*cos(H))}
}
const sundial={
 id:'OP27',lesson:'P4.1',title:'水平日晷与太阳时',icon:'Sun',
 question:'同一天内，晷针影子每小时转过的角度相同吗？',
 principle:'取北半球春分或秋分日，晷针平行地轴，仰角等于当地纬度。晷面水平，影线相对正北方向的偏角满足 tanθ = sinφ tanH。太阳时角 H 每小时变化 15°。这里使用当地真太阳时，午前向西记负，午后向东记正。',
 steps:['调至 12 时，从俯视角确认晷针影线指北。','分别选 9 时和 15 时，比较方向和角度。','保持时间不变，切换纬度，比较刻线的间隔。'],
 ranges:[['hour','当地真太阳时',8,16,.25,10,'时'],['phi','北纬',15,50,1,35,'°']],
 read:s=>{const {a,H,alt}=sundialAngles(s);return [['影线偏角',round(a/rad,1),'°'],['太阳时角',round(H/rad,2),'°'],['太阳高度角',round(alt/rad,1),'°']]},
 center:[0,.99,0],pitch:48,yaw:-6,height:6.213,span:8.34,detail:'拆解日晷',hint:'横拖晷盘改变真太阳时，俯视比较指北线与影线',
 draw(k,s){
  const {phi,H,a,alt}=sundialAngles(s),y=.759
  const L=.886,tip=[0,y+L*sin(phi),-L*cos(phi)],shadow=[L*sin(phi)*tan(H)/cos(phi),y+.018,-L/cos(phi)]
  const sun=[-2.906*sin(H),y+2.906*sin(alt),2.906*cos(H)*sin(phi)]
  k.lift('调平基座','晷盘水平放置，指北线朝向地理正北。',[0,-.164,0],()=>{
   k.shadow(0,0,0,7.183,7.183)
   for(let j=0;j<3;j++)k.cyl(2.162*cos(tau*j/3),.141,2.162*sin(tau*j/3),.189,.272,k.gold)
   k.cyl(0,.381,0,2.873,.277,deep)
   k.ring(0,.471,0,2.796,.071,k.gold,'y')
  })
  k.lift('纬度刻盘','每条长刻线相差一小时，刻线的角间隔由纬度决定。',[-.764,.614,-.362],()=>{
   k.cyl(0,.629,0,2.744,.237,k.gold)
   const face=k.plate(0,y,0,5.281,5.281,(c,w,h)=>{
    circle(c,w,h)
    c.fillStyle='#fff3d0';c.fillRect(-1,-1,2,2);c.strokeStyle=deep;c.fillStyle=deep
    c.textAlign='center';c.textBaseline='middle';c.font='bold .049px sans-serif'
    for(let i=6;i<=18;i+=.25){
     const angle=Math.atan(sin(phi)*tan((i-12)*15*rad)),r=Number.isInteger(i)?.19:.725
     c.lineWidth=Number.isInteger(i)?.005:.0027
     c.beginPath();c.moveTo(r*sin(angle),-r*cos(angle));c.lineTo(.849*sin(angle),-.849*cos(angle));c.stroke()
     if(Number.isInteger(i))c.fillText(i,.919*sin(angle),-.919*cos(angle))
    }
    c.fillStyle=coral;c.font='bold .102px sans-serif';c.fillText('北',0,-.629)
    c.fillStyle=deep;c.fillText('西',-.672,.241);c.fillText('东',.672,.241)
    c.font='bold .086px sans-serif';c.fillText('北纬 '+s.phi+'°',0,.655)
   },'sundial/'+s.phi)
   face.rotation.x=-pi/2
   k.hot(face,slide('hour',2.17,8,16,.25),'ew-resize')
   if(k.open<.04&&!k.hidden){
    k.rod([0,y+.018,0],shadow,.055,deep)
    k.rod(shadow,[2.211*sin(a),y+.018,-2.211*cos(a)],.018,coral)
   }
  })
  k.lift('极轴晷针','晷针沿地轴方向，针尖朝向北天极。',[.573,1.037,-.41],()=>{
   k.cyl(0,y+.074,0,.125,.148,deep);k.rod([0,y,0],tip,.056,k.gold);k.ball(...tip,.076,k.gold)
  })
  k.lift('太阳方向','沿金色虚线观察光线经过针尖后在盘面的投影。',[.449,.873,.482],()=>{
   k.ball(...sun,.204,glow(amber))
   if(k.open<.04)k.line([sun,[0,y,0]],amber,.093)
   if(k.open<.04&&!k.hidden)k.line([sun.map((u,i)=>u+tip[i]-(i===1?y:0)),tip,shadow],amber,.075)
  })
 }
}


const spectrometer={
 id:'OP28',lesson:'X1.4.1',also:['P4.4','P4.5'],title:'分光计与最小偏向角测量',icon:'Triangle',
 question:'只测出棱镜的顶角和最小偏向角，可以推算它的折射率吗？',
 principle:'假设棱镜已转到最小偏向位置，入射角与出射角相等，棱镜内的两个折射角都为顶角 A 的一半。由折射定律求相对空气的折射率 n = sin[(A+δ)/2]/sin(A/2)。每组读数表示一枚待测棱镜。',
 steps:['俯视平行光管和望远镜，找到原入射方向。','把顶角设成 60°，最小偏向角设成 30°，计算折射率。','固定顶角，比较最小偏向角较大的棱镜。'],
 ranges:[['delta','最小偏向角',18,46,.5,37,'°'],['A','棱镜顶角',45,60,1,60,'°']],
 read:s=>[['相对折射率',round(sin((s.A+s.delta)*rad/2)/sin(s.A*rad/2),4),''],['入射角',round((s.A+s.delta)/2,2),'°'],['内部折射角',s.A/2,'°']],
 pitch:50,yaw:-4,center:[0,1.174,.211],height:6.36,span:9.312,detail:'拆解分光计',hint:'横拖右侧读数望远镜，比较不同棱镜的最小偏向角',
 draw(k,s){
  const b=s.delta*rad/2,y=1.764,r=.903*tan(s.A*rad/2)
  const turn=(x,z)=>[x*cos(b)-z*sin(b),y,x*sin(b)+z*cos(b)]
  const origin=turn(-r,0),exit=turn(r,0),ray=d=>[exit[0]+d*cos(2*b),y,exit[2]+d*sin(2*b)]
  const at=(a,d,h)=>[exit[0]+cos(a)*d,h,exit[2]+sin(a)*d]
  k.lift('刻度圆盘','以入射方向为零度，记录望远镜的转角。',[0,-.272,-.552],()=>{
   k.shadow(.088,0,0,7.922,6.87)
   for(let i=0;i<3;i++)k.cyl(1.682*cos(i*tau/3),.164,1.682*sin(i*tau/3),.226,.329,k.steel)
   k.cyl(0,.493,0,2.308,.328,deep)
   k.ring(0,.614,0,2.204,.085,k.steel,'y')
   for(let j=0;j<=50;j++)k.rod(at(j*rad,1.623,.672),at(j*rad,j%5?1.691:1.792,.672),.01,j%5?light:amber)
   const p=at(2*b,1.755,.744)
   k.rod(at(2*b,1.443,.707),p,.033,coral)
   if(!k.hidden)k.label(p[0],.992,p[2],s.delta+'°',.204,deep,true)
  })
  k.lift('平行光管','狭缝置于准直透镜的焦面，出射光近似平行。',[-.698,.671,.268],()=>{
   const z=origin[2]
   k.box(-2.313,.663,z,2.077,.233,.58,deep,.057)
   k.cyl(-2.71,1.117,z,.126,.728,k.steel)
   for(const [x,R,L,C] of [[-3.581,.339,.558,k.gold],[-2.593,.363,1.611,k.ink],[-1.784,.437,.28,k.steel],[-1.598,.278,.14,glow(amber)]])k.cyl(x,y,z,R,L,C,'x')
   if(k.open<.05)k.rod([-1.533,y,z],origin,.024,glow(amber))
  })
  k.lift('待测棱镜与载物台','两折射面的法线与内部光线各成 A/2。',[-.132,1.247,-.772],()=>{
   k.cyl(0,.872,0,.762,.393,k.steel)
   k.cyl(0,1.126,0,1.351,.168,k.ink)
   const points=[turn(0,-.903),turn(-r*1.66,.596),turn(r*1.66,.596)]
   for(const [i,[x,,z]] of points.entries()){
    const [X,,Z]=points[(i+1)%3]
    k.cyl(x,y,z,.018,1.121,az)
    const face=k.box((x+X)/2,y,(z+Z)/2,hypot(x-X,z-Z),1.111,.031,k.glass)
    face.rotation.y=-Math.atan2(Z-z,X-x)
    for(const d of [-.552,.552])k.rod([x,y+d,z],[X,y+d,Z],.018,az)
   }
   if(k.open<.049)k.rod(origin,exit,.025,glow(amber))
  })
  k.lift('测角望远镜','转到狭缝像与叉丝重合，读取偏向角。',[.743,.593,.387],()=>{
   const [x,,z]=ray(2.212)
   k.rod(at(2*b,.719,.792),at(2*b,2.437,.792),.124,deep)
   k.cyl(x,1.117,z,.108,.718,k.steel)
   for(const [l,u,R,C] of [[1.014,1.292,.404,k.steel],[1.292,2.51,.339,deep],[2.51,2.92,.307,k.steel],[2.92,3.427,.222,k.ink],[3.211,3.296,.248,k.gold]]){
    k.hot(k.rod(ray(l),ray(u),R,C),slide('delta',11,18,46,.5),'ew-resize')
   }
   if(k.open<.048){
    k.rod(exit,ray(1.021),.026,glow(amber))
    k.line([exit,[exit[0]+2.731,y,exit[2]]],coral,.105)
   }
  })
 }
}

function sampledTarget(x,y){
 const band=x>=-.74&&x<=-.405&&Math.abs(y)<.767
 return (band||x>=-.689&&x<.586&&y>-.767&&y<-.439||x>=-.629&&x<.322&&Math.abs(y+.04)<.138)?coral:
   hypot(x-.437,y-.441)<.289?az:'#fef4d3'
}
const endoscope={
 id:'OP29',lesson:'X1.4.2',also:['P21.3','P5.2'],title:'传像光纤束与工业内窥镜',icon:'Eye',
 question:'把一束导光纤维弯曲后，为什么还能分辨管道里的图案？',
 principle:'传像光纤束两端保持同样的排列，每根纤维靠全反射传递一个位置的亮度和颜色。模型省略透镜的倒像，右屏按纤芯中心位置采样，假定方形阵列。两端错序时仍有光通过，但图案不再完整。',
 steps:['先观察左窗原图和右屏像素。','增加每边纤芯数，比较轮廓细节。','打乱出射端顺序，看总采样点数与图案发生什么变化。'],
 ranges:[['n','每边纤芯数',8,48,2,20,'根'],['field','视场宽度',4,16,.5,10,'mm']],
 choices:[['shuffle','两端排序',[[0,'逐根对应'],[1,'打乱顺序']],0]],
 read:s=>[['传像纤芯总数',s.n*s.n,'根'],['物方采样间距',round(1000*s.field/s.n,1),'μm'],['图像排列',s.shuffle?'错序':'保序','']],
 center:[0,2.233,0],height:5.267,span:9.682,yaw:-7,pitch:12,detail:'拆开光纤内窥镜',hint:'横拖传像屏提高采样密度，再切换纤芯排列',
 draw(k,s){
  k.lift('探头和检查靶','物端小镜头把彩色靶的图案投到光纤束端面。',[-.396,.894,-.481],()=>{
   base(k,-2.893,2.687,2.096);post(k,-2.893,1.083)
   panel(k,-2.893,2.449,-.248,2.251,2.251,'target/'+s.field,(c,w,h)=>{
    c.fillStyle='#fef4d3';c.fillRect(0,0,w,h)
    c.translate(w/2,h/2);c.scale(w*5/s.field,h*5/s.field)
    c.fillStyle=coral
    c.fillRect(-.74,-.767,.335,1.534);c.fillRect(-.689,-.767,1.275,.328);c.fillRect(-.629,-.178,.951,.276)
    c.fillStyle=az;c.beginPath();c.arc(.437,.441,.289,0,tau);c.fill()
   })
   k.cyl(-2.893,1.183,.465,.327,.911,k.steel,'z')
   k.cyl(-2.893,1.183,.165,.353,.191,deep,'z')
   k.ring(-2.893,1.183,.079,.257,.039,k.gold)
  })
  k.lift('柔性传像束','图中仅放大示意几根纤维。弯曲处保持足够的曲率半径。',[-.086,.295,1.327],()=>{
   const path=[[-2.893,1.183,.984],[-2.349,1.063,1.476],[-1.434,1.582,1.31],[-.676,3.576,.293],[.197,3.698,-.129],[.421,2.349,-.339],[1.145,1.715,-.224]]
   k.tube(path,.206,{color:deep,opacity:.26})
   for(let i=0;i<7;i++)k.tube(path.map(([x,y,z])=>[x+.112*cos(i*tau/7),y+.042*cos(i*tau/7),z+.112*sin(i*tau/7)]),.034,[deep,az,k.gold,coral][i%4])
   k.cyl(-2.893,1.183,.958,.246,.217,k.ink,'z')
   k.cyl(1.069,1.715,-.224,.262,.569,k.ink,'x')
  })
  k.lift('图像接收端','每个圆点对应一根传像纤维的输出。',[.484,.364,.118],()=>{
   base(k,2.874,3.39,1.922);post(k,2.874,.91)
   const out=panel(k,2.874,2.502,-.105,3.026,3.026,'bundle/'+[s.field,s.n,s.shuffle],(c,w,h)=>{
    const n=s.n,q=s.field/10,N=n*n,order=Array.from({length:N},(_,i)=>i)
    if(s.shuffle)for(let i=N-1;i>0;i--){
     const j=Math.floor((.5+.499*sin(i*646.021))*(i+1)),v=order[i]
     order[i]=order[j];order[j]=v
    }
    c.fillStyle=deep;c.fillRect(0,0,w,h)
    for(const [i,p] of order.entries()){
     c.fillStyle=sampledTarget(q*((2*(p%n)+1)/n-1),q*((2*Math.floor(p/n)+1)/n-1))
     c.beginPath();c.arc(w*((i%n)+.5)/n,h*(Math.floor(i/n)+.5)/n,w*.492/n,0,tau);c.fill()
    }
   })
   k.hot(out,slide('n',12,8,48,2),'ew-resize')
  })
 }
}
export default [reflector,disk,sundial,spectrometer,endoscope]
