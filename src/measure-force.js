import {blue,ink,sub,red,aqua,clamp,F,repeat,G,R,E,C,T,P,L,grad,metal,silver,dark,base,drag,tag,shadow,screw,range,select,button,replay,scene,graph} from './measure-tools.js'

function coil(x,y,len,n=9,r=9){
 const path=repeat(n,i=>'M'+x+' '+(y+len*i/n)+' c'+(-r*2)+' '+len/(n*3)+' '+(r*2)+' '+2*len/(n*3)+' 0 '+len/n)
 return P(path,'none','#405570',4.2)+P(path,'none','#b6cedf',1.7)
}
const exceeded=s=>s.mass>s.max*100
const weightReady=s=>s.zero===0&&!exceeded(s)
const springReading=s=>s.mass/100+s.zero
const spring={
 id:'4.1.6',lab:'T08',lesson:'P7.2',title:'弹簧测力计测力',
 question:'挂上不同质量的钩码，弹簧的伸长量怎样变化？',
 steps:['观察量程和分度值，空载时调节零点。','沿竖直方向逐次增加钩码，记录指针所指的示数。','换一只量程不同的测力计，再次调零，比较同一重物的读数。'],
 principle:'取 g = 10 N/kg，竖直悬挂的钩码静止时弹簧拉力大小等于钩码重力。弹性限度内，弹簧伸长量与拉力成正比。此处两只测力计满量程时伸长量相同，分度值分别为 0.1 N 和 0.2 N。超量程时模型拒绝加载。',
 initial:{mass:0,zero:.2,max:5},views:['实物观察'],
 controls(s){return [
   select('max','量程',[[2.5,'0 – 2.5 N'],[5,'0 – 5 N']]),
   range('zero','零点调节',-.4,.4,.1,'N',1,s.mass!==0),
   range('mass','钩码质量',0,500,50,'g',0,s.zero!==0),
   button('取下钩码',()=>({mass:0}),!s.mass)
 ]},
 normalize(s,p){return 'max'in p&& !('mass'in p)?{...s,mass:0,zero:.2}:s},
 readouts:s=>[['量程',s.max+' N'],['分度值',F(s.max/25)+' N'],['待测质量',s.mass+' g'],['示数',weightReady(s)?F(springReading(s))+' N':'—']],
 block:s=>exceeded(s)?'超过量程，请减小质量或更换测力计':s.zero?'请先调零':!s.mass?'请先挂上钩码':'',
 hint:s=>exceeded(s)?'超出量程，钩码未挂入，请先取下或换量程':s.zero?'当前为空载状态，先把指针对准零刻度':s.mass?'平视指针，按右侧放大刻度读数':'调零完成，沿测力计轴线挂上钩码',
 mount:scene(s=>{
   const v=exceeded(s)?0:springReading(s)/s.max
   const y=116+v*147,Y=104+v*212,hook=304+v*44
   const n=s.max===5?0:1
   return shadow(244,396,180,26)+R(112,65,17,303,7,metal)+R(83,360,325,34,9,dark)+R(81,356,330,19,6,base)+
    R(107,29,231,13,4,silver)+R(105,28,33,58,6,dark)+screw(121,56,8)+
    P('M308 76 V58 A14 14 0 1 1 321 49','none','#64798a',6)+
    R(235,67,146,221,27,grad('body'),'#1256aa',2)+R(244,77,127,197,19,'#f6fcff','#8baaca',2)+
    R(252,84,40,180,12,'#d7e5ee')+L(272,86,272,94,sub,4)+coil(272,94,y-94,7,15)+
    L(272,y,272,266,sub,3)+L(303,288,303,hook,ink,4)+
    P('M303 '+hook+' a11 11 0 1 0 16 0','none',sub,4)+
    repeat(26,i=>L(303,116+i*5.88,i%5?314:322,116+i*5.88,ink,i%5?1:2)+(i%5?'':T(341,121+i*5.88,F(s.max*i/25,n),15,ink,600)))+
    T(328,98,'N',18,sub,600)+P('M262 '+(y-3)+' h31 l10 3 -10 3 h-31Z',red)+
    L(380,y,557,Y,'#8eaac5',1.4,'stroke-dasharray="4 6"')+
    (s.mass&&!exceeded(s)?G(311,hook+7,C(0,3,8,'none','#ac7633',4)+
      R(-32,8,64,45,4,grad('brass'),'#a7753c')+E(0,10,32,4,'#ffdf98','#b88746')+
      T(0,38,s.mass+' g',17,'#794821',700)):'')+
    R(545,39,216,343,23,'#ffffffad','#c4d7e6')+T(653,76,'示数 / N',19,sub,600)+
    R(588,94,10,233,4,metal)+repeat(26,i=>L(616,104+i*8.48,i%5?642:665,104+i*8.48,ink,i%5?1.3:2)+
     (i%5?'':T(682,110+i*8.48,F(s.max*i/25,n),20,ink,600,'start')))+
    P('M566 '+(Y-5)+' h36 l13 5 -13 5 h-36Z',red)+T(653,359,'分度值  '+F(s.max/25)+' N',18,sub,500)+
    (exceeded(s)?tag(647,414,194,'超量程 · 未加载',red):'')
 })
}

const materials={glass:['玻璃',.15],wood:['木板',.30],cloth:['棉布',.5]}
const kinetic=s=>s.pressure*materials[s.surface][1]
const peak=s=>kinetic(s)+s.pressure*.08
const accelerative=s=>kinetic(s)+s.pressure/10*s.velocity/50
const end=s=>1.05+60/s.velocity
const dist=s=>s.t<=.8?0:s.t<1.3?s.velocity*(s.t-.8)**2:s.velocity*(s.t-1.05)
const pull=s=>s.t<.8?peak(s)*s.t/.8:s.t<1.3?accelerative(s):kinetic(s)
const phase=s=>s.t<=0?'待牵引':s.t<.8?'静止':s.t<1.3?'加速':'匀速'
const validF=s=>s.t>=1.3&&!s.play
const ring=(x,y)=>C(x,y,8,'none','#657884',4)
function block(s){
 const n=s.pressure-3
 return R(0,80,143,78,8,grad('wood'),'#bd8a4f',2)+
 P('M7 80 L24 71 H152 L141 81Z','#ffe3b6','#d4a465')+
 P('M143 83 L153 73 V149 L143 157Z','#cd9553','#b87339')+
 repeat(5,i=>L(7,89+i*14,134,89+i*14,'#88531919',2))+
 T(70,129,'木块',20,'#835121',600)+
 repeat(n,i=>G(71,71-i*12,R(-50,-9,100,12,3,grad('brass'),'#925d27')+R(-48,-10,96,2,1,'#ffecb6')))+
 ring(160,118)
}
function horizontalSpring(f){
 const x=69+f*33
 return R(0,0,272,86,19,grad('body'),'#1459b3')+
 R(8,9,256,68,12,'#fcfdff')+
 repeat(26,i=>L(69+i*6.6,48,69+i*6.6,i%5?56:62,ink,i%5?1:2)+(i%5?'':T(69+i*6.6,35,i/5,16,ink,600)))+
 T(19,36,'N',18,sub,600,'start')+R(31,61,210,13,4,'#dce8ef')+
 G(34,67,coil(0,0,x-34,10,8),'rotate(-90)')+
 P('M'+x+' 40 l-4 22 h8Z',red)+L(x,67,257,67,sub,3)+
 R(261,39,27,9,3,silver)+ring(297,43)
}
const friction={
 id:'4.2.2',lab:'T08',lesson:'P8.3',title:'滑动摩擦力的影响因素',
 question:'只改变压力或接触面，匀速时测力计的示数会怎样变化？',
 steps:['保持木板表面和速度不变，启动水平牵引，待木块匀速后暂停并记录。','增加砝码改变压力，多做几次对照。','保持压力不变，更换接触面，比较图中匀速阶段的示数。'],
 principle:'水平匀速运动时拉力与滑动摩擦力平衡。静止时的拉力峰值、加速过程中的拉力不能直接当作滑动摩擦力。此处采用理想干摩擦模型，取 g = 10 N/kg，阻力系数为教学示例。滑块走满 60 cm 后冻结在终点瞬间。',
 initial:{surface:'wood',pressure:5,velocity:15,t:0,play:false},
 views:['装置与曲线'],
 controls(s){return [
   select('surface','接触面',Object.entries(materials).map(([k,v])=>[k,v[0]])),
   range('pressure','总压力',3,8,1,'N'),range('velocity','匀速段速度',10,25,5,'cm/s'),
   replay(s,end(s),'开始牵引'),range('t','回看时间',0,Math.ceil(end(s)*100)/100,.01,'s',2,s.play)
 ]},
 normalize(s,p){return 't'in p?{...s,t:Math.min(s.t,end(s))}:('surface'in p||'pressure'in p||'velocity'in p)?{...s,t:0,play:false}:s},
 readouts:s=>[['接触面',materials[s.surface][0]],['压力',s.pressure+' N'],['阶段',phase(s)],['拉力',F(pull(s),2)+' N'],['滑动摩擦力',s.t>=1.3?F(pull(s),2)+' N':'—']],
 block:s=>validF(s)?'':s.play?'请先暂停在匀速段':'请用匀速段的示数测滑动摩擦力',
 hint:s=>!s.t?'开始水平牵引，观察拉力随时间的变化':s.t<1.3?'尚未匀速，不能直接用拉力测滑动摩擦力':'图中浅蓝色区域为匀速段，可暂停或回看',
 mount:scene(s=>{
   const color={glass:'#a5dcf6',wood:'#dcab69',cloth:'#78b1ad'}[s.surface]
   return shadow(450,199,425,20)+R(40,158,820,35,8,dark)+R(40,158,820,15,5,color)+
    (s.surface==='cloth'?repeat(100,i=>L(43+i*8,160,48+i*8,170,'#467b80',1.2)):L(50,161,850,161,'#ffffff84',2))+
    graph(123,257,655,104,Math.ceil(end(s)),5,'时间 / s','拉力 / N',Math.ceil(end(s)),5)+
    R(123+1.3*655/Math.ceil(end(s)),257,(end(s)-1.3)*655/Math.ceil(end(s)),104,0,'#1677ee0c')+
    T(773,241,'匀速段',17,blue,600,'end')
 },{end,overlay:s=>{
   const x=69+dist(s)*4.3,force=pull(s),X=t=>123+t*655/Math.ceil(end(s)),Y=f=>361-104*f/5
   let path='M123 361'
   if(s.t>=.8)path+=' L'+X(.8)+' '+Y(peak(s))+' V'+Y(accelerative(s))
   if(s.t>=1.3)path+=' H'+X(1.3)+' V'+Y(kinetic(s))
   return G(x,0,block(s)+L(168,118,204,118,ink,2)+G(204,75,horizontalSpring(force))+
    P('M509 118 h34 l-7 -5 m7 5 l-7 5','none',red,3))+
    tag(748,35,186,phase(s)+'   '+F(force,2)+' N',s.t>=1.3?aqua:sub)+
    P(path+' L'+X(s.t)+' '+Y(force),'none',blue,3)+C(X(s.t),Y(force),5,blue,'white',2)
 }})
}
export default [spring,friction]
