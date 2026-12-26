import {amber,asin,az,base,coral,cos,deep,emitter,glow,hypot,lens,light,panel,post,rad,round,samples,sea,sin,slide,stamp,tan,tau} from './exp-optics-kit.js'

const spectrum=['#fc3e25','#ff841f','#ffdc19','#38d74c','#1ebedf','#325df1','#824dfe']
// Rotate the prism for minimum deviation of the central colour. Snell's law
// gives each colour's own exit point and direction at the same incidence.
function disperse({a,n}){
 const h=a*rad/2,i=asin(n*sin(h)),b=i-h,r=2.66*tan(h)
 const point=(u,v)=>[u*cos(b)+v*sin(b),3.04+v*cos(b)-u*sin(b),0]
 const entry=point(-r/2,0)
 const rays=spectrum.map((col,j)=>{
  const index=n+(j-3)*.008,inner=asin(sin(i)/index)
  const v=r*tan(inner-h)/(1+tan(h)*tan(inner-h)),exit=point(r/2-v*tan(h),v)
  const d=b-h+asin(index*sin(2*h-inner))
  return {exit,d,col,hit:[3.42,exit[1]-(3.42-exit[0])*tan(d),0]}
 })
 return {b,r,i,entry,rays,vertices:[point(-r,-1.33),point(0,1.33),point(r,-1.33)]}
}
const prism={
 id:'OP03',lesson:'P4.5',also:['X1.4.1'],title:'三棱镜分解白光',icon:'Triangle',
 question:'同一束白光穿过棱镜后，哪一种色光偏折更明显？',
 principle:'在正常色散区，短波长的紫光折射率通常比红光大。模型取七种折射率作示意，按折射定律追踪两次折射，并为中间色自动选取最小偏向位置。光屏上的圆点选取代表色，真实白光光谱连续。',
 steps:['从正视图观察光束在两个折射面转向。','增大棱镜顶角，比较红、紫光的偏向角。','固定顶角，换用折射率较大的模拟材料。'],
 ranges:[['a','棱镜顶角',28,48,1,45,'°'],['n','绿色光折射率',1.4,1.62,.01,1.54,'']],
 read:s=>{const {rays:r}=disperse(s);return [['红光偏向角',round(r[0].d/rad),'°'],['紫光偏向角',round(r[6].d/rad),'°'],['色散角',round((r[6].d-r[0].d)/rad),'°']]},
 pitch:9,yaw:-12,center:[0,2.36,0],height:5.13,span:9.7,hint:'水平拖动棱镜改变顶角，切换正视比较出射方向',detail:'拆解色散仪',
 draw(k,s){
  const {r,entry,vertices,rays}=disperse(s),y=entry[1]
  k.lift('底座','让光谱仪和接收屏保持相对位置。',[0,-.28,0],()=>base(k,0,8.73,1.98))
  k.lift('白光仪','狭缝和透镜产生窄光束。',[-.39,.32,.43],()=>{
   post(k,-3.49,y);emitter(k,-3.49,y,light)
   k.rod([-2.876,y,0],entry,.044,glow('#fff2d1'))
  })
  k.lift('色散棱镜','入射光和出射光在两个不同方向的表面发生折射。',[0,.83,.32],()=>{
   for(const z of [-.671,.671]){
    k.plate(0,3.04,z,4,3.14,(c,W,H)=>{
     c.fillStyle='#2393c61d';c.beginPath()
     vertices.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](W*(.5+x/4),H*(.5-(y-3.04)/3.14)))
     c.closePath();c.fill()
    },'prism/'+s.a+'/'+s.n)
   }
   vertices.forEach((p,j)=>{
    const q=vertices[(j+1)%3]
    for(const z of [-.67,.67])k.rod([p[0],p[1],z],[q[0],q[1],z],.019,'#61a8ca')
    k.rod([p[0],p[1],-.67],[p[0],p[1],.67],.019,'#61a8ca')
    const dx=q[0]-p[0],dy=q[1]-p[1]
    const face=k.box((p[0]+q[0])/2,(p[1]+q[1])/2,0,hypot(dx,dy),.022,1.34,k.glass)
    face.rotation.z=Math.atan2(dy,dx);k.hot(face,slide('a',9,28,48),'ew-resize')
   })
   const [left,,right]=vertices
   k.rod([0,.36,0],[0,(left[1]+right[1])/2,0],.139,k.steel)
   const mount=k.box(0,(left[1]+right[1])/2-.079,0,2*r+.12,.15,1.58,k.ink,.047)
   mount.rotation.z=Math.atan2(right[1]-left[1],right[0]-left[0])
  })
  k.lift('投影光屏','不同色光落在光屏的不同高度。',[.73,.18,0],()=>{
   k.box(3.53,1.979,0,.159,3.18,1.88,k.ink,.054)
   k.box(3.441,1.979,0,.03,3.06,1.73,light)
   if(k.open<.05)for(const {exit,col,hit} of rays){
    k.rod(entry,exit,.012,glow(col));k.rod(exit,hit,.019,glow(col))
    k.box(3.415,hit[1],0,.021,.054,.77,glow(col))
   }
  })
 }
}

const primary={
 id:'OP04',lesson:'P4.5',title:'三原色光的叠加',icon:'Sun',
 question:'同时打开红光和绿光，重合区呈现什么颜色？',
 principle:'屏幕上的色光采用加色混合。等强红光与绿光合成黄光，三色等强时为中性灰或白。通道示数是相对光强，示意屏按近似伽马曲线显示。',
 steps:['将蓝色和绿色通道调为零，单独观察红光。','加入绿光，观察两束光重叠处。','保持三个通道等强，再逐一减弱其中一个。'],
 ranges:[['r','红光',0,100,5,100,'%'],['g','绿光',0,100,5,100,'%'],['b','蓝光',0,100,5,100,'%']],
 read:s=>[['红光分量',s.r,'%'],['绿光分量',s.g,'%'],['蓝光分量',s.b,'%'],['中心区',s.r===s.g&&s.g===s.b?s.r===100?'白':s.r?'中性灰':'黑':'有色','']],
 center:[0,2.25,0],height:5.11,span:9.25,pitch:13,yaw:-8,hint:'上下拖动一盏彩灯，改变它的亮度',detail:'拆解三色光台',
 draw(k,s){
  const cols=['#fa1514','#00df50','#165eff'],keys=['r','g','b']
  k.lift('白幕与灯架','三束光在同一接收面叠加。',[0,0,-1.16],()=>{
   base(k,0,8.08,2.98)
   k.box(-2.89,2.022,-.5,.25,3.32,.26,k.steel,.035)
   post(k,1.15,1,-.49)
   panel(k,1.15,2.391,-.624,4.95,3.66,keys.map(x=>s[x]).join('mix'),(c,W,H)=>{
    c.fillStyle='#07111c';c.fillRect(0,0,W,H)
    c.globalCompositeOperation='lighter'
    for(let i=0;i<3;i++){
     const a=i*tau/3+.07
     const v=Math.round(246*Math.pow(s[keys[i]]/100,1/2.2))
     c.fillStyle='rgb('+[0,1,2].map(j=>i===j?v:0).join(',')+')'
     c.beginPath();c.arc((.5+.136*sin(a))*W,(.51-.196*cos(a))*H,.282*H,0,tau);c.fill()
    }
   })
  })
  for(let i=0;i<3;i++){
   const y=3.44-i*1.139,key=keys[i],v=s[key]/100
   k.lift(['红光投射灯','绿光投射灯','蓝光投射灯'][i],'独立调整这束光的强度，看混色区的变化。',[-.61,i===0?.64:i===1?.12:-.31,1+i*.31],()=>{
    k.cyl(-2.89,y,.04,.086,1.22,k.steel,'z')
    const p=[-2.89,y,.76],q=[-1.94,y,.55]
    k.hot(k.rod(p,q,.317,k.ink),slide(key,60,0,100,5,'y'),'ns-resize')
    k.rod([-2.39,y,.66],[-2.19,y,.61],.331,cols[i])
    k.rod(q,[-1.862,y,.532],.277,glow(cols[i],.2+v*.8))
    const a=i*tau/3+.07
    if(v&&k.open<.04)k.rod(q,[1.15+.676*sin(a),2.35+.714*cos(a),-.48],.04,glow(cols[i],.24*v))
   })
  }
 }
}

const eye={
 id:'OP05',lesson:'P5.4',also:['P5.1'],title:'眼睛与矫正镜片',icon:'Eye',
 question:'远处的物体成像在视网膜前方时，用哪种镜片能让它清晰？',
 principle:'采用简化薄透镜眼模型，固定视网膜距离 20 mm，忽略矫正镜与眼球镜组的距离。平行光入射时焦距为总屈光力的倒数。矫正镜为正表示会聚、为负表示发散。示意图夸大了焦点偏差。',
 steps:['摘除矫正镜，将眼屈光力调为 54 D。','比较焦点与视网膜的相对位置。','改变镜片度数，使焦点回到视网膜，再尝试远视眼。'],
 ranges:[['power','眼屈光力',44,56,1,54,'D'],['correction','矫正镜度数',-600,600,50,0,'度']],
 read:s=>{const d=s.power+s.correction/100;return [['裸眼状态',s.power===50?'正视':s.power>50?'近视':'远视',''],['总屈光力',d,'D'],['像距',round(1000/d),'mm'],['焦点位置',d===50?'视网膜上':d>50?'视网膜前':'视网膜后','']]},
 center:[0,2.41,0],span:9.3,height:5.61,yaw:-6,pitch:9,detail:'拆解眼球模型',hint:'横拖左侧的镜架，观察焦点越过视网膜',
 draw(k,s){
  const y=2.663,x=-.365,corr=s.correction/100,F=3.59*50/(s.power+corr),end=x+3.59
  k.lift('眼球模型','视网膜位置固定。眼的折光系统简化为单个镜组。',[0,0,-1.47],()=>{
   base(k,.063,8.214,1.72)
   k.box(1.43,.522,0,1.371,.32,.84,k.ink,.073)
   k.ball(1.345,y,0,1.975,{color:'#91c9e4',opacity:.105})
   k.ring(1.345,y,0,1.975,.057,'#96acc4')
   k.tube(samples(55,u=>[1.347+1.878*cos(1.94*u-.97),y+1.878*sin(1.94*u-.97),0]),.044,coral)
   k.tube([[3.093,y-.67,-.3],[3.68,y-.95,-.39],[4.044,y-.786,-.77]],.126,amber)
  })
  k.lift('眼内镜组','弯曲程度表示屈光能力强弱，模型对焦平行光。',[0,.99,.997],()=>{
   const l=lens(k,x,y,.951)
   l.scale.x=.32+(s.power-50)*.03
   k.ball(x-.14,y,0,.927,{color:'#059ed3',opacity:.233}).scale.x=.183
   for(const v of [-1,1])k.cyl(x-.224,y+v*.876,0,.065,.518,deep)
  })
  k.lift('矫正镜架','正度数相当于凸透镜，负度数相当于凹透镜。',[-.87,0,.723],()=>{
   post(k,-1.672,1.598)
   const o=k.ring(-1.672,y,0,1.065,.079,k.ink,'x')
   k.hot(o,slide('correction',300,-600,600,50),'ew-resize')
   if(corr){
    const l=k.ball(-1.672,y,0,1.045,{color:corr>0?'#5693dd':'#29b9bd',opacity:.41})
    l.scale.x=corr>0?.152:.051
    for(const v of [-1,1]){
     k.tube(samples(24,u=>[-1.672+v*(corr>0?.165-.122*(2*u-1)**2:.047+.114*(2*u-1)**2),y+2.09*u-1.045,.043]),.014,sea)
    }
    k.hot(l,slide('correction',300,-600,600,50),'ew-resize')
   }
   stamp(k,-1.672,1.111,.11,1.23,.303,corr===0?'无镜片':corr<0?'凹透镜':'凸透镜')
  })
  k.lift('准直光源','远处物体传来的光在此近似为平行光。',[-.46,0,-.45],()=>{
   post(k,-3.74,1.89)
   k.box(-3.74,y,0,.45,1.97,.92,deep,.068)
   for(let j=-2;j<=2;j++){
    const dy=.34*j
    k.cyl(-3.478,y+dy,0,.086,.097,glow(amber),'x')
    if(k.open<.06) {
     const h=dy*(1-corr*.014)
     const p=[-1.672,y+dy,.04],q=[x,y+h,.04],f=[x+F,y,.04]
     k.rod([-3.49,y+dy,.04],p,.016,glow(amber));k.rod(p,q,.016,glow(amber))
     k.rod(q,f,.016,glow(amber))
     if(x+F<end)k.rod(f,[end,y+h*(1-3.59/F),.04],.015,glow(amber))
    }
   }
   if(k.open<.06)k.ball(x+F,y,.04,.079,s.power+corr===50?sea:k.red)
  })
 }
}

const pinhole={
 id:'OP06',lesson:'P4.1',title:'小孔成像暗箱',icon:'Sun',
 question:'不使用透镜，能在光屏上得到倒立的像吗？',
 principle:'在同种均匀介质中，光沿直线传播。小孔限制进入暗箱的光束，物体顶部的光线到达光屏下方。小孔足够小时，像高与物高之比近似等于屏距和物距之比。',
 steps:['从正面追踪红蓝两条光线。','固定物距，增大孔到屏的距离。','把物距和屏距设为相等，比较两个箭头。'],
 ranges:[['u','物体到孔',20,45,1,36,'cm'],['v','孔到光屏',10,42,1,27,'cm']],
 read:s=>[['物高',14,'cm'],['像高',round(14*s.v/s.u),'cm'],['放大倍数',round(s.v/s.u),'×'],['方向','倒立','']],
 span:10.4,height:4.98,center:[0,2.13,0],yaw:19,pitch:12,detail:'拆解暗箱',hint:'横拖物体和光屏，观察像的大小与方向',
 draw(k,s){
  const x=-s.u*.095,X=s.v*.095,y=2.37,h=.665,H=h*s.v/s.u
  k.lift('导轨','滑块可沿导轨改变物距和屏距。',[0,-.31,0],()=>base(k,0,9.37,1.61))
  k.lift('发光箭头','上端和下端对应两束不同颜色的示意光线。',[-.44,.48,.49],()=>{
   post(k,x,y-h);k.hot(k.arrow([x,y-h,0],[x,y+h,0],k.red,.076),slide('u',-1/.095,20,45),'ew-resize')
   k.ball(x,y-h,0,.086,k.blue)
  })
  k.lift('小孔挡板','不透明隔板仅通过小孔选取光线。',[0,.616,-.785],()=>{
   post(k,0,.996)
   for(const a of [-1,1]){
    k.box(0,y+a*.732,0,.068,1.37,1.827,deep,.017)
    k.box(0,y,a*.476,.068,.1,.87,deep)
   }
   k.ring(.04,y,0,.098,.022,k.gold,'x')
  })
  k.lift('半透明光屏','接收上下颠倒的实像。',[.44,.3,.83],()=>{
   post(k,X,.84)
   const screen=k.box(X,y,0,.081,3.116,1.935,{color:'#addef7',opacity:.38})
   k.hot(screen,slide('v',1/.095,10,42),'ew-resize')
   for(const i of [-1,1])k.box(X,y,i*.98,.1,3.196,.072,k.ink)
   if(k.open<.05){
    k.arrow([X,y+H,0],[X,y-H,0],k.red,.064)
    k.ball(X,y+H,0,.078,k.blue)
    for(const i of [-1,1])k.rod([x,y+i*h,0],[X,y-i*H,0],.018,glow(i>0?coral:az))
   }
  })
 }
}
export default [prism,primary,eye,pinhole]
