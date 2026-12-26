import {
  blue, ink, sub, red, aqua, clamp, F, repeat, G, R, E, C, T, P, L, grad, metal, silver,
  dark, base, drag, shadow, screw, range, select, toggle, button, scene
} from './measure-tools.js'

const dashes='stroke-dasharray="5 5"'
const rad=Math.PI/180
const round=v=>+F(v,2)
const track=(value,step)=>Math.round(value/step)*step
const brace=(x,y,z,c)=>L(x,y,x,z,c,1.8)+L(x-6,y,x+6,y,c,1.8)+L(x-6,z,x+6,z,c,1.8)
// The host can hide numerical annotations independently of the instruments.
function experiment(draw, options) {
  const init=scene(draw,options)
  return (el,set,get)=>{
    let hidden=false
    const display=s=>hidden?{...s,hidden}:s
    const model=init(el,set,()=>display(get()))
    return {...model,update(s,view,extra) {
      hidden=!!extra?.hidden
      model.update(display(s),view)
    }}
  }
}
const fluidTable = {
  oil:   { label:'油',   rho:800,  color:'#e7a325', labelColor:'#95610a' },
  water: { label:'水',   rho:1000, color:'#248dff', labelColor:'#0d61c6' },
  salt:  { label:'盐水', rho:1200, color:'#1aa49b', labelColor:'#00796c' }
}
const faces={up:['朝上',0],right:['朝右',90],down:['朝下',180],left:['朝左',270]}

export function pressureValues(s) {
  const liquid=fluidTable[s.fluid]
  // The probe centre is the reference depth. Both arms have equal cross sections.
  const pressure=liquid.rho*10*s.depth/100
  const diff=pressure/100
  return {liquid,pressure,diff,low:219+diff*4.5,high:219-diff*4.5}
}

function uTube(s,p) {
  const {low,high,diff}=p
  const glass='M556 52 V356 Q556 383 589 383 H657 Q690 383 690 356 V52'
  const redWater='M556 '+low+' V356 Q556 383 589 383 H657 Q690 383 690 356 V'+high
  const flat='stroke-linecap="butt"'
  const redLine='#c13936'
  let a=shadow(623,420,172,14)+R(490,395,266,24,8,dark)+
    R(482,388,282,21,6,base,'#a3b4c8')+
    R(510,34,226,358,16,'#d4e1ea','#9db4c4',1.5)+
    R(512,29,222,360,15,'#f9fcff','#b9ccdc')+
    R(579,42,88,329,6,'#edf3f7','#cedae5')+
    T(623,60,'cm',16,sub,600)+
    repeat(61,i=>{
      const y=84+i*4.5,val=Math.abs(15-i/2),major=i%10===0,even=i%2===0
      const len=major?23:even?15:8
      return L(580,y,580+len,y,sub,major?1.7:1)+L(666,y,666-len,y,sub,major?1.7:1)+
        (major?T(623,y+5,val,16,ink,600):'')
    })+
    P(glass,'none','#829eb4',30,flat)+P(glass,'none','#d6e9f6',27,flat)+
    P(glass,'none','#faffff',20,flat)+P(redWater,'none','#ef5d51',20,flat)+
    P('M553 '+low+' V356 Q553 379 587 379 H654 Q687 379 687 356 V'+high,'none','#ff9981',5,flat)+
    E(556,low,10,2,'#cc4135')+E(690,high,10,2,'#cc4135')+
    E(690,52,14,3,'#d7e8ee','#829aab')+E(690,52,10,2,'#6d8397')+
    R(537,38,38,27,4,dark)+R(540,55,32,5,1,'#54718b')+R(545,23,22,20,3,metal)+
    L(545,66,545,345,'#ffffffd8',2)+L(679,58,679,345,'#ffffffd8',2)
  for(const x of [524,722]) for(const y of [48,375]) a+=screw(x,y,4.2)
  if(s.guides) {
    a+=L(568,low,755,low,redLine,1.4,dashes)+L(701,high,755,high,redLine,1.4,dashes)+
      brace(756,high,low,redLine)+T(771,211,'液面差',16,sub,500,'start')+
      T(771,237,(s.hidden?'?':F(diff,2))+' cm',19,redLine,650,'start')
  }
  return a
}
function probeHead(x,y,s,p,explain) {
  const a=faces[s.face][1]
  const hand=G(0,0,
    E(0,3,29,17,dark,'#546a7c')+
    R(-12,13,24,13,4,silver,'#728997')+
    R(-32,-3,64,10,4,silver,'#657c8c')+
    E(0,-2,32,8,'#314e64','#6e889a')+
    E(0,0,27,6,'#ee6d3e','#bd4826',1.8)+
    E(0,-1,21,3,'#ffac75')+L(-21,4,22,4,'#ffdec5',1.2)+
    R(-4,13,8,13,1,'#ffffffe3')+
    (explain?repeat(3,i=>{
      const x=-18+i*18, len=20+p.pressure/220
      return L(x,-12-len,x,-14,red,2.5)+P(`M${x-5} -22 l5 10 5 -10Z`,red)
    }):''),
    'rotate('+a+')')
  return G(x,y,hand+C(0,0,45,'transparent')+
    (s.guides?C(0,0,3,'#fff','#7e3417',1):''),'',drag('probe','ns-resize'))
}
function pressureStage(s,view) {
  const p=pressureValues(s), {liquid}=p
  const explain=view==='压强示意'
  const x=253, y=100+10*s.depth, a=faces[s.face][1]*rad
  const endX=x-22*Math.sin(a),endY=y+22*Math.cos(a)
  const port={
    up:`V${y} C334 ${y+46} ${x} ${y+36} ${endX} ${endY}`,
    right:`V${y-63} C334 ${y-20} 197 ${y-83} 197 ${y-24} Q197 ${y} ${endX} ${endY}`,
    left:`V${y-37} Q334 ${y} ${endX} ${endY}`,
    down:`V${y-68} C334 ${y-25} 253 ${y-68} ${endX} ${endY}`
  }
  const hose=`M556 31 C556 8 519 14 461 14 H380 Q334 14 334 60 ${port[s.face]}`
  const c=liquid.color, label=liquid.labelColor
  const bowl='M95 52 L95 377 Q95 396 121 400 Q244 420 365 400 Q393 396 393 377 V52'
  let a1=shadow(244,406,204,22)+E(244,391,147,19,base,'#a6b8c9')+
    P(bowl,'#ffffff77','#8aafc5',2)+E(244,52,149,14,'#f8fcff69','#8cb2cd',2)+
    P('M101 100 V384 Q244 423 387 384 V100 Z',c+'39')+
    E(244,100,143,10,c+'53',c+'99')+P('M101 100 Q244 121 387 100','none',c,1.5)+
    P(hose,'none','#233c51',11)+P(hose,'none','#445d73',7)+P(hose,'none','#7a91a6',2)+
    P('M100 103 V384 Q244 423 388 384 V103Z',c+'28')+
    R(105,65,16,305,8,'#ffffff78')+R(372,65,6,301,4,'#ffffff89')+
    E(244,52,148,14,'none','#91b4cc',2)+
    P('M105 58 Q236 74 379 58','none','#fff',2)+
    repeat(30,i=>{
      const y=100+i*10, big=i%5===0
      return L(126,y,big?149:136,y,'#5c7991',big?1.6:1)+
        (big?T(167,y+6,i,16,ink,600):'')
    })+T(136,86,'cm',15,sub)+
    T(188,83,liquid.label,18,label,650)
  if(s.guides) {
    a1+=L(78,100,116,100,label,1.3,dashes)+L(78,y,116,y,label,1.3,dashes)+L(182,y,x,y,label,1.3,dashes)+brace(77,100,y,label)+
      T(66,(y+100)/2+6,F(s.depth,1),17,label,600,'end')
  }
  return a1+uTube(s,p)+probeHead(x,y,s,p,explain)
}
const pressureTask={
  id:'4.2.3',lab:'T09',title:'探究液体压强的影响因素',lesson:'P9.2',
  question:'同一深度，改变探头朝向，U 形管的液面差会变吗？',
  steps:['确认 U 形管右端通大气。放入水中，上下拖动探头，测量不同深度的液面差。',
    '保持探头中心深度不变，改变橡皮膜朝向，观察液面差。',
    '固定深度和朝向，改用盐水、油，比较液面差。'],
  principle:'液体内部同一深度向各方向的压强相等。表压 p = ρgh，h 为探头中心到自由液面的竖直距离。U 形管装有密度 1.0 g/cm³ 的红色水，液面差越大，压强越大。两臂等粗，左右分别下降、上升液面差的一半。取 g = 10 N/kg，忽略膜片弹性。',
  initial:{depth:12,fluid:'water',face:'left',guides:true},
  views:['实验装置','压强示意'],
  controls:()=>[
    range('depth','探头深度',3,25,.5,'cm',1),
    select('fluid','待测液体',Object.entries(fluidTable).map(([key,l])=>[key,l.label+' '+F(l.rho/1000)+' g/cm³'])),
    select('face','探头朝向',Object.entries(faces).map(([k,t])=>[k,t[0]])),
    toggle('guides','标出高度差')
  ],
  normalize(s){return {...s,depth:clamp(track(s.depth,.5),3,25)}},
  readouts(s) {
    const p=pressureValues(s)
    return [['待测液体',p.liquid.label],['探头朝向',faces[s.face][0]],['深度',F(s.depth)+' cm'],['液面差',F(p.diff,2)+' cm'],['表压',p.pressure+' Pa']]
  },
  hint:()=> '上下拖动探头，深度从液面起算',
  mount:experiment(pressureStage,{
    move(k,s,x,y,start,dx,dy){return {depth:clamp(track(start.depth+dy/10,.5),3,25)}}
  })
}


// At the start, the beam is held horizontal. The applied force keeps the
// chosen direction relative to the horizontal when the support is released.
const pitch=8.4, cx=450, cy=196
export function leverValues(s) {
  const a=s.angle*rad
  const arm=s.rightDistance*Math.sin(a)
  const left=s.leftForce*s.leftDistance, right=s.rightForce*arm
  const balanced=Math.abs(left-right)<1e-6
  const verdict=balanced?'保持平衡':left>right?'左端下沉':'右端下沉'
  const tangent=s.rightForce*s.rightDistance*Math.cos(a)
  const stop=balanced?0:clamp(Math.atan2(right-left,tangent)/rad,-8,8)
  return {arm,left,right,balanced,verdict,stop}
}

function leverBase() {
  return shadow(cx,412,178,17)+R(317,403,266,17,5,dark)+
    R(301,391,298,19,7,silver,'#627b90')+R(306,389,288,9,4,base)+
    R(416,373,68,22,5,dark)+R(438,155,24,222,8,metal,'#60778a')+
    R(436,162,28,81,9,dark)+
    P('M448 171 L397 275 H503 L452 171Z','#7192b8','#486e94',1.5)+
    P('M449 174 L402 268 H498 L451 174Z',grad('body'))+
    P('M450 203 L433 248 H467Z','#2564aa')+
    screw(416,265,4)+screw(484,265,4)
}
function beamBar(show) {
  return R(-286,-19,572,37,7,base,'#7194ae',1.5)+R(-284,-17,568,32,5,'#f9fcff')+
    R(-285,11,570,8,2,grad('body'))+
    repeat(61,i=>{
      const x=(i-30)*pitch, major=i%5===0
      return L(x,-17,x,major?-10:-13,'#36506a',major?1.5:1)+
        (major&&i!==30?C(x,0,5,dark,'#92aac0',2)+(show?'':T(x,-26,Math.abs(i-30),15,sub,600)):'')
    })+
    T(-270,4,'cm',13,sub,600)+T(270,4,'cm',13,sub,600)+
    C(0,0,22,dark,'#617c97',1.6)+C(0,0,16,silver)+screw(0,0,9)
}
function weights(n) {
  return L(0,0,0,54,'#49381e',3)+C(0,0,7,grad('brass'),'#916c34',1.5)+
    C(0,0,3,'#694c21')+R(-9,39,18,20,3,grad('brass'))+
    repeat(n,i=>{
      const y=54+20*i
      return E(0,y+18,29,4,'#8c622b')+R(-29,y,58,18,2,grad('brass'),'#92611d',.8)+
        E(0,y,29,3,'#f1cb85','#bb8841',1.1)+L(-4,y+2,-4,y+17,'#794d29',2)
    })+R(-31,38,62,40+n*20,5,'transparent')
}
function pullScale(f) {
  return L(0,0,0,58,ink,2.7)+C(0,0,6,metal,'#384e62',1.5)+
    R(-16,48,32,91,8,dark,'#14345a')+R(-13,50,26,84,6,'#ffffff','#9bb2ca')+
    repeat(11,i=>L(-10,59+6.6*i,i%2?0:7,59+6.6*i,sub,i%2?1:1.8))+
    T(7,63,'0',10,ink,600)+T(7,130,'5',10,ink,600)+
    R(-13,57.8+f*13.2,26,3,1,red)+L(0,139,0,146,ink,3)+
    C(0,152,7,'none','#50758e',3)+R(-31,25,62,135,7,'transparent')
}
function leverGuide(s,p) {
  const a=s.angle*rad, sA=Math.sin(a),cA=Math.cos(a)
  const lx=cx-s.leftDistance*pitch, rx=cx+s.rightDistance*pitch
  const hx=cx+p.arm*pitch*sA, hy=cy-p.arm*pitch*cA
  const maxLeft=cy-72
  const projection=s.angle!==90
    ? L(rx,cy,hx-cA*14,hy-sA*14,red,1.8,dashes)+
      G(hx,hy,P('M-10 0V10H0','none',blue,1.8),'rotate('+(s.angle-90)+')')+
      L(cx,cy,hx,hy,blue,3)+
      C(hx,hy,3.5,blue)+C(cx,cy,4,'white',blue,2)+
      T(745,62,'右侧力臂 · '+s.angle+'°',17,sub,500)+T(745,92,(s.hidden?'?':F(p.arm,2))+' cm',24,blue,650)+
      L(rx,cy,rx+42,cy,red,1.5,dashes)+
      P(`M${rx+39} ${cy} A39 39 0 0 1 ${rx+39*cA} ${cy+39*sA}`,'none',red,1.8)
    : L(rx,cy-4,rx,maxLeft,blue,1.5,dashes)+L(cx,maxLeft,rx,maxLeft,blue,2)+
      G(Math.max(cx+42,(cx+rx)/2),maxLeft-15,T(0,0,round(p.arm)+' cm',18,blue,600))
  return L(lx,cy-3,lx,maxLeft,aqua,1.4,dashes)+
    L(cx,cy-21,cx,maxLeft,rule,1.5,dashes)+
    L(lx,maxLeft,cx,maxLeft,aqua,2)+G(Math.min(cx-42,(cx+lx)/2),maxLeft-15,T(0,0,s.leftDistance+' cm',18,aqua,600))+
    projection
}
const rule='#7999b2'
function leverStage(s,view) {
  const p=leverValues(s)
  const a=s.released?p.stop*(s.play?1-(1-s.t/.32)**2:1):0
  const lx=cx-s.leftDistance*pitch*Math.cos(a*rad)
  const ly=cy-s.leftDistance*pitch*Math.sin(a*rad)
  const rx=cx+s.rightDistance*pitch*Math.cos(a*rad)
  const ry=cy+s.rightDistance*pitch*Math.sin(a*rad)
  const show=view==='力臂图'
  const cross=s.released?L(134,cy,766,cy,rule,1.2,dashes):''
  const labels=T(lx,ly-52,s.leftForce+' N',21,aqua,650)+T(rx,ry-52,round(s.rightForce)+' N',21,blue,650)
  const guide=show&&!s.released?leverGuide(s,p):labels
  const verdict=s.released?(s.hidden?'已放开':p.verdict):show?'力臂示意':'水平锁定'
  const col=s.released&&!s.hidden?(p.balanced?aqua:red):sub
  const note=R(384,16,132,38,19,'#ffffffdf','#c9d9e8')+T(cx,42,verdict,18,col,600)
  return cross+
    leverBase()+
    G(cx,cy,beamBar(show&&!s.released),'rotate('+a+')')+
    G(lx,ly,weights(s.leftForce),'',drag('leftDistance'))+
    G(rx,ry,pullScale(s.rightForce),'rotate('+(s.angle-90)+')',drag('rightDistance'))+
    guide+note
}
const leverTask={
  id:'4.2.5',lab:'T10',title:'探究杠杆的平衡条件',lesson:'P12.1',
  question:'挂点不动，把右侧的拉力改成斜向，杠杆还能保持平衡吗？',
  steps:['将杠杆调到水平。每个钩码重 1 N。拖动左右挂点，观察两侧到支点的距离。',
    '预测松手后的转动方向，放开杠杆。把能水平平衡的力和力臂记录下来。',
    '换三组不同的力和力臂，比较两侧力与力臂的乘积。',
    '把拉力改成斜向。在力臂图中找到支点到力的作用线的垂直距离。'],
  principle:'水平平衡时，两侧力使杠杆转动的方向相反，F₁l₁ = F₂l₂。力臂是支点到力的作用线的垂直距离。夹角取右侧拉力与水平线的锐角或直角。读数以松手前的水平位置为准，忽略杠杆自重的影响和摩擦。松手演示为初始转向示意，偏转限幅 8°。',
  initial:{leftForce:2,leftDistance:15,rightForce:3,rightDistance:10,angle:90,released:false,t:0,play:false},
  views:['实验装置','力臂图'],
  controls(s){return [
    range('leftForce','左侧钩码',1,5,1,'个'),
    range('leftDistance','左侧挂点',5,30,5,'cm'),
    range('rightForce','右侧拉力',.5,5,.1,'N',1),
    range('rightDistance','右侧挂点',5,30,5,'cm'),
    select('angle','拉力与水平线夹角',[[90,'90°'],[60,'60°'],[45,'45°'],[30,'30°']]),
    button(s.released?'回到水平':'放开杠杆',s=>({
      released:!s.released, t:0,
      play: !s.released&&!leverValues(s).balanced&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    }))
  ]},
  normalize(s,patch={}) {
    if(['leftDistance','leftForce','rightDistance','rightForce','angle'].some(k=>k in patch)) {
      return {...s,play:false,t:0,released:false}
    }
    return s
  },
  readouts(s){
    const p=leverValues(s)
    return [['左力 / 力臂',s.leftForce+' N · '+s.leftDistance+' cm'],
      ['右力 / 力臂',round(s.rightForce)+' N · '+round(p.arm)+' cm'],
      ['左力 × 力臂',round(p.left)+' N·cm'],['右力 × 力臂',round(p.right)+' N·cm'],
      ['释放状态',s.released?p.verdict:'水平锁定']]
  },
  hint:s=>s.released?'显示松手后的转向，读数取水平时的值':'左右拖动钩码和测力计，调整挂点后放开杠杆',
  mount:experiment(()=>'',{
    overlay:leverStage,end:()=>.32,
    move(k,s,x,y,start,dx) {
      const value=clamp(track(start[k]+dx/pitch*(k==='leftDistance'?-1:1),5),5,30)
      if(s[k]!==value) return {[k]:value}
    }
  })
}
export default [pressureTask,leverTask]
