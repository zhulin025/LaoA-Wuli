import {foot,step,fmt,tau,white,translucent,badge,title} from './rig-wave-kit.js'

const {min,max,sin,cos,PI,sqrt,log}=Math
const jade='#0c817d',navy='#21456d',gray='#dce7f1',warm='#db6029'
const bronze={color:'#c27c38',metalness:.74,roughness:.263}
const water=translucent('#1e97ea',.411),oil=translucent('#efa123',.49)
const samples=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
function pull(k,o,key,d,min,max,scale,axis='y'){
 k.hot(o,(s,x,y)=>({[key]:step(s[key]+(axis==='y'?y:x)*scale,d,min,max)}),axis==='y'?'ns-resize':'ew-resize')
}
function bench(k,w,d=2.5){
 k.lift('调平底板','底板支撑仪器，便于比较装置的位置和读数。',[0,-.32,0],()=>{
   foot(k,0,0,w,d,.284)
   k.box(0,.301,0,w-.024,.066,d-.028,navy,.021)
   for(const x of [-1,1])for(const z of [-1,1])k.cyl(x*(w*.5-.224),.339,z*(d*.5-.187),.051,.027,k.steel)
 })
}
function beaker(k,x,y,z,r,h){
 const cell=k.cyl(x,y+h*.5,z,r,h,k.glass)
 for(const v of [y,y+h])k.ring(x,v,z,r,.027,k.steel,'y')
 for(let i=1;i<=18;i++)k.box(x+.18*r,y+h*i/20,z+.983*r,i%3?.161:.285,.014,.021,navy)
 return cell
}
function thermometer(k,x,y,z,temp,low=0,high=100,h=2.764){
 const u=max(0,min(1,(temp-low)/(high-low)))
 k.box(x,y+h*.5,z,.294,h+.26,.156,white,.032)
 k.cyl(x-.076,y+h*.5,z+.109,.043,h+.111,k.glass)
 k.ball(x-.076,y,z+.111,.078,k.red)
 k.cyl(x-.076,y+h*u*.5,z+.109,.026,max(.002,h*u),k.red)
 for(let j=0;j<=16;j++)k.box(x+.071,y+j*h/16,z+.089,j%4?.071:.113,.014,.017,navy)
 if(!k.hidden)badge(k,x,y+h+.323,z+.117,1.223,.254,fmt(temp,1)+' °C','#effbff','#173658')
}
function thermalPlate(k,x,y,z,r,key){
 k.cyl(x,y,z,r,.332,k.ink);k.cyl(x,y+.173,z,r*.925,.064,k.steel)
 for(let i=1;i<5;i++)k.ring(x,y+.217,z,i*r*.175,.031,bronze,'y')
 badge(k,x,y,z+r+.011,r*.94,.192,key)
}
function chart(k,x,y,w,h,name,scope,fn){
 k.box(x,y,-.35,w+.18,h+.18,.163,navy,.058)
 k.plate(x,y,-.256,w,h,(c,W,H)=>{
   c.fillStyle='#f9fcff';c.fillRect(0,0,W,H)
   title(c,W*.5,H*.115,name,.074*H)
   c.strokeStyle='#ceddea';c.lineWidth=2
   for(let i=0;i<=5;i++){
     c.beginPath();c.moveTo(.11*W,H*(.22+.13*i));c.lineTo(.89*W,H*(.22+.13*i));c.stroke()
     c.beginPath();c.moveTo(W*(.11+.156*i),H*.22);c.lineTo(W*(.11+.156*i),H*.87);c.stroke()
   }
   c.translate(.11*W,.87*H);c.scale(.78*W,-.65*H)
   fn(c)
 },'th.'+name+'.'+scope)
}
function plot(c,path,x,y){
 c.strokeStyle='#126bc5';c.lineWidth=.009;c.beginPath()
 for(const [a,b] of path)c.lineTo(a,b)
 c.stroke()
 c.beginPath();c.arc(x,y,.034,0,tau);c.fillStyle='#dc5923';c.fill()
}
const list=[]
function add(id,lesson,name,question,principle,steps,ranges,read,draw,extra={}){
 list.push({id:'TH'+id,lesson,title:name,question,principle,steps:steps.split('|'),ranges,read,draw,
   icon:'Thermometer',center:[0,2.266,0],height:5.35,span:8.71,yaw:-11,pitch:12,detailFrame:{span:10.96,height:6.98},...extra})
}
const temp=(s,c)=>20+s.power*s.duration*1000/(s.mass*c)
add(11,'P13.1','比较水和食用油的比热容','相同质量的水和油吸收相同热量后，哪一杯升温更快？',
 '两杯液体的起温均为 20 ℃。相同功率的加热器工作相同时间，忽略散热、容器吸热和蒸发。用 Q = cmΔT 计算温升，水和食用油的比热容分别取 4200 和 2000 J/(kg·℃)。液面高度按密度差示意。',
 '保持两杯液体质量相同，先将加热时间设为零。|逐步延长时间，比较两支温度计。|改变质量后重复实验，观察温升的比例。',
 [['mass','每杯质量',100,240,10,160,'g'],['power','每台功率',30,100,5,75,'W'],['duration','加热时间',0,120,5,80,'s']],
 s=>[['每杯吸热',fmt(s.power*s.duration/1000),'kJ'],['水温',fmt(temp(s,4200)),'℃'],['油温',fmt(temp(s,2000)),'℃']],
 (k,s)=>{
   bench(k,7.86)
   for(const i of [-1,1]){
     const x=i*1.819,h=.81+s.mass*.0054*(i<0?1:1.11),m=i<0?'水':'食用油'
     k.lift(m+'与烧杯','液体质量相同，密度不同，所占体积也不同。',[i*.79,0,.57],()=>{
       const o=beaker(k,x,.831,0,1.013,2.644);pull(k,o,'mass',10,100,240,85)
       k.cyl(x,.858+h*.5,0,.973,h,i<0?water:oil)
     })
     k.lift(m+'的加热器','两边接收相同的热量，使用时间和功率同时调整。',[i*.31,-.29,-.66],()=>thermalPlate(k,x,.511,0,1.104,m))
     k.lift(m+'的温度计','液柱以颜色突出温度的变化，读数取液面稳定后的值。',[-i*.45,.89,.145],()=>{
       thermometer(k,x-.34,1.1,.351,temp(s,i<0?4200:2000),20,80,2.733)
       k.cyl(x-.463,3.526,-.157,.035,1.415,k.steel)
     })
   }
 },{hint:'上下拖动烧杯改变两杯的质量，比较相同时间内的温升',detail:'拆解比热容装置'})

function ice(s){
 const q=s.power*s.duration/s.mass
 return {q,f:max(0,min(1,(q-21)/334)),T:q<21?-10+q/2.1:q<=355?0:(q-355)/4.2}
}
add(12,'P3.2','冰的熔化曲线','给冰持续供热，为什么温度计会停在 0 ℃？',
 '取一个标准大气压，初温 −10 ℃。冰和水的比热容分别取 2.1 与 4.2 J/(g·℃)，熔化潜热取 334 J/g。吸热先升高冰温，随后使冰熔化，熔尽才使水升温。模型忽略散热。',
 '从零时刻开始，拖动加热时间。|对照温度曲线中的平台和容器内的冰，观察冰水共存阶段。|增大功率，比较熔化完成需要的时间。',
 [['duration','加热时间',0,600,5,280,'s'],['mass','冰的质量',80,125,5,100,'g'],['power','加热功率',50,90,5,75,'W']],
 s=>{const v=ice(s);return [['温度',fmt(v.T,1),'℃'],['熔化比例',fmt(v.f*100,1),'%'],['完全熔化时间',fmt(355*s.mass/s.power,1),'s']]},
 (k,s)=>{
   const x=-1.997,{f,T}=ice(s)
   bench(k,8.201)
   k.lift('容器和加热器','向冰水系统稳定供热，功率恒定。',[-.67,0,-.61],()=>{
     thermalPlate(k,x,.516,0,1.183,'熔化实验')
     pull(k,beaker(k,x,.801,0,1.085,2.583),'duration',5,0,600,186)
   })
   k.lift('冰与水','在熔化过程中，冰水混合物保持熔点温度。',[.567,.32,1.047],()=>{
     k.cyl(x,.835,0,.934,.03,k.steel)
     const h=s.mass*.0152*f,w=.714*Math.cbrt(1-f)
     if(f>0)k.cyl(x,.846+h*.5,0,1.047,h,water)
     if(f<1)for(let i=0;i<8;i++){
       const u=x+(i%2?1:-1)*w*.523,z=i%4<2?-w*.511:w*.51
       k.box(u,.87+w*(i<4?.5:1.52)+max(0,h-w*1.44),z,w,w,w,translucent('#bcefff',.732),.057).rotation.y=i*.077
     }
   })
   k.lift('测温探头','测温探头跟踪样品温度，温度以摄氏度表示。',[-.43,.914,.521],()=>thermometer(k,x-.38,1.04,.775,T,-10,80,2.76))
   k.lift('温度记录板','横向为加热时间，纵向为温度，平台对应熔化过程。',[.85,.37,0],()=>{
     k.box(2.014,1.216,-.371,.182,1.762,.174,jade)
     chart(k,2.014,2.514,3.665,2.887,'温度随时间变化',[s.mass,s.power,s.duration,k.hidden],c=>{
       if(!k.hidden){
         const tmax=max(600,405*s.mass/s.power),ys=max(16,ice({...s,duration:tmax}).T+2)
         plot(c,[[0,0],[21*s.mass/s.power/tmax,10/(ys+10)],[355*s.mass/s.power/tmax,10/(ys+10)],[1,(ice({...s,duration:tmax}).T+10)/(ys+10)]],s.duration/tmax,(T+10)/(ys+10))
       }
     })
   })
 },{hint:'上下拖动烧杯调整加热时间，红点标出此刻温度',detail:'拆解熔化装置'})

add(13,'P3.4','密闭升华管与冷凝片','固体如何在密闭玻璃管内从底部转移到冷端？',
 '在封闭模拟装置内，底部固体直接变为气态，蒸气在低温表面直接变为固态，分别叫作升华、凝华。以样品总质量和已经转移的比例作物质守恒记账。粒子位置和颜色是示意，比例由观察者指定，不计算反应速率。',
 '辨认紫色样品和上方的冷却片。|增加升华比例，观察蒸气和冷端的晶体。|保持已升华量不变，增大冷端捕集率，核对质量守恒。',
 [['mass','初始样品',100,500,20,300,'mg'],['evap','已升华比例',0,100,5,65,'%'],['catchRate','冷端捕集率',0,100,5,80,'%']],
 s=>[['剩余固体',fmt(s.mass*(1-s.evap/100)),'mg'],['管内蒸气',fmt(s.mass*s.evap*(100-s.catchRate)/10000),'mg'],['冷端结晶',fmt(s.mass*s.evap*s.catchRate/10000),'mg']],
 (k,s,t)=>{
   bench(k,5.715,3.633)
   const f=s.evap*.01,c=s.catchRate*.01
   k.lift('样品皿与固体','底部固体升华后，原有晶体逐渐减少。',[-1.37,.13,.24],()=>{
     thermalPlate(k,0,.523,0,1.39,'密闭样品管')
     for(let j=0;j<42*(1-f)*s.mass/500;j++){
       const r=.135*sqrt(j)
       k.box(r*sin(2.4*j),.875,r*cos(2.4*j),.206,.185,.178,'#513072',.032).rotation.y=j
     }
   })
   k.lift('密闭玻璃管','样品不流失，蒸气用紫色微粒示意。',[0,0,-1.46],()=>{
     pull(k,beaker(k,0,.768,0,1.26,3.021),'evap',5,0,100,33)
     for(let i=0;i<72*f*(1-c);i++){
       const r=sqrt((i*.23+.38)%1)
       k.ball(r*sin(i+t),1.05+((i*1.77+.43*t)%2.35),r*cos(i+t),.055,'#9752c3')
     }
   })
   k.lift('冷端和凝华晶体','冷却片吸收热量，蒸气直接变成附着的固体。',[1.528,.698,0],()=>{
     k.cyl(0,3.838,0,1.377,.173,navy)
     for(let j=0;j<7;j++)k.box((j-3)*.283,4.156,0,.083,.505,1.754,k.steel,.024)
     for(let j=0;j<51*f*c*s.mass/500;j++){
       const r=.148*sqrt(j),o=k.box(r*sin(2.4*j),3.633,r*cos(2.4*j),.127,.221,.126,'#744194',.011)
       o.rotation.z=sin(j)*.662
     }
   })
 },{animate:true,hint:'拖动玻璃管改变已升华比例，对照上、下两处晶体',detail:'拆解密闭管',pitch:17})

function spread(s){return sqrt(2*s.D*s.duration)}
function gauss(i,p){
 const a=((i+1)*.69331+p)%1,b=i*17.11+6.3*p
 return sqrt(-2*log(max(.00001,a)))*cos(b)
}
add(14,'P13.2','示踪粒子的扩散','把相同数量的示踪粒子集中在中央后，它们的分布会怎样变化？',
 '分子无规则运动导致扩散。模型取液体静止、示踪粒子互不影响的条件。沿任一坐标，均方位移为 2Dt。杯内散点按不同时间的分布示意，同一粒子的真实轨迹并非直线。D 为扩散系数。',
 '将时间设为零，观察粒子起点。|保持扩散系数不变，把时间增加至四倍。|固定时间，改变扩散系数，对比平均分散程度。',
 [['duration','扩散时间',0,600,5,200,'s'],['D','扩散系数',.5,3,.1,1.5,'μm²/s']],
 s=>[['单方向均方位移',fmt(2*s.D*s.duration),'μm²'],['单方向方均根位移',fmt(spread(s)),'μm']],
 (k,s)=>{
   const b=spread(s)*.0129
   bench(k,6.31,3.667)
   k.lift('透明观察池','以中央注入点为坐标原点。',[0,-.18,-1.227],()=>{
     pull(k,k.box(0,2.299,0,5.277,3.806,3.39,k.glass,.067),'duration',5,0,600,130,'x')
     for(const j of [-1,1])k.box(2.596*j,2.294,-1.648,.1,3.969,.135,k.steel)
     for(const j of [-1,1])k.box(0,2.31+1.883*j,-1.648,5.311,.076,.143,navy)
   })
   k.lift('示踪粒子','云团变宽，平均位置仍接近原点。',[0,.52,1.877],()=>{
     for(let i=0;i<(b===0?1:96);i++)k.ball(b*gauss(i,.39),2.211+b*gauss(i,.84),b*.68*gauss(i,.12),b===0?.133:.064,i%4?'#593fce':'#cb55c5')
   })
   k.lift('参考标尺','线段标记中央位置左右各一个方均根位移。',[0,-.046,.93],()=>{
     k.box(0,1.234,1.738,4.61,.092,.072,k.steel)
     for(let j=-10;j<=10;j++)k.box(.215*j,1.257,1.739,.015,j%5?.096:.18,.075,navy)
     if(!k.hidden)for(const i of [-1,1])k.rod([i*b,1.183,1.786],[i*b,1.529,1.786],.022,k.red)
   })
 },{also:['X3.1.1'],pitch:13,yaw:-18,hint:'左右拖动观察池取不同时间，观察紫色云团的扩散',detail:'分层看扩散',detailFrame:{span:10.6,height:7.31}})

const tempAt=(s)=>s.hot-(s.hot-s.cold)*s.ratio*.01
add(15,'P13.3','金属棒的稳态热传导','两根同样粗细的金属棒处于相同温差时，哪一根传热更快？',
 '同长同截面的铜棒和铝棒，两端分别保持恒定温度。忽略侧面散热，稳定后沿棒温度线性变化，传热功率为导热系数乘截面积乘温差除以棒长。导热系数分别取 400 和 230 W/(m·K)，棒长 0.30 m，截面积为 1 cm²。',
 '调整热端与冷端温度。|左右移动探头，比较同一位置的两根棒的温度。|把温差增加一倍，分别观察两种材料的传热功率。',
 [['hot','热端温度',40,95,5,80,'℃'],['cold','冷端温度',0,35,5,20,'℃'],['ratio','距热端比例',0,100,5,40,'%']],
 s=>[['测点温度',fmt(tempAt(s),1),'℃'],['铜棒传热功率',fmt(400*(s.hot-s.cold)/3000),'W'],['铝棒传热功率',fmt(230*(s.hot-s.cold)/3000),'W']],
 (k,s,t)=>{
   bench(k,8.75)
   for(const j of [-1,1])k.lift(j<0?'恒温热端':'恒温冷端',j<0?'热端持续向导体提供能量。':'冷端持续接收热量。',[1.03*j,0,0],()=>{
     const x=3.401*j
     k.box(x,1.816,0,1.121,2.95,1.524,j<0?warm:navy,.107)
     for(let i=0;i<6;i++)k.box(x,3.482,(i-2.5)*.249,.968,.39,.073,k.steel,.018)
     badge(k,x,2.832,.773,.833,.236,j<0?'热端':'冷端')
   })
   for(const j of [-1,1])k.lift(j<0?'铝棒':'铜棒','热量从高温端向低温端传递，小亮点只表示方向和相对强弱。',[0,j*.61,.616],()=>{
     const y=1.856+.597*j,c=j<0?k.steel:bronze
     k.cyl(0,y,0,.171,5.846,c,'x')
     for(const i of [-1,1])k.cyl(i*2.731,y,0,.233,.21,k.ink,'x')
     for(let i=0;i<6;i++)k.ball(-2.552+((.873*i+t*(j<0?.23:.4)*(s.hot-s.cold)*.033)%5.235),y+.055,.167,.043,'#ffbe56')
   })
   k.lift('双点测温夹','在相同位置比较两根棒的稳态温度。',[0,.17,1.639],()=>{
     const x=5.6*(s.ratio/100-.5)
     pull(k,k.box(x,1.869,.244,.229,1.789,.211,jade,.031),'ratio',5,0,100,18,'x')
     for(const i of [-1,1])k.ring(x,1.856+.597*i,0,.211,.057,jade,'x')
     k.box(x,3.016,.238,1.479,.601,.353,k.ink,.038)
     if(!k.hidden)badge(k,x,3.02,.422,1.294,.353,fmt(tempAt(s),1)+' °C','#62ecd4','#132b36')
   })
 },{hint:'沿棒左右拖动绿色测温夹，对照两端温度',detail:'拆解导热装置',animate:true})

// Heat transfer examples below deliberately show idealised, not household, equipment.
const compress=s=>s.T*Math.pow(s.ratio,.4)
add(16,'P13.3','绝热压缩与气体升温','快速压下活塞，外界对气体做的功去了哪里？',
 '以缓慢镜头观察一次近似绝热的压缩。定量双原子理想气体的比热比取 1.4。在可逆绝热极限下，末温为初温乘压缩比的 0.4 次方。没有热交换时，外界对气体做功等于气体内能增量。',
 '保持初温，压下顶部手柄。|比较气体体积、温度和内能。|在相同体积比下改变初温，再读末温。',
 [['ratio','初末体积比',1,5,.1,2.3,''],['T','初温',270,330,5,300,'K']],
 s=>[['末温',fmt(compress(s),1),'K'],['末体积占比',fmt(100/s.ratio,1),'%'],['每摩尔内能增加',fmt(2.5*8.314*(compress(s)-s.T)/1000),'kJ']],
 (k,s,t)=>{
   const h=2.633/s.ratio,y=.786+h,x=-.723
   bench(k,5.258,2.962)
   k.lift('隔热气缸','封闭空气，忽略壁面热量交换。',[-1.472,.05,-.324],()=>{
     k.cyl(x,.496,0,1.16,.341,navy);k.cyl(x,.697,0,1.08,.158,bronze)
     k.cyl(x,2.221,0,1.038,3.06,k.glass)
     for(let j=0;j<4;j++)k.ring(x,.932+j*.922,0,1.04,.026,k.steel,'y')
   })
   k.lift('气体微粒','点的运动速度反映温度变化趋势，未逐个模拟碰撞。',[0,.087,1.591],()=>{
     const T=compress(s),speed=sqrt(T/300)
     for(let i=0;i<38;i++){
       const b=t*speed*(1.07+i%3)
       k.ball(x+.86*sin(b+i*1.43)*sin(137*i),.821+(.5+.428*sin(b*1.84+i*2.17))*(h-.137),.832*cos(b+i*1.43)*sin(137*i),.058,T>400?warm:k.blue)
     }
   })
   k.lift('活塞与压杆','外力压缩气体，气体内能增大。',[0,.833,0],()=>{
     k.cyl(x,y+.08,0,1.01,.166,k.steel)
     k.ring(x,y+.084,0,.995,.039,k.ink,'y')
     k.cyl(x,y+.86,0,.128,1.459,k.steel)
     pull(k,k.cyl(x,y+1.583,0,.579,.205,jade),'ratio',.1,1,5,-1.665)
     if(s.ratio>1)k.arrow([x+.807,y+1.892,0],[x+.807,y+1.23,0],k.red,.038)
   })
   k.lift('气温指示器','用开尔文标度记录气体末温。',[1.021,.346,0],()=>{
     k.cyl(1.431,1.843,0,.11,3.018,navy)
     k.box(1.431,3.333,0,1.753,.844,.463,k.ink,.061)
     if(!k.hidden)badge(k,1.431,3.333,.244,1.53,.51,fmt(compress(s),1)+' K','#ffbd71','#192b40')
   })
 },{also:['X3.3.1','X3.3.2'],animate:true,center:[0,2.62,0],height:5.961,hint:'下拖绿色压杆加大压缩比，上拖压杆复原',detail:'拆解压缩筒'})

function dew(s){
 const g=log(s.rh/100)+17.62*s.air/(243.12+s.air)
 return 243.12*g/(17.62-g)
}
add(17,'P3.3','冷杯外壁的液化','杯子没有漏水，为什么外面仍然有小水珠？',
 '空气里的水蒸气遇冷液化。由空气温度和相对湿度估算露点，杯壁温度低于露点时可出现凝露。计算采用常温范围内的 Magnus 近似，外壁水滴数量和大小为示意。',
 '把杯壁温度调到室温，观察杯外。|逐渐下调杯壁温度，记录起雾附近的读数。|提高湿度后再做一次，比较露点。',
 [['cold','杯壁温度',1,35,1,9,'℃'],['air','空气温度',15,35,1,24,'℃'],['rh','相对湿度',30,95,5,65,'%']],
 s=>[['露点',fmt(dew(s),1),'℃'],['壁温减露点',fmt(s.cold-dew(s),1),'℃'],['凝露条件',s.cold<dew(s)?'满足':'未达到','']],
 (k,s)=>{
   const d=max(0,dew(s)-s.cold)
   bench(k,6.913,3.562)
   k.lift('杯体与外壁','壁温降低到露点以下，水蒸气在外表面凝结。',[-.875,.118,-.66],()=>{
     k.cyl(-1.16,1.911,0,1.283,3.101,k.glass)
     for(const y of [.385,3.411])k.ring(-1.16,y,0,1.283,.038,k.steel,'y')
   })
   k.lift('低温液体','调整液体温度改变杯壁温度，水滴来自周围空气。',[.453,.824,.54],()=>{
     pull(k,k.cyl(-1.16,1.527,0,1.211,2.302,water),'cold',1,1,35,12)
     thermometer(k,-1.166,1.109,.583,s.cold,0,40,2.716)
   })
   k.lift('外壁水滴与托盘','壁温越低于露点，图中附着的水滴越明显。',[0,-.105,1.418],()=>{
     k.cyl(-1.16,.349,0,1.531,.035,k.steel)
     for(let i=0;i<min(106,d*9);i++){
       const a=i*2.397,r=.028+(.038+.035*sin(i))*min(1,d/8)
       const bead=k.ball(-1.16+1.298*sin(a),.608+2.76*((i*.479)%1),1.298*cos(a),r,translucent('#388acc',.834))
       bead.scale.y=r*1.469
     }
   })
   k.lift('环境温湿度表','湿度越高，露点通常越接近气温。',[.965,0,-.34],()=>{
     k.box(1.979,1.651,0,1.993,2.634,.815,navy,.16)
     for(const [n,value] of [[1,s.air+' °C'],[0,s.rh+' % RH']])badge(k,1.98,1.573+n*.772,.422,1.533,.575,value,'#162e45','#c7f3e6')
     for(let i=-3;i<=3;i++)k.box(1.979+i*.182,.766,.408,.061,.301,.036,k.ink,.012)
   })
 },{also:['P3.5','X3.2.5'],hint:'上下拖动杯中液体改变壁温，逐渐接近露点',detail:'分开观察杯壁',pitch:14})

function stirring(s){return 2*s.m*9.8*s.h*s.n}
add(18,'P14.1','焦耳桨轮做功实验','让两侧砝码反复下降，绝热桶中的水能升温多少？',
 '两个相同砝码等速下降，绳索带动桨轮搅动 0.2 kg 的水。忽略轴承摩擦、容器吸热和散热，下降时重力势能减少量全部增加水的内能。每次提升复位不带动桨轮。水比热容取 4200 J/(kg·℃)。',
 '观察两侧砝码与桨轮的连动。|提高每侧质量，比较同一次数下的累计做功。|改变下降次数，对比 20 ℃ 起温下的总温升。',
 [['m','单侧质量',1,6,.5,3,'kg'],['h','每次下降',.5,1.5,.1,1,'m'],['n','累计次数',1,100,1,25,'次']],
 s=>[['累计做功',fmt(stirring(s)),'J'],['水的温升',fmt(stirring(s)/840,3),'℃'],['最终水温',fmt(20+stirring(s)/840,3),'℃']],
 (k,s,t)=>{
   const q=(t*.267)%1,f=q<.8?q/.8:1-(q-.8)/.2,theta=(Math.floor(t*.267)+min(1,q/.8))*s.h*tau*1.735
   bench(k,8.51,3.14)
   k.lift('绝热桶和水','绝热桶减小系统与外界的热交换。',[0,-.173,1.765],()=>{
     k.cyl(0,1.424,0,1.38,2.158,k.glass);k.cyl(0,1.259,0,1.343,1.759,water)
     for(const y of [.438,2.48])k.ring(0,y,0,1.357,.079,navy,'y')
     thermometer(k,.929,.719,.689,20+stirring(s)/840,20,45,2.311)
   })
   k.lift('桨轮和传动轴','桨叶带动水转动，黏滞阻力使机械能转化为内能。',[0,1.123,-.32],()=>{
     k.cyl(0,2.551,0,.069,3.791,k.steel)
     for(const d of [-1,1])k.box(0,1.121+.261*d,0,1.875,.367,.091,bronze,.031).rotation.y=theta+d*PI/4
     k.cyl(0,4.131,0,.19,.607,navy)
     for(const i of [-1,1])k.cyl(0,4.13+.315*i,0,.279,.058,k.steel)
   })
   for(const i of [-1,1])k.lift((i<0?'左':'右')+'侧砝码与滑轮','每侧砝码的重力势能减少 mgh，复位时桨轮停止。',[i*.865,0,0],()=>{
     const x=2.937*i,y=3.268-f*s.h*1.48,z=i*.21
     k.cyl(x,2.136,-.276,.089,3.556,k.steel)
     k.cyl(x,3.91,z,.224,.133,navy,'z');k.cyl(x,3.91,z,.062,.362,k.steel,'z')
     k.rod([0,4.147,z],[x,4.147,z],.023,bronze)
     k.rod([x+.221*i,3.91,z],[x+.221*i,y,z],.025,bronze)
     k.ring(x,3.91,z,.226,.021,bronze)
     pull(k,k.cyl(x+.221*i,y,z,.204+s.m*.023,.549,k.gold),'m',.5,1,6,2.5)
   })
 },{also:['P13.3','X3.3.1'],animate:true,center:[0,2.42,0],height:5.47,hint:'上下拖动砝码改变质量，观察下降及复位',detail:'拆解桨轮装置'})

const brown=s=>1.38e-23*s.T/(6*PI*.001*s.r*1e-6)*1e12
add(19,'X3.1.1','显微视野中的布朗运动','微粒越小，同一时间内运动的典型距离越大还是越小？',
 '布朗运动是由周围分子无规则碰撞引起的悬浮微粒运动。采用球形微粒在液体中的斯托克斯–爱因斯坦模型。液体黏度固定取 0.001 Pa·s，二维投影均方位移为 4Dt。轨迹是固定随机样本，方均根距离表示统计量。',
 '拖动观察时间，追踪一颗悬浮粒子的位置。|固定温度，对比不同半径下的位移。|比较单条折线终点和统计方均根距离的差异。',
 [['r','粒子半径',.4,2,.1,.8,'μm'],['T','温度',280,325,5,300,'K'],['dt','观察时间',1,60,1,28,'s']],
 s=>[['扩散系数',fmt(brown(s),3),'μm²/s'],['二维方均根距离',fmt(sqrt(4*brown(s)*s.dt),3),'μm']],
 (k,s)=>{
   const path=[[0,0]],D=brown(s)
   for(let i=0;i<s.dt;i++){
     const [x,y]=path[i],ang=sin(i*137.73+1.82)*234.239
     path.push([x+sqrt(4*D)*cos(ang),y+sqrt(4*D)*sin(ang)])
   }
   const [X,Y]=path.at(-1),a=.115
   bench(k,7.415,2.27)
   k.lift('载物台和悬液薄层','水中悬浮微粒是可观察物，液体分子没有直接画出。',[-.736,0,.372],()=>{
     k.cyl(-2.384,1.212,-.591,.151,1.738,k.steel)
     k.box(-2.384,1.37,0,2.021,.177,1.87,navy,.046)
     k.box(-2.384,1.52,0,1.87,.108,1.248,k.glass)
     k.cyl(-2.384,1.63,0,.479,.13,water)
   })
   k.lift('物镜与调焦旋钮','优化焦距后可以连续记录粒子在观察平面上的投影。',[-.219,.794,-.405],()=>{
     k.cyl(-2.384,2.785,0,.359,1.553,navy)
     k.cyl(-2.384,2.198,0,.378,.132,bronze)
     k.cyl(-2.384,3.727,0,.263,.483,k.ink)
     k.cyl(-2.384,2.875,-.439,.207,.318,k.steel,'z')
     for(let j=0;j<4;j++)k.ring(-2.384,3.61+j*.084,0,.263,.021,k.steel,'y')
   })
   k.lift('轨迹记录屏','折线连接等时间间隔的取样位置，橙色粒子为本次记录的终点。',[.917,.19,0],()=>{
     const x=1.131,y=2.408
     k.box(x,y,0,4.609,3.962,.317,navy,.13)
     pull(k,k.box(x,y,.163,4.322,3.687,.031,'#dcf4f9'),'dt',1,1,60,14,'x')
     for(let i=-3;i<=3;i++){
       k.line([[x-2.151,y+.504*i,.19],[x+2.151,y+.504*i,.19]],'#bddae6')
       k.line([[x+.504*i,y-1.811,.19],[x+.504*i,y+1.811,.19]],'#bddae6')
     }
     const points=path.map(([u,v])=>[x+u*a,y+v*a,.226])
     k.ball(x,y,.224,.055,jade);k.ball(x+X*a,y+Y*a,.239,.053+s.r*.047,warm)
     k.line(points,'#1665cb')
     k.rod([x-1.822,y-1.445,.221],[x-1.822+5*a,y-1.445,.221],.023,navy)
     badge(k,x-1.531,y-1.618,.203,.713,.186,'5 μm')
   })
 },{also:['P13.2'],hint:'沿屏幕横拖调节取样时长，比较折线与统计读数',detail:'拆解观察装置',pitch:7})

// For 0.005 mol with a 10 cm² piston, p is in kPa and V in mL.
const gasPressure=m=>100+9.8*m
const gasVolume=(T,p)=>41.57*T/p
function gasBoard(k,s,p,V){
 const pv=s.graph===1,x=2.046,y=2.788,w=3.639,h=3.326
 const X=v=>.16+.76*(pv?(v-40)/160:v/500)
 const Y=v=>.82-.53*(pv?(v-40)/120:v/200)
 const u=X(pv?V:s.T),v=Y(pv?p:V)
 const frame=k.box(x,y,-.35,w+.18,h+.18,.163,navy,.058)
 // Cache one chart per fixed condition. Only the marker moves along a curve.
 const face=k.plate(x,y,-.256,w,h,(c,W,H)=>{
   const stroke=(pts,color,width)=>{
     c.beginPath()
     pts.forEach(([a,b],i)=>i?c.lineTo(a*W,b*H):c.moveTo(a*W,b*H))
     c.strokeStyle=color;c.lineWidth=width*H;c.stroke()
   }
   c.fillStyle='#f9fcff';c.fillRect(0,0,W,H)
   title(c,W*.5,H*.082,pv?'p–V  等温变化':'V–T  等压变化',H*.075)
   const fixed=pv?'固定 T = '+s.T+' K':'固定 p = '+fmt(p,1)+' kPa'
   title(c,W*.5,H*.175,k.hidden?'先预测曲线，再显示结果':fixed+'   ·   '+(pv?'pV 不变':'V/T 不变'),H*.052,jade)
   const xs=pv?[40,80,120,160,200]:[0,100,200,300,400,500]
   const ys=pv?[40,80,120,160]:[0,50,100,150,200]
   for(const n of xs){
     stroke([[X(n),.29],[X(n),.82]],'#d2dfed',.002)
     title(c,X(n)*W,H*.87,n,H*.044)
   }
   for(const n of ys){
     stroke([[.16,Y(n)],[.92,Y(n)]],'#d2dfed',.002)
     title(c,W*.13,Y(n)*H,n,H*.044,navy,500,'right')
   }
   stroke([[.16,.29],[.16,.82],[.92,.82]],'#57738c',.004)
   title(c,W*.165,H*.233,pv?'p / kPa':'V / mL',H*.049)
   title(c,W*.77,H*.95,pv?'V / mL':'T / K',H*.05)
   if(k.hidden)return
   // A dashed extension shows the theoretical relation beyond the controls.
   const curve=(a,b)=>samples(81,i=>{
     const z=a+(b-a)*i/80
     return [X(z),Y(pv?41.57*s.T/z:gasVolume(z,p))]
   })
   c.setLineDash([H*.018,H*.013])
   stroke(pv?curve(gasVolume(s.T,160),200):curve(0,500),'#82add4',.006)
   c.setLineDash([])
   stroke(pv?curve(gasVolume(s.T,gasPressure(4)),gasVolume(s.T,gasPressure(.5))):curve(200,460),'#126bc5',.011)
 },'th.gas.'+[pv,k.hidden?'hidden':pv?s.T:p])
 if(!k.hidden)k.ball(x+w*(u-.5),y+h*(.5-v),-.243,.072,'#e95221')
 const switchGraph=(state,dx,dy,click)=>click?{graph:state.graph===1?0:1}:null
 for(const o of [frame,face])k.hot(o,switchGraph,'pointer')
}
add(20,'X3.2.3','恒压气体的体积与温度','配重不变时加热，或温度不变时加配重，体积各怎样变化？',
 '密封 0.005 mol 理想气体，活塞截面积 10 cm²，大气压 100 kPa。忽略摩擦，取平衡状态，由 pV = nRT 计算体积。V–T 图固定配重，即保持压强不变，V 与热力学温度 T 成正比。p–V 图固定温度，改变配重，p 与 V 成反比。改变固定量时会换一条曲线。实线是可调范围，虚线是理论延伸，橙点表示当前状态。',
 '在 V–T 图中固定配重，上下拖动气缸改变温度，观察活塞和橙点。|点击记录板切换至 p–V 图，保持温度不变，增减砝码。|比较两次等温读数的 pV，再调温观察等温线移动。',
 [['T','热力学温度',200,460,10,320,'K'],['m','活塞及砝码',.5,4,.5,2,'kg']],
 s=>{const p=gasPressure(s.m),V=gasVolume(s.T,p);return [['气体压强',fmt(p,1),'kPa'],['气体体积',fmt(V,1),'mL'],['体积温度比',fmt(V/s.T,4),'mL/K'],['压强与体积之积',fmt(p*V,1),'kPa·mL']]},
 (k,s)=>{
   const x=-2.132,r=1.032,p=gasPressure(s.m),V=gasVolume(s.T,p),y=.624+V*.015
   bench(k,8.335)
   k.lift('刻度气缸和加热丝','改变温度时，活塞可以沿筒壁自由移动。',[-.817,.073,-.622],()=>{
     k.cyl(x,.494,0,r+.166,.304,navy)
     pull(k,beaker(k,x,.625,0,r,3.233),'T',10,200,460,80)
     k.tube(samples(126,i=>[x+1.127*cos(.367*i),.749+i*.023,1.127*sin(.367*i)]),.028,bronze)
   })
   k.lift('密闭气体','粒子数固定。加热使气体体积增大、密度减小。',[.916,-.051,1.079],()=>{
     k.cyl(x,(y+.624)/2,0,.975,y-.624,translucent('#7eb6ee',.18))
     for(let i=0;i<26;i++)k.ball(x+.765*sin(i*36),.677+(y-.759)*((i*.617)%1),.734*cos(i*36),.046,k.blue)
   })
   k.lift('活塞和砝码','气体对活塞的压力平衡外部大气压力和总重力。',[0,.924,.466],()=>{
     k.cyl(x,y+.077,0,1.014,.149,k.steel);k.ring(x,y+.074,0,1.009,.024,navy,'y')
     k.cyl(x,y+.721,0,.092,1.201,k.steel)
     k.cyl(x,y+1.293,0,.777,.091,navy)
     for(let j=0;j<s.m*2;j++)pull(k,k.cyl(x,y+1.378+j*.073,0,.671,.068,k.gold),'m',.5,.5,4,1.5)
   })
   k.lift('体积与温度记录板','V–T 图固定配重，斜率为 nR/p。p–V 图固定温度，双曲线上各点的 pV 相同。',[.724,.148,0],()=>{
     k.box(2.046,.757,-.38,.148,.856,.143,jade,.018)
     gasBoard(k,s,p,V)
   })
 },{also:['X3.2.2'],choices:[['graph','记录板',[[0,'V–T 等压'],[1,'p–V 等温']],0]],center:[0,2.62,0],height:5.986,hint:'点击记录板切换图像，上下拖动气缸调温或拖动砝码调压',detail:'拆解恒压装置',detailFrame:{height:7.51,span:11.424}})
export default list
