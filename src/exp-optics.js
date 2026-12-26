import {amber,base,circle,cos,deep,dial,glow,lens,light,round,sea,sin,slide,stamp,tau} from './exp-optics-kit.js'
import sounds from './exp-optics-sound.js'
import waves from './exp-optics-wave.js'
import lightModels from './exp-optics-light.js'
import rays from './exp-optics-rays.js'
import imaging from './exp-optics-imaging.js'
import vibrations from './exp-optics-vibrations.js'
import radio from './exp-optics-radio.js'
import devices from './exp-optics-devices.js'
import instruments from './exp-optics-instruments.js'
import frequency from './exp-optics-frequency.js'

// A separate eyepiece field is drawn on a calibrated round projection plane.
function field(k,x,y,r,key,fn){
 k.cyl(x,y,0,r+.1,.145,k.ink,'z')
 k.ring(x,y,.07,r+.066,.044,k.steel)
 return k.plate(x,y,.082,2*r,2*r,(c,W,H)=>{circle(c,W,H);fn(c)},'opt.field.'+key)
}
function cross(c){
 c.strokeStyle='rgba(46,71,88,.52)';c.lineWidth=.007
 c.beginPath();c.moveTo(-1,0);c.lineTo(1,0);c.moveTo(0,-1);c.lineTo(0,1);c.stroke()
 for(let j=-9;j<=9;j++){
   c.beginPath();c.moveTo(j/10,0);c.lineTo(j/10,j%5?.041:.085);c.stroke()
 }
}
const microscope={
 id:'OP01',lesson:'P5.5',also:['P5.2','P5.3'],title:'显微镜的两级放大',icon:'Aperture',
 question:'换用高倍物镜后，视野里能看见的完整格子更多还是更少？',
 principle:'复合显微镜的物镜形成倒立放大的实像，目镜再将实像放大。总放大倍数为两者标称倍数之积。圆窗展示标本格纹，调焦误差以虚化示意，镜组长度不按比例。',
 steps:['先将物镜设为 10 倍，调节焦距偏差使格纹清晰。','固定目镜，改用高倍物镜，比较视野内格数。','保持物镜不变，再比较目镜对总放大倍数的影响。'],
 ranges:[['obj','物镜倍数',5,40,5,10,'×'],['eye','目镜倍数',5,20,5,10,'×'],['focus','离焦量',-20,20,1,0,'μm']],
 read:s=>[['总放大倍数',s.obj*s.eye,'×'],['清晰度',s.focus===0?'合焦':'离焦',''],['像的方向','倒立','']],
 center:[0,2.63,0],height:5.75,span:9,yaw:-9,pitch:10,detail:'拆解显微镜',detailFrame:{height:7,span:10,center:[0,3.05,0]},hint:'上下拖动调焦轮使右侧视野清晰',
 draw(k,s){
  const x=-1.67,dy=s.focus*.008
  k.lift('镜座与镜臂','底座平稳支撑镜筒、载物台和照明系统。',[.17,0,-1.14],()=>{
   base(k,-1.76,3.34,2.24,deep)
   k.tube([[-2.61,.37,-.2],[-2.93,1.35,-.2],[-3.11,2.92,-.2],[-2.77,3.76,-.2],[x,3.76,-.2]],.26,light)
   k.box(-2.77,2.7,-.12,.72,2.06,.62,light,.19)
   k.box(-2.27,3.71,0,1.42,.52,.59,light,.11)
   k.cyl(-2.8,2.89,.23,.47,.28,deep,'z')
  })
  k.lift('调焦手轮','转动手轮可微调镜组与标本的距离。',[-1.02,0,.93],()=>{
   dial(k,-2.8,2.89,.481,.405,k.ink,s.focus*.14)
   k.hot(k.cyl(-2.8,2.89,.659,.155,.154,k.blue,'z'),slide('focus',24,-20,20,1,'y'),'ns-resize')
  })
  k.lift('目镜与镜筒','目镜观察物镜的中间像。',[0,.98,0],()=>{
   k.cyl(x,3.96+dy,0,.359,1.29,light)
   for(const [y,r,h,col] of [[3.39,.389,.18,deep],[4.52,.371,.11,k.steel],[4.72,.265,.32,k.ink],[4.949,.329,.156,k.ink],[5.026,.205,.027,sea]])k.cyl(x,y+dy,0,r,h,col)
   stamp(k,x,4.07+dy,.365,.63,.22,'×'+s.eye)
  })
  k.lift('物镜转换器','物镜靠近标本，形成倒立放大的实像。',[1.24,.14,.42],()=>{
   k.cyl(x,3.14+dy,0,.573,.235,k.steel)
   k.cyl(x,3.18+dy,0,.58,.078,k.ink)
   for(let i=-1;i<=1;i++){
    const a=[x+i*.394,3.08+dy,i?-.08:.1],b=[x+i*.665,(i?2.61:2.45-s.obj*.004)+dy,i?-.08:.1]
    k.rod(a,b,.158,k.steel)
    k.rod(a.map((n,j)=>n*.27+.73*b[j]),b,.164,[k.blue,amber,k.red][i+1])
    k.ball(...b,.094,deep)
   }
  })
  k.lift('载物台与切片','玻片固定标本，通光孔让下方照明光通过。',[1.11,-.12,.83],()=>{
   k.box(x,1.75,0,2.33,.19,1.65,k.ink,.045)
   k.cyl(x,1.852,0,.349,.02,glow('#fdf3c1'))
   k.box(x,1.89,0,1.535,.053,.689,k.glass)
   for(const i of [-1,1])k.box(x+.692*i,1.94,-.145,.092,.059,.75,k.steel,.017)
   k.cyl(x,1.52,0,.382,.256,deep)
  })
  k.lift('照明器','给透明标本提供透射光。',[-.47,.05,1.23],()=>{
   k.cyl(x,.598,0,.62,.43,light)
   k.cyl(x,.866,0,.488,.125,k.ink)
   k.cyl(x,.936,0,.409,.037,glow('#fff5b2'))
   k.cyl(x,1.16,0,.311,.47,glow('#ffdf77',.19))
  })
  k.lift('目镜视场','圆窗中的标本随倍率变化；刻度线保持不动。',[.61,.08,-.18],()=>{
   const m=s.obj*s.eye
   const disk=field(k,2.18,2.82,1.593,'obj'+m+'/'+s.focus,c=>{
    c.fillStyle='#ebfae7';c.fillRect(-1,-1,2,2)
    c.save();c.scale(m/100,m/100)
    c.filter='blur('+Math.abs(s.focus)*.77+'px)'
    const b=Math.ceil(400/m)+1
    for(let i=-b;i<=b;i++)for(let j=-2*b;j<=2*b;j++){
     const u=i*.541+(j%2)*.22,v=j*.238
     c.fillStyle=(i+j)%2?'#a3d4af':'#b7e0bf';c.strokeStyle='#497059';c.lineWidth=.012
     c.beginPath();c.roundRect(u-.269,v-.119,.538,.236,.045);c.fill();c.stroke()
     c.fillStyle='#506d90';c.beginPath();c.ellipse(u-.053,v,.058,.035,-.27,0,tau);c.fill()
    }
    c.restore();cross(c)
   })
   k.hot(disk,slide('obj',10,5,40,5),'ew-resize')
   if(!k.hidden)stamp(k,2.18,.826,0,1.68,.312,m+' ×')
  })
 }
}

const telescope={
 id:'OP02',lesson:'P5.5',title:'天文望远镜与视角',icon:'Aperture',
 question:'怎样搭配两片凸透镜，使远处的目标看起来更大？',
 principle:'开普勒式望远镜在正常调焦时，两片薄透镜相距两焦距之和。物镜把远物成像在目镜的物方焦平面内，角放大率的绝对值等于物镜焦距除以目镜焦距，观察到倒像。右侧显示视场示意。',
 steps:['比较物镜和目镜的大小、安装位置。','固定目镜焦距，逐渐增大物镜焦距。','调长目镜焦距，对比视场中月面大小与镜间距。'],
 ranges:[['fo','物镜焦距',30,60,5,45,'cm'],['fe','目镜焦距',5,15,1,9,'cm']],
 read:s=>[['角放大率',round(s.fo/s.fe),'×'],['镜间距',s.fo+s.fe,'cm'],['像的方向','倒立','']],
 span:10.5,height:5.55,center:[0,2.42,0],yaw:-19,pitch:12,detail:'拆解望远镜',hint:'横拖蓝色调焦筒改变物镜焦距，比较右侧视场',
 draw(k,s){
  const x=-3.85,y=3.56,L=(s.fo+s.fe)*.064,m=s.fo/s.fe
  k.lift('三脚架','保持瞄准方向稳定。',[0,0,-1.55],()=>{
   for(let i=0;i<3;i++){
    const a=i*tau/3-.44,p=[-1.96+1.58*cos(a),.137,1.58*sin(a)],b=[-1.96,2.191,0]
    k.rod(p,b,.094,k.steel);k.rod(p.map((u,j)=>u*.6+b[j]*.4),b,.132,k.ink);k.ball(...p,.137,k.ink)
   }
   k.cyl(-1.96,2.28,0,.361,.39,deep)
   k.cyl(-1.96,2.67,0,.127,.51,k.steel)
   k.box(-1.96,2.99,0,.84,.318,.681,k.ink,.04)
   dial(k,-1.96,2.43,.326,.19,k.blue)
  })
  k.lift('物镜','长焦距凸透镜收集来自远处的光线。',[-.83,.57,0],()=>{
   lens(k,x,y,.636);k.cyl(x+.13,y,0,.77,.189,deep,'x')
   k.cyl(x-.064,y,0,.603,.036,sea,'x')
   k.ring(x-.09,y,0,.728,.058,k.steel,'x')
  })
  k.lift('镜筒与抱箍','镜间距随两个焦距调整。',[0,.95,0],()=>{
   k.cyl(x+1.074,y,0,.598,1.836,light,'x')
   for(const dx of [.34,1.69,1.98])k.cyl(x+dx,y,0,.623,.108,k.ink,'x')
   k.cyl(x+1.016,4.38,0,.119,1.132,deep,'x')
   k.cyl(x+.398,4.38,0,.164,.21,k.ink,'x')
   k.cyl(x+1.16,4.226,0,.078,.31,k.steel)
   k.hot(k.cyl(x+1.918+(L-1.918)/2,y,0,.36,L-1.918,k.blue,'x'),slide('fo',15,30,60,5),'ew-resize')
  })
  k.lift('目镜','短焦距凸透镜放大物镜所成的像。',[.73,-.52,.36],()=>{
   k.cyl(x+L,y,0,.409,.212,k.steel,'x')
   for(let i=0;i<5;i++)k.cyl(x+L+.139+i*.058,y,0,.34,.046,k.ink,'x')
   k.cyl(x+L+.408,y,0,.242,.054,sea,'x')
  })
  k.lift('月面视野','同一目标的视角按放大率改变。',[.27,0,.48],()=>{
   field(k,3.175,2.57,1.46,'moon'+m,c=>{
    c.fillStyle='#0c1c32';c.fillRect(-1,-1,2,2)
    c.save();c.scale(m*.132,m*.132)
    const g=c.createRadialGradient(-.53,-.21,.063,.05,0,1.18);g.addColorStop(0,'#f7ead8');g.addColorStop(1,'#839aba')
    c.beginPath();c.arc(0,0,1,0,tau);c.fillStyle=g;c.fill();c.clip()
    for(let i=0;i<60;i++){
     const a=i*5.254,r=.12+.833*(i%9)/8
     c.beginPath();c.arc(r*sin(a),r*cos(a),.015+.105*(i%11)/10,0,tau);c.fillStyle='#23365831';c.fill()
     c.strokeStyle='#fffbf232';c.lineWidth=.011;c.stroke()
    }
    c.restore()
   })
   if(!k.hidden)stamp(k,3.175,.725,0,1.716,.32,round(m)+' ×')
  })
 }
}

export default [microscope,telescope,...lightModels,...rays,...sounds,...waves,...imaging,...vibrations,...radio,...devices,...instruments,...frequency]
