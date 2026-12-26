import {amber,az,base,coral,cos,curve,deep,dial,glow,light,panel,post,rad,round,samples,sea,sin,slide,stamp,tau} from './exp-optics-kit.js'

// Gridded display, sampled only when a parameter changes, not for each rendered frame.
function scope(k,x,y,z,key,signal,color='#67edd7',w=3.5,h=2.26){
 const screen=panel(k,x,y,z,w,h,'scope/'+key,(c,W,H)=>{
   c.fillStyle='#082335';c.fillRect(0,0,W,H)
   c.lineWidth=W*.0012
   for(let i=-5;i<=5;i++){
    c.strokeStyle=i?'#295064':'#698499'
    c.beginPath();c.moveTo(0,(i+5)*H/10);c.lineTo(W,(i+5)*H/10)
    c.moveTo((i+5)*W/10,0);c.lineTo((i+5)*W/10,H);c.stroke()
   }
   c.strokeStyle=color;c.lineWidth=W*.005;c.lineJoin='round'
   curve(c,u=>[W*u,H*(.5-.45*signal(u))],420)
 })
 screen.renderOrder=3;return screen
}
function loudspeaker(k,x,y,z,r=.74,amplitude=0){
 k.box(x,y,z-.26,2.38*r,2.39*r,.78,deep,.088)
 for(const a of [-1,1])for(const b of [-1,1])k.cyl(x+a*r,y+b*r,z+.152,.048,.064,k.steel,'z')
 k.ring(x,y,z+.198,r,.073,k.steel)
 k.ring(x,y,z+.199,r*.903,.06,k.ink)
 k.cyl(x,y,z+.16,r*.873,.076,'#475872','z')
 for(let i=0;i<5;i++)k.ring(x,y,z+.208+i*.012+amplitude*i/5,r*(.8-i*.1),.026,i===0?amber:'#293b51')
 const d=k.ball(x,y,z+.256+amplitude,r*.34,'#d8e0eb');d.scale.z=.186
 return d
}
const tuning={
 id:'SO01',lesson:'P2.1',also:['P2.2'],title:'音叉与共鸣箱',icon:'Waves',
 question:'两个叉股在同一时刻向相同方向运动吗？',
 principle:'音叉基频振动时，两叉股左右反向摆动，带动周围空气振动。右屏以固定时间窗显示一侧叉股的位移，叉股动画慢放 200 倍并放大振幅。频率决定音调，振幅变化并不改变基频。',
 steps:['从正面观察两根叉股运动方向。','固定频率，提高振幅，对比波形高度。','保持振幅，提高频率，数一数 10 毫秒内的振动次数。'],
 ranges:[['f','音叉频率',200,800,10,440,'Hz'],['a','振幅',0,1,.05,.55,'mm']],
 read:s=>[['振动周期',round(1000/s.f,3),'ms'],['10 ms 内振动',s.a?round(s.f*.01):0,'次'],['状态',s.a?'振动':'静止','']],
 center:[0,2.33,0],height:5.24,span:9.32,pitch:13,yaw:-12,detail:'拆解音叉装置',animate:true,hint:'上下拖动叉股调节振幅，观察右侧波形',
 draw(k,s,t){
  const x=-2.149
  k.lift('共鸣箱','中空箱体随音叉振动，使空气振动更明显。',[0,-.15,-.66],()=>{
   base(k,x,3.64,2.29)
   for(const a of [-1,1]){
    k.box(x+1.522*a,.843,0,.15,.933,1.894,'#b66f39',.036)
    k.box(x,.84+a*.399,0,3.091,.15,1.86,'#d5a265',.04)
   }
   k.box(x,.84,-.864,3.01,.909,.139,'#633f2b')
   k.cyl(x,1.332,0,.245,.121,k.ink)
  })
  k.lift('叉柄','将音叉的振动传给共鸣箱。',[-.95,.27,.61],()=>{
   k.cyl(x,1.592,0,.119,.518,k.steel)
   k.box(x,1.932,0,1.323,.245,.339,k.steel,.08)
   stamp(k,x,1.934,.173,.93,.19,s.f+' Hz')
  })
  for(const j of [-1,1])k.lift(j<0?'左叉股':'右叉股','两叉股同步靠拢或分开，运动方向相反。',[j*.67,.51,0],()=>{
   const d=.254*j*s.a*sin(tau*s.f*t/200)
   const a=[x+j*.542,1.932,0],b=[a[0]+d,4.19,0]
   k.hot(k.rod(a,b,.139,k.steel),slide('a',.44,0,1,.05,'y'),'ns-resize')
   k.rod([b[0]-.029*d,4.116,0],b,.143,j>0?k.blue:k.red)
  })
  k.lift('位移显示器','横向总时长 10 ms，纵向为单侧叉股的位移。',[.55,.4,.47],()=>{
   base(k,2.186,3.82,1.45);post(k,2.186,1.414)
   scope(k,2.186,2.58,0,'fork'+[s.a,s.f],u=>s.a*sin(tau*u*s.f*.01))
   stamp(k,2.186,.853,.38,1.95,.323,'10 ms')
  })
 }
}
const bell={
 id:'SO02',lesson:'P2.1',title:'真空罩里的电铃',icon:'Waves',
 question:'逐渐抽出空气，铃锤还在敲击，隔着钟罩还能听到声音吗？',
 principle:'机械声波的传播需要介质。模型保持电铃振动，抽气减少罩内气体传声。当气体压强趋近零时，气体传声趋弱。波纹仅表示趋势，不是声压测量值；实际底座和导线也可传声。',
 steps:['观察常压下的铃锤和外侧声波。','保持敲击速率，逐渐降低罩内气压。','比较真空极限和恢复进气时的现象。'],
 ranges:[['p','罩内绝对压强',0,100,5,80,'kPa'],['f','敲击速率',1,5,.5,2,'次/秒']],
 read:s=>[['罩内气压',s.p,'kPa'],['电铃','持续敲击',''],['气体传声',s.p===0?'无':s.p<35?'较弱':'有','']],
 center:[0,2.38,0],height:5.18,span:9.47,yaw:-13,pitch:9,detail:'拆解真空罩',animate:true,hint:'横拖右侧气泵模拟抽气或回气，铃锤继续敲击',
 draw(k,s,t){
  const x=-1.361
  k.lift('密封底盘','底盘和橡胶圈密封罩内气体，实际装置也可沿固体传声。',[0,0,-1],()=>{
   k.cyl(x,.242,0,1.971,.464,deep)
   k.cyl(x,.501,0,1.892,.084,k.steel)
   k.ring(x,.56,0,1.662,.087,k.ink,'y')
   k.box(x,1.614,-.409,.26,2.133,.194,k.steel,.048)
   k.shadow(x,0,0,5.49,4.99,.26)
  })
  k.lift('鸣铃机构','铃锤周期撞击金属钟面，钟面振动发声。',[-1.014,.05,.851],()=>{
   const d=.19*cos(tau*s.f*t)
   k.cyl(x,2.817,-.136,.801,.385,k.steel,'z')
   const bell=k.ball(x,2.817,.04,.824,'#c77039');bell.scale.z=.344
   k.ring(x,2.817,.012,.811,.032,k.gold)
   k.cyl(x,2.817,.389,.081,.093,k.steel,'z')
   k.box(x,1.317,0,1.543,.424,.721,k.ink,.057)
   k.rod([x+.531,1.476,0],[x+1.141-d,2.617,0],.047,k.steel)
   k.ball(x+1.141-d,2.617,0,.165,k.ink)
   for(let j=0;j<9;j++)k.ring(x-.324,1.113+.062*j,.293,.185,.035,k.gold,'y')
  })
  k.lift('透明钟罩','罩内空气进入抽气管。没有空气时仍能看见铃锤运动。',[0,1.28,-.34],()=>{
   k.cyl(x,2.284,0,1.662,3.414,k.glass)
   k.cyl(x,4.023,0,1.665,.105,k.glass)
   for(const y of [.662,3.974])k.ring(x,y,0,1.63,.052,'#82b4ce','y')
   k.cyl(x,4.219,0,.171,.345,k.steel);k.cyl(x,4.416,0,.264,.092,deep)
   if(k.open<.05&&s.p>0)for(let j=0;j<3;j++){
    const u=(j/3+s.f*t/3)%1,r=1.753+1.381*u
    k.line(samples(26,b=>[x-r*cos((b-.5)*.99),2.82+r*sin((b-.5)*.99),0]),{color:az,opacity:(1-u)*s.p*.01})
   }
  })
  k.lift('气泵与压力表','压力表测量绝对压强，向左调节模拟抽气，向右调节模拟进气。',[.741,.28,.711],()=>{
   base(k,2.691,2.55,1.753)
   k.tube([[x+1.89,.29,0],[.973,.235,.156],[1.217,.767,.297],[1.996,.926,.28]],.084,k.ink)
   k.hot(k.cyl(2.61,1.184,0,.788,1.796,k.blue,'x'),slide('p',45,0,100,5),'ew-resize')
   for(let j=0;j<5;j++)k.cyl(2.937+j*.109,1.184,0,.799,.041,k.ink,'x')
   k.cyl(2.61,2.163,0,.081,.582,k.gold)
   k.cyl(2.61,2.88,0,.774,.19,k.ink,'z');k.cyl(2.61,2.88,.121,.7,.07,light,'z')
   const at=(a,r)=>[2.61+sin(a)*r,2.78+cos(a)*r,.163]
   for(let j=-5;j<=5;j++)k.rod(at(j*.365,.612),at(j*.365,.703),.016,deep)
   k.rod(at(0,0),at((s.p-50)*.0365,.592),.024,k.red)
   stamp(k,2.61,2.469,.19,1.014,.221,k.hidden?'kPa':s.p+' kPa',deep,light)
  })
 }
}

const osc={
 id:'SO03',lesson:'P2.2',also:['P2.1','X1.3.1'],title:'扬声器与声音波形',icon:'Waves',
 question:'基频和振幅相同，为什么听起来可能不同？',
 principle:'面板分别控制基频、振幅和二次谐波的占比。横轴固定为 10 ms。加入二次谐波能改变波形而保留基频。波形表示声源振动，扬声器位移慢放 250 倍，屏幕不播放音频。',
 steps:['保持振幅，改变基频，比较波峰疏密。','保持基频，改变相对振幅。','加入二次谐波，观察一个周期内的波形。'],
 ranges:[['f','基频',100,800,10,330,'Hz'],['a','振幅系数',10,100,5,85,'%'],['h','二次谐波权重',0,70,5,25,'%']],
 read:s=>[['基频',s.f,'Hz'],['周期',round(1000/s.f,3),'ms'],['二次谐波频率',s.h?2*s.f:'未加入',s.h?'Hz':'']],
 center:[0,2.06,0],height:4.68,span:9.42,detail:'拆解声波台',yaw:-11,pitch:13,hint:'横拖右侧波形屏调整基频，面板可独立改变谐波',animate:true,
 draw(k,s,t){
  const a=tau*s.f,w=phase=>s.a/100*((1-s.h/100)*sin(phase)+s.h/100*sin(phase*2))
  k.lift('信号源','产生基波和二次谐波的叠加信号。',[0,-.16,-.56],()=>{
   base(k,0,8.759,2.19);k.box(1.127,.79,0,5.126,.78,1.65,deep,.061)
   for(let i=0;i<3;i++)dial(k,.033+i*1.046,.789,.953,.233,k.steel,[s.f*.007,s.a*.052,s.h*.071][i]-1.7)
   stamp(k,-.942,.81,.833,.626,.243,'GEN')
   k.tube([[-1.294,.864,0],[-1.67,.654,.617],[-2.713,.774,0]],.039,coral)
  })
  k.lift('振膜','振膜前后推动空气，振幅在模型中夸张显示。',[-.873,.14,.74],()=>{
   k.box(-2.863,.802,0,2.666,.794,1.55,k.ink,.046)
   k.hot(loudspeaker(k,-2.863,2.396,.273,1.071,w(a*t/250)*.144),slide('a',50,10,100,5,'y'),'ns-resize')
   stamp(k,-2.863,.836,.789,1.489,.308,'振动声源')
  })
  k.lift('波形监视器','固定时间窗便于比较周期、振幅和波形。',[.785,.672,-.38],()=>{
   k.box(1.42,2.436,-.292,4.79,2.65,.757,k.ink,.108)
   const screen=scope(k,1.42,2.436,.094,'audio'+[s.f,s.a,s.h],u=>w(a*u*.01),'#72f4cb',4.49,2.333)
   k.hot(screen,slide('f',200,100,800,10),'ew-resize')
   stamp(k,1.452,3.983,.03,2.548,.307,'水平方向  1 ms / 格')
  })
 }
}

const sonar={
 id:'SO04',lesson:'P2.3',also:['P2.1'],title:'超声回波测海深',icon:'Waves',
 question:'记录到的回波时间包含单程还是双程？',
 principle:'船底探头垂直发射短脉冲。忽略水流、海底斜率及传播中的声速变化，海深等于声速与回波往返时间乘积的一半。时间显示按实际数值，往返过程放慢 25 倍。',
 steps:['观察脉冲从探头到海床，再反射回探头。','固定声速，加倍海深并比较回波用时。','保持深度改变声速，检查测得的海深。'],
 ranges:[['depth','探头到海床',20,100,5,60,'m'],['v','水中声速',1400,1600,10,1500,'m/s']],
 read:s=>[['传播总路程',2*s.depth,'m'],['往返时间',round(2000*s.depth/s.v,3),'ms'],['计算海深',s.depth,'m']],
 center:[0,2.355,0],height:5.29,span:9.57,yaw:-13,pitch:13,hint:'上下拖动海床改变深度，对照右侧的回波位置',animate:true,detail:'分开测深装置',
 draw(k,s,t){
  const D=s.depth*.031,y=3.64,x=-2.086
  k.lift('船载探头','探头发出并接收向下传播的超声脉冲。',[.12,.753,.15],()=>{
   k.box(x,y+.276,0,2.813,.39,1.094,deep,.183)
   k.box(x,y+.392,0,2.88,.123,1.133,coral,.046)
   k.box(x-.12,y+.702,0,1.218,.57,.956,light,.071)
   k.box(x-.12,y+.995,0,1.335,.092,1.073,az,.023)
   for(let j=-1;j<=1;j++)k.box(x-.12+j*.357,y+.729,.481,.239,.24,.021,'#3d7396',.01)
   k.cyl(x,y+.093,0,.266,.191,k.steel)
  })
  k.lift('海水与声路','蓝色波纹下行，橙色波纹上行。往返路程是海深的两倍。',[0,0,-1.38],()=>{
   k.box(x,y-D/2,0,4.272,D,2.064,{color:'#1ba3d9',opacity:.19})
   k.box(x,y-.021,0,4.273,.035,2.067,{color:'#43caed',opacity:.39})
   const r=(t*s.v/(25*s.depth))%2,p=r<1?r:2-r
   k.line([[x,y,0],[x,y-D,0]],az,.075)
   const rad=.34+.898*p
   for(let j=0;j<3;j++){
    const Y=y-p*D+(r<1?1:-1)*j*.086
    if(Y<=y&&Y>=y-D)k.rod([x-rad,Y,0],[x+rad,Y,0],.023,glow(r<1?az:amber))
   }
   k.ball(x,y-p*D,0,.079,glow(r<1?az:amber))
  })
  k.lift('反射界面','平坦海底把垂直入射的声波反射回声源。',[.31,-.355,.64],()=>{
   k.hot(k.box(x,y-D-.117,0,4.35,.234,2.125,'#bd8b4f',.056),slide('depth',-1/.031,20,100,5,'y'),'ns-resize')
   for(let i=0;i<18;i++)k.ball(x-1.92+i*.224,y-D-.103,.03+.848*sin(5*i),.119+.048*cos(i),'#d6a86b')
  })
  k.lift('测深仪','显示发射和接收脉冲，两峰间距对应往返时间。',[.577,.172,.584],()=>{
   base(k,2.36,3.689,1.803)
   post(k,2.36,1.149)
   const dt=2*s.depth/s.v
   scope(k,2.36,2.236,0,'ping'+dt,u=>.94*Math.exp(-((u-.058)**2)*4588)+.651*Math.exp(-((u-.058-dt/.164)**2)*4588),'#ffcd61',3.275,2.253)
   stamp(k,2.36,3.711,.051,2.594,.331,k.hidden?'回波':round(dt*1000,2)+' ms')
  })
 }
}

const noise={
 id:'SO05',lesson:'P2.5',also:['P2.4'],title:'隔声房间与门缝漏声',icon:'Waves',
 question:'墙体隔声量很大时，为什么一条门缝也会显著影响室内声级？',
 principle:'设开口处声能完全透过，其他位置的透射率为 10 的负 R/10 次方。按面积对声能透射率加权，再转换为分贝。忽略反射、混响和侧向传声。开口在模型中适度放大。',
 steps:['关闭门缝，比较室外和室内声级。','保持墙体不变，将开口比例提高至 1%。','继续增加墙体隔声量，比较开缝与密闭的效果。'],
 ranges:[['db','声源侧声级',50,90,1,75,'dB'],['loss','墙体隔声量',10,45,1,30,'dB'],['gap','开口面积占比',0,10,.5,1,'%']],
 read:s=>{const l=attenuate(s);return [['整体隔声量',round(l,1),'dB'],['接收侧声级',round(s.db-l,1),'dB']]},
 center:[0,1.947,0],height:4.882,span:9.88,yaw:21,pitch:19,detail:'拆解隔声室',hint:'横拖隔墙改变门缝比例，观察接收端声级',
 draw(k,s){
  const db=s.db-attenuate(s)
  k.lift('房间与平台','两侧只考虑通过中间隔断传递的声能。',[0,0,-1.48],()=>{
   base(k,0,8.73,3.51)
   k.box(0,1.922,-1.61,8.59,3.151,.19,'#d3e2ec',.058)
   for(const j of [-1,1])k.box(j*4.176,1.86,-1.49,.177,3.139,.319,k.steel)
   for(let j=-4;j<=4;j++)k.box(j*.9,.398,0,.017,.011,3.13,light)
  })
  k.lift('声源','声源侧声级代表进入隔断前的声强水平。',[-.718,.553,.32],()=>{
   post(k,-2.862,1.607)
   loudspeaker(k,-2.862,2.121,.04,.79)
   stamp(k,-2.862,.824,.485,1.477,.355,s.db+' dB')
   for(let i=0;i<3;i++)k.line(samples(26,u=>[-2.43+(i*.4+.83)*cos((u-.5)*1.38),2.11+(i*.4+.83)*sin((u-.5)*1.38),0]),az)
  })
  k.lift('隔墙与缝隙','开口和墙体按面积共同决定总透射率。',[0,.746,.673],()=>{
   const w=.156+.008*s.loss,d=3.216,g=s.gap*.08
   k.hot(k.box(0,1.955,-g/2,w,3.142,d-g,sea,.057),slide('gap',5,0,10,.5),'ew-resize')
   k.box(0,.462,0,.688,.17,3.34,k.ink,.026)
   k.box(0,3.465,0,.644,.126,3.34,k.steel,.036)
   k.box(0,1.955,1.659,.493,3.142,.093,k.steel)
   if(g)k.box(0,1.955,1.61-g/2,.106,2.91,g,glow(amber,.41))
  })
  k.lift('声级计','显示隔墙另一侧的估算声级。',[.69,.381,.68],()=>{
   base(k,2.38,1.86,1.15)
   k.box(2.38,1.516,0,1.611,1.966,.596,'#ebc455',.136)
   k.cyl(2.38,2.647,0,.151,.536,k.steel);k.ball(2.38,3.043,0,.318,deep)
   stamp(k,2.38,1.908,.301,1.341,.476,k.hidden?'dB':round(db,1)+' dB','#6ff7bd')
   dial(k,2.38,1.084,.404,.226,k.ink,db/20-2)
  })
 }
}
function attenuate(s){const g=s.gap/100;return -10*Math.log10(g+(1-g)*10**(-s.loss/10))}

export default [tuning,bell,osc,sonar,noise]
