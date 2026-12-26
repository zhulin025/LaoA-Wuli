import {amber,az,base,coral,cos,curve,deep,dial,hypot,light,panel,pi,post,rad,round,samples,sea,sin,slide,sqrt,stamp,tau} from './exp-optics-kit.js'

function grid(c,w,h){
 c.fillStyle='#0c2537';c.fillRect(0,0,w,h);c.fillStyle='#345066'
 for(let j=1;j<10;j++){
  c.fillRect(0,h*j/10,w,1.5);c.fillRect(w*j/10,0,1.5,h)
 }
 c.strokeStyle='#88ebcb';c.lineWidth=.004*w
}
function aerial(k,x,h,z=0){
 k.cyl(x,.516,z,.357,.278,deep)
 k.cyl(x,(h+.65)/2,z,.049,h-.65,k.steel)
 for(let j=0;j<3;j++)k.cyl(x,h-.363*j,z,.093,.183,j===0?k.red:deep)
 k.ball(x,h+.107,z,.111,k.gold)
}
const em={
 id:'RF01',lesson:'P21.1',also:['X2.4.2','X2.4.4'],title:'电磁波的传播与波长',icon:'Waves',
 question:'同一频率的电磁波在不同介质中传播，波长如何变化？',
 principle:'平面电磁波的电场、磁场和传播方向两两垂直。蓝色表示电场，橙色表示磁场，两者各自归一化。真空光速近似 3×10⁸ m/s，均匀透明介质中相速度 v = c/n，波长 λ = v/f。模型慢放一亿倍。',
 steps:['从正视和俯视方向分别观察两组箭头。','固定折射率，增大发射频率。','保持频率不变，增大介质折射率并比较波长。'],
 ranges:[['f','电磁波频率',60,150,5,100,'MHz'],['n','介质折射率',1,1.6,.05,1,'']],
 read:s=>[['传播速度',round(3/s.n,3),'×10⁸ m/s'],['波长',round(300/s.n/s.f,3),'m'],['周期',round(1000/s.f),'ns']],
 center:[0,1.807,0],height:4.377,span:10.25,pitch:25,yaw:-18,detail:'分层看场方向',animate:true,hint:'横拖发射天线调整频率，从正面和上方分别观察场',
 draw(k,s,t){
  const y=1.875,a=u=>1.14*sin(tau*(u*7.4*s.n*s.f/300-t*s.f/100))
  k.lift('波源与传播轴','中间的箭头给出能量传播的方向。',[0,-.42,-.33],()=>{
   base(k,-4.107,1.127,1.451);aerial(k,-4.107,3.27)
   k.hot(k.cyl(-4.107,y,0,.161,.648,k.ink),slide('f',25,60,150,5),'ew-resize')
   k.arrow([-4.09,y,0],[4.284,y,0],deep,.028)
  })
  for(const j of [0,1])k.lift(j?'磁场方向':'电场方向',j?'橙色箭头垂直于电场和传播轴。':'蓝色箭头表示各点电场的相对大小和方向。',[0,j?-.621:.813,j?.769:-.512],()=>{
   const xyz=(u,v)=>[-3.749+7.4*u,y+(j?0:v),j?v:0],color=j?amber:az
   k.line(samples(148,u=>xyz(u,a(u))),color)
   for(let i=0;i<=34;i++){const u=i/34;if(Math.abs(a(u))>.03)k.arrow(xyz(u,0),xyz(u,a(u)),color,.019)}
  })
 }
}
const radio={
 id:'RF02',lesson:'P21.2',also:['X2.4.3'],title:'调幅广播的载波与包络',icon:'Waves',
 question:'低频信息如何改变高频载波而保留自身的节奏？',
 principle:'用单一正弦信号调制载波振幅，包络为 1 + m cos(2πft)。发射载频固定为 100 kHz，图中示意 0.5 ms 内的载波。理想调幅会出现载频及其两侧的边频分量。',
 steps:['把调制度置零，观察等幅载波。','增大调制度，观察黄色包络。','改变信号频率，比较边频和包络变化。'],
 ranges:[['m','调制度',0,100,5,70,'%'],['f','信号频率',2,10,.5,6,'kHz']],
 read:s=>[['包络最大相对值',round(1+s.m/100),''],['包络最小相对值',round(1-s.m/100),''],['边频间隔',s.m?2*s.f:0,'kHz']],
 center:[0,2.042,0],height:4.731,span:9.861,pitch:11,yaw:-10,detail:'拆开调幅台',hint:'横拖信号旋钮调节调制度，对比载波与包络',
 draw(k,s){
  k.lift('振荡器与发射天线','固定频率的振荡器产生载波，天线把高频信号向外辐射。',[.746,.241,.434],()=>{
   base(k,3.571,1.522,1.513);aerial(k,3.571,3.893)
   k.box(3.571,.942,0,1.314,1.126,1.077,k.ink,.073)
   stamp(k,3.571,1.062,.552,1.11,.243,'100 kHz')
  })
  k.lift('信号调制器','旋钮控制低频信号的调制深度。',[0,-.291,-.462],()=>{
   base(k,-.854,6.108,1.872)
   k.box(-.854,.845,0,5.646,.903,1.493,deep,.091)
   dial(k,-2.948,.862,.871,.283,k.steel,s.m*.043-2.21)
   k.hot(k.cyl(-2.948,.862,.898,.299,.26,{color:az,opacity:.08},'z'),slide('m',40,0,100,5),'ew-resize')
   stamp(k,-.818,.854,.768,1.824,.334,'AM  ·  '+s.m+' %')
   k.tube([[1.706,.773,0],[2.244,.502,.66],[2.69,.513,.59],[3.066,.855,.258]],.036,coral)
  })
  k.lift('调幅监视器','青色为调幅波形，黄色包络反映原来的信息。',[-.45,.759,.481],()=>{
   const d=panel(k,-.854,2.645,0,5.421,2.635,'AM/'+[s.m,s.f],(c,w,h)=>{
    grid(c,w,h)
    const env=u=>(1+s.m*.01*cos(pi*s.f*u))*.213
    c.lineWidth=.002*w
    curve(c,u=>[u*w,h*(.5-env(u)*cos(100*pi*u))],1300)
    c.strokeStyle='#ffbd57';c.lineWidth=.004*w
    for(const j of [-1,1])curve(c,u=>[u*w,h*(.5+j*env(u))])
   })
   k.hot(d,slide('m',41,0,100,5),'ew-resize')
  })
 }
}

const sampler={
 id:'RF03',lesson:'P21.2',also:['X2.4.3'],title:'声音的采样与数字编码',icon:'Waves',
 question:'每个采样点多用一位二进制数字，能区分的电平会增加多少？',
 principle:'把 1 kHz 正弦波按固定时间间隔取样，分成 2 的 b 次方个量化等级，每个样本用 b 位二进制表示。横轴总时长 2 ms。蓝色曲线为输入，黄色台阶为量化后保持到下一时刻的值，未计压缩。',
 steps:['把量化位数设为 2 位，观察电平阶梯。','逐步提高位数，比较离散点的高度误差。','改变采样率，观察点数及每秒数据量。'],
 ranges:[['bits','每个样本位数',2,8,1,3,'位'],['rate','采样率',4,24,1,8,'kHz']],
 read:s=>[['可分电平数',2**s.bits,'级'],['采样间隔',round(1000/s.rate),'μs'],['单声道数据率',s.bits*s.rate,'kbit/s']],
 center:[0,1.92,0],height:4.681,span:9.073,yaw:-12,pitch:13,detail:'拆解采样台',hint:'横拖采样卡改变编码位数，比较台阶高度',
 draw(k,s){
  const n=s.rate*2,p=2**s.bits-1
  k.lift('声信号输入','麦克风将声音转换为连续电信号。',[-.537,.369,.578],()=>{
   base(k,-3.137,1.591,1.629)
   k.cyl(-3.137,1.528,0,.095,2.332,k.steel)
   k.cyl(-3.137,2.571,0,.327,.747,deep)
   k.ball(-3.137,3.069,0,.451,k.steel)
   for(let i=-2;i<=2;i++)k.ring(-3.137,3.069+i*.109,0,sqrt(.452**2-(i*.109)**2),.023,deep,'y')
   k.tube([[-3.139,.561,0],[-2.624,.211,.357],[-2.188,.273,.264],[-1.636,.76,0]],.038,k.ink)
  })
  k.lift('采样量化卡','每颗指示灯代表分配给每个样本的一位。',[0,-.187,-.861],()=>{
   base(k,1.058,5.968,1.655)
   k.hot(k.box(1.058,.906,0,5.71,.937,1.178,sea,.054),slide('bits',2,2,8),'ew-resize')
   for(let i=0;i<8;i++)k.cyl(-1.087+.616*i,.945,.611,.122,.078,i<s.bits?amber:deep,'z')
  })
  k.lift('采样显示屏','黄点表示每个样本的量化结果。',[.45,.744,.288],()=>{
   panel(k,1.058,2.593,0,5.531,2.392,'PCM/'+[n,p],(c,w,h)=>{
    grid(c,w,h)
    const v=u=>.5+.448*sin(2*tau*u)
    curve(c,u=>[w*u,h*v(u)],250)
    c.strokeStyle='#ffc468';c.fillStyle='#ffc468';c.beginPath()
    for(let i=0;i<n;i++){
     const y=h*Math.round(v(i/n)*p)/p,x=w*i/n
     if(i)c.lineTo(x,y);else c.moveTo(x,y)
     c.lineTo(x+w/n,y);c.fillRect(x-.006*w,y-.006*w,.012*w,.012*w)
    }
    c.stroke()
   })
  })
 }
}

const satellite={
 id:'RF04',lesson:'P21.3',also:['B2.7.4'],title:'通信卫星中继与时延',icon:'Orbit',
 question:'地面两站通过同一颗卫星通信，信号经过了多长的路程？',
 principle:'地球半径取 6370 km，卫星在两站的中间方向。将两站与星下点的地心角记为 θ，每段距离由余弦定理求出。忽略信号处理和大气延时，脉冲按路径慢放，弧面与卫星高度为示意比例。',
 steps:['将两站移到星下点附近，比较上行、下行距离。','增大地心角，观察总传播时延。','保持地面站位置，提高卫星高度。'],
 ranges:[['alt','卫星高度',12000,36000,1000,36000,'km'],['a','单站地心角',5,55,5,35,'°']],
 read:s=>{const R=6370,D=R+s.alt,L=sqrt(R**2+D**2-2*R*D*cos(s.a*pi/180));return [['单段距离',Math.round(L),'km'],['一程传播时延',round(2*L/300),'ms'],['往返传播时延',round(4*L/300),'ms']]},
 center:[0,2.308,0],height:5.482,span:10.053,pitch:15,yaw:-9,animate:true,detail:'分开中继系统',hint:'上下拖动卫星调整高度，观察信号沿两段路径传播',
 draw(k,s,t){
  const y=2.958+s.alt/24000,r=4.714,a=s.a*rad
  const A=[-r*sin(a),1.884-r*(1-cos(a))*.59,0],B=[-A[0],A[1],0],S=[0,y,0]
  k.lift('地球弧面','弧面上的两个地面站关于星下点对称。',[0,-.264,-.879],()=>{
   base(k,0,8.831,2.465)
   k.tube(samples(45,u=>[r*sin((2*u-1)*1.067),1.71-r*(1-cos((2*u-1)*1.067))*.59,0]),.124,k.blue)
   for(const P of [A,B]){
    k.cyl(...P,.279,.292,deep)
    k.cyl(P[0],P[1]+.157,0,.283,.078,k.steel)
   }
  })
  k.lift('中继卫星','接收上行信号，转发给第二座地面站。',[0,.526,.429],()=>{
   k.hot(k.box(...S,.967,.7,.764,k.gold,.065),slide('alt',24000,12000,36000,1000,'y'),'ns-resize')
   for(const j of [-1,1]){
    k.cyl(.726*j,y,0,.041,.684,k.steel,'x')
    k.box(1.457*j,y,0,1.553,.897,.106,deep,.018)
    for(let i=0;i<5;i++)for(const v of [-1,1])k.box((.857+.3*i)*j,y+.213*v,.058,.277,.399,.038,az)
   }
   k.cyl(0,y-.417,0,.39,.154,k.steel);k.ball(0,y-.523,0,.093,k.ink)
  })
  k.lift('信号链路','上行与下行各走一段，时延读数按真实空间几何计算。',[.582,.312,.83],()=>{
   k.line([A,S],coral,.132);k.line([S,B],az,.132)
   const p=(t*.642)%2,u=p%1
   const from=p<1?A:S,to=p<1?S:B
   k.ball(...from.map((v,j)=>v*(1-u)+to[j]*u),.111,p<1?k.red:k.gold)
   for(const P of [A,B])k.ball(P[0],P[1]+.259,0,.085,k.gold)
  })
 }
}
const tuner={
 id:'RF05',lesson:'X2.4.3',also:['P21.2','X2.4.1'],title:'收音机选台与调谐',icon:'Waves',
 question:'扭动调谐旋钮，接收电路怎样选出特定频率的信号？',
 principle:'接收端的理想串联 RLC 选频回路中，电感为 250 μH，电阻为 60 Ω。谐振频率为 1/(2π√LC)。图中显示归一化电流响应，金色竖线表示信号频率。',
 steps:['固定 1 MHz 的电台信号。','旋转电容旋钮，找到响应峰。','调低电台频率，判断需要增大还是减小电容。'],
 ranges:[['C','可变电容',40,340,1,100,'pF'],['f','信号频率',600,1500,10,1000,'kHz']],
 read:s=>[['谐振频率',round(1e-3/(tau*sqrt(.00025*s.C*1e-12)),1),'kHz'],['归一化响应',round(tune(s.f,s.C)*100,1),'%']],
 center:[0,2.146,0],height:4.967,span:9.799,pitch:12,yaw:-17,detail:'拆解调谐器',hint:'横拖大旋钮调电容，让峰值对准金色竖线',
 draw(k,s){
  k.lift('收音机机箱','天线接收多个频率的无线电信号。',[0,0,-1.269],()=>{
   base(k,0,7.982,2.438);k.box(0,1.719,-.21,7.655,2.792,1.386,'#a96432',.16)
   k.box(-2.142,1.761,.51,2.693,2.242,.154,deep,.063)
   for(let j=0;j<14;j++)k.box(-2.142,.783+j*.149,.619,2.525,.057,.06,'#ce9a64',.018)
   k.rod([-2.91,3.053,0],[1.431,4.268,0],.048,k.steel);k.ball(1.431,4.268,0,.086,k.ink)
  })
  k.lift('谐振频率响应屏','频率从 500 kHz 至 1700 kHz，黄色光标是目标电台。',[.671,.893,.276],()=>{
   panel(k,1.386,2.222,.534,3.86,1.194,'tuner/'+[s.C,s.f],(c,w,h)=>{
    grid(c,w,h)
    curve(c,u=>[u*w,h*(.95-.89*tune(500+1200*u,s.C))],612)
    c.fillStyle='#ffcf65';c.fillRect(w*(s.f-500)/1200,0,.005*w,h)
   })
  })
  k.lift('调谐旋钮与可变电容','调节极片重叠面积改变电容，使谐振频率与目标电台接近。',[.517,-.121,1.271],()=>{
   const a=(s.C-40)*pi/300
   dial(k,2.694,1.012,.724,.419,k.steel,a-pi/2)
   k.hot(k.cyl(2.694,1.012,.862,.391,.049,{color:'#709ecf',opacity:.079},'z'),slide('C',92,40,340),'ew-resize')
   stamp(k,.936,1.029,.497,2.031,.43,s.C+' pF')
   if(k.open>.03)for(let i=0;i<7;i++){
    k.box(2.694,1.012,.038+i*.077,.747,.652,.03,i%2?k.gold:k.steel,.014).rotation.z=i%2?a:0
   }
  })
 }
}
function tune(f,c){
 const w=tau*f*1000
 return 60/hypot(60,w*.00025-1/(w*c*1e-12))
}
const radar={
 id:'RF06',lesson:'P21.1',also:['X2.4.4'],title:'脉冲雷达测距',icon:'Orbit',
 question:'显示屏上两个脉冲峰之间的时间，为什么要除以二才用来求距离？',
 principle:'发射短电磁脉冲后等待回波，距离等于光速乘回波时间再除以二。用脉宽决定的距离分辨率近似 cτ/2，不考虑实际设备的带宽和信号处理。图示为慢放，探测距离没有按设备比例绘制。',
 steps:['拖动反射目标，观察回波延迟。','把目标距离加倍，比较往返时间。','位置不变，减小脉宽，观察脉冲和距离分辨率。'],
 ranges:[['d','目标距离',5,60,1,35,'km'],['pulse','脉冲宽度',1,10,.5,5,'μs']],
 read:s=>[['往返时间',round(2*s.d/.3,2),'μs'],['距离分辨率',150*s.pulse,'m']],
 center:[0,2.041,0],height:5.372,span:10.624,yaw:-17,pitch:15,detail:'拆解雷达台',hint:'横拖右侧目标，观察回波峰位置',animate:true,
 draw(k,s,t){
  const y=3.04,x=-3.167,D=2.578+s.d*.079
  k.lift('收发天线','发出脉冲，并接收目标的反射信号。',[-.573,.35,-.443],()=>{
   base(k,x,2.588,2.119);post(k,x,y)
   for(let i=1;i<=14;i++)k.ring(x+.0035*i*i,y,0,i*.075,.045,k.steel,'x')
   k.cyl(x+.579,y,0,.066,1.127,k.ink,'x')
   k.cyl(x+1.143,y,0,.124,.194,k.gold,'x')
  })
  k.lift('反射目标','目标用金属球表示，调整水平位置会改变回波延迟。',[.638,.37,.822],()=>{
   k.hot(k.ball(x+D,y,0,.319,k.red),slide('d',1/.079,5,60),'ew-resize')
   if(k.open<.049){
    const p=(t*27/s.d)%2,u=p<1?p:2-p
    k.rod([x+1.22+u*(D-1.51),y,0],[x+1.22+u*(D-1.51)+.028*s.pulse,y,0],.063,p<1?amber:az)
   }
  })
  k.lift('回波时间显示器','两峰间隔显示发射至接收经过的时间，横向总时长 450 μs。',[0,.34,1.147],()=>{
   base(k,1.216,5.791,1.321)
   panel(k,1.216,1.391,0,5.194,1.587,'rf06/'+[s.d,s.pulse],(c,w,h)=>{
    grid(c,w,h)
    for(const j of [0,1]){
     c.fillStyle=j?'#51e8db':'#ffc354'
     c.fillRect(w*(.043+j*2*s.d/135),h*(.12+j*.27),w*s.pulse/450,h*(.712-j*.27))
    }
   })
  })
 }
}
const oven={
 id:'RF07',lesson:'X2.4.4',also:['P21.1','X1.3.4'],title:'微波炉中的驻波热点',icon:'Waves',
 question:'相邻两条加热最明显的区域为什么只相隔半个波长？',
 principle:'把炉腔简化为一维驻波场，放置静止的吸收板。平均吸收强度近似与电场振幅平方成正比，相邻热点间距为介质中波长的一半。真实炉腔为三维多模，颜色仅示意相对强弱。',
 steps:['从俯视图比较几条高亮带的间距。','提高输入频率，观察热点位置。','改变介质折射率，比较波长与间距。'],
 ranges:[['f','模拟频率',2,3,.05,2.45,'GHz'],['n','有效折射率',1,1.6,.05,1,'']],
 read:s=>[['介质中波长',round(30/s.f/s.n),'cm'],['热点间距',round(15/s.f/s.n),'cm']],
 center:[0,1.73,0],span:9.086,height:5.859,yaw:-17,pitch:29,detail:'拆开微波炉模型',hint:'横拖右侧调频旋钮，俯视比较加热条纹',
 draw(k,s){
  const l=30/s.f/s.n
  k.lift('反射炉腔','前部和顶部剖开，显示金属壁内的驻波。',[0,0,-1.077],()=>{
   base(k,0,7.786,4.463)
   k.box(-.724,1.876,-1.901,6.247,2.987,.14,k.steel)
   for(const j of [-1,1])k.box(-.724+3.049*j,1.876,0,.148,2.987,3.898,deep,.041)
   for(let j=0;j<12;j++)k.box(-3.2+.46*j,2.983,-1.823,.165,.191,.039,deep,.018)
  })
  k.lift('微波信号源','调节模拟频率可改变驻波间距。',[.719,.016,.166],()=>{
   k.box(3.03,1.876,0,1.438,2.987,3.91,k.ink,.047)
   dial(k,3.03,1.307,2.011,.443,k.steel,(s.f-2.5)*5)
   k.hot(k.cyl(3.03,1.307,2.173,.421,.027,{color:az,opacity:.05},'z'),slide('f',.45,2,3,.05),'ew-resize')
   stamp(k,3.03,2.721,1.963,1.204,.395,s.f+' GHz','#70fbe3')
  })
  k.lift('吸收板','橙色条纹表示电场振幅较大的位置。',[0,.869,1.149],()=>{
   k.box(-.724,.686,0,5.849,.236,3.547,light,.094)
   k.plate(-.724,.813,0,5.746,3.419,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,w,0)
    for(let i=0;i<=220;i++){
     const q=sin(tau*30*i/220/l)**2
     grad.addColorStop(i/220,'rgb('+[41+213*q,79+69*q,132-83*q].map(Math.round).join(',')+')')
    }
    c.fillStyle=grad;c.fillRect(0,0,w,h)
   },'oven/'+l).rotation.x=-pi/2
   k.line(samples(191,u=>[-3.597+5.746*u,1.871+.753*sin(tau*30*u/l),0]),coral)
  })
 }
}
export default [em,radio,sampler,satellite,tuner,radar,oven]
