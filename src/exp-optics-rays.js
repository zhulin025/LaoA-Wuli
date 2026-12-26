import {amber,asin,az,base,circle,coral,cos,deep,dial,emitter,glow,light,pi,post,rad,round,samples,sea,sin,slide,sqrt,tan,tau} from './exp-optics-kit.js'

// Presets write directly to the index slider. There is no second material
// state to override a custom index during a parameter scan.
const halfDisks=[
 {name:'水',n:1.33,fill:'#288cfa71',edge:'#7ccaff'},
 {name:'熔融石英',n:1.46,fill:'#c9e6eb55',edge:'#daedf6'},
 {name:'有机玻璃',n:1.49,fill:'#19c6bb64',edge:'#74f0e3'},
 {name:'冕牌玻璃',n:1.52,fill:'#72cd8e60',edge:'#a7f3cc'},
 {name:'聚碳酸酯',n:1.59,fill:'#a48af26a',edge:'#c9baff'}
]
const customDisk={name:'自定义',fill:'#49b9da65'}
const halfDisk=s=>halfDisks.find(m=>m.n===s.n)??customDisk
function refract(s){
 const i=s.i*rad,n=s.dense?s.n:1/s.n,t=sin(i)*n
 return {i,r:t>1+1e-9?null:asin(Math.min(1,t)),critical:asin(1/s.n)}
}
const protractor={
 id:'OP07',lesson:'P4.4',also:['X1.4.1','X1.4.2'],title:'光的折射与全反射圆盘',icon:'Aperture',
 question:'同样的入射角，交换光的传播方向后，什么时候看不到折射光？',
 principle:'入射角和折射角从法线量起，满足 n₁sin i = n₂sin r。光从介质射向空气，入射角大于临界角时发生全反射。激光沿半径穿过弧面。材料折射率取教学近似值，颜色只用来区分材料，忽略水槽壁的影响。',
 steps:['先让光从空气射入介质，比较入射角和折射角。','依次选有机玻璃和冕牌玻璃预设，比较同样从介质侧以 42° 入射时的折射光。','拖动入射角寻找临界角，再用折射率滑块自定义介质。'],
 ranges:[['i','入射角',0,80,1,42,'°'],['n','半圆介质折射率',1.3,1.7,.01,1.5,'']],
 choices:[['dense','光的来向',[[0,'空气侧'],[1,'介质侧']],0]],
 examples:[['初始设置',{}],...halfDisks.map(({name,n})=>[name+' '+n,{dense:1,i:42,n}])],
 read:s=>{const {r,critical}=refract(s);return [['反射角',s.i,'°'],['折射角',r===null?'全反射':round(r/rad,1),r===null?'':'°'],['从介质射出时的临界角',round(critical/rad,1),'°'],['对应介质示例',halfDisk(s).name,'']]},
 center:[0,2.943,0],height:6.08,span:7.32,yaw:-5,pitch:5,detail:'拆解折射仪',hint:'横拖红色光源调整入射角，正视时可直接读圆盘',
 draw(k,s){
  const y=2.974,{i,r}=refract(s),sign=s.dense?-1:1
  const ray=(u,d,v=sign)=>[d*sin(u),y+v*d*cos(u),.16]
  k.lift('刻度盘与法线','上、下两条垂直半径均为法线，左右方向是分界面。',[0,0,-1.34],()=>{
   base(k,0,4.811,2.078);k.cyl(0,y,-.248,2.471,.376,k.ink,'z')
   k.ring(0,y,-.076,2.397,.053,k.steel)
   k.plate(0,y,-.046,4.74,4.74,(c,W,H)=>{
    circle(c,W,H)
    c.fillStyle='#fcf3db';c.fillRect(-1,-1,2,2)
    c.fillStyle='#12394b';c.beginPath();c.arc(0,0,.821,0,tau);c.fill()
    c.textAlign='center';c.textBaseline='middle';c.font='bold .055px sans-serif'
    for(let m=0;m<360;m++){
     const a=m*rad,d=m%10?m%5?.031:.068:.1
     c.strokeStyle=m%10?'#86acb5':'#dcefea';c.lineWidth=m%10?.003:.006
     c.beginPath();c.moveTo(.818*sin(a),.818*cos(a));c.lineTo((.818-d)*sin(a),(.818-d)*cos(a));c.stroke()
     if(!(m%10)){c.fillStyle=deep;c.fillText(String(Math.min(m%180,180-m%180)),.90*sin(a),.90*cos(a))}
    }
   },'OP07 dial')
   k.line([[0,y-1.92,.06],[0,y+1.92,.06]],light,.096)
   k.rod([-1.932,y,0],[1.932,y,0],.014,light)
  })
  const disk=halfDisk(s)
  k.lift('半圆透明块','介质为'+(disk.name==='水'?'半圆槽中的水':disk.name)+'，折射率约为 '+s.n+'。平面通过圆心，光沿半径穿过弧面。',[.585,-.22,1.013],()=>{
   k.plate(0,y,.056,3.408,3.408,(c,W,H)=>{
    circle(c,W,H);c.fillStyle=disk.fill;c.fillRect(-1,0,2,1)
    if(disk.edge){
     c.beginPath();c.arc(0,0,.969,0,pi);c.strokeStyle=disk.edge+'68';c.lineWidth=.016;c.stroke()
    }
   },'OP07/'+disk.name)
   k.tube(samples(54,u=>[1.71*cos(pi*u),y-1.71*sin(pi*u),.084]),.026,disk.edge??'#7dd8f3')
   k.rod([-1.71,y,.092],[1.71,y,.092],.022,disk.edge??'#81d9eb')
  })
  k.lift('旋转激光器','激光始终瞄准半圆块的圆心。',[-1.083,.392,.644],()=>{
   const center=ray(0,0)
   k.hot(k.rod(ray(-i,2.138),ray(-i,2.75),.163,k.red),slide('i',-29,0,80),'ew-resize')
   k.rod(ray(-i,2.016),ray(-i,2.158),.109,k.steel)
   if(k.open<.08){
    k.rod(ray(-i,2.016),center,.026,glow(coral))
    k.arrow(ray(-i,1.7),ray(-i,1.033),glow(coral),.033)
    k.arrow(center,ray(i,1.743),glow(amber),.026)
    if(r!==null)k.arrow(center,ray(r,1.953,-sign),glow('#37eacc'),.026)
   }
  })
 }
}
const apparent={
 id:'OP08',lesson:'P4.4',title:'水槽中的视深与实深',icon:'Eye',
 question:'从水面上方看硬币，为什么感觉它比实际位置更浅？',
 principle:'靠近垂直方向观察，水下物体的视深近似等于实深除以介质折射率。图中使用两条对称近轴光线的反向延长线定位虚像，并夸张了观察角。',
 steps:['比较底部硬币与浅色虚像的位置。','固定深度，提高折射率，观察虚像上移。','固定折射率，将实深加倍，比较视深。'],
 ranges:[['d','硬币实深',12,40,1,30,'cm'],['n','液体折射率',1,1.7,.01,1.33,'']],
 read:s=>[['近轴视深',round(s.d/s.n),'cm'],['上移量',round(s.d*(1-1/s.n)),'cm']],
 center:[0,2.505,0],span:8.42,height:5.64,pitch:12,yaw:-16,hint:'上下拖动硬币，蓝色虚线是出射光的反向延长线',detail:'拆开观察槽',
 draw(k,s){
  const h=3.439,d=s.d*.066,p=h-d,q=h-d/s.n
  k.lift('透明水槽','光线穿过水面进入空气时偏离法线。',[0,0,-.84],()=>{
   base(k,0,6.282,2.707)
   k.box(0,1.933,0,5.914,3.012,2.166,{color:'#42bced',opacity:.181})
   k.box(0,h-.014,0,5.91,.037,2.16,{color:'#1eb8f2',opacity:.373})
   for(const j of [-1,1]){
    k.box(2.939*j,2.017,0,.087,3.298,2.203,k.glass)
    k.box(2.939*j,3.651,0,.156,.066,2.24,k.steel)
   }
  })
  k.lift('硬币与托架','硬币位于实际光线的出发点。',[-1.351,.294,.75],()=>{
   k.cyl(0,(.386+p)/2,0,.076,p-.386,k.steel)
   k.hot(k.cyl(0,p-.066,0,.486,.121,k.gold),slide('d',-1/.066,12,40,1,'y'),'ns-resize')
   k.ring(0,p,0,.419,.017,'#b77616','y')
  })
  k.lift('视深标记','蓝色硬币标记反向延长线交点，实际光线并未从这里发出。',[1.367,.61,.65],()=>{
   k.cyl(0,q,0,.487,.089,{color:'#1382da',opacity:.42})
   k.ring(0,q+.042,0,.479,.022,az,'y')
   if(k.open<.07)for(const j of [-1,1]){
    const x=j*.282*d,P=[x,h,0]
    k.rod([0,p,0],P,.02,glow(amber));k.arrow(P,[x+j*.282*s.n*1.327,h+1.327,0],glow(amber),.026)
    k.line([[0,q,0],P],az,.048)
   }
  })
 }
}

const parallel={
 id:'OP09',lesson:'P5.1',also:['P5.3'],title:'平行光束与凸凹透镜',icon:'Sun',
 question:'从凹透镜出射的光线真的经过虚焦点吗？',
 principle:'平行于主轴的近轴光经凸透镜折射后通过实焦点；经凹透镜折射后，反向延长线通过物方虚焦点。图中用薄透镜近似，虚线表示延长线。',
 steps:['选择凸透镜，在亮点处找实焦点。','保持焦距不变，改变光束口径。','改为凹透镜，沿虚线回溯虚焦点。'],
 ranges:[['f','焦距大小',12,36,1,24,'cm'],['width','入射束直径',4,16,1,12,'cm']],
 choices:[['type','镜片',[[0,'凸透镜'],[1,'凹透镜']],0]],
 read:s=>[['焦点性质',s.type?'虚焦点':'实焦点',''],['焦距大小',s.f,'cm'],['屈光力',round((s.type?-100:100)/s.f),'D']],
 center:[0,2.292,0],height:5.09,span:10.04,pitch:11,yaw:-12,detail:'拆解光束台',hint:'横拖镜片调整焦距，比较两种透镜的实线和虚线',
 draw(k,s){
  const y=2.413,F=s.f*.093,w=s.width*.045
  k.lift('光具座','刻度导轨帮助定位焦点。',[0,-.272,.633],()=>{
   base(k,0,9.118,1.989)
   for(let i=-18;i<=18;i++)k.box(i*.223,.392,.766,.023,.021,i%3?.118:.242,deep)
  })
  k.lift('平行光源','五束平行光从不同高度通过透镜。',[-.51,.437,.295],()=>{
   post(k,-3.991,1.476);k.box(-3.991,y,0,.496,2.036,1.056,deep,.079)
   for(let j=-2;j<=2;j++){
    const Y=y+j*w/2
    k.cyl(-3.707,Y,0,.059,.101,glow(coral),'x')
    if(k.open<.05){
     const L=s.type?Math.min(3.841,F*(1.91/w-1)):Math.min(3.884,1.689*F)
     k.rod([-3.651,Y,0],[0,Y,0],.016,glow(coral))
     k.rod([0,Y,0],[L,y+(Y-y)*(1+(s.type?1:-1)*L/F),0],.016,glow(coral))
     if(s.type)k.line([[0,Y,0],[-F,y,0]],az,.077)
    }
   }
  })
  k.lift('薄透镜与镜架','观察镜片中心与边缘的厚度差。',[0,.878,.45],()=>{
   post(k,0,1.266)
   const ring=k.ring(0,y,0,1.18,.065,k.ink,'x')
   k.hot(ring,slide('f',9,12,36),'ew-resize')
   const h=.247*24/s.f
   const obj=k.ball(0,y,0,1.13,k.glass)
   obj.scale.x=s.type?.073:h
   k.hot(obj,slide('f',9,12,36),'ew-resize')
   for(const j of [-1,1])k.tube(samples(28,u=>[j*(s.type?.066+h*.722*(2*u-1)**2:h*sqrt(1-(2*u-1)**2)),y+1.13*(2*u-1),.041]),.024,az)
  })
  k.lift('焦点指示针','蓝色标记虚焦点，黄色标记实焦点。',[.188,.364,-1.162],()=>{
   const x=s.type?-F:F
   post(k,x,1.18);k.rod([x,1.18,0],[x,y,0],.02,k.steel)
   k.ball(x,y,0,.074,s.type?k.blue:k.gold)
  })
 }
}

const periscope={
 id:'OP10',lesson:'P4.2',also:['P4.3'],title:'双平面镜潜望镜',icon:'Eye',
 question:'两面平行的镜子怎样让光绕过遮挡物？',
 principle:'光在两面平行的镜面各反射一次后，出射方向与入射方向相同。两次反射后的像保持正向。这里两片镜子均与水平方向成 45°，模拟水平视线。',
 steps:['沿光箭头找出两次反射的位置。','增加两面镜的高度差，观察出射位置。','改变入射光束的宽度，看不同光线的转向位置。'],
 ranges:[['rise','两镜高度差',20,40,1,34,'cm'],['w','光束宽度',1,8,.5,5,'cm']],
 read:s=>[['竖直偏移',s.rise,'cm'],['单次偏转角',90,'°'],['最终方向','与入射方向相同','']],
 center:[0,2.564,0],height:5.72,span:9.148,pitch:10,yaw:-14,detail:'拆解潜望镜',hint:'上下拖动上方平面镜改变观察高度',
 draw(k,s){
  const bottom=1.27,h=s.rise*.078,top=bottom+h
  k.lift('镜筒','遮挡杂散光，保持两镜平行。',[0,.132,-1.368],()=>{
   base(k,0,2.56,1.786)
   k.box(0,bottom+h/2,-.535,1.473,h+1.431,.15,deep,.043)
   for(const j of [-1,1])k.box(j*.682,bottom+h/2,0,.11,h-1.09,1.152,k.ink,.032)
   for(const y of [top+.684,bottom-.684])k.box(0,y,0,1.473,.108,1.162,k.steel,.028)
  })
  for(const j of [0,1]){
   const y=j?top:bottom
   k.lift(j?'上方平面镜':'下方平面镜',j?'将水平光束反射向下。':'将竖直光束转回水平方向。',[j?-.78:.78,.25,.976],()=>{
    const plate=k.box(0,y,0,1.703,.08,1.061,k.steel,.025)
    plate.rotation.z=-pi/4
    if(j)k.hot(plate,slide('rise',1/.078,20,40,1,'y'),'ns-resize')
    k.cyl(0,y,.572,.108,.135,k.gold,'z')
   })
  }
  k.lift('观察路径','折线由两次镜面反射形成，方向与入射光一致。',[-.369,0,.414],()=>{
   emitter(k,-3.331,top,amber)
   k.cyl(2.832,bottom,0,.414,.564,deep,'x')
   k.ring(3.101,bottom,0,.374,.046,k.steel,'x')
   if(k.open<.07)for(const j of [-1,0,1]){
    const d=j*s.w*.039
    k.arrow([-2.737,top+d,0],[-d,top+d,0],glow(amber),.024)
    k.arrow([-d,top+d,0],[-d,bottom+d,0],glow(amber),.024)
    k.arrow([-d,bottom+d,0],[2.548,bottom+d,0],glow(amber),.024)
   }
  })
 }
}

const fiber={
 id:'OP11',lesson:'X1.4.2',also:['P21.3'],title:'全反射与光纤导光',icon:'Aperture',
 question:'光线与纤芯轴线的夹角过大时，还能被约束在纤芯内吗？',
 principle:'用平直光纤的轴截面追踪已进入纤芯的光线。包层折射率固定为 1.40，入射到侧壁时的角度为 90° 减去轴夹角。超过临界角时发生全反射，否则可能漏光。模型只绘制一条代表光路。',
 steps:['观察小角度入射时光线的多次反射。','缓慢增大轴夹角，找出刚开始漏光的位置。','提高纤芯折射率，比较允许的轴夹角。'],
 ranges:[['n','纤芯折射率',1.44,1.65,.01,1.53,''],['a','纤芯内轴夹角',8,42,1,20,'°']],
 read:s=>{const c=asin(1.4/s.n)/rad;return [['侧壁入射角',90-s.a,'°'],['临界角',round(c,1),'°'],['侧壁状态',90-s.a>c?'全反射':'可漏光','']]},
 center:[0,1.738,0],height:4.453,span:10.2,yaw:-10,pitch:10,detail:'拆开光纤',hint:'横拖纤芯调整轴夹角，观察侧壁处的出射方向',
 draw(k,s){
  const y=1.953,b=.561,L=3.46,w=tan(s.a*rad),trapped=cos(s.a*rad)*s.n>1.4
  k.lift('注光端与光源','光从左侧进入，轴夹角在纤芯内部定义。',[-.376,.267,.26],()=>{
   base(k,0,9.396,1.859);post(k,-4.046,y);emitter(k,-4.046,y,coral);post(k,3.968,y)
   k.cyl(3.855,y,0,.53,.572,deep,'x');k.cyl(4.161,y,0,.392,.073,trapped?glow(coral):k.ink,'x')
  })
  k.lift('高折射率纤芯','以折射率较高的透明材料作为主要光通道。',[0,.929,.165],()=>{
   k.hot(k.cyl(0,y,0,b,2*L,k.glass,'x'),slide('a',8,8,42),'ew-resize')
   for(const j of [-1,1])k.rod([-L,y+j*b,0],[L,y+j*b,0],.018,sea)
   if(k.open>.05)return
   let x=-L,h=0,sign=1
   for(let i=0;i<8;i++){
    const stop=x+(b-sign*h)/w,end=Math.min(stop,L),H=h+(end-x)*sign*w
    k.rod([x,y+h,0],[end,y+H,0],.028,glow(coral))
    if(stop>=L)break
    if(!trapped){
     const a=asin(cos(s.a*rad)*s.n/1.4)
     k.arrow([end,y+H,0],[end+1.45*sin(a),y+H+1.45*cos(a),0],glow(amber),.035)
     break
    }
    x=end;h=H;sign=-sign
   }
  })
  k.lift('低折射率包层','包层折射率低于纤芯，形成全反射所需的界面。',[0,-.639,.693],()=>{
   k.cyl(0,y,0,.731,2*L,{color:'#75cbd4',opacity:.104},'x')
   for(const i of [-1,1])k.ring(i*L,y,0,.703,.046,k.steel,'x')
  })
 }
}
export default [protractor,apparent,parallel,periscope,fiber]
