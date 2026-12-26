import {pi,tau,sin,cos,copper,dark,enamel,ice,fix,adjust,tag,base,stand,meter,define,click,terminal} from './exp-electric-kit.js'

const force=s=>8.99e9*(s.q*1e-9)**2/(s.d*.01)**2
function torsion(k,s){
 const F=force(s),angle=F*.1/.00001
 base(k,'库仑扭秤',fix(F*1e6,2)+' μN',7.665,4.283)
 k.lift('扭丝与读数盘','调节扭丝上端，使横杆保持在原位。扭转角增大表示平衡力矩增大。',[0,.836,-.943],()=>{
   for(const d of [-1,1])k.cyl(d*1.693,2.248,-.609,.067,3.051,k.steel)
   k.box(0,3.751,-.346,3.597,.128,1.218,dark,.043)
   k.cyl(0,3.883,0,.893,.136,enamel)
   k.ring(0,3.959,0,.866,.035,k.gold,'y')
   for(let j=0;j<48;j++){
     const a=tau*j/48
     k.rod([.686*sin(a),3.962,.686*cos(a)],[.817*sin(a),3.962,.817*cos(a)],.011,dark)
   }
   k.arrow([0,3.999,0],[.794*sin(angle*s.dir),3.999,.794*cos(angle)],k.red,.034)
   k.cyl(0,2.926,0,.015,2.124,k.gold)
   k.cyl(0,4.114,0,.166,.287,k.steel)
 })
 k.lift('轻杆与小球','左端为配重，右端小球带电。扭丝力矩平衡静电力矩。',[-1.318,.343,.865],()=>{
   k.rod([-1.341,1.869,0],[1.327,1.869,0],.036,dark)
   k.cyl(0,1.869,0,.112,.166,copper)
   k.ball(-1.328,1.869,0,.239,k.steel)
   adjust(k,k.ball(1.328,1.869,0,.202,k.red),'q',1,8,.5,true)
   k.arrow([1.328,1.87,0],[1.328,1.87,-s.dir*(.296+F*1506)],k.blue,.031)
 })
 k.lift('可移动带电球','改变两球球心的间距，保持带电量大小相等。',[1.218,-.131,.432],()=>{
   const z=.057*s.d
   k.box(1.328,.821,1.021,.656,.201,1.993,dark,.061)
   k.box(1.328,1.021,z,.559,.158,.372,k.steel,.032)
   k.cyl(1.328,1.444,z,.041,.827,enamel)
   adjust(k,k.ball(1.328,1.869,z,.202,s.dir>0?k.red:k.blue),'d',8,30,1)
 })
}
const outside=s=>s.U/s.d*100
function cage(k,s){
 base(k,'静电屏蔽',fix(s.cage?0:outside(s))+' V/m',8.231,3.769)
 k.lift('两侧平行板','按近似匀强场处理。板电势差越大，板间场强越大。',[.034,.239,-1.753],()=>{
   for(const d of [-1,1]){
     const x=d*(2.062+s.d*.046)
     const plate=k.box(x,2.597,0,.102,3.239,2.621,k.steel,.046)
     adjust(k,plate,'d',10,30,1)
     k.box(x,.902,0,.576,.353,2.684,dark,.042)
     k.box(x,2.514,1.331,.162,2.913,.089,d<0?k.red:k.blue)
     for(let j=-2;j<=2;j++){
       if(s.cage){
         const lo= d<0?x+.111:1.48,hi=d<0?-1.48:x-.111
         k.arrow([lo,2.587+j*.561,0],[hi,2.587+j*.561,0],k.blue,.027)
       }else if(d>0)k.arrow([.108-x,2.587+j*.561,0],[x-.108,2.587+j*.561,0],k.blue,.027)
     }
   }
 })
 k.lift('导电屏蔽罩','静电平衡时，封闭导体内部的空腔若无电荷，空腔电场为零。笼线用于示意封闭导体。',[-.764,.637,1.215],()=>{
   const off=s.cage?0:1.324
   k.cyl(0,.912,0,1.44,.129,dark)
   for(let i=0;i<18;i++){
     const x=1.327*cos(i*pi/9),z=1.327*sin(i*pi/9)
     const rod=k.cyl(x,2.394+off,z,.023,2.861,s.cage?k.steel:ice)
     k.hot(rod,click(q=>({cage:1-q.cage})),'pointer')
   }
   for(let j=0;j<7;j++)k.ring(0,.978+off+.472*j,0,1.333,.024,s.cage?copper:ice,'y')
   if(s.cage)k.cyl(0,3.806,0,1.343,.041,k.steel)
 })
 k.lift('腔内电场探针','红色箭头表示撤去屏蔽时的电场，装上屏蔽后指示归零。',[.877,-.179,.938],()=>{
   k.cyl(0,1.695,0,.096,1.508,k.steel)
   k.ball(0,2.464,0,.189,s.cage?k.gold:k.red)
   if(!s.cage)k.arrow([0,2.464,.035],[.277+outside(s)/3200,2.464,.035],k.red,.042)
   tag(k,0,1.507,.211,k.hidden?'—':s.cage?'E = 0':'E ≠ 0')
 })
}
const potential=s=>s.U*(1-s.x/100)
function equipotential(k,s){
 const x=-3+6*s.x/100
 base(k,'等势线描绘仪',fix(potential(s),2)+' V',7.728,4.636)
 k.lift('导电纸与条形电极','用恒定电流场模拟静电场，忽略导电纸边缘效应。左端为高电势，右端为参考零电势。',[0,-.139,-1.327],()=>{
   k.box(0,.786,0,6.375,.141,3.747,dark,.058)
   for(const d of [-1,1]){
     k.box(d*3,.933,0,.163,.118,3.698,copper,.021)
     terminal(k,d*3,1.074,1.644,d<0?k.red:dark)
   }
   for(let j=0;j<=20;j++){
     const v=-3+j*.30
     k.line([[v,.867,-1.677],[v,.867,1.677]],j%5?'#347489':'#6bc5c8')
   }
   for(let j=-5;j<=5;j++)k.line([[-2.92,.867,j*.292],[2.92,.867,j*.292]],'#42617a')
 })
 k.lift('活动探针','探针横向移动改变电势，平行于电极移动时电势不变。',[.489,.798,.741],()=>{
   const z=.29*s.row
   k.cyl(x,1.087,z,.047,.439,k.gold)
   adjust(k,k.cyl(x,1.578,z,.155,.718,k.red),'x',0,100,1)
   k.tube([[x,1.938,z],[x,2.362,z-.138],[.33+x*.3,2.851,-1.327],[.611,2.724,-1.963]],.044,k.red)
   k.rod([x,.902,-1.655],[x,.902,1.655],.031,k.gold)
 })
 k.lift('高内阻电压表','测量探针所在点相对于右电极的电势差。',[-1.379,.238,-.787],()=>{
   stand(k,0,-1.907,2.041)
   meter(k,0,2.542,-1.935,'V',potential(s)/12)
   k.tube([[-.664,2.009,-1.837],[-1.635,1.337,-2.084],[2.68,1.346,-1.996],[3,1.008,-1.777]],.033,k.ink)
 })
}
export default define([
 {id:'EM42',lesson:'B3.9.2',title:'库仑扭秤与平方反比',
  question:'如果电荷量不变、两球间距加倍，扭转角会减小到多少？',principle:'把两球看作点电荷，静电力大小 F = kq²/r²，k 取 8.99×10⁹ N·m²/C²。取力臂 0.10 m，扭转系数 1.0×10⁻⁵ N·m/rad。调回原位需要的扭转角大小 θ = Fℓ/κ。',
  ranges:[['d','球心间距',8,30,1,12,'cm'],['q','电荷量大小',1,8,.5,6,'nC']],choices:[['dir','电性',[[1,'同号'],[-1,'异号']],1]],
  steps:['固定电荷量，记录扭转角。','把距离加倍后再次读数。','切换异号电荷，观察施力方向。'],
  read:s=>[['静电力',fix(force(s)*1e6,3),'μN'],['扭转角大小',fix(force(s)*.1/.00001*180/pi,3),'°'],['作用',s.dir>0?'排斥':'吸引','']],
  draw:torsion,center:[0,1.817,0],height:6.724,detailFrame:{height:7.851,center:[0,1.875,0]},pitch:28,yaw:-27,hint:'横拖前球调间距 · 上下拖动后球调电荷量'},
 {id:'EM43',lesson:'B3.9.4',also:['B3.9.3'],title:'静电屏蔽与法拉第笼',
  question:'增大外加电压，理想封闭导体空腔内的电场会改变吗？',principle:'导体达到静电平衡且空腔内无电荷时，腔内电场为零。未屏蔽时近似按 E = U/d 计算。金属网仅示意封闭外壳。该结论仅限静电场。',
  ranges:[['U','外加电压',10,200,10,100,'V'],['d','极板间距',10,30,1,20,'cm']],choices:[['cage','屏蔽罩',[[0,'移开'],[1,'合上']],1]],
  steps:['移开屏蔽罩，比较场强与板距。','合上屏蔽罩，观察探针。','保持屏蔽，逐渐提高电压。'],
  read:s=>[['无屏蔽场强',fix(outside(s),1),'V/m'],['探针读数',fix(s.cage?0:outside(s),1),'V/m']],
  draw:cage,center:[0,2.398,0],height:6.097,detailFrame:{center:[0,2.617,0],height:7.239,span:11.502},hint:'点击网罩切换屏蔽 · 横拖极板改变距离'},
 {id:'EM44',lesson:'B3.10.1',also:['B3.10.2','B3.10.3'],title:'导电纸描绘等势线',
  question:'为什么探针在某些方向移动时电压表读数不变？',principle:'两平行条形电极之间取线性电势分布。左极电势 U，右极电势零。探针位于两极间距的比例 x 处时，电势为 U(1 − x)。等势线垂直于电场线。',
  ranges:[['x','距左端比例',0,100,1,40,'%'],['row','纵向格数',-5,5,1,2,'格'],['U','电极间电压',1,12,1,6,'V']],
  steps:['沿横向移动探针，记录各点电势。','只改变纵向格数，寻找等势点。','改变电压，比较同位置的电势。'],
  read:s=>[['探针电势',fix(potential(s),2),'V'],['左极至探针电势差',fix(s.U-potential(s),2),'V']],
  draw:equipotential,center:[0,1.732,0],height:6.666,pitch:31,yaw:-7,hint:'横拖红色探针 · 从俯视观察等势线'}
])
