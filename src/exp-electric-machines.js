import {tau,sin,cos,sqrt,copper,bronze,dark,enamel,ice,curve,fix,adjust,tag,base,stand,helix,meter,define,click} from './exp-electric-kit.js'

const energy=lambda=>1239.842/lambda
const emitted=s=>s.intensity>0&&energy(s.lambda)>4.3
const residue=s=>emitted(s)?Math.max(0,1-s.intensity*s.sec/15):1
function zinc(k,s,t){
 const light=s.lambda<380?'#9458f4':s.lambda<460?'#1676f4':'#38bad0',y=2.728
 base(k,'锌板光电实验',fix(energy(s.lambda),2)+' eV',8.196)
 k.lift('可调波长光源','紫外光用紫色示意。横拖旋钮改变入射波长，观察能否使电子逸出。',[-.793,.559,.342],()=>{
   stand(k,-2.822,0,2.109)
   k.box(-2.822,y,0,1.399,1.815,1.468,dark,.106)
   k.box(-2.822,y,.734,1.242,1.647,.052,enamel,.026)
   k.cyl(-2.822,y-.184,.836,.291,.165,k.steel,'z')
   adjust(k,k.cyl(-2.822,y-.184,.933,.254,.087,dark,'z'),'lambda',200,500,5)
   k.label(-2.822,3.199,.789,'UV',.243,'#155176',true)
   for(const d of [-1,1])k.cyl(-2.822,y+.671*d,.776,.046,.031,k.steel,'z')
   k.box(-2.067,y,0,.158,1.247,1.189,k.steel,.052)
   k.box(-1.971,y,0,.052,1.129,1.036,s.intensity?light:dark,.014)
   k.tube([[-3.462,y,0],[-3.822,2.153,.119],[-3.65,.916,.166],[-2.878,.779,.111]],.032,dark)
 })
 k.lift('锌板和绝缘支架','锌的逸出功取 4.30 eV。锌板先带负电，光电子逸出后，原有负电荷量减少。',[0,1.071,-.799],()=>{
   stand(k,.419,0,1.751)
   k.cyl(.419,1.445,0,.131,.733,enamel)
   k.box(.419,y,0,.094,1.946,1.798,k.steel,.031)
   k.ring(.419,y,0,.734,.023,dark,'x')
   k.cyl(.58,y+.651,0,.093,.303,k.gold,'x')
   for(let j=0;j<Math.round(9*residue(s));j++){
     k.ball(.351,y+.543*sin(j*tau/9),.543*cos(j*tau/9),.059,k.blue)
   }
 })
 k.lift('照射区域','频率超过阈值才有电子逸出。动画用蓝色小球标示光电子，放电终点只表示负电已耗尽。',[.286,-.134,1.432],()=>{
   const beam=k.box(-.792,y,0,2.299,1.118,1.014,{color:light,opacity:.048*s.intensity,roughness:.49})
   adjust(k,beam,'intensity',0,5,1,true)
   if(s.intensity)for(const d of [-1,1])k.arrow([-1.791,y+.326*d,0],[-.089,y+.326*d,0],light,.018)
   if(emitted(s)&&residue(s)>0)for(let j=0;j<s.intensity*2;j++){
     const phase=(j*.351+t*.93)%1
     k.ball(.334-.981*phase,y+(.339+phase*.64)*cos(j*1.45),(.429+.433*phase)*sin(j*1.45),.042,k.blue)
   }
 })
 k.lift('指针验电器','指针偏角示意剩余负电荷量的绝对值。点击集电球重新给锌板充电。',[.498,.621,.348],()=>{
   stand(k,2.577,0,1.631)
   meter(k,2.577,2.012,0,'Q',residue(s))
   k.cyl(2.577,3.117,0,.095,.45,k.gold)
   k.hot(k.ball(2.577,3.418,0,.176,k.gold),click(()=>({sec:0})),'pointer')
   k.tube([[.712,y+.651,0],[1.077,3.775,0],[1.953,3.85,0],[2.577,3.418,0]],.027,copper)
 })
}
function influence(k,s,t){
 const q=s.n*.6,U=q/s.C
 base(k,'感应起电机',fix(U,2)+' kV',8.18,3.21)
 const y=2.565
 for(const side of [-1,1]){
   const z=side*.231
   k.lift(side>0?'前圆盘':'后圆盘','两块绝缘圆盘反向旋转，金属箔片通过感应和电刷反复转移电荷。',[1.189*side,.861,side*.917],()=>{
     k.cyl(0,y,z,1.663,.043,k.glass,'z')
     k.ring(0,y,z,1.668,.047,bronze)
     k.cyl(0,y,z,.244,.149,k.gold,'z')
     for(let j=0;j<20;j++){
       const a=tau*(j/20+side*t*.037)
       const o=k.box(1.221*cos(a),y+1.221*sin(a),z+.028*side,.652,.15,.035,j%2?k.steel:enamel,.012)
       o.rotation.z=a
     }
     for(const d of [-1,1]){
       k.rod([0,y,z*1.752],[1.179*d,y+.886*side*d,z*1.752],.041,k.gold)
       k.rod([1.179*d,y+.886*side*d,z*1.752],[1.179*d,y+.886*side*d,z*1.154],.061,dark)
     }
   })
 }
 k.lift('传动机构','曲柄驱动两圆盘相向转动。摇动动画仅显示传动方向，累计圈数由参数设定。',[0,-.271,-1.078],()=>{
   stand(k,0,-.681,y)
   k.cyl(0,y,0,.087,1.587,k.steel,'z')
   const a=t*tau*.159,x=.635*cos(a),h=y+.635*sin(a)
   k.rod([0,y,.781],[x,h,.781],.069,copper)
   adjust(k,k.cyl(x,h,1.084,.1,.64,dark,'z'),'n',0,100,1)
 })
 k.lift('集电梳与贮电瓶','两侧分别收集异号电荷。绝缘柄上的集电球可用来比较电势差。',[0,.437,1.741],()=>{
   for(const d of [-1,1]){
     const x=2.543*d
     k.cyl(x,1.574,0,.561,1.657,k.glass)
     k.cyl(x,1.398,0,.499,1.246,k.steel)
     k.cyl(x,2.418,0,.593,.137,dark)
     k.cyl(x,3.057,0,.054,1.218,k.gold)
     k.rod([x,y,0],[d*1.851,y,0],.042,copper)
     for(let i=-2;i<=2;i++)k.rod([d*1.861,y,.18*i],[d*1.71,y,.18*i],.013,k.gold)
     const tip=.524
     k.rod([x,3.627,0],[x,4.422,0],.052,k.gold)
     k.rod([x,4.422,0],[tip*d,4.422,0],.046,k.gold)
     k.ball(tip*d,4.422,0,.169,k.gold)
     tag(k,x,1.375,.514,d<0?'−':'+',.593,d<0?k.blue:k.red)
   }
 })
}
function vdg(k,s,t){
 const Q=s.n*s.t,r=.859+s.r*.009,x=-.878
 base(k,'范德格拉夫起电机',fix(8.99*Q/s.r*100,1)+' V')
 k.lift('绝缘塔与输送带','绝缘带把电荷送到穹顶内部，再由金属梳转移到外表面。',[-1.277,.082,-.411],()=>{
   k.cyl(x,1.919,0,.544,2.082,ice)
   for(const y of [1.13,2.943])k.cyl(x,y,0,.29,.697,dark,'z')
   for(const d of [-1,1]){
     k.box(x+d*.294,2.03,0,.038,1.827,.39,enamel)
     for(let j=0;j<6;j++){
       const h=1.166+1.751*((j/6+t*.175*s.n)%1)
       if(d===1)k.ball(x+.326,h,.116,.045,k.red)
     }
   }
   k.cyl(x,1.082,0,.743,.352,dark)
   for(let j=-2;j<=2;j++)k.rod([x+.71,1.419,j*.077],[x+.402,1.419,j*.077],.014,k.gold)
 })
 k.lift('金属穹顶','在孤立导体球近似下，电势与积累的电荷量成正比，与球半径成反比。',[.964,.632,.395],()=>{
   adjust(k,k.ball(x,3.468,0,r,k.steel),'r',10,30,1)
   k.ring(x,3.464,0,r,.014,dark,'y')
   const count=Math.round(Q*.37)
   for(let j=0;j<count;j++){
     const z=2*(j+.5)/count-1,a=j*2.399963,v=sqrt(1-z*z)*(r+.012)
     k.ball(x+v*cos(a),3.468+z*(r+.012),v*sin(a),.044,k.red)
   }
 })
 k.lift('参考电极','参考电极用于比较电势。模型按孤立球计算，忽略附近物体与空气放电。',[.526,.142,1.257],()=>{
   stand(k,2.142,0,3.427)
   k.ball(2.142,3.478,0,.364,k.steel)
   k.tube([[2.142,1.081,0],[2.59,1.107,.273],[2.786,.779,.669]],.041,dark)
   k.cyl(2.786,.773,.669,.108,.117,k.gold)
 })
}
function jump(k,s,t){
 const v=s.closed?s.v:0
 const h=v*v/19.6
 const p=Math.min(1,t*.45%1*1.413)
 const dy=4*h*p*(1-p)*5.067
 base(k,'跳环实验',fix(100*h)+' cm')
 k.lift('原线圈与铁芯','线圈中的电流迅速变化时，穿过金属环的磁通量改变。',[-1.283,-.094,.051],()=>{
   k.cyl(-1,2.388,0,.326,3.317,k.steel)
   k.cyl(-1,1.382,0,.697,1.151,bronze)
   helix(k,-1,1.377,0,.711,1.072,16,'y',.036)
   for(const y of [.851,1.946])k.cyl(-1,y,0,.816,.135,dark)
 })
 k.lift('可换金属环','闭合金属环可形成感应电流，开口环不能形成持续的环流。点击切换。',[1.569,.148,.659],()=>{
   const ring=k.tube(curve(55,u=>[.602*cos(u*(tau-(s.closed?0:.714)))-1,2.124+dy,.602*sin(u*(tau-(s.closed?0:.714)))]),.105,k.steel)
   k.hot(ring,click(q=>({closed:1-q.closed})),'pointer')
   if(s.closed&&p<1&&p>.05)k.arrow([-.229,2.124+dy,0],[-.229,2.124+dy+(p<.5?.494:-.494),0],k.red,.032)
 })
 k.lift('高度标尺','标尺零点取在线圈顶部。环离开磁场后根据竖直上抛模型运动。',[.693,.082,-.853],()=>{
   k.box(1.246,2.613,0,.696,3.784,.155,enamel,.033)
   for(let i=0;i<=20;i++){
     const y=2.124+5.067*i*.02
     k.box(1.026,y,.092,i%5?.191:.271,.017,.029,dark)
     if(i%5===0)k.label(1.381,y,.109,i*2,.115,'#235069',true)
   }
   k.box(1.253,2.124+dy,.138,.734,.027,.029,k.red)
   tag(k,2.534,2.781,0,'cm',.782)
   k.cyl(2.534,1.753,0,.029,2.013,k.steel)
 })
}
export default define([
 {id:'EM45',lesson:'X3.4.2',title:'锌板光电效应与验电器',icon:'Sun',animate:true,
  question:'带负电的锌板用强可见光和较弱紫外光照射，哪一种能使指针回落？',
  principle:'取锌的逸出功 4.30 eV，光子能量约为 1240/λ eV，波长以 nm 计。超过阈值时电子逸出，剩余负电减少。指针按光强和观察时间线性回落，仅作定性演示，未模拟中和后的过程。',
  steps:['用 450 nm 的光提高光强，观察指针。','调到 250 nm，改变观察时刻。','调节波长，找出指针开始回落的范围。'],
  ranges:[['lambda','波长',200,500,5,250,'nm'],['intensity','相对光强',0,5,1,3,'档'],['sec','照射时长',0,5,.25,2,'s']],
  read:s=>[['光子能量',fix(energy(s.lambda),3),'eV'],['极限波长',fix(1239.842/4.3,1),'nm'],['最大初动能',emitted(s)?fix(energy(s.lambda)-4.3,3):0,'eV'],['指针趋势',emitted(s)?'趋近零位':'维持原位','']],
  draw:zinc,yaw:-21,hint:'横拖光源旋钮调波长 · 点击验电器铜球回到初始时刻'},
 {id:'EM46',lesson:'P15.1',title:'手摇感应起电机',animate:true,
  question:'电荷分离后，相同的集电量能在不同贮电瓶上产生相同的电压吗？',
  principle:'绝缘盘反向转动，金属箔片通过静电感应和电刷转移电荷。示意每圈收集 0.6 nC，贮电瓶总等效电容为 C，电势差 U = Q/C。忽略漏电和放电。动画显示转向，累计圈数由参数指定。',
  steps:['观察两个圆盘旋转方向。','固定电容，比较不同圈数下的电压。','保持圈数，增大贮电瓶的等效电容。'],
  ranges:[['n','累计转数',0,100,1,50,'圈'],['C','等效电容',50,200,10,100,'pF']],
  read:s=>[['收集电荷量',fix(s.n*.6),'nC'],['两端电势差',fix(.6*s.n/s.C,3),'kV']],
  draw:influence,height:5.754,center:[0,2.3,0],pitch:10,hint:'横拖摇柄改变累计圈数 · 观察两侧贮电瓶'},
 {id:'EM47',lesson:'B3.9.1',also:['B3.9.4'],title:'范德格拉夫起电机',animate:true,
  question:'转移相同的电荷量，增大金属穹顶半径会怎样影响电势？',
  principle:'绝缘带把电荷转移到金属穹顶。用孤立导体球近似，电势 U = kQ/R，Q = It。球半径及带速为示意，忽略漏电和击穿，红点代表金属表面积累的正电荷。',
  steps:['改变输送电流，观察输送带。','延长收集时间，记录电势。','保持总电荷量不变，比较不同半径的穹顶。'],
  ranges:[['r','穹顶半径',10,30,1,20,'cm'],['n','输送电流',.5,5,.5,2,'nA'],['t','收集时间',0,20,1,8,'s']],
  read:s=>[['电荷量',fix(s.n*s.t),'nC'],['穹顶电势',fix(899*s.n*s.t/s.r,1),'V']],
  draw:vdg,center:[0,2.327,0],height:5.591,hint:'横拖金属穹顶调整半径'},
 {id:'EM48',lesson:'X2.2.1',also:['X2.2.4','B1.2.4'],title:'楞次定律与跳环实验',animate:true,
  question:'同一个金属环开一道缝后，还能像原来那样跳起吗？',
  principle:'原线圈磁通增加时，闭合环中产生阻碍这一变化的感应电流。把离开有效磁场时的初速设为输入，之后按 h = v²/(2g) 估算升高。开口环按零初速度处理，忽略空气阻力。回放时长统一慢放。',
  steps:['观察闭合环离开线圈。','切换开口环，比较运动情况。','恢复闭合并改变初速度，比较高度和重力势能增量。'],
  ranges:[['v','闭环离场初速',.4,2.8,.1,2.2,'m/s'],['m','圆环质量',5,40,5,20,'g']],choices:[['closed','环的状态',[[1,'闭合'],[0,'开口']],1]],
  read:s=>[['升高',fix(s.closed?100*s.v**2/19.6:0),'cm'],['上升时间',fix(s.closed?s.v/9.8:0,3),'s'],['重力势能增量',fix(s.closed?s.m*s.v**2*.5:0),'mJ']],
  draw:jump,center:[0,2.272,0],height:5.682,hint:'点击金属环对比开口与闭合'}
])
