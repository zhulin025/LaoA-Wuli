import {amber,az,base,circle,coral,cos,curve,deep,light,panel,pi,post,round,sin,slide,stamp,tau} from './exp-optics-kit.js'

const toothed={
 id:'SO14',lesson:'P2.2',also:['P2.1','B2.6.1'],title:'手摇齿轮发声器',icon:'Waves',
 question:'手柄转动一样快，为什么换上齿数更多的轮子会听到更高的声音？',
 principle:'假设每个齿拨动簧片一次，发声脉冲的重复频率等于每秒转数乘齿数。模型按 1/24 速度显示齿轮和簧片，不合成声音，也忽略簧片自身共振。',
 steps:['固定转速，逐个数经过簧片的轮齿。','把齿数从 24 增至 48，比较脉冲频率。','减半转速，看看能否恢复原来的音调。'],
 ranges:[['teeth','轮齿数',12,48,2,24,'齿'],['rpm','手柄转速',60,240,10,180,'转/分']],
 read:s=>[['拨动频率',round(s.teeth*s.rpm/60,2),'Hz'],['相邻拨动间隔',round(60000/(s.teeth*s.rpm),3),'ms'],['每秒转数',round(s.rpm/60,2),'转']],
 center:[0,2.072,0],pitch:12,yaw:-12,span:8.788,height:5.185,animate:true,detail:'拆解齿轮发声器',hint:'横拖手柄调整转速，观察轮齿经过簧片的快慢',
 draw(k,s,t){
  const x=-.958,y=2.127,theta=tau*t*s.rpm/1440
  const phase=s.teeth*theta/tau,u=phase-Math.floor(phase),deflection=u<.218?.169*(1-u/.218):u>.797?.169*(u-.797)/.203:0
  k.lift('支架与转轴','手柄和齿轮共轴旋转。',[-.531,.068,-1.076],()=>{
   base(k,0,7.321,2.348);post(k,x,y,-.618)
   k.cyl(x,y,-.429,.376,.646,deep,'z')
   k.cyl(x,y,.017,.142,1.446,k.steel,'z')
  })
  k.lift('可更换齿盘','每转一圈，拨动簧片的次数等于轮齿数。',[-.69,.685,.337],()=>{
   k.cyl(x,y,0,1.326,.215,k.gold,'z')
   k.cyl(x,y,.108,1.091,.034,deep,'z')
   k.ring(x,y,.121,1.157,.035,k.steel)
   for(let j=0;j<s.teeth;j++){
    const a=tau*j/s.teeth-theta
    k.box(x+1.402*cos(a),y+1.402*sin(a),0,.208,4.05/s.teeth,.198,k.gold,.024).rotation.z=a
   }
   for(let i=0;i<6;i++){
    const a=i*tau/6-theta
    k.rod([x,y,.163],[x+1.063*cos(a),y+1.063*sin(a),.163],.076,k.gold)
    k.cyl(x+.936*cos(a),y+.936*sin(a),.216,.061,.081,k.steel,'z')
   }
   k.cyl(x,y,.24,.264,.26,k.steel,'z')
  })
  k.lift('摇柄和握把','移动手柄改变转速，查看拨动频率。',[.056,.062,1.137],()=>{
   const X=x+.986*cos(theta),Y=y-.986*sin(theta)
   k.rod([x,y,.429],[X,Y,.429],.084,coral)
   const handle=k.cyl(X,Y,.76,.147,.629,deep,'z')
   k.hot(handle,slide('rpm',70,60,240,10),'ew-resize')
   k.cyl(X,Y,1.084,.095,.043,k.steel,'z')
  })
  k.lift('弹性簧片与夹头','轮齿经过时使簧片偏转，然后簧片弹回。',[.87,.862,.261],()=>{
   post(k,2.598,y);k.box(2.598,y,0,.682,.631,.739,deep,.063)
   k.cyl(2.598,y+.424,0,.176,.219,k.steel)
   k.tube([[2.351,y,0],[1.524,y-.127*deflection,0],[.767,y-.759*deflection,0],[.482+.634*deflection,y-deflection,0]],.045,az)
   if(!k.hidden)stamp(k,2.598,1.476,.243,1.536,.416,round(s.teeth*s.rpm/60,1)+' Hz')
  })
 }
}

const phono={
 id:'SO15',lesson:'P2.2',also:['P2.1','B2.6.1'],title:'唱机的转速与音调',icon:'Waves',
 question:'一张刻有固定频率测试信号的唱片，转得更快时音调怎样变化？',
 principle:'在半径 70 mm 的窄环内记录正弦测试信号，录制时的转速为 45 转/分。唱针通过同一段沟槽越快，拾取频率就越高。图中沟槽与针尖振动放大示意，屏幕横向表示 10 ms，不播放音频。',
 steps:['以 45 转/分观察读出频率。','只提高唱盘转速，比较屏幕上的周期数。','换一张测试频率不同的唱片，保持转速不变，比较测试波形在沟槽中一个周期的长度。'],
 ranges:[['n','唱盘转速',24,78,1,45,'转/分'],['f','记录频率',200,1000,20,440,'Hz']],
 read:s=>[['拾取频率',round(s.f*s.n/45,1),'Hz'],['针下线速度',round(tau*70*s.n/60,1),'mm/s'],['沟槽一个周期长度',round(tau*70*45*1000/(60*s.f),1),'μm']],
 center:[0,1.463,0],span:9.39,height:5.623,pitch:30,yaw:-14,animate:true,hint:'横拖唱片调节转速，观察右侧拾音波形',detail:'拆解唱机',
 draw(k,s,t){
  const x=-1.588,a=tau*s.n*t/60,f=s.f*s.n/45
  k.lift('驱动电机与底座','用电机稳定转动平台的角速度。',[0,-.194,-.623],()=>{
   base(k,0,8.079,4.396)
   k.box(0,.644,0,7.958,.562,4.293,'#a26a41',.117)
   k.cyl(x,.983,0,1.685,.189,k.steel)
   k.cyl(x,1.136,0,.107,.386,k.steel)
   k.box(1.199,1.01,.756,.546,.175,1.923,deep,.039)
   k.box(1.199,1.133,1.427-(s.n-24)/41,.436,.144,.194,k.gold,.031)
  })
  k.lift('测试唱片','同一测试信号的空间周期固定，调速不改变刻纹。',[-.674,1.077,.366],()=>{
   const disc=k.cyl(x,1.113,0,1.882,.081,'#182539')
   for(let i=0;i<19;i++)k.ring(x,1.155,0,.575+i*.067,.009,i%3?'#42526b':'#677691','y')
   k.plate(x,1.167,0,1.081,1.081,(c,w,h)=>{
    circle(c,w,h)
    c.fillStyle=coral;c.fillRect(-1,-1,2,2);c.fillStyle=light
    c.textAlign='center';c.font='bold .29px sans-serif';c.fillText('45 RPM',0,-.343)
    c.fillText(s.f+' Hz',0,.574)
   },'phono/'+s.f).rotation.set(-pi/2,0,-a,'XYZ')
   k.rod([x+1.65*cos(a),1.165,1.65*sin(a)],[x+1.856*cos(a),1.165,1.856*sin(a)],.027,amber)
   k.hot(disc,slide('n',18,24,78),'ew-resize')
  })
  k.lift('唱臂与拾音头','针尖跟随沟槽振动，拾音头把运动转换为电信号。',[.352,.894,-.267],()=>{
   k.cyl(.742,1.226,-1.425,.297,.614,k.steel)
   k.cyl(.742,1.54,-1.425,.209,.095,deep)
   k.tube([[.939,1.583,-1.979],[.742,1.583,-1.425],[.398,1.562,-.092],[.012,1.49,.547],[-.352,1.471,.794]],.078,k.steel)
   k.box(-.408,1.384,.838,.537,.236,.303,deep,.036).rotation.y=.39
   k.rod([-.414,1.295,.88],[-.568+.022*sin(tau*f*t/210),1.161,.899],.027,k.gold)
  })
  k.lift('拾音信号显示器','横轴表示时间，比较同一时长内的振动次数。',[.633,.32,.478],()=>{
   k.cyl(2.594,1.347,-.382,.121,.837,k.steel)
   panel(k,2.594,2.373,-.382,2.374,1.817,'phono-read/'+[s.f,s.n],(c,w,h)=>{
    c.fillStyle=deep;c.fillRect(0,0,w,h);c.strokeStyle='#537884';c.lineWidth=2
    for(let i=0;i<10;i++)curve(c,u=>[w*i/10,u*h],1)
    curve(c,u=>[u*w,.49*h],1);c.strokeStyle='#80edc8';c.lineWidth=7
    curve(c,u=>[u*w,h*(.49-.309*sin(tau*f*u*.01))],680)
    c.fillStyle=light;c.font='bold '+.117*h+'px sans-serif';c.fillText('10 ms',w*.631,h*.951)
   })
  })
 }
}

// Signed difference, measured with a coherent receiver. The object moves
// directly along the beam, so no cosine correction is required.
const speedGun={
 id:'RF08',lesson:'X1.3.5',also:['X2.4.4','P21.1'],title:'多普勒雷达测速仪',icon:'Orbit',
 question:'相同车速下，目标迎面驶来和驶离时，回波的频率偏移有什么区别？',
 principle:'测速仪发射连续电磁波，汽车沿波束方向运动。取接近为正，速度远低于光速时，往返频移 Δf ≈ 2vf₀/c。相干接收器给出频移方向，水平刻线标示零频移。示意车速和距离按比例缩小。',
 steps:['设车速为零，确认频移为零。','让汽车接近雷达，再改成同速远离。','保持车速不变，把发射频率加倍，比较频移量。'],
 ranges:[['v','接近速度',-108,108,3,54,'km/h'],['f','发射频率',10,30,.5,24,'GHz']],
 read:s=>[['回波频移',round(s.v*s.f/0.54,1),'Hz'],['发射波长',round(300/s.f,2),'mm'],['径向速度',round(s.v/3.6,2),'m/s'],['运动方向',s.v>0?'接近':s.v<0?'远离':'静止','']],
 center:[0,1.694,0],span:10.335,height:4.653,pitch:18,yaw:-12,animate:true,detail:'拆开测速装置',hint:'横拖汽车设置速度，比较靠近与远离时的回波频移',
 draw(k,s,t){
  const d=s.v*s.f/.54,u=t*s.v*.00332,X=1.416-(u-3.276*Math.floor(u/3.276+.5)),y=1.149
  k.lift('标定直道','让车辆沿着测速波束所在的直线运动。',[0,-.205,-.566],()=>{
   base(k,.946,6.396,2.042)
   k.box(.946,.444,0,6.312,.124,1.897,deep,.048)
   for(let i=0;i<10;i++)for(const j of [-1,1])k.box(-1.826+.607*i,.511,.77*j,.351,.014,.057,light)
  })
  k.lift('收发一体测速枪','比较连续发射波与回波的频率。',[-.573,.253,.859],()=>{
   base(k,-3.342,1.958,1.982);post(k,-3.342,.988)
   k.box(-3.397,y,0,1.357,.826,1.154,light,.155)
   k.cyl(-2.734,y,0,.488,.303,deep,'x');k.cyl(-2.526,y,0,.369,.146,k.steel,'x')
   k.cyl(-2.442,y,0,.311,.043,az,'x')
   stamp(k,-3.384,y,.596,1.083,.353,s.f+' GHz')
   if(k.open<.044){
    for(const j of [1,-1]){
     const h=y+.109*j
     k.arrow([j===1?-2.391:X-.824,h,0],[j===1?X-.824:-2.391,h,0],j>0?az:amber,.019)
    }
   }
  })
  k.lift('反射目标车','正速度时车辆朝测速仪驶来，负速度时远离。',[.49,.488,.925],()=>{
   const car=k.box(X,.979,0,1.694,.427,.951,coral,.131)
   k.hot(car,slide('v',-65,-108,108,3),'ew-resize')
   k.box(X+.04,1.31,0,1.052,.452,.815,deep,.107)
   k.box(X+.04,1.531,0,.923,.069,.836,coral,.029)
   for(const i of [-1,1]){
    k.box(X+.049,1.297,i*.411,.069,.389,.031,coral)
    k.box(X-.829,1.028,i*.296,.061,.137,.212,light,.027)
    for(const j of [-1,1]){
     const x=X+j*.527,a=u/.226
     k.cyl(x,.732,i*.469,.226,.133,k.ink,'z')
     k.cyl(x,.732,i*.544,.151,.039,k.steel,'z')
     k.rod([x,.732,i*.571],[x+.134*cos(a),.732+.134*sin(a),i*.571],.024,deep)
    }
   }
  })
  k.lift('有符号频移表','标尺中线表示零频移，向上为正，向下为负。',[-.178,.829,-.517],()=>{
   k.cyl(-3.343,1.91,-.049,.083,.789,k.steel)
   k.box(-3.344,2.767,0,2.012,1.642,.33,k.ink,.106)
   k.box(-4.059,2.767,.185,.348,1.421,.058,light)
   for(let i=-6;i<=6;i++)k.box(-4.067,2.767+i*.107,.224,i?.162:.287,.016,.015,deep)
   if(!k.hidden){
    k.arrow([-3.768,2.767+d*.000107,.268],[-4.019,2.767+d*.000107,.268],coral,.029)
    stamp(k,-3.128,2.768,.179,1.144,.376,round(d,0)+' Hz','#80edc8')
   }
  })
 }
}
export default [toothed,phono,speedGun]
