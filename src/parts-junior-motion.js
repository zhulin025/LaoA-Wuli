import {leverValues} from './statics.js'
import {view,off,axis,note,rad,tau,snap,ink,amber,blue,red,paper,ice,silver,maple,plinth,mass,bolt,print,text,stroke,ticks,vTicks,dial,circleFace,onClick} from './parts-junior-kit.js'

function length(k,s){
 if(s.mode==='time')return watch(k,s)
 const u=.77,broken=s.broken,left=u*(s.left-5),w=u*(s.card==='long'?6.4:4.8),right=left+w
 const slide=(a,dx)=>({left:snap(a.left+dx/u,a.broken?1:0,a.card==='short'?5.2:3.6,.1)})
 k.part('刻度尺','每小格代表 1 mm，读数时再估读一位。',off,()=>{
  const start=broken?-3.21:-4.03
  const set=a=>({broken:!a.broken})
  onClick(k,k.box((start+4.036)/2,1.641,0,4.036-start,.985,.168,maple,.033),set)
  if(broken)for(let i=0;i<12;i++){
   const gap=.068+(i%4)*.044+.065*Math.sin(i*1.6)
   k.box(start-gap/2+.018,1.189+i*.082,0,gap+.029,.082,.151,maple)
  }
  const face=print(k,0,1.636,.089,8.042,.948,'length-'+broken,(c,W)=>{
   for(let i=broken?9:0;i<=100;i++){
    const x=W/2+(i-50)*15.4
    stroke(c,x,3,x,i%10===0?86:i%5?36:55,i%10?2:4)
    if(i%10===0)text(c,i/10,x,125,42)
   }
   text(c,'cm',W-77,165,27)
  })
  onClick(k,face,set)
  note(k,[start+.056,1.413,.113],[-3.308,.716,.17],broken?'磨损端':'零刻线',amber)
 })
 k.part('待测卡片','卡片要与刻度尺平行，长度等于两端读数之差。',[0,-.697,0],()=>{
  k.hot(k.box((left+right)/2,3.414,0,w,1.167,.143,k.blue,.056),slide)
  k.hot(print(k,(left+right)/2,3.413,.077,w,1.11,'length-card',(c,W,H)=>{
   c.strokeStyle='#98ceff';c.lineWidth=3.4;c.strokeRect(12,10,W-24,H-20)
   text(c,'←   实验卡片   →',W/2,H/2,49,paper)
  }),slide)
  note(k,[left+.137,3.914,.073],[left+.842,4.342,.136],'左端')
 })
 k.part('读数定位线','视线正对刻度线。零刻线缺损时可从其他整刻度开始。',off,()=>{
  for(const x of [left,right]){
   k.line([[x,2.909,.098],[x,1.938,.098]],red,.071)
   k.hot(k.arrow([x,2.526,.105],[x,2.156,.105],k.red,.033),slide)
   k.hot(k.ring(x,2.171,.114,.117,.015,k.red),slide)
  }
  note(k,[right,2.221,.143],[right-.51,2.588,.197],'右端',red)
  if(!k.hidden)k.label(.936,.727,.182,(s.left+w/u).toFixed(2)+' − '+s.left.toFixed(2)+' = '+(w/u).toFixed(2)+' cm',.238,blue,true)
 })
}
function gear(k,x,y,z,r,n,angle){
 k.cyl(x,y,z,r,.116,k.gold,'z')
 k.ring(x,y,z+.068,r*.719,.023,silver)
 for(let i=0;i<n;i++){
  const t=i*tau/n+angle
  k.box(x+r*Math.cos(t),y+r*Math.sin(t),z,r*.279,r*.148,.089,k.gold,.014).rotation.z=t
 }
 for(let i=0;i<5;i++)k.cyl(x+r*.47*Math.cos(i*tau/5+angle),y+r*.47*Math.sin(i*tau/5+angle),z+.061,.049,.009,k.ink,'z')
 bolt(k,x,y,z+.103,.064)
}
function watch(k,s){
 const Y=2.403,secs=tau*s.t/60
 k.part('机壳与按钮','秒表和摆球同时启动，回到同侧端点才算一个周期。',[2.802,0,.404],()=>{
  k.cyl(-2.802,Y,-.644,1.376,.413,silver,'z')
  k.cyl(-2.802,Y,-.419,1.216,.086,k.ink,'z')
  k.ring(-2.802,Y,-.394,1.313,.093,k.steel)
  k.ring(-2.802,Y+1.653,-.673,.33,.049,k.steel)
  k.cyl(-2.802,Y+1.441,-.637,.135,.279,k.steel)
  k.playable(k.cyl(-2.802,Y+1.58,-.636,.183,.119,k.blue))
  onClick(k,k.rod([-3.776,Y+.964,-.642],[-4.004,Y+1.19,-.642],.111,k.red),()=>({t:0,play:false}))
  note(k,[-2.817,3.981,-.636],[-1.993,4.313,-.636],'启停键')
  note(k,[-3.879,Y+1.079,-.642],[-4.331,3.916,-.681],'归零键',red)
  note(k,[-3.61,1.273,-.528],[-3.36,.774,-.271],'机壳')
 })
 k.part('计时机芯','轮系传递转动并改变转速，齿轮结构为示意。',[.544,0,0],()=>{
  const x=-.544
  k.cyl(x,Y,-.108,1.039,.123,ice,'z')
  gear(k,x,Y,.052,.501,18,-secs)
  gear(k,x-.499,Y+.679,.051,.312,12,secs*1.5)
  gear(k,x+.63,Y-.498,.053,.256,10,secs*1.8)
  k.cyl(x,Y,.235,.054,.443,k.steel,'z')
  note(k,[x-.113,1.688,.08],[x,.83,.092],'计时机芯')
 })
 k.part('表盘与指针','秒针转一周表示 60 秒，可用总时间除以完整周期数。',[-1.683,0,-.288],()=>{
  const x=1.683
  k.playable(k.cyl(x,Y,.517,1.205,.12,paper,'z'))
  k.playable(circleFace(k,x,Y,.582,1.18,'timer',(c,w,h)=>{
   dial(c,w/2,h/2,w*.478,0,tau,60,5,i=>i%60)
   text(c,'秒',w/2,h*.677,29)
  }))
  k.rod([x,Y,.622],[x+.994*Math.sin(secs),Y+.994*Math.cos(secs),.622],.016,k.red)
  bolt(k,x,Y,.667,.073)
  note(k,[x,3.628,.556],[x,4.099,.611],'秒针与表盘',blue)
  k.label(x,.893,.514,s.t.toFixed(2)+' s',.205,blue,true)
 })
 k.part('透明表镜','表镜保护指针，避免手指触碰影响指针运动。',[-3.926,0,-.583],()=>{
  k.cyl(3.926,Y,1.014,1.217,.047,k.glass,'z')
  k.ring(3.926,Y,1.021,1.241,.077,k.steel)
  note(k,[4.348,1.207,1.016],[3.844,.796,1.024],'表镜')
 })
}
function cart(k,s){
 const th=-Math.asin(s.height/60),d=Math.min(60,50*10*s.height*s.t*s.t/60),progress=d/60
 const cx=1.5*(progress-.5)
 const P=(x,y,z)=>[cx+x*Math.cos(th)-(y-1)*Math.sin(th),1.375+(y-1)*Math.cos(th)+x*Math.sin(th)-.75*Math.sin(-th)*progress,z]
 const body=(x,y,z,...rest)=>{
  const m=k.box(...P(x,y,z),...rest)
  m.rotation.z=th;return m
 }
 k.part('底盘与遮光标记','同一标记通过两道计时门时，计时器开始和停止。',[0,-.537,0],()=>{
  k.playable(body(0,2.297,0,4.367,.277,1.48,k.ink,.092))
  k.playable(body(0,2.467,0,4.156,.183,1.414,silver,.051))
  for(const sign of [-1,1]){
   body(sign*1.337,2.029,0,.567,.469,1.163,k.ink,.073)
   k.ring(...P(sign*1.337,1.891,.606),.118,.039,k.steel)
  }
  body(0,2.801,.715,.213,1.111,.132,k.red,.037)
  note(k,P(0,2.575,.846),P(.889,2.844,1.236),'遮光标记',red)
 })
 k.part('车身','车身与底盘固定在一起，运动时保持相对静止。',[0,-1.276,0],()=>{
  k.playable(body(0,3.65,0,4.155,.712,1.496,k.blue,.252))
  k.playable(body(-.192,4.117,0,2.426,.551,1.139,ice,.206))
  for(const sign of [-1,1])for(const z of [-.558,.558])body(-.193+sign*.514,4.13,z,.866,.376,.054,'#2a648a',.026)
  for(const z of [-.526,.526])body(2.061,3.723,z,.073,.167,.299,'#ffde87',.03)
  note(k,P(-1.684,3.639,.731),P(-3.135,4.26,.772),'车身')
 })
 k.part('轮轴','前后轮轴保持平行，小车才能稳定地沿直线运动。',off,()=>{
  for(const d of [-1,1]){
   k.cyl(...P(1.337*d,1.354,0),.071,2.353,k.steel,'z')
   for(const z of [-.741,.741])k.cyl(...P(1.337*d,1.354,z),.155,.201,k.gold,'z')
  }
  note(k,P(-1.337,1.353,.318),P(-2.807,1.639,.415),'轮轴')
 })
 for(const [sign,name] of [[1,'前侧车轮'],[-1,'后侧车轮']])k.part(name,'轮子绕轴转动，滚动能减小运动阻力。',[0,0,-1.029*sign],()=>{
  for(const end of [-1,1]){
   const [x,y,z]=P(1.337*end,1.354,2.009*sign)
   k.playable(k.cyl(x,y,z,.579,.31,k.ink,'z'))
   k.cyl(x,y,z,.394,.343,silver,'z')
   for(let i=0;i<5;i++){
    const a=i*tau/5-12*progress
    k.rod([x,y,z+.177],[x+.331*Math.cos(a),y+.331*Math.sin(a),z+.177],.028,k.ink)
   }
   k.ring(x,y,z+.182,.123,.047,k.gold)
   bolt(k,x,y,z+.212,.076)
  }
  if(sign===1)note(k,P(1.805,1.123,2.055),P(2.632,.762,2.052),'车轮')
 })
 for(const d of [-1,1])axis(k,P(1.337*d,1.354,-1.819),P(1.337*d,1.354,1.818))
}
function lever(k,s){
 const v=leverValues(s),pitch=.108,theta=s.released?-v.stop*rad*(s.play?1-(1-s.t/.32)**2:1):0
 const H=2.593,point=x=>[Math.cos(theta)*x,H+Math.sin(theta)*x]
 const [lx,ly]=point(-s.leftDistance*pitch),[rx,ry]=point(s.rightDistance*pitch)
 k.part('支架与支点','杠杆绕支点转动，力臂从转轴中心开始量。',off,()=>{
  plinth(k,0,-.551,2.592,1.616,.257)
  for(const d of [-1,1])k.rod([d*.74,.364,-.693],[0,H,-.693],.081,k.steel)
  k.box(0,H-.217,-.696,.562,.899,.225,k.blue,.101)
  k.cyl(0,H,-.396,.083,.944,k.steel,'z')
  note(k,[0,H,-.6],[.077,4.176,-.659],'支点')
 })
 k.part('杠杆与分度','每个小格为 1 cm。挂点至支点的距离不一定是力臂。',[0,0,-.84],()=>{
  const beam=k.box(0,H,.733,7.527,.502,.277,ice,.042)
  beam.rotation.z=theta;k.playable(beam)
  print(k,0,H+.103,.877,6.796,.204,'parts-lever',(c,w)=>ticks(c,31.6,3,w-63.2,60,5,null,1,32)).rotation.z=theta
  for(let i=-6;i<=6;i++)if(i)k.cyl(...point(i*5*pitch),.875,.058,.028,k.ink,'z')
  k.ring(0,H,.893,.141,.041,k.steel)
  note(k,[-3.431,H+.14,.866],[-3.221,3.673,.832],'横梁')
 })
 k.part('挂点与钩码','钩码施加竖直向下的拉力。每个钩码重 1 N。',[0,.184,-1.236],()=>{
  const adjust=(a,dx)=>({leftDistance:snap(a.leftDistance-dx/pitch,5,30,5)})
  k.hot(k.ring(lx,ly-.231,1.308,.105,.033,k.gold),adjust)
  k.hot(k.cyl(lx,ly-.449,1.308,.037,.501,k.steel),adjust)
  for(let i=0;i<s.leftForce;i++)k.hot(mass(k,lx,ly-.773-i*.187,1.308,.268,.193),adjust)
  note(k,[lx,ly-.583,1.483],[Math.min(-1.516,lx-.574),ly-.343,1.47],'钩码',amber)
 })
 k.part('斜拉测力计','力臂是从支点到拉力作用线的垂直距离。',[0,.184,-1.236],()=>{
  const angle=rad*s.angle,p=q=>[rx+Math.cos(angle)*q,ry-.198-Math.sin(angle)*q,1.308]
  const adjust=(a,dx)=>({rightDistance:snap(a.rightDistance+dx/pitch,5,30,5)})
  k.hot(k.ring(...p(0),.102,.029,k.steel),adjust)
  k.hot(k.rod(p(0),p(.456),.029,k.steel),adjust)
  const meter=k.box(...p(.907),.376,1.034,.201,k.ink,.067)
  meter.rotation.z=Math.PI/2-angle;k.hot(meter,adjust)
  const insert=k.box(...p(.907).slice(0,2),1.418,.312,.952,.035,paper,.017)
  insert.rotation.z=meter.rotation.z
  k.hot(insert,adjust)
  const face=print(k,...p(.907).slice(0,2),1.441,.295,.925,'lever-scale',(c,w,h)=>vTicks(c,2,8,h-16,10,2,i=>i/2,1,27,19))
  face.rotation.z=meter.rotation.z;k.hot(face,adjust)
  const target=p(.485+s.rightForce*.169)
  k.box(target[0],target[1],1.453,.33,.043,.038,k.red).rotation.z=meter.rotation.z
  k.ring(...p(1.534),.097,.028,k.steel)
  note(k,p(.346),[Math.max(2.33,rx),3.645,1.192],'测力计',blue)
 })
}
export default {
 '4.1.4':view('测量细节',length,'拖动卡片或点击刻度尺；计时模式下可点击秒表',10.35,5.487,[.229,2.442,0],9,-11),
 '4.1.5':view('拆解小车',cart,'点击车身启动或暂停，观察轮轴和计时标记',9.694,5.86,[0,2.357,0],21,-22),
 '4.2.5':view('拆解杠杆',lever,'拖动两侧挂点，点击横梁释放或复位',10.449,5.678,[.365,2.237,.25],12,-14)
}
