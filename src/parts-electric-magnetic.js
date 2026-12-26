import {flux,ampere,orbit,lenz,rod} from './hs-electric-magnetic.js'
import {pi,rad,navy,blue,red,aqua,brass,black,copper,clear,f,path,range,click,pick,detail,label,note,stamp,shell,sign,turns,vector,leader,ceramic} from './parts-electric-kit.js'

const azure='#78b1e2'
function projection(k,s){
 const a=rad(s.a),c=Math.cos(a),b=Math.sin(a),y=2.412,r=1.497*Math.sqrt(s.area/50),floor=.556
 const point=t=>[r*c*Math.cos(t),y-r*b*Math.cos(t),-r*Math.sin(t)]
 const move=(start,dx,dy)=>({a:range(start.a+35*(dx-dy),0,180)})
 k.part('匀强磁场','磁通量的正负取决于磁场和所选法线的方向。',[0,0,.242],()=>{
   for(const x of [-2.678,-1.361,0,1.361,2.678])for(const z of [-.889,.392]){
     k.arrow([x,.315,z],[x,4.241,z],azure,.014+s.b*.022)
   }
   note(k,[-2.678,2.937,.392],[-3.749,3.635,.531],'磁场 B',blue)
 })
 k.part('线圈与法线','红色法线始终垂直线圈平面，转角以该法线为准。',[0,0,0],()=>{
  for(const d of [-.055,.055]){
    const ring=k.ring(b*d,y+c*d,0,r,.05,copper)
    ring.rotation.x=-pi/2;ring.rotation.y=a;k.hot(ring,move)
  }
  k.cyl(0,y,0,.04,2*r+.471,k.steel,'z')
  k.hot(k.cyl(0,y,r+.233,.157,.241,k.blue,'z'),move)
  const end=[1.71*b,y+1.71*c,0]
  k.arrow([0,y,0],end,red,.05)
  k.hot(k.ball(...end,.16,clear(red,.138)),move)
  label(k,[end[0]+.285,end[1],.051],'n',red)
  k.line(path(34,t=>[.728*Math.sin(a*t),y+.728*Math.cos(a*t),.061]),red)
  note(k,point(1.174*pi),[-3.79,1.208,.358],s.area+' cm²')
 })
 k.part('垂直磁场的投影','投影面积为 S 乘以法线夹角余弦的绝对值。',[0,y-floor,0],()=>{
  if(Math.abs(c)>.0001){
    const disk=k.cyl(0,floor,0,r,.03,clear(aqua,.285))
    disk.scale.x=r*Math.abs(c)
    k.tube(path(65,t=>[r*c*Math.cos(2*pi*t),floor,-r*Math.sin(2*pi*t)]),.015,aqua)
  }else k.rod([0,floor,-r],[0,floor,r],.018,aqua)
  note(k,[r*Math.abs(c),floor,0],[3.564,.728,.237],'投影面积',aqua)
 })
 if(k.open>.72){
  for(let i=0;i<8;i++){
    const p=point(i*pi/4)
    k.line([p,[p[0],floor,p[2]]],'#589e9d',.067)
  }
 }
 label(k,[3.783,3.166,0],s.a+'°',red,.272)
 if(!k.hidden)label(k,[3.774,2.451,0],f(flux(s),3)+' mWb',navy,.215)
}
function currentComponents(k,s){
 const a=rad(s.a),dx=s.l*.075*Math.cos(a),dy=s.l*.075*Math.sin(a)
 const y=2.34,X=-dx/2,Y=y-dy/2,w=.437
 const origin=[X,Y,w],end=[-X,Y+dy,w],angleHandle=(start,x,y)=>({a:range(start.a+(y-x)*40,0,180,5)})
 k.part('磁场与磁极','极间磁场由 N 极指向 S 极，本模型取匀强近似。',[0,0,.54],()=>{
   for(const i of [-1,1]){
     k.box(i*3.973,y,0,.899,2.821,1.429,i<0?k.red:k.blue,.102)
     k.box(i*3.542,y,0,.112,2.697,1.344,k.steel,.032)
     stamp(k,i*3.973,y,.747,.541,.633,i<0?'N':'S','white')
   }
   for(const i of [-1,0,1])k.arrow([-3.461,y+i*.937,-.54],[3.461,y+i*.937,-.54],azure,.02+s.b*.022)
   label(k,[-3.558,.268,.521],'磁场 B',blue)
 })
 k.part('通电直导线','图中红箭头表示实际电流方向，反向时安培力也反向。',[0,0,-w],()=>{
   k.hot(k.rod(origin,end,.101,copper),angleHandle)
   for(const [p,polarity] of [[origin,s.i>0],[end,s.i<0]]){
     k.hot(k.ball(...p,.141,polarity?k.red:k.ink),angleHandle)
   }
   if(s.i){
     const point=i=>[i*dx*.386-.312*Math.sin(a),y+i*dy*.386+.312*Math.cos(a),w+.168]
     vector(k,point(-Math.sign(s.i)),point(Math.sign(s.i)),red,.041)
   }
   label(k,[-2.711,4.055,.447],'电流 '+f(s.i,1)+' A',red)
 })
 const corner=[-X,Y,w+.044]
 k.part('导线的垂直投影','只有导线垂直磁场方向的投影长度贡献安培力。',[0,0,-w],()=>{
   k.line([origin,corner],navy,.058)
   if(dy>.001)k.rod(corner,[-X,Y+dy,w+.044],.032,'#eea52c')
   k.ball(...corner,.052,brass)
   note(k,[-X,Y+dy*.33,w+.044],[2.562,.388,.461],'垂直投影 '+f(s.l*Math.sin(a),1)+' cm')
 })
 k.part('安培力','方向垂直电流和磁场，大小为 B 乘电流大小与垂直投影长度。',[0,0,-w],()=>{
   const F=ampere(s)
   const tip=[0,y,w+Math.sign(F)*(.728+.894*Math.sqrt(Math.abs(F)))]
   if(Math.abs(F)>1e-6)k.arrow([0,y,w],tip,aqua,.067)
   k.ball(0,y,w,.111,aqua)
   note(k,Math.abs(F)>1e-6?tip:[0,y,w],[1.954,4.137,.125],Math.abs(F)<1e-6?'安培力为零':F>0?'安培力向外':'安培力向里',aqua)
 })
}
function orbitLayers(k,s){
 const {r,period,ccw}=orbit(s),a=2*pi*s.t/period,d=ccw?1:-1,R=.243*r
 const x=-1.579,y=2.352,z=.377,X=x+R*Math.sin(a),Y=y-d*R*Math.cos(a)
 const flip=click(start=>({out:!start.out}))
 k.part('垂直轨道面的磁场','改变磁场方向，粒子绕行方向反转。',[-x,0,1.195],()=>{
   k.box(x,y,-1.236,5.424,3.689,.031,clear(blue,.061))
   for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
     const h=-1.151,w=s.out?.441:-.441
     const p=[x+i*1.125,y+j*1.433,h-w],q=[p[0],p[1],h+w]
     k.arrow(p,q,azure,.027)
   }
   pick(k,[x,y,-1.171],[5.341,3.605,.217],flip)
   label(k,[-3.992,.484,-.959],s.out?'磁场向外':'磁场向里',blue)
 })
 k.part('粒子与圆轨道','洛伦兹力提供向心力，半径随速率增大而增大。',[-x,0,-z],()=>{
   k.ring(x,y,z,R,.017,blue)
   k.line([[x,y,z],[X,Y,z]],navy,.054)
   k.ball(x,y,z,.04,k.ink)
   k.playable(sign(k,[X,Y,z],s.q>0,.137))
   if(!k.hidden)label(k,[-1.821,.192,.295],'半径 '+f(r)+' cm')
 })
 const center=[2.761,y,z],offset=[X-x-center[0],Y-y,-z]
 const u=[Math.cos(a),d*Math.sin(a)],n=[-Math.sin(a),d*Math.cos(a)]
 const at=(i,j)=>[center[0]+u[0]*i+n[0]*j,y+u[1]*i+n[1]*j,z]
 k.part('瞬时速度','瞬时速度沿圆的切线方向，方向变化、速率不变。',offset,()=>{
   k.arrow(center,at(.617+s.v*.131,0),aqua,.047)
   k.line([at(.262,0),at(.262,.262),at(0,.262)],navy)
   k.playable(k.ball(...center,.105,k.ink))
   label(k,[2.754,4.327,.295],'切向速度 v',aqua)
 })
 k.part('洛伦兹力','洛伦兹力始终指向圆心，与速度垂直，不做功。',offset,()=>{
   k.arrow(center,at(0,.675+.486*s.b*s.v),red,.047)
   label(k,[2.767,.43,.327],'向心力 F',red)
 })
 if(k.open>.775)k.line([[X,Y,z],center],leader,.083)
}
function coilAssembly(k,s){
 const y=2.315,pole=-1.512-s.gap*.197,w=1.628,x=pole-w/2
 const a=lenz(s)
 const move=(start,dx,dy,tap)=>{
  if(tap)return {speed:0}
  const gap=range(start.gap-dx/.197,1,6)
  return gap===start.gap?null:{gap,speed:Math.sign(start.gap-gap)}
 }
 k.part('条形磁铁','线圈中的磁通量变化才会产生感应电动势。',[.349,0,0],()=>{
   for(const i of [-1,1]){
     const north=i>0?s.north:!s.north,X=x+i*w*.25
     k.hot(k.box(X,y,0,w/2,.696,.797,north?k.red:k.blue,.043),move)
     stamp(k,X,y,.411,.56,.397,north?'N':'S','white')
   }
   if(s.speed)k.arrow([x-.598*s.speed,y+.789,0],[x+.598*s.speed,y+.789,0],aqua,.047)
   note(k,[x,y-.336,.083],[x-.087,.781,.135],s.speed===0?'磁铁静止':s.speed===1?'磁铁靠近':'磁铁远离')
   k.shadow(x,.002,0,2.361,1.635)
 })
 k.part('绝缘骨架','支撑漆包线并使各匝排列稳定。',[0,0,0],()=>{
   shell(k,0,y,0,2.044,.849,.125,ceramic)
   for(const i of [-1,1]){
     shell(k,i*1.059,y,0,.125,1.158,.431,black)
     k.ring(i*1.129,y,0,.745,.021,k.steel,'x')
   }
   note(k,[.011,y+.835,0],[.084,3.959,0],'绝缘骨架')
   k.shadow(0,.004,0,3.784,2.586)
 })
 k.part('铜线绕组','每一匝的感应电动势沿绕组串联叠加。',[-3.339,0,0],()=>{
   const tips=turns(k,3.339,y,0,1.831,.944,16,.055)
   for(let i=0;i<2;i++){
     const X=tips[i][0]
     k.tube([tips[i],[X,y+1.117,.136],[X+(i-.5)*.228,y+1.233,.372]],.041,copper)
     k.cyl(X+(i-.5)*.228,y+1.233,.414,.072,.217,k.steel,'z')
   }
   note(k,[3.341,y-.941,.113],[3.381,.655,.233],'铜线绕组')
   k.shadow(3.339,.004,0,3.315,2.642)
 })
 k.part('感应磁场','闭合绕组产生的磁场阻碍磁通量的变化。',[0,0,0],()=>{
   const sign=a.sign
   k.line([[-1.242,y,0],[1.246,y,0]],leader,.069)
   if(!sign)k.ring(0,y,0,.099,.017,blue)
   if(sign)k.arrow([1.202*sign,y,0],[-1.202*sign,y,0],blue,.073)
   label(k,[0,.53,0],!sign?'无感应电流':'近端 '+a.pole+' 极 · '+a.direction,blue)
 })
}
function motional(k,s){
 const y=2.271,h=1.151*s.l,x=.741+1.328*s.v*(s.t-.5),top=y+h,bot=y-h
 const a=rod(s),z=1.169
 const flip=click(start=>({out:!start.out}))
 k.part('匀强磁场','运动电荷在磁场中受到洛伦兹力，棒的两端出现电势差。',[0,0,1.224],()=>{
   for(let i=-1;i<=2;i++)for(const side of [-1,1]){
    const X=.231+i*1.565,Y=y+side*.422*h,w=s.out?.563:-.563
    k.arrow([X,Y,-1.224-w],[X,Y,-1.224+w],azure,.018+s.b*.014)
   }
   k.hot(k.box(.893,y,-1.847,6.255,2*h+.587,.031,clear(blue,.071)),flip,'pointer')
   label(k,[2.411,.391,-1.532],s.out?'磁场向外':'磁场向里',blue)
 })
 k.part('平行导轨','两导轨间的距离决定导体棒的有效切割长度。',[0,0,0],()=>{
   for(const Y of [top,bot]){
     k.rod([-2.618,Y,0],[4.069,Y,0],.089,k.steel)
     for(const X of [-2.618,4.069])k.cyl(X,Y,0,.112,.17,brass,'x')
   }
   note(k,[-1.986,bot,0],[-1.787,.299,.273],'导轨间距 '+f(s.l,1)+' m')
 })
 k.part('电阻与开关','开关闭合才形成通路，断开时仍可有感应电动势。',[.62,0,0],()=>{
   const X=-4.018,end=[-3.239,top+(s.closed?0:.459),0]
   k.rod([X,bot,0],[X,top,0],.039,brass)
   k.rod([X,bot,0],[-3.236,bot,0],.068,k.steel)
   k.rod([X,top,0],end,.063,copper)
   const toggle=click(start=>({closed:!start.closed}))
   k.hot(k.box(...end,.294,.233,.313,k.blue,.04),toggle,'pointer')
   k.cyl(X,y,0,.188,.655,ceramic)
   for(const i of [-1,1])k.cyl(X,y+i*.297,0,.195,.069,k.steel)
   for(let j=0;j<5;j++)k.ring(X,y-.18+j*.09,0,.191,.028,copper,'y')
   label(k,[X,bot-.469,.212],s.r+' Ω',navy)
 })
 k.part('导体棒','改变速度方向或磁场方向，棒两端的极性对调。',[0,0,.149-z],()=>{
   const move=(a,dx,dy,tap)=>tap?{play:!a.play,t:a.t>=1?0:a.t}:a.v?{t:range(a.t+dx/(1.328*a.v),0,1,.001),play:false}:null
   k.hot(k.rod([x,bot-.162,z],[x,top+.162,z],.119,copper),move)
   for(const i of [-1,1]){
     const Y=y+i*h
     k.hot(k.cyl(x,Y,z,.152,.166,k.steel),move)
     if(a.emf)sign(k,[x,Y+i*.27,z],i*a.emf>0,.12)
   }
   if(s.v)k.arrow([x,y,z],[x+.258*s.v,y,z],blue,.045)
   if(a.current){
    const d=Math.sign(a.current)*h*.662
    const X=x-.285*Math.sign(s.v)
    k.arrow([X,y-d,z+.243],[X,y+d,z+.243],red,.042)
   }
   label(k,[x,top+.688,z],'导体棒')
 })
 if(k.open>.7)for(const Y of [bot,top]){
   k.line([[x,Y,0],[x,Y,z]],leader,.091)
   k.line([[-3.227,Y,0],[-2.622,Y,0]],leader,.061)
 }
}
export default {
 E06:detail('展开投影','拖动铜环或蓝色旋钮，观察垂直磁场的投影面积',projection,{yaw:-19,pitch:28}),
 E07:detail('分解安培力','拖动导线观察有效长度，绿色箭头表示安培力',currentComponents,{yaw:-21,pitch:19}),
 E08:detail('分解运动','点击粒子播放，点击磁场平面反向，右侧同步显示速度与力',orbitLayers,{yaw:-8,pitch:11}),
 E09:detail('拆解线圈','拖动磁铁，点击使其静止。电流方向从磁铁一侧看，按装配后判断',coilAssembly,{yaw:-26,pitch:16}),
 E10:detail('拆解导轨','点击铜棒播放，点击蓝色开关通断。电流按装配后的回路计算',motional,{pitch:18,yaw:-15})
}
