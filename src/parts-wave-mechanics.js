import {period,displacement} from './hs-wave-mechanics.js'
import {plate} from './hs-wave-optics.js'
import {slate,cyan,coral,white,rad,tau,step,fmt,arc,badge,ruler,dial,needle,translucent,title} from './rig-wave-kit.js'
import {note,bolt,clicked,fixed,glow} from './parts-wave-kit.js'

// Rail, axles, wheelsets and impact head all return to the same running height.
function trolley(k,s){
 const cx=-.8,axles=[-2.13,.53],y=1.208
 const load=o=>k.hot(o,clicked(a=>({a:a.a===2?.5:a.a+.5})),'pointer')
 const swap=o=>k.hot(o,clicked(a=>({e:1-a.e})),'pointer')
 k.shadow(0,.005,0,11.2,4.45,.25)
 k.part('水平导轨','调平导轨，减小沿运动方向的外力。',fixed,()=>{
  k.box(0,.238,0,8.72,.368,2.742,k.ink,.085)
  for(const d of [-1,1]){
   k.box(0,.49,d*1.126,8.46,.129,.359,k.steel,.019)
   k.box(0,.43,d*.41,8.46,.068,.61,slate,.018)
   for(const x of [-4.15,4.15])bolt(k,x,.464,d*.53,.074,true)
  }
  ruler(k,0,.232,1.377,8.47,.236,80,10,i=>i,'cart-guide')
 })
 k.part('底盘与轮轴','轴承使车轮能绕轮轴自由转动。',fixed,()=>{
  k.box(cx,1.49,0,4.32,.295,1.816,k.ink,.054)
  k.box(cx,1.626,0,4.248,.085,1.856,k.steel,.019)
  for(const x of axles){
   k.cyl(x,y,0,.105,2.789,k.steel,'z')
   k.cyl(x,y,0,.254,1.869,slate,'z')
   for(const a of [-1,1]){
    k.cyl(x,y,a*.929,.192,.089,k.gold,'z')
    k.cyl(x,y,a*1.333,.071,.184,slate,'z')
   }
  }
 })
 for(const d of [-1,1])k.part(d>0?'近侧车轮':'远侧车轮','两对车轮在导轨上滚动，减少摩擦。',[0,0,-d*1.026],()=>{
  for(const x of axles){
   const z=2.152*d
   k.cyl(x,y,z,.615,.263,k.steel,'z')
   k.cyl(x,y,z,.658,.183,k.ink,'z')
   for(const face of [-1,1]){
    k.cyl(x,y,z+.138*face,.48,.026,slate,'z')
    k.ring(x,y,z+.147*face,.402,.022,k.steel)
    k.cyl(x,y,z+.167*face,.2,.075,k.steel,'z')
    k.ring(x,y,z+.212*face,.139,.019,k.gold)
    for(let i=0;i<5;i++){
     const q=tau*i/5
     k.cyl(x+.311*Math.sin(q),y+.311*Math.cos(q),z+.151*face,.071,.016,k.ink,'z')
    }
   }
   k.cyl(x,y,z+.211*d,.109,.079,k.ink,'z')
   if(d===1)bolt(k,x,y,z+.259,.083)
  }
 })
 k.part('车体 A','点击车体增减配重，车体与底盘共 0.5 kg。',[0,-.85,0],()=>{
  load(k.box(cx,2.866,0,3.898,.704,1.791,k.blue,.099))
  k.box(cx,3.2,0,3.511,.078,1.52,k.ink,.034)
  for(const x of [-2.486,.886]){
   k.box(x,3.271,0,.192,.17,1.586,k.steel,.032)
   for(const z of [-.59,.59])bolt(k,x,3.36,z,.063,true)
  }
  load(badge(k,cx,2.884,.901,1.87,.34,'A   ·   '+s.a+' kg',white,'#11559b'))
  for(const x of [-2.449,.849])bolt(k,x,2.903,.906,.079)
 })
 if(s.a>.5)k.part('配重片','每片质量为 0.5 kg，随小车一起运动。',[0,-1.522,0],()=>{
  for(let i=0;i<s.a*2-1;i++){
   const y=4.02+i*.229
   load(k.box(cx,y,0,3.087,.219,1.325,k.steel,.043))
   for(const d of [-1,1]){
    k.box(cx+d*1.23,y,.66,.116,.17,.024,slate,.011)
    k.cyl(cx+d*1.23,y+.111,0,.096,.016,slate)
   }
   load(badge(k,cx,y,.67,.792,.17,'500 g'))
  }
 })
 k.part('碰撞头',s.e?'弹簧储能再释放，模拟理想弹性碰撞。':'粘扣使两车相碰后以相同速度运动。',[-1.137,-.85,0],()=>{
  swap(k.box(2.39,2.865,0,.213,.558,1.502,k.ink,.033))
  for(const a of [-1,1]){
   const z=a*.416
   swap(k.cyl(2.751,2.865,z,.08,.678,k.steel,'x'))
   if(s.e)swap(k.tube(arc(0,12*Math.PI,112,t=>[2.501+.596*t/(12*Math.PI),2.865+.191*Math.cos(t),z+.191*Math.sin(t)]),.035,k.gold))
   else swap(k.cyl(2.789,2.865,z,.172,.555,k.steel,'x'))
  }
  swap(k.box(3.172,2.865,0,.176,.747,1.614,k.steel,.047))
  swap(k.box(3.306,2.865,0,.145,.682,1.544,s.e?coral:'#354456',.039))
  if(!s.e)for(let i=-7;i<=7;i++)k.box(3.399,2.865,i*.098,.059,.631,.038,k.ink,.011)
 })
 note(k,[-2.603,3.163,.489],[-3.601,3.942,.859],'车体 A')
 if(s.a>.5)note(k,[.742,4.02,.47],[1.493,4.329,.92],'配重片')
 note(k,[-2.387,1.697,2.303],[-3.652,2.255,2.446],'车轮与轴承')
 note(k,[1.221,1.46,.913],[2.361,1.628,1.457],'底盘')
 note(k,[3.271,3.208,.41],[3.54,3.958,.69],s.e?'弹簧碰撞头':'粘扣碰撞头',coral)
}
function pendulum(k,s){
 const a=s.angle*rad*Math.cos(tau*s.t/period(s)),L=.035*s.length
 const origin=[-1.843,4.291,0],P=d=>[origin[0]+Math.sin(a)*d,origin[1]-Math.cos(a)*d,0]
 const [x,y]=P(L),r=.359
 const length=(o,dx,dy,click)=>click?{play:!o.play,t:o.t>=period(o)*o.n?0:o.t}:{length:step(o.length-dy/.035,1,40,100),play:false}
 const bob=o=>k.hot(o,length,'ns-resize')
 k.shadow(-1.778,.012,0,3.664,1.559,.223)
 k.part('悬点夹具','摆长的起点是摆线离开夹具的固定悬点。',[0,-.442,0],()=>{
  k.cyl(-2.811,5.099,0,.113,3.325,k.steel,'x')
  k.box(origin[0],5.099,0,.457,.509,.514,slate,.063)
  k.cyl(origin[0],5.099,.343,.182,.24,k.ink,'z')
  bolt(k,origin[0],5.099,.471,.126)
  k.cyl(origin[0],4.835,0,.109,.174,k.steel)
  k.cyl(origin[0],4.752,0,.042,.058,k.gold)
 })
 k.part('摆线','轻而不易伸长，计长时要加上摆球半径。',fixed,()=>{
  k.rod(P(0),P(L-r-.077),.016,k.ink)
  k.ball(...P(0),.055,coral)
  k.ring(...P(L-r-.116),.077,.023,k.gold)
  k.rod(P(L-r-.087),P(L-r+.017),.041,k.steel)
 })
 const bx=x+.729
 k.part('摆球','拖动摆球改变摆长。小角度近似下周期与球的质量无关。',[-.729,0,0],()=>{
  bob(k.ball(bx,y,0,r,{color:'#e5a34e',metalness:.69,roughness:.187}))
  bob(k.cyl(bx-r*Math.sin(a),y+r*Math.cos(a),0,.086,.046,k.steel)).rotation.z=a
  k.ring(bx,y,0,r+.004,.011,slate,'y').rotateY(a)
  k.cyl(bx,y,r,.048,.019,coral,'z')
 })
 const X=2.31,Y=2.572
 k.part('秒表机芯','从同一位置、同一方向开始和结束计时。',[-.35,0,.726],()=>{
  for(const sign of [-1,1]){
   const ang=sign*28*rad
   const b=t=>[X+t*Math.sin(ang),Y+t*Math.cos(ang),-.836]
   k.rod(b(1.109),b(1.41),.114,k.steel)
   k.playable(k.rod(b(1.379),b(1.524),.186,sign===1?k.red:k.blue))
  }
  k.cyl(X,Y+1.328,-.836,.159,.276,slate)
  k.ring(X,Y+1.622,-.836,.207,.043,k.steel)
  for(const o of dial(k,X,Y,-.756,1.257))k.playable(o)
 })
 k.part('指针与表镜','多次全振动的总时间除以次数，得到平均周期。',[.35,0,-.863],()=>{
  needle(k,X-.7,Y,1.02,1.257,tau*s.t/60)
  k.ring(X-.7,Y,1.204,1.20,.064,k.steel)
  k.playable(k.cyl(X-.7,Y,1.208,1.178,.068,k.glass,'z'))
  k.tube(arc(.456,1.169,18,b=>[X-.7+1.069*Math.sin(b),Y+1.069*Math.cos(b),1.259]),.019,translucent('#ffffff',.862))
 })
 if(k.open>.81){
  // Extend along the string through the radius, to the restored centre.
  const offset=P=>[P[0]-1.47*Math.cos(a),P[1]-1.47*Math.sin(a),.015]
  k.line([P(L-r),P(L),[bx,y,0]],slate,.047)
  k.line(arc(0,tau,64,t=>[x+r*Math.sin(t),y+r*Math.cos(t),0]),'#7b9bb5',.067)
  k.ball(x,y,0,.043,coral)
  for(const end of [origin,P(L)]){
   k.line([end,offset(end)],slate,.044)
   k.arrow(offset(P(L/2)),offset(end),cyan,.021)
  }
  k.label(...offset(P(L/2)),'L = '+s.length+' cm',.218,cyan,true)
 }
 note(k,origin,[-.673,4.606,.681],'悬点')
 note(k,P(.48*L),[-.607,3.145,.521],'摆线')
 note(k,[bx,y,r+.017],[-.206,y-.379,.516],'球心')
 note(k,[X+1.119,Y+.529,-.851],[3.732,4.078,-.413],'秒表机芯')
 note(k,[X-.38,Y-1.158,1.231],[2.426,.645,.715],'指针与表镜')
}

// The horizontal and vertical scales are intentionally independent (m / cm).
// Splitting the layers along z keeps position x identical in all three.
function transverse(k,s){
 const y=2.344,amp=.083,point=x=>[x-4,y+amp*displacement(s,x),0]
 const λ=s.speed/s.f
 const waveColor='#1675cc'
 k.shadow(0,.012,0,10.783,4.988,.193)
 k.part('平衡位置','横向标尺读位置，纵向位移按厘米放大显示。',[0,0,-1.794],()=>{
  k.box(0,.79,1.794,8.39,.427,.324,k.ink,.053)
  ruler(k,0,.81,1.962,8,.288,80,10,i=>i/10,'wavelength-ruler','m')
  for(let i=-8;i<=8;i++){
   k.rod([i/2,1.018,1.794],[i/2,y+.871,1.794],.008,translucent('#496a8a',.276))
   k.ball(i/2,y,1.794,.042,slate)
  }
  k.rod([-4,y,1.794],[4,y,1.794],.012,slate)
 })
 k.part('介质质点','质点在各自的平衡位置附近上下振动。',fixed,()=>{
  for(let i=0;i<=64;i++){
   if(Math.abs(i/8-s.x)<.058)continue
   k.playable(k.ball(...point(i/8),i%4?.049:.073,i%4?k.blue:cyan))
  }
 })
 k.part('瞬时波形','同一时刻把各质点的位移连成曲线。',[0,0,1.794],()=>{
  const at=x=>[x-4,point(x)[1],-1.794]
  // A polyline stays allocation-free as the phase changes. The denser
  // sample also resolves the limiting wavelength of half a metre.
  for(const z of [-.011,0,.011])k.line(arc(0,8,320,x=>[x-4,point(x)[1]+z,-1.794]),waveColor)
  k.rod([-4,y,-1.794],[4,y,-1.794],.008,slate)
  k.ball(...at(s.x),.071,k.red)
  const flip=clicked(a=>({dir:-a.dir}))
  const d=s.dir
  k.hot(k.arrow([-1.13*d,4.049,-1.794],[1.13*d,4.049,-1.794],cyan,.045),flip,'pointer')
  if(k.open>.82)k.hot(k.label(0,4.473,-1.794,'传播方向',.216,cyan,true),flip,'pointer')
 })
 const [x,h]=point(s.x)
 const move=(o,dx,dy,click)=>click?{play:!o.play,t:o.t>=4?0:o.t}:{x:step(o.x+dx,.1,0,8)}
 k.part('选定质点 P','横拖换一个观察点。红色质点只沿竖直方向振动。',fixed,()=>{
  k.hot(k.ball(x,h,0,.139,k.red),move,'ew-resize')
  k.hot(k.rod([x,y-amp*s.amp,0],[x,y+amp*s.amp,0],.024,coral),move,'ew-resize')
  for(const a of [-1,1])k.cyl(x,y+amp*s.amp*a,0,.082,.031,coral)
 })
 if(k.open<.82)return
 for(const z of [-1.794,1.794])k.line([[x,h,0],[x,z>0?y:h,z]],coral,.044)
 k.label(x,3.571,0,'P',.193,coral,true)
 k.label(2.93,3.804,-1.794,'瞬时波形',.215,waveColor,true)
 k.label(-2.917,4.001,-1.794,'纵向放大',.19,slate,true)
 const start=-λ/2,end=λ/2
 for(const a of [start,end]){
  k.rod([a,1.134,1.794],[a,1.494,1.794],.023,cyan)
  k.arrow([0,1.337,1.794],[a,1.337,1.794],cyan,.019)
 }
 k.label(0,1.359,1.794,k.hidden?'一段波长':'λ = '+fmt(λ)+' m',.208,cyan,true)
 k.label(-3.115,.315,1.832,'平衡位置 x / m',.202,slate,true)
 k.hot(k.label(x,y,1.794,'P₀',.17,coral,true),move,'ew-resize')
}

function refract(k,s){
 const {i,r,tangent}=plate(s)
 const X=-.505,W=2.045,d=W/2,Y=.342,offset=.116*s.error
 const x1=X+W*Math.tan(r)
 const A=t=>[X-t*tangent,Y,-d-t],B=t=>[x1+t*tangent,Y,d+t]
 const toggle=clicked(a=>({index:a.index===1.5?1.7:1.5}))
 k.shadow(0,0,0,10.998,7.016,.27)
 k.part('量角底板','在白纸上描出两条玻璃边界，在入射点作法线。',fixed,()=>{
  k.box(0,.16,0,9.123,.304,5.579,slate,.067)
  k.box(0,.31,0,8.955,.032,5.404,white,.023)
  const paper=k.plate(0,.328,0,8.915,5.373,(ctx,w,h)=>{
   ctx.fillStyle='#eaf2fa';ctx.fillRect(0,0,w,h)
   ctx.translate(w/2,h/2);ctx.scale(w/8.915,h/5.373)
   ctx.fillStyle='#d0e4f5';ctx.fillRect(-3.21,-d,6.42,W)
   ctx.strokeStyle='#7e9fbf';ctx.lineWidth=.014
   ctx.strokeRect(-3.21,-d,6.42,W)
   ctx.translate(X,-d)
   for(let a=0;a<=90;a+=5){
    ctx.save();ctx.rotate(-a*rad);ctx.fillStyle='#516e85'
    ctx.fillRect(-.006,-1.307,.012,a%15?.098:.171)
    if(a%15===0)title(ctx,0,-1.427,a,.128)
    ctx.restore()
   }
  },'parts.brick.paper')
  paper.rotation.x=-Math.PI/2;paper.renderOrder=-1
  for(const a of [-1,1])for(const b of [-1,1])bolt(k,a*4.257,.339,b*2.504,.074,true)
 })
 k.part('平行玻璃砖','两面平行时出射线与入射线平行。点击玻璃切换材料。',[0,-1.587,0],()=>{
  k.hot(k.box(0,2.33,0,6.42,.828,W,translucent('#478ccc',.312),.031),toggle,'pointer')
  for(const a of [-1,1])for(const b of [-1,1]){
   const y=2.33+b*.407,x=3.201*a
   k.rod([-3.2,y,a*d],[3.2,y,a*d],.015,'#5586a6')
   k.rod([x,y,-d],[x,y,d],.014,'#5586a6')
   k.cyl(x,2.33,b*d,.018,.821,'#6291b4')
  }
  k.rod([-3.016,2.744,.934],[2.967,2.744,.934],.018,translucent('#ffffff',.781))
 })
 const pin=(p,c,move)=>{
  const [x,h,z]=p,dy=h-Y
  const top=k.ball(x,1.748+dy,z,.129,c)
  const stem=k.cyl(x,1.185+dy,z,.024,1.054,k.steel)
  k.cyl(x,1.611+dy,z,.071,.077,k.ink)
  k.cyl(x,.665+dy,z,.044,.051,k.steel)
  if(move)for(const mesh of [stem,top])k.hot(mesh,move,'ew-resize')
 }
 const C=B(1.206);C[0]+=offset
 k.part('入射侧两针','两点定直线。横拖红针调整入射角。',[0,-1.781,0],()=>{
  for(const t of [.338,1.195]){
   const p=A(t)
   p[1]+=1.449
   pin(p,k.red,(o,dx)=>({angle:step(Math.atan(Math.tan(o.angle*rad)-dx/t)/rad,1,15,65)}))
  }
 })
 k.part('出射侧两针','从另一侧观察，使两针依次挡住入射侧两针的像。',[0,-.332,0],()=>{
  pin(B(.313),cyan)
  pin(C,s.error?k.gold:cyan,(o,dx)=>({error:step(o.error+dx/.116,.5,-5,5)}))
 })
 if(s.guides){
  k.line([[X,Y,-2.55],[X,Y,d]],slate,.065)
  for(const [u,v,c] of [[A(1.489),A(0),coral],[A(0),B(0),'#0b75de'],[B(0),B(1.416),cyan]]){
   k.rod(u,v,.019,glow(c,1,.11))
   k.arrow(u,u.map((q,j)=>q+.678*(v[j]-q)),c,.026)
  }
  for(const [a,b,c] of [[i,-1,coral],[r,1,'#0b75de']])k.line(arc(0,a,32,t=>[X+b*.814*Math.sin(t),Y,-d+b*.814*Math.cos(t)]),c)
 }
 if(k.open<.82)return
 for(const [x,,z] of [A(.338),A(1.195),B(.313),C])k.line([[x,Y,z],[x,z<0?2.107:.633,z]],slate,.052)
 for(const a of [-1,1])for(const b of [-1,1])k.line([[a*3.2,Y,b*d],[a*3.2,1.911,b*d]],'#6285a8',.066)
 k.line([[2.078,2.743,-.366],[2.486,3.271,-1.095]],slate)
 k.hot(k.label(2.486,3.271,-1.095,s.index===1.5?'玻璃砖 A':'玻璃砖 B',.215,slate,true),toggle,'pointer')
 note(k,[A(1.195)[0],3.237,A(1.195)[2]],[-3.68,3.147,-1.761],'入射针 P₁、P₂',coral)
 note(k,[C[0],1.811,C[2]],[3.427,1.922,2.458],'出射针 P₄',cyan)
 note(k,[-2.775,Y,1.932],[-3.259,.68,2.679],'量角底板')
}

export default {
 W01:{detail:'拆解碰撞小车',drawDetail:trolley,detailHint:'点击车体或配重片改变 A 车质量，点击碰撞头切换碰撞方式',detailFrame:{center:[0,2.183,0],pitch:16,yaw:-18,height:5.74,span:10.32}},
 W02:{detail:'拆解单摆',drawDetail:pendulum,detailHint:'上下拖动摆球改变摆长，点击秒表开始或暂停计时',detailFrame:{center:[0,2.741,0],pitch:7,yaw:-12,height:5.98,span:10}},
 W03:{detail:'分层看横波',drawDetail:transverse,detailHint:'拖动红色质点 P 选择观察位置，点击质点播放，点击箭头反向',detailFrame:{center:[0,2.35,0],pitch:22,yaw:-17,height:6.13,span:10.32}},
 W04:{detail:'拆解插针装置',drawDetail:refract,detailHint:'横拖红针调整入射角，横拖 P₄ 对齐出射线，点击玻璃砖标签切换材料',detailFrame:{center:[0,1.341,0],pitch:33,yaw:-6,height:6.91,span:10.21}}
}
