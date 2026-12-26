import {foot,fmt,white,tau,step,translucent,badge,title} from './rig-wave-kit.js'

const navy={color:'#224567',metalness:.45,roughness:.32}
const jade={color:'#128379',metalness:.32,roughness:.28}
const brass={color:'#c18035',metalness:.77,roughness:.23}
const dark='#23364c', orange='#ce512b'
const water=translucent('#1488e7',.53)
function register(list,icon='Thermometer'){
 return (index,lesson,name,question,principle,steps,ranges,read,draw,extra={})=>{
   list.push({id:'KT'+String(index).padStart(2,'0'),lesson,title:name,icon,question,principle,
     steps:steps.split('|'),ranges,read,draw,center:[0,2.441,0],height:5.65,span:9.645,pitch:12,yaw:-14,
     detailFrame:{span:12.43,height:7.34},...extra})
 }
}
function drag(k,o,key,scale,min,max,d,axis='y'){
 k.hot(o,(s,dx,dy)=>({[key]:min+step(s[key]-min+(axis==='y'?dy:dx)*scale,d,0,max-min)}),axis==='y'?'ns-resize':'ew-resize')
 return o
}
function base(k,w=8.395,d=2.51){
 k.lift('调平底座','支脚保证仪器稳定，底板用于固定各部件。',[0,-.395,-.168],()=>{
   foot(k,0,0,w,d,.265)
   k.box(0,.296,0,w,.122,d,navy,.049)
   k.box(0,.36,0,w-.116,.026,d-.144,white,.013)
   for(const i of [-1,1])for(const j of [-1,1]){
     const x=i*(w*.5-.173), z=j*(d*.5-.146)
     k.cyl(x,.375,z,.055,.051,k.steel)
     k.box(x,.402,z,.062,.006,.013,k.ink)
   }
 })
}
function vessel(k,x,y,z,r,h,depth,liquid=water,n=15){
 const o=k.cyl(x,y+.5*h,z,r,h,k.glass)
 for(const Y of [y,y+h])k.ring(x,Y,z,r,.031,k.steel,'y')
 if(depth>0){
   k.cyl(x,y+.5*depth,z,r-.027,depth,liquid)
   k.ring(x,y+depth,z,r-.038,.018,liquid,'y')
 }
 for(let i=1;i<n;i++)k.box(x+r*.24,y+i*h/n,z+r*.989,i%5?.104:.21,.017,.017,navy)
 return o
}
function probe(k,x,y,z,f,h=2.32){
 k.box(x+.061,y+.5*h,z,.267,h+.128,.113,white,.033)
 k.cyl(x,y+.5*h,z+.081,.037,h+.077,k.glass)
 k.ball(x,y,z+.081,.074,k.red)
 k.cyl(x,y+.5*h*f,z+.081,.021,Math.max(.002,h*f),k.red)
 for(let j=0;j<=20;j++)k.box(x+.127,y+j*h/20,z+.071,j%5?.063:.118,.015,.018,navy)
}
function lcd(k,x,y,z,w,text){
 k.box(x,y,z,w+.164,.608,.217,navy,.074)
 k.box(x,y,z+.117,w+.051,.469,.049,dark,.016)
 if(!k.hidden)badge(k,x,y,z+.146,w,.413,text,'#74f9d2','#132a3d')
}
function bolt(k,x,y,z,r=.076){
 k.cyl(x,y,z,r,.081,k.steel,'z')
 k.box(x,y,z+.045,r*1.43,.024,.012,navy).rotation.z=.715
}
const list=[],add=register(list,'Move3d')
export default list

const {PI,min,max,abs,cos,sin,sqrt}=Math
const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const cord='#a36733'
const cyan=translucent('#54b2f3',.288)
const lit={color:'#ffc969',emissive:'#ff8b2d'}
const click=(k,o,key)=>k.hot(o,(s,x,y,c)=>c?{[key]:1-s[key]}:null,'pointer')

add(1,'P1.3','双车同步测速与路程图','两车同时从零点出发，怎样从路程图上看出哪辆车速度大？',
 '两辆小车沿直轨向右匀速行驶，超声测距探头根据声波往返时间计算距离，扣除初始距离得到行驶路程。两条路程图共用时间轴，斜率为速度，水平线表示静止。取空气中声速 340 m/s，回波延迟按与初始值的差计算。',
 '将时间调至零，找到两车的起点。|沿轨道拖动小车，观察同一时刻的两个路程点。|把一辆车的速度调至零，再交换两辆车的速度。',
 [['t','记录时间',0,10,.1,6,'s'],['vA','蓝车速度',0,.6,.05,.45,'m/s'],['vB','橙车速度',0,.6,.05,.25,'m/s']],
 s=>[['蓝车路程',fmt(s.t*s.vA,3),'m'],['橙车路程',fmt(s.t*s.vB,3),'m'],['蓝车回波延迟增量',fmt(2000*s.t*s.vA/340,2),'ms'],['橙车回波延迟增量',fmt(2000*s.t*s.vB/340,2),'ms']],
 (k,s)=>{
   base(k,9.113,4.044)
   k.lift('等长双轨与零点标记','两条轨道平行，零点到终点的实际距离均为 6 m。',[0,-.122,.657],()=>{
     for(const z of [.061,1.429]){
       k.box(0,.519,z,8.321,.246,.946,navy,.043)
       for(const i of [-1,1])k.box(0,.683,z+.323*i,8.243,.087,.127,k.steel)
       for(let j=0;j<=12;j++)k.box(-3.108+.55*j,.667,z,.026,.048,j%2?.244:.502,j%2?white:brass)
     }
   })
   for(const [i,z,key,color] of [[0,.061,'vA',k.blue],[1,1.429,'vB',orange]]){
     const v=s[key],x=-3.108+s.t*v*1.1
     k.lift(i?'橙色小车':'蓝色小车','车轮转角与路程成正比，拖动车身可让两车同步回到任一采样时刻。',[i?.917:-.917,.593,z*.627],()=>{
       for(const j of [-1,1])for(const side of [-1,1]){
         const X=x+.26*j,Z=z+side*.318
         k.cyl(X,.869,Z,.149,.134,dark,'z')
         k.cyl(X,.869,Z+side*.071,.098,.025,k.steel,'z')
         k.ball(X+.066*cos(v*s.t*7.383),.869-.066*sin(v*s.t*7.383),Z+side*.083,.026,color)
       }
       drag(k,k.box(x,1.033,z,.858,.215,.641,color,.065),'t',1/(1.1*max(.15,v)),0,10,.1,'x')
       k.box(x-.371,1.129,z,.067,.37,.621,white,.019)
       k.box(x+.127,1.191,z,.367,.153,.533,color,.052)
     })
   }
   k.lift('双通道超声测距探头','发射和接收在同一侧，距离等于声速乘往返时间的一半。',[-.789,.157,.298],()=>{
     for(const [z,v] of [[.061,s.vA],[1.429,s.vB]]){
       k.box(-4.036,.963,z,.251,.628,.748,jade,.036)
       for(const i of [-1,1]){
         k.cyl(-3.868,1.154,z+.162*i,.125,.153,k.steel,'x')
         k.cyl(-3.784,1.154,z+.162*i,.097,.032,dark,'x')
       }
       k.line([[-3.787,1.157,z],[-3.512+s.t*v*1.1,1.157,z]],'#178ecf',.072)
     }
   })
   k.lift('路程与时间记录屏','蓝点与橙点对应同一记录时间。若两车速度相同，图线和两点会重合。',[.256,.833,-.883],()=>{
     for(const i of [-1,1])k.cyl(i*2.348,1.242,-1.33,.074,1.748,k.steel)
     k.box(0,3.194,-1.175,7.432,2.916,.249,navy,.098)
     const X=t=>.086+.086*t,Y=d=>.823-.104*d,w=7.196,h=2.679
     const screen=k.plate(0,3.194,-1.037,w,h,(c,W,H)=>{
       c.fillStyle='#f4faff';c.fillRect(0,0,W,H)
       title(c,.122*W,.087*H,'路程 / m',.071*H);title(c,.89*W,.087*H,'时间 / s',.071*H)
       for(let j=0;j<=6;j++){
         c.fillStyle='#c7d9e9';c.fillRect(X(0)*W,Y(j)*H,.86*W,2)
         title(c,.049*W,Y(j)*H,j,.062*H)
       }
       for(let j=0;j<=10;j++){
         c.fillStyle='#c7d9e9';c.fillRect(X(j)*W,Y(6)*H,2,.624*H)
         title(c,X(j)*W,.918*H,j,.069*H)
       }
       if(!k.hidden)for(const [v,color] of [[s.vA,'#1064be'],[s.vB,orange]]){
         c.beginPath();c.moveTo(X(0)*W,Y(0)*H);c.lineTo(X(10)*W,Y(v*10)*H)
         c.lineWidth=.013*H;c.strokeStyle=color;c.stroke()
       }
     },'KT01.'+[s.vA,s.vB,k.hidden])
     drag(k,screen,'t',1/(.086*w),0,10,.1,'x')
     if(!k.hidden){
       const x=(X(s.t)-.5)*w
       k.box(x,3.161,-1.012,.019,h*.631,.009,k.steel)
       for(const [v,color] of [[s.vA,k.blue],[s.vB,orange]])k.ball(x,3.194+(.5-Y(v*s.t))*h,-.993,.081,color)
     }
   })
 },{hint:'沿屏幕横拖或拖动车身，两条路程曲线同步取样',detail:'拆解测速记录台',pitch:16,yaw:-8,height:6.125,span:10.781,detailFrame:{height:8.158,span:13.18}})

const sum=s=>s.a+s.sign*s.b
const sgn=x=>x>0?'向右':x<0?'向左':'无方向'
add(2,'P8.4','同线拉力的等效替代仪','方向相反的两根绳改变拉力时，用一个多大的力能产生同样的形变？',
 '滑块两侧各有一根劲度系数为 50 N/m 的预拉伸弹簧，初态拉力相互平衡。取向右为正，两根绳的合力等于有符号拉力之和。静止时两弹簧合回复力大小为 100 N/m 乘偏移量。单绳替代后滑块的平衡位置不变。读数只合成两根绳的拉力。',
 '分别试同向与反向拉动。|切换到单力替代，比较指针位置。|把第二根绳改为向左，调节两拉力相等，判断两绳合力。',
 [['a','右向拉力',1,10,.5,7,'N'],['b','第二拉力大小',1,10,.5,4,'N']],
 s=>[['两绳合力大小',abs(sum(s)),'N'],['方向',sgn(sum(s)),''],['滑块偏移',sum(s),'cm']],
 (k,s)=>{
   const x=.105*sum(s),Y=1.929
   base(k,9.211)
   k.lift('导轨与中心零线','水平导轨限制滑块只沿左右方向移动。',[0,-.111,-.54],()=>{
     k.cyl(0,Y,0,.119,8.226,k.steel,'x')
     for(const i of [-1,1]){
       k.box(i*4.038,1.381,0,.285,2.039,.641,navy,.076)
       bolt(k,i*4.038,Y,.339)
     }
     k.box(0,1.029,.469,7.791,.446,.141,white,.025)
     for(let j=-30;j<=30;j++){
       k.box(j*.105,1.175,.549,.015,j%5?.082:.166,.021,j===0?orange:navy)
       if(j%10===0)badge(k,j*.105,.949,.552,.433,.198,String(j))
     }
     badge(k,3.605,1.055,.561,.401,.236,'cm')
   })
   for(const i of [-1,1])k.lift(i<0?'左预拉弹簧':'右预拉弹簧','滑块移开零点时，一侧弹簧伸长，另一侧缩短。',[i*.74,.465,.385],()=>{
     const u=x+i*.41
     k.tube(samples(180,t=>[u+(4*i-u)*t,Y+.235*cos(t*15*tau),.235*sin(t*15*tau)]),.032,brass)
     k.cyl(u,Y,0,.255,.068,k.steel,'x')
   })
   k.lift('滑块与读数指针','看指针与零刻度的相对位置，单绳产生相同效果。',[.173,.491,1.236],()=>{
     const block=k.box(x,Y,0,.747,.748,.687,jade,.097)
     click(k,block,'single')
     k.rod([x,Y,.348],[x,1.258,.588],.035,orange)
     k.box(x,2.904,-.116,.126,1.756,.163,k.steel)
   })
   k.lift('拉绳与测力手柄','为看清箭头，把作用于同一直线的力平行移开显示。',[.347,.771,-.415],()=>{
     const forces=s.single?[[sum(s),3.156,jade,'a']]:[[s.a,3.72,k.blue,'a'],[s.b*s.sign,2.883,orange,'b']]
     for(const [F,y,c,key] of forces){
       k.cyl(x,y,0,.118,.263,c,'z')
       if(F){
         const d=Math.sign(F),X=x+d*(.303+abs(F)*(s.single?.079:.137))
         k.rod([x,y,.106],[X,y,.106],.023,cord)
         const o=k.cyl(X,y,.106,.061,.379,c)
         if(!s.single)drag(k,o,key,5*d,1,10,.5,'x')
         k.arrow([x,y+.262,.132],[x+d*.113*abs(F),y+.262,.132],c,.034)
       }
     }
     badge(k,0,4.376,-.034,2.391,.325,s.single?'单力替代':'两绳共同作用')
   })
 },{choices:[['sign','第二拉力',[[1,'向右'],[-1,'向左']],-1],['single','施力方式',[[0,'两绳'],[1,'单力替代']],0]],also:['P8.2'],hint:'点击绿色滑块切换单力替代，横拖两只手柄改变拉力',detail:'拆解二力合成仪',pitch:7,yaw:6})

function displacement(s){
 const m=s.rho*s.V,catchMass=s.rho*max(0,s.V-s.missing)
 return {m,catchMass,F:m*.0098}
}
add(3,'P10.2','溢水杯与排液称重校验','溢水杯一开始少装了一些水，测力计示数差还是接水杯增重偏小？',
 '将重 3 N、体积 120 cm³ 的金属块缓慢浸入液体，保持悬空。测力计示数差为浮力。接液杯已去皮，收集的液体质量乘重力加速度得到收集液重。溢水口以下有空余容积时，排开的液体会先填满空余部分，收集液重可能小于浮力。',
 '先使溢水杯恰好装满，从零开始增大浸入体积。|比较测力计示数差与收集液重。|将初始缺液量设为 20 mL，重复同样实验。',
 [['V','浸入体积',0,120,5,90,'cm³'],['missing','初始缺液量',0,60,5,0,'mL'],['rho','液体密度',.8,1.3,.05,1,'g/cm³']],
 s=>{const {F,catchMass}=displacement(s);return [['测力计拉力',fmt(3-F,3),'N'],['示数差',fmt(F,3),'N'],['收集液重',fmt(.0098*catchMass,3),'N'],['两者之差',fmt(F-.0098*catchMass,3),'N']]},
 (k,s)=>{
   const {F,catchMass}=displacement(s),x=-1.949,Y=2.743-max(0,s.missing-s.V)*.011*(.597/1.426)**2,y=Y-s.V*.011+.66
   base(k,8.544,3.462)
   k.lift('溢水杯与导流嘴','初始水面应与溢水口相平，缺液会使收集体积偏小。',[-1.076,-.132,-.625],()=>{
     drag(k,vessel(k,x,.411,0,1.453,2.55,Y-.411,cyan,12),'missing',-31,0,60,5)
     k.tube([[x+1.383,2.837,0],[.456,2.717,0],[1.719,2.568,0],[2.161,2.455,0],[2.29,2.223,0]],.094,k.steel)
     k.cyl(2.29,2.222,0,.124,.127,brass)
     if(catchMass>0)k.ball(2.29,2.089,0,.046,k.blue).scale.y=.077
     k.box(x,2.743,1.461,.614,.032,.031,orange)
     badge(k,x-.803,2.741,1.423,.889,.229,'溢水线')
   })
   k.lift('金属块和悬线','浸入部分的体积就是排开液体的体积。',[-.671,.216,1.071],()=>{
     drag(k,k.cyl(x,y,0,.597,1.321,brass),'V',-91,0,120,5)
     for(let i=-2;i<=2;i++)k.ring(x,y+i*.22,0,.598,.013,navy,'y')
     k.cyl(x,(y+.661+4.252)/2,0,.023,4.252-y-.661,dark)
   })
   k.lift('拉力传感器','物重减去拉力读数即为浮力。',[0,.69,-.594],()=>{
     k.cyl(-3.705,2.552,0,.097,4.389,k.steel)
     k.box(-2.776,4.615,0,2.166,.196,.349,jade,.043)
     k.box(x,4.528,0,1.979,.696,.642,jade,.081)
     lcd(k,x,4.528,.365,1.61,fmt(3-F,3)+' N')
   })
   k.lift('接液杯和电子秤','空杯质量已扣除，电子秤直接显示收集液体的质量。',[1.072,.066,.458],()=>{
     k.box(2.294,.771,0,2.754,.782,2.203,jade,.089)
     k.cyl(2.294,1.19,0,1.068,.107,k.steel)
     vessel(k,2.294,1.254,0,.883,.835,max(0,s.V-s.missing)*.0061)
     lcd(k,2.294,.776,1.129,1.842,fmt(catchMass,1)+' g')
   })
 },{also:['P10.1'],icon:'GlassWater',hint:'上下拖动金属块改变排液体积，拖杯壁改变初始缺液量',detail:'拆解溢水称量装置',center:[0,2.567,0],height:5.991})


const parallel=s=>s.force*cos(s.angle*PI/180)
add(4,'P11.1','可转向拉力的做功演示台','箱子水平向右移动，绳子竖直向上拉时，这个拉力做了多少功？',
 '只计算红色箭头表示的恒定拉力做的功。沿运动方向的分力等于力的大小乘夹角的余弦，功为这个分力乘水平位移。同向做正功，垂直时不做功，反向时做负功。导轨上的驱动机构维持箱子向右移动，不把其他力的功计入拉力功。',
 '让位移为零，观察有力时是否做功。|保持位移，依次将拉力转至 0°、90° 和 180°。|比较同样大小的拉力在 60° 和 120° 时所做的功。',
 [['angle','拉力与位移夹角',0,180,5,60,'°'],['force','拉力大小',5,30,1,20,'N'],['distance','水平位移',0,4,.1,2,'m']],
 s=>[['沿位移分力',fmt(parallel(s)),'N'],['拉力做功',fmt(s.distance*parallel(s)),'J'],['判断',s.angle===90||!s.distance?'不做功':s.angle<90?'正功':'负功','']],
 (k,s)=>{
   const x=-2.049+1.075*s.distance,a=s.angle*PI/180,y=1.926,r=1.212+s.force*.031
   const P=(d,z=.357)=>[x+d*cos(a),y+d*sin(a),z]
   base(k,9.126,2.783)
   k.lift('水平驱动导轨','箱子沿轨道从左向右移动，以左侧橙色刻线为零点。',[0,-.157,-.865],()=>{
     k.box(0,.684,0,8.541,.585,1.498,navy,.096)
     for(const i of [-1,1])k.cyl(0,1.002,i*.53,.094,8.351,k.steel,'x')
     for(let i=0;i<=20;i++){
       const u=-2.049+i*.215
       k.box(u,.866,.767,.022,i%5?.124:.2,.027,i?white:orange)
       if(i%5===0)badge(k,u,.598,.759,.363,.206,String(i/5))
     }
     badge(k,2.787,.64,.766,.37,.225,'m')
   })
   k.lift('移动箱和挂钩','挂钩随箱子一起移动，水平位移可独立指定。',[0,.117,1.022],()=>{
     drag(k,k.box(x,1.422,0,1.103,.701,1.237,jade,.074),'distance',1/1.075,0,4,.1,'x')
     for(const j of [-1,1])k.box(x+j*.407,1.451,.623,.076,.547,.034,brass)
     k.cyl(x,1.829,.157,.071,.229,k.steel)
     k.ring(x,y,.154,.12,.031,brass)
     if(s.distance>0)k.arrow([-2.049,1.174,1.046],[x,1.174,1.046],k.blue,.036)
   })
   k.lift('半圆量角盘','零度沿位移方向，正上方为 90°，正左方为 180°。',[.203,.757,-.685],()=>{
     k.tube(samples(54,q=>[x+1.737*cos(PI*q),y+1.737*sin(PI*q),-.096]),.053,k.steel)
     for(let i=0;i<=18;i++){
       const b=i*PI/18,d=i%3?1.621:1.521
       k.rod([x+1.73*cos(b),y+1.73*sin(b),-.025],[x+d*cos(b),y+d*sin(b),-.025],.014,navy)
     }
     badge(k,x,y+1.986,-.116,1.177,.334,s.angle+'°')
   })
   k.lift('可调拉绳和水平分力','红色箭头代表拉力，金色箭头表示它沿水平位移方向的分量。',[.571,.359,.929],()=>{
     k.rod([x,y,.164],P(r,.164),.029,cord)
     drag(k,k.cyl(...P(r,.199),.105,.352,navy,'z'),'angle',-48,0,180,5,'x')
     const A=P(.067*s.force,.567),B=[A[0],y,.567]
     k.arrow([x,y,.567],A,k.red,.048)
     if(s.angle!==90&&s.angle!==0&&s.angle!==180){
       k.arrow([x,y,.567],B,brass,.029)
       k.line([A,B],'#3b6f86',.079)
     }
   })
 },{also:['B2.8.1'],pitch:8,yaw:-8,hint:'横拖箱子改变位移，拖动绳端圆柄改变方向',detail:'拆解做功演示台'})

const rooms=[['living','客厅',450],['kitchen','厨房',1800],['study','书房',240]]
const load=s=>rooms.reduce((total,[key,,p])=>total+s[key]*p,0)
add(5,'P19.3','住宅分区用电规划沙盘','家庭设备同时工作时，怎样判断设定的用电预算是否足够？',
 '三间房的用电需求分别为客厅 450 W、厨房 1800 W、书房 240 W。各区并联，开关独立。按设备功率相加估算同时负荷，耗电量取同时负荷乘使用时间。预算是练习用的规划目标，不表示真实线路的安全容量。本沙盘只作虚拟需求分析。',
 '逐个点击各房间的开关，核对用电需求。|让三个房间同时工作，比较总功率与预算。|调整同时开启的设备组合和使用时间，对比耗电量。',
 [['budget','同时用电预算',1500,3000,50,2200,'W'],['hours','共同使用时间',.5,5,.5,2,'h']],
 s=>[['同时负荷',load(s),'W'],['预算余量',s.budget-load(s),'W'],['耗电量',fmt(load(s)*s.hours/1000,3),'kWh'],['计划',load(s)>s.budget?'超过预算':'预算以内','']],
 (k,s)=>{
   base(k,9.288,4.572)
   k.lift('住宅剖面和分区','房间的分隔用来记录用电需求，各房间可以分别开关。',[0,-.287,-.631],()=>{
     k.box(0,.456,0,8.822,.144,3.991,'#dbc6ab',.047)
     k.box(0,1.626,-1.931,8.786,2.271,.128,white)
     for(const x of [-4.317,-1.438,1.438,4.317])k.box(x,1.272,-.384,.137,1.593,3.174,white)
     for(const x of [-2.879,0,2.879])k.box(x,1.971,-1.849,2.169,1.139,.077,'#9ecbe3')
   })
   rooms.forEach(([key,name,p],i)=>{
     const x=(i-1)*2.879,on=s[key]
     k.lift(name+'用电区',name+'按 '+p+' W 计，点击前方控制键改变这一房间的使用状态。',[(i-1)*.81,.768,1.031],()=>{
       if(i===0){
         k.box(x,.836,-.804,2.073,.677,1.078,navy,.165)
         k.box(x,1.313,-1.238,2.073,.983,.279,jade,.124)
         for(const d of [-1,1])k.box(x+.538*d,1.196,-.733,.927,.142,.794,'#87bdc0',.063)
         k.box(x,.814,.516,1.603,.086,.727,brass,.042)
         for(const d of [-1,1])k.cyl(x+d*.611,.686,.516,.048,.343,navy)
       }else if(i===1){
         k.box(x,.939,-.828,2.445,.845,1.352,jade,.051)
         k.box(x,1.383,-.828,2.499,.108,1.402,white,.034)
         for(const d of [-1,1])k.ring(x+d*.539,1.47,-.782,.373,.061,on?lit:k.ink,'y')
         k.cyl(x-.539,1.659,-.782,.352,.34,k.steel)
         k.cyl(x-.539,1.832,-.782,.396,.061,navy)
         k.box(x,.977,-.138,1.515,.415,.034,navy)
       }else{
         k.box(x,1.18,-.642,2.199,.126,1.379,brass,.038)
         for(const d of [-1,1])k.box(x+d*.923,.831,-.658,.083,.61,1.26,navy)
         k.cyl(x,1.424,-.759,.063,.475,k.steel)
         k.box(x,1.863,-.759,1.571,.858,.12,navy,.061)
         k.box(x,1.863,-.691,1.426,.727,.026,on?'#79dff4':dark,.023)
         k.box(x,1.272,-.138,1.071,.067,.273,k.steel,.018)
       }
       k.rod([x,2.644,-1.937],[x,2.644,.242],.041,navy)
       k.cyl(x,2.566,.242,.271,.149,brass)
       k.ball(x,2.452,.242,.166,on?lit:white)
       click(k,k.box(x,.764,1.549,2.109,.489,.446,on?jade:navy,.09),key)
       click(k,badge(k,x,.772,1.778,1.951,.3,name+' '+(on?p:0)+' W',white,on?'#12645e':'#324e65'),key)
     })
   })
   k.lift('总负荷与预算表','总负荷由已开启的房间共同决定。橙灯提示计划负荷超过预算。',[.247,.958,-.596],()=>{
     for(const i of [-1,1])k.cyl(i*1.441,3.108,-1.918,.061,.867,k.steel)
     k.box(0,3.68,-1.764,4.07,.935,.376,navy,.051)
     lcd(k,0,3.677,-1.497,3.038,load(s)+' / '+s.budget+' W')
     if(!k.hidden)k.ball(1.781,3.694,-1.535,.114,load(s)>s.budget?lit:jade)
   })
 },{icon:'Zap',also:['P19.2','P22.3'],choices:rooms.map(([key,n],i)=>[key,n,[[0,'关'],[1,'开']],i===2?0:1]),pitch:26,yaw:-13,span:10.886,height:6.754,detailFrame:{height:8.192,span:13.46},detail:'拆解分区用电沙盘',hint:'点按三个房间前方的开关，比较同时负荷和预算'})

// The accounting interval is one hour. Store energy at the battery terminals
// before deducting the discharge loss, so every energy flow has one sign.
function storage(s){
 const extra=s.pv-s.demand,charge=min(max(0,extra)*.9,30-s.start)
 const draw=min(max(0,-extra)/.9,s.start),end=s.start+charge-draw
 const imported=max(0,-extra-.9*draw),exported=max(0,extra-charge/.9)
 return {end,imported,exported,loss:charge/9+draw*.1,extra}
}
add(6,'B3.12.4','储能微电网的供需平衡','同样一小时的光伏发电，为什么有时需要向电网购电，有时可以向电网送电？',
 '模拟一个小时的能量流动，光伏优先供给负载。电池容量 30 kWh，充电和放电效率各 90%，不计功率上限。余电先充电再上网，缺电先放电再购电。发电量和购入量之和等于用电量、上网量、储能增量与损耗之和。',
 '让光伏发电量恰好满足需求。|减小发电量，观察电池和外部电网的供能次序。|减小用电需求，比较满电前后的上网量。',
 [['pv','光伏发电量',0,50,1,28,'kWh'],['demand','本小时用电',5,45,1,18,'kWh'],['start','初始储能',0,30,1,15,'kWh']],
 s=>{const a=storage(s);return [['期末储能',fmt(a.end),'kWh'],['电网购入',fmt(a.imported),'kWh'],['余电上网',fmt(a.exported),'kWh'],['储能损耗',fmt(a.loss,3),'kWh']]},
 (k,s,t)=>{
   const {end,extra,exported,imported}=storage(s)
   base(k,9.11,3.961)
   k.lift('光伏阵列','发电量由课堂条件给定，优先满足本地需求。',[-.971,.296,-.359],()=>{
     for(const i of [-1,1]){
       k.cyl(-3.31,1.327,i*.789,.087,1.891,k.steel)
       for(let u=0;u<4;u++)for(let v=0;v<3;v++){
         const x=-4.139+.552*u
         drag(k,k.box(x,2.217+.264*(1-v),i*.769+.389*(v-1),.534,.079,.442,s.pv?'#245586':navy,.016),'pv',14,0,50,1).rotation.x=.599
       }
     }
     badge(k,-3.315,1.468,1.356,1.945,.342,s.pv+' kWh')
   })
   k.lift('储能电池柜','亮起的格数近似表示本小时结束时的剩余储能。',[-.367,.406,1.216],()=>{
     const x=-1.237
     drag(k,k.box(x,1.766,0,1.405,2.783,1.481,jade,.082),'start',9,0,30,1)
     for(let j=0;j<10;j++){
       k.box(x,.69+.188*j,.761,1.079,.129,.06,dark,.017)
       const fraction=min(1,max(0,end/3-j))
       if(fraction>0&&!k.hidden)k.box(x-.53*(1-fraction),.69+.188*j,.798,1.06*fraction,.125,.033,'#68e4b4')
     }
     badge(k,x,2.809,.757,1.194,.327,'储能')
   })
   k.lift('用电建筑','住宅负荷可独立于光伏出力调节。',[.611,.412,-.676],()=>{
     k.box(1.138,1.353,0,1.809,1.961,1.902,white,.055)
     for(const i of [-1,1])k.box(1.138+.481*i,2.641,0,1.284,.137,2.031,orange,.031).rotation.z=-i*.546
     for(let i=0;i<9;i++)k.box(.602+.536*(i%3),.814+.517*Math.floor(i/3),.963,.311,.308,.037,i<s.demand/5?lit:navy)
   })
   k.lift('公用电网','电池充满后可向外送电，放空且供不应求时从外部补电。',[.941,.239,.216],()=>{
     for(const i of [-1,1])for(const j of [-1,1])k.rod([3.428+i*.483,.39,.469*j],[3.428,3.752,0],.041,k.steel)
     for(let j=0;j<4;j++){
       const y=1.176+.773*j
       k.box(3.428,y,0,1.536,.074,.113,navy)
       for(const i of [-1,1])k.cyl(3.428+.675*i,y+.124,0,.083,.168,jade)
     }
   })
   k.lift('能量流向灯带','移动光点指示能量流动方向，流量为零时不亮。',[0,.125,.932],()=>{
     const line=(x1,z1,x2,z2,v)=>{
       k.rod([x1,.504,z1],[x2,.504,z2],.055,navy)
       if(abs(v)>.001)for(let j=0;j<3;j++){
         let u=(t*.635+j/3)%1
         if(v<0)u=1-u
         k.ball(x1+(x2-x1)*u,.551,z1+(z2-z1)*u,.069,lit)
       }
     }
     line(-3.285,.769,-3.285,1.473,s.pv)
     line(-3.285,1.473,-1.237,1.473,s.pv)
     line(-1.237,1.473,1.135,1.473,s.demand-imported+exported)
     line(1.135,1.473,3.438,1.473,exported-imported)
     line(3.438,1.473,3.438,.331,exported-imported)
     line(-1.237,1.473,-1.237,.749,end-s.start)
     line(1.135,1.473,1.135,.973,s.demand)
     k.box(0,3.707,-.697,3.317,.566,.097,navy,.045)
     for(const i of [-1,1])k.cyl(i*1.192,3.184,-.698,.056,.634,k.steel)
     if(!k.hidden)badge(k,0,3.707,-.617,3.182,.444,extra>0?'发电盈余':extra<0?'本地发电不足':'发用平衡')
   })
 },{icon:'Zap',also:['P22.2','P22.1'],hint:'上下拖光伏板改变发电量，拖储能柜改变初始电量',animate:true,detail:'拆解储能微电网',pitch:21,yaw:13,height:6.162,span:10.83})

add(7,'X3.2.1','双温标校准与温差对照','从 20 ℃ 升到 40 ℃，热力学温度也翻倍了吗？',
 '两个恒温槽各自与温度探头达到热平衡。摄氏温标的 0 ℃ 对应 273.15 K。温差 1 ℃ 与 1 K 相等，两个温标的零点却不同。热力学温度之比必须把两次读数都换算成开尔文后再求。',
 '把左槽设为 0 ℃，对照两条标尺。|把两槽分别设为 20 ℃ 和 40 ℃，比较温差与温度之比。|将两槽温度都降低 20 ℃，观察温差与比值。',
 [['a','左槽温度',-20,100,1,20,'℃'],['b','右槽温度',-20,100,1,40,'℃']],
 s=>[['左槽热力学温度',fmt(273.15+s.a),'K'],['右槽热力学温度',fmt(273.15+s.b),'K'],['右减左温差',s.b-s.a,'K'],['右与左绝对温度比',fmt((273.15+s.b)/(273.15+s.a),4),'']],
 (k,s)=>{
   base(k,8.829,2.932)
   for(const [i,key] of [[-1,'a'],[1,'b']]){
     const x=i*2.087,T=s[key],f=(T+20)/120,h=.978+3.072*f
     k.lift((i<0?'左':'右')+'侧恒温浴','探头与周围浴液达到相同温度，浴液在设定范围内保持液态。',[i*.836,0,-.386],()=>{
       k.cyl(x,.594,0,1.007,.443,navy)
       drag(k,vessel(k,x,.833,0,.936,.881,.662,T>25?translucent('#e69d35',.498):cyan,5),key,32,-20,100,1)
     })
     k.lift((i<0?'左':'右')+'侧双温标刻度板','同一条水平刻线的两侧是同一个温度的两种表示方法。',[i*.895,.472,-.831],()=>{
       k.box(x,2.829,-1.121,3.15,4.113,.159,jade,.072)
       k.box(x,2.678,-1.024,2.951,3.668,.036,white)
       for(let j=0;j<=24;j++){
         const y=.978+j*.128
         for(const side of [-1,1])k.box(x+side*.293,y,-.987,j%4?.169:.377,.017,.033,navy)
         if(!(j%4)){
           badge(k,x-.935,y,-.968,.732,.212,String(-20+j*5))
           badge(k,x+.954,y,-.968,.914,.212,fmt(253.15+j*5)+'')
         }
       }
       badge(k,x-.917,4.314,-.971,.68,.261,'℃')
       badge(k,x+.917,4.314,-.971,.68,.261,'K')
     })
     k.lift((i<0?'左':'右')+'侧探头与游标','上下拖动水平游标，可在双标尺间直接换算。',[.315*i,.258,1.465],()=>{
       k.cyl(x,2.549,-.828,.111,3.47,k.glass)
       k.tube([[x,.978,-.827],[x,.978,-.451],[x,1.217,-.391]],.049,k.red)
       k.ball(x,.977,-.827,.141,k.red)
       k.cyl(x,(h+.978)/2,-.827,.061,max(.002,h-.978),k.red)
       drag(k,k.box(x,h,-.731,2.752,.038,.062,orange),key,39,-20,100,1)
       if(!k.hidden)badge(k,x,4.713,-1.022,2.616,.302,T+' ℃  =  '+fmt(273.15+T)+' K',white,'#176763')
     })
   }
 },{icon:'Thermometer',also:['P3.1'],hint:'上下拖动两槽或橙色游标，比较同一水平线上的两种温标',detail:'拆解双温标装置',pitch:5,yaw:4,center:[0,2.57,0],height:5.919})


const metalTemp=(s,E)=>20+1000*E/(.39*s.m)
add(8,'X3.3.1','同样升温的两条途径','两块相同的铜样品达到同样的末温，能否判断哪一块通过做功升温？',
 '两块铜的起温为 20 ℃，比热容取 390 J/(kg·℃)。左侧绝热筒内的转轴带动摩擦副做功，右侧由恒温套传热。以各自铜样和接触面为系统，忽略附件热容。左侧内能增量等于外界做功，右侧等于净吸热量，正数表示吸热，负数表示放热。相同初末状态的内能变化与途径无关。',
 '先让转轴做功、右侧不吸热，观察温差。|调节右侧的净吸热，使两块铜具有相同的末温。|保持做功不变，令右侧向外放热，观察能量流向。',
 [['work','转轴做功',0,3,.1,1.5,'kJ'],['Q','右侧净吸热',-.5,3,.1,1.5,'kJ'],['m','每块铜质量',150,350,10,200,'g']],
 s=>[['做功后温度',fmt(metalTemp(s,s.work)),'℃'],['传热后温度',fmt(metalTemp(s,s.Q)),'℃'],['两侧内能增量之差',fmt(s.work-s.Q),'kJ']],
 (k,s,t)=>{
   base(k,8.776,3.106)
   for(const i of [-1,1]){
     const x=i*2.071,E=i<0?s.work:s.Q,T=metalTemp(s,E),r=.681*Math.cbrt(s.m/200)
     k.lift(i<0?'左铜样和绝热层':'右铜样和导热壁',i<0?'理想绝热层不传热，外界通过转轴做功。':'金属壁可传热，样品不与外界交换物质。',[i*.972,.261,-.518],()=>{
       k.cyl(x,.592,0,1.244,.409,navy)
       drag(k,k.cyl(x,1.748,0,r,1.587,brass),'m',76,150,350,10)
       k.cyl(x,1.765,0,1.022,1.966,k.glass)
       for(const y of [.883,2.651])k.ring(x,y,0,1.034,.059,i<0?navy:k.steel,'y')
       if(i<0){
         k.cyl(x,1.776,0,1.146,1.761,translucent('#80b4cf',.241))
         for(let j=0;j<6;j++)k.ring(x,1.053+j*.293,0,1.153,.024,white,'y')
       }
     })
     k.lift(i<0?'左温度探头':'右温度探头','两只温度计起始读数相同，用于比较达到热平衡后的铜样温度。',[i*.291,.169,1.252],()=>{
       probe(k,x+.784*i,1.078,.654,T/80,1.532)
       lcd(k,x,1.066,1.041,1.557,fmt(T,1)+' °C')
     })
   }
   k.lift('转轴和摩擦片','外轴克服摩擦力转动。动画示意运动方式，读数按给定总功计算。',[-.451,.704,.297],()=>{
     const x=-2.071,a=t*sqrt(s.work)*1.817
     k.cyl(x,2.617,0,.575,.156,navy)
     k.cyl(x,3.098,0,.12,1.069,k.steel)
     drag(k,k.cyl(x,3.801,0,.573,.794,jade),'work',1.18,0,3,.1)
     for(let j=0;j<6;j++)k.ring(x,3.554+j*.096,0,.574,.025,k.steel,'y')
     k.rod([x,2.825,0],[x+.511*cos(a),2.825,.511*sin(a)],.059,brass)
     k.cyl(x+.511*cos(a),2.825,.511*sin(a),.062,.321,navy)
     badge(k,x,4.426,0,1.796,.291,'转轴做功')
   })
   k.lift('换热盘管和浴液循环器','箭头向内表示吸热，向外表示放热。',[.738,.728,.274],()=>{
     const x=2.071,c=s.Q>=0?orange:'#1378c9'
     k.tube(samples(144,u=>[x+1.078*cos(tau*4*u),.96+u*1.622,1.078*sin(tau*4*u)]),.05,c)
     k.tube([[x+1.078,2.582,0],[x+1.078,3.49,0],[x+.926,3.68,0],[x+.486,3.68,0]],.062,k.steel)
     k.tube([[x+1.078,.96,0],[x+1.316,.96,-.372],[x+1.326,3.849,-.32],[x+.951,4.006,-.188],[x+.487,4.006,0]],.057,navy)
     drag(k,k.box(x,3.768,0,1.172,.777,1.022,jade,.123),'Q',1.47,-.5,3,.1)
     k.cyl(x,3.764,.548,.196,.153,c,'z')
     if(s.Q)for(const i of [-1,1]){
       const a=[x+i*.968,2.173,1.129],b=[x+i*.336,2.173,1.129]
       k.arrow(s.Q>0?a:b,s.Q>0?b:a,c,.039)
     }
     badge(k,x,4.426,0,1.796,.291,'热传递')
   })
 },{icon:'Thermometer',also:['X3.3.2','P13.3'],animate:true,hint:'拖动左上电机改变做功，拖动右上恒温套控制器改变净吸热',detail:'拆解内能对照仪',yaw:12})

const cycle=(s,n=s.n)=>s.E*(s.motor*s.gen/10000)**n
function rotary(k,x,y,material,label,theta){
 k.box(x,1.027,0,1.235,1.329,.852,navy,.084)
 k.cyl(x,y,0,.674,1.863,material,'x')
 for(let i=0;i<9;i++)k.ring(x+(i-4)*.162,y,0,.679,.026,navy,'x')
 for(const i of [-1,1]){
   k.cyl(x+i*.865,y,0,.71,.153,k.steel,'x')
   k.cyl(x+i*1.018,y,0,.187,.251,brass,'x')
 }
 for(const i of [-1,1])k.ball(x+i*1.146,y+.133*cos(theta),.133*sin(theta),.039,orange)
 badge(k,x,y,.719,1.489,.374,label)
}
add(9,'X3.3.3','电动机与发电机的能量回路','把发电机的输出送回电动机，不补充能量，装置能一直输出功吗？',
 '一次循环中，储能单元的能量先经电动机变为机械能，再经发电机变回电能存入储能单元。每轮回收比例等于两台机器效率的乘积。忽略其他损耗，不对外供能。即使两台效率都达到 100%，回收量也只能与输入量相等，不能凭空多出能量。若要持续向外做功，必须补充能量。',
 '把循环次数设为零，确认初始储能。|固定两台效率，逐轮比较剩余能量和累计耗散。|将两台效率都调到 100%，观察是否有多余能量。',
 [['n','已完成循环',0,12,1,3,'轮'],['motor','电动机效率',60,100,5,90,'%'],['gen','发电机效率',60,100,5,85,'%'],['E','初始储能',50,200,10,100,'J']],
 s=>[['每轮回收比例',fmt(s.motor*s.gen/100,2),'%'],['剩余储能',fmt(cycle(s),2),'J'],['累计耗散',fmt(s.E-cycle(s),2),'J'],['下一轮可回收',fmt(cycle(s,s.n+1),2),'J']],
 (k,s,t)=>{
   const E=cycle(s),theta=t*2.869*sqrt(E/100),y=2.029
   base(k,9.072,3.019)
   for(const i of [-1,1])k.lift(i<0?'电动机':'发电机',i<0?'输入电能乘电动机效率得到输出的机械能。':'发电机把输入机械能的一部分转换为电能。',[i*.971,.116,-.532],()=>{
     const x=i*2.224
     rotary(k,x,y,i<0?jade:brass,i<0?'电动机':'发电机',theta)
     drag(k,k.cyl(x,1.117,.532,.253,.232,k.steel,'z'),i<0?'motor':'gen',13,60,100,5)
     const b=((i<0?s.motor:s.gen)-80)*.089
     k.rod([x,1.117,.661],[x+.189*sin(b),1.117+.189*cos(b),.661],.024,dark)
   })
   k.lift('联轴器与飞轮','两机同轴。动画速度反映回收能量多少，不代表实际转速。',[.01,.055,1.087],()=>{
     k.cyl(0,y,0,.123,2.328,k.steel,'x')
     for(const i of [-1,1])k.cyl(i*.944,y,0,.219,.316,navy,'x')
     k.ring(0,y,0,.824,.089,brass,'x')
     for(let j=0;j<6;j++){
       const b=theta+j*tau/6
       k.rod([0,y,0],[0,y+.806*cos(b),.806*sin(b)],.069,jade)
     }
   })
   k.lift('储能单元和回路','回收的电能作为下一轮输入。模型没有接入外部电源。',[0,.748,-.682],()=>{
     for(const i of [-1,1]){
       k.tube([[2.224*i,2.586,0],[2.224*i,3.213,0],[1.989*i,3.679,0],[i*.975,3.679,0]],.052,i<0?orange:navy)
       k.cyl(i*1.208,3.682,0,.119,.276,brass,'x')
       k.arrow([i*1.917,3.996,0],[i*1.917-.494,3.996,0],i>0?k.blue:brass,.037)
     }
     drag(k,k.box(0,3.688,0,2.243,1.069,.937,navy,.091),'n',4,0,12,1,'x')
     lcd(k,0,3.849,.526,1.867,fmt(E)+' J')
     for(let j=0;j<10;j++)k.box(-.882+j*.196,3.341,.498,.161,.126,.062,!k.hidden&&j<Math.round(10*E/s.E)?'#38cab2':dark)
   })
   k.lift('能量分配条','绿色为剩余储能，橙色为累计耗散，两段总长度表示初始能量。',[0,-.139,.831],()=>{
     k.box(0,.839,1.007,4.113,.886,.298,navy,.093)
     badge(k,0,1.031,1.178,3.369,.231,'剩余储能      /      累计耗散')
     const r=E/s.E
     if(!k.hidden){
       k.box(1.83*(r-1),.686,1.187,3.66*r,.24,.048,'#38cab2')
       if(r<1)k.box(1.83*r,.686,1.187,3.66*(1-r),.24,.048,orange)
     }
   })
 },{icon:'Zap',also:['B3.12.1','P14.1'],animate:true,hint:'左右拖动上方储能单元切换循环次数，上下拖动两端旋钮调整效率',detail:'拆解能量回路',yaw:21,pitch:13})

// A close-packed display rack helps count the two kinds of nucleons. It
// describes composition, not the positions or orbits of individual particles.
const elements={5:['硼','B'],6:['碳','C'],7:['氮','N'],8:['氧','O']}
function lattice(){
 const p=[]
 for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let c=-2;c<=2;c++){
   if((a+b+c)%2)continue
   p.push([a,b,c])
 }
 return p.sort(([a,b,c],[x,y,z])=>a*a+b*b+c*c-x*x-y*y-z*z||z-c||b-y)
}
const sites=lattice()
add(10,'X3.5.1','原子核拼装与同位素对照','碳 12 与碳 14 的原子核中，哪些粒子数量相同？',
 '原子序数 Z 是质子数，质量数 A 是质子数与中子数之和。两侧原子核的质子数相同，左核中子数取 Z，右核可增减中子。质子数相同而中子数不同的核互为同位素。红球表示质子，蓝球表示中子。球的堆放仅供计数，不表示真实核内结构、尺度或稳定性。',
 '固定质子数为 6，比较左右两核。|拆开色球，按质量数减质子数核对中子数。|调整中子差至零，再同时改变两核质子数，比较元素名称。',
 [['Z','两核质子数',5,8,1,6,'个'],['extra','右核比左核多的中子',-1,3,1,2,'个']],
 s=>[['元素',elements[s.Z][0]+' '+elements[s.Z][1],''],['左核质量数',2*s.Z,''],['右核质量数',2*s.Z+s.extra,''],['右核中子数',s.Z+s.extra,'个']],
 (k,s)=>{
   base(k,8.772,3.639)
   const [name,sym]=elements[s.Z]
   for(const side of [-1,1]){
     const x=2.119*side,n=s.Z+(side>0?s.extra:0),A=s.Z+n,tag=side<0?'左核':'右核'
     const points=sites.slice(0,A),mean=[0,1,2].map(j=>points.reduce((v,p)=>v+p[j],0)/A)
     // Distribute both colours through the visible shell. The integer
     // differences telescope to exactly Z protons at every mass number.
     const isProton=j=>Math.floor((j+1)*s.Z/A)>Math.floor(j*s.Z/A)
     k.lift(tag+'底座和核素牌','元素由质子数决定，符号左上标为质量数，左下标为原子序数。',[.397*side,-.286,-.682],()=>{
       k.cyl(x,.719,0,1.472,.683,navy)
       k.cyl(x,1.148,0,1.313,.181,jade)
       k.cyl(x,1.491,0,.217,.595,k.steel)
       k.ring(x,.967,0,1.469,.033,brass,'y')
       k.ring(x,2.637,-.354,1.527,.037,k.steel)
       if(!k.hidden)k.plate(x,.753,1.483,2.097,.602,(c,W,H)=>{
         c.fillStyle='#f4f8fa';c.fillRect(0,0,W,H)
         title(c,W*.198,H*.271,A,.38*H)
         title(c,W*.198,H*.739,s.Z,.38*H)
         title(c,W*.384,H*.5,sym,.727*H)
         title(c,W*.721,H*.5,name+' '+A,.374*H)
       },'KT10.'+[A,s.Z])
     })
     for(const q of [0,1]){
       const proton=q===1,c=proton?k.red:k.blue
       k.lift(tag+(proton?'质子':'中子'),proton?'每个质子带一个单位正电荷，质子数决定元素。':'中子不带电，改变中子数可以得到同一元素的不同核素。',[.469*side,proton?.648:.034,proton?1.308:-1.191],()=>{
         for(const [j,p] of points.entries()){
           if(isProton(j)!==proton)continue
           const [u,v,w]=p.map((n,i)=>(n-mean[i])*.511)
           const ball=k.ball(x+u,2.639+v,w,.349,c)
           if(proton)drag(k,ball,'Z',1.27,5,8,1)
           else if(side>0)drag(k,ball,'extra',1.5,-1,3,1)
           if(proton){
             k.box(x+u,2.639+v,w+.347,.203,.033,.015,white)
             k.box(x+u,2.639+v,w+.347,.033,.203,.015,white)
           }
         }
         if(!k.hidden)badge(k,x+(proton?-.695:.695),4.47,.036,1.297,.364,(proton?'质子 '+s.Z:'中子 '+n),white,proton?'#ba3725':'#145fb4')
       })
     }
   }
 },{icon:'Atom',also:['X3.5.2','X3.5.3'],hint:'上下拖红球改变两核质子数，拖右核蓝球改变中子差',detail:'分开两种核子',pitch:10,yaw:10})
