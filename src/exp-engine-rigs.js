import {foot,arc,step,fmt,tau,rad,white,slate,translucent,badge,ruler} from './rig-wave-kit.js'

const bronze={color:'#ce7933',metalness:.81,roughness:.24}
const jade={color:'#13867d',metalness:.31,roughness:.31}
const navy={color:'#29496d',metalness:.35,roughness:.27}
const cord='#d7731d',water=translucent('#158fee',.43)
const {sin,cos,sqrt,PI}=Math
function drag(k,o,key,scale,min,max,d=1,axis='y'){
 k.hot(o,(s,dx,dy)=>({[key]:step(s[key]+(axis==='y'?dy:dx)*scale,d,min,max)}),axis==='y'?'ns-resize':'ew-resize')
}
function wheel(k,x,y,z,r,a,c){
 k.cyl(x,y,z,r,.164,c,'z');k.ring(x,y,z+.084,r-.05,.029,k.steel)
 for(let i=0;i<6;i++){
   const t=a+tau*i/6
   k.cyl(x+r*.57*cos(t),y+r*.57*sin(t),z+.091,r*.163,.014,k.ink,'z')
 }
 k.cyl(x,y,z+.097,r*.28,.133,k.steel,'z')
 k.cyl(x,y,z+.155,r*.134,.079,bronze,'z')
}

function hoist(n){
 const title=['定滑轮改变用力方向','动滑轮与省力','三段绳滑轮组的机械效率'][n-1]
 const questions=['重物匀速上升时，向下拉绳省力吗？','动滑轮的重力会使拉力增大多少？','滑轮组为什么会省力却不能省功？']
 const principles=['忽略绳重和摩擦，定滑轮轴心不动，绳两端拉力大小相等。绳端下降距离等于砝码升高距离。','忽略绳重和摩擦，两段平行绳共同承担钩码和动滑轮的重力。自由端需上拉两倍提升距离。','绳端固定在下横梁上，再依次绕过左定滑轮、动滑轮和右定滑轮。下横梁由三段绳支持，自由端下拉距离为提升高度的三倍。只计动滑轮组自重造成的额外功。']
 const r=.43,top=4.47
 return {
   id:'TH0'+(n+3),lesson:n===3?'P12.4':'P12.3',also:['P11.1',n===3?'P12.3':'P12.4'],title,icon:'Move3d',detail:'拆解滑轮装置',question:questions[n-1],
   principle:principles[n-1]+' 读数按竖直匀速提升计算。',
   steps:['上下拖动金色重物，观察牵引端的移动方向。','将提升高度增加一倍，比较绳端移动距离和拉力。',n===1?'改变物重，比较拉力和重力的大小。':'保持动滑轮重力不变，增加物重，再看效率的变化。'],
   ranges:[['weight','物重',2,24,1,10,'N'],['rise','提升高度',0,60,1,25,'cm'],...(n===1?[]:[['pulley','动滑轮组重',.5,4,.5,2,'N']])],
   read(s){const total=s.weight+(s.pulley||0);return [['绳端拉力',fmt(total/n,3),'N'],['绳端移动',s.rise*n,'cm'],['有用功',fmt(s.weight*s.rise/100),'J'],['机械效率',fmt(100*s.weight/total,1),'%']]},
   center:[0,2.69,0],span:6.49,height:6.08,pitch:6,yaw:-13,detailFrame:{span:9.1,height:7.06},
   hint:'上下拖动钩码改变高度，观察绳端距离与受力方向',
   draw(k,s){
     const lift=s.rise*.0144,low=1.72+lift,N=n===3?3:1,H=n===2?3.01+2*lift:top-.536-n*lift
     const W=n===1?1.36+lift:low-.87,Q=n===1?-r:0
     k.lift('门形吊架','固定定滑轮或绳头，标尺用于比较物体上升的高度。',[0,.12,-1.16],()=>{
       foot(k,0,-.27,5.67,1.89)
       for(const j of [-1,1]){
         k.cyl(j*2.286,2.75,-.319,.083,5.15,k.steel)
         k.cyl(j*2.286,.34,-.319,.169,.239,navy)
         k.box(j*2.286,5.25,-.32,.388,.423,.56,navy,.068)
         k.cyl(j*2.286,5.28,0,.087,.14,k.steel,'z')
       }
       k.box(0,5.27,-.189,5.48,.228,.59,k.steel,.059)
       badge(k,0,5.281,.113,1.53,.196,n+' 段绳承重')
       k.box(-1.963,2.745,-.28,.265,4.44,.06,white)
       for(let j=0;j<51;j++)k.box(-1.872-(j%5?0:.038),.565+j*.0864,-.24,j%5?.069:.154,.012,.023,navy)
     })
     if(n!==2)k.lift('定滑轮','轮轴固定，主要改变拉力方向。',[0,.56,.67],()=>{
       for(const side of n===1?[0]:[-1,1]){
         const x=side*r*2
         k.box(x,4.841,-.169,.184,.773,.157,navy,.036)
         wheel(k,x,top,0,r-.028,(side===-1?-1:-n)*lift/r,navy)
       }
     })
     if(n!==1)k.lift('动滑轮及横梁','轮轴与重物一起上升，动滑轮本身也要被提升。',[-1.31,.38,.38],()=>{
       wheel(k,0,low,0,r-.026,(n-1)*lift/r,jade)
       k.box(0,low-.228,-.178,.166,.661,.13,navy,.052)
       if(n===3){
         k.box(-.57,low,-.181,1.6,.122,.174,k.steel,.037)
         k.ring(-3*r,low,0,.073,.035,k.ink)
         k.cyl(-3*r,low,-.102,.036,.23,k.steel,'z')
       }
     })
     k.lift('绕绳路径',n===2?'左端固定，手在右侧向上提拉。':n===1?'两端在定滑轮两侧反向运动。':'沿橙色绳从左到右追踪，左端与下横梁一起移动。',[.3,0,1.26],()=>{
       const path=(x,y,sign)=>k.tube(arc(0,PI,22,t=>[x-r*cos(t),y+sign*r*sin(t),0]),.028,cord)
       const run=(x,y,Y)=>k.rod([x,y,0],[x,Y,0],.029,cord)
       if(n===1){run(-r,W+.186,top);path(0,top,1)}
       if(n===2){
         run(-r,5.18,low);path(0,low,-1)
         k.ring(-r,5.12,0,.077,.023,k.ink)
       }
       if(n===3){
         run(-3*r,low,top);path(-2*r,top,1);run(-r,low,top)
         path(0,low,-1);run(r,low,top);path(2*r,top,1)
       }
       run(N*r,n===2?low:top,H)
     })
     k.lift('钩码','钩码增加的重力势能等于克服物重所做的有用功。',[-.52,0,.48],()=>{
       k.ring(Q,W+.227,0,.087,.025,navy)
       if(n!==1)k.rod([Q,W+.29,0],[Q,low-.47,-.17],.032,navy)
       const size=.209+s.weight*.006
       drag(k,k.cyl(Q,W,0,size,.369,k.gold),'rise',1/.0144,0,60)
       for(const j of [-1,1])k.cyl(Q,W+j*.157,0,size+.014,.041,bronze)
       k.line([[Q,W,.36],[-1.854,W,.36]],slate,.046)
     })
     k.lift('牵引手柄','箭头指向施力方向，手柄移动距离由绳长约束。',[.94,0,0],()=>{
       const x=N*r
       drag(k,k.cyl(x,H,0,.101,.489,k.red,'x'),'rise',(n===2?1:-1)/(.0144*n),0,60)
       k.arrow([x+.37,H+(n===2?-.41:.35),0],[x+.37,H+(n===2?.206:-.29),0],k.red,.036)
     })
   }
 }
}

const pump={
 id:'TH07',lesson:'P9.4',also:['P9.3'],icon:'GlassWater',title:'活塞式抽水机',detail:'拆解抽水机',
 question:'为什么按下手柄时，下方的水能进入泵筒？',
 principle:'活塞上行时下腔压强减小，大气压使水经底阀进入泵筒。活塞下行时底阀闭合，活塞阀打开，水移到活塞上方。模型已引水，忽略杆径、漏水和阀门迟滞。排量取泵筒截面积乘行程，动画按实际行程频率示意。',
 steps:['找到下方水箱、底阀和活塞阀。','暂停观察两个方向的运动，比较两只阀门开闭。','增大缸径，判断一次抽水体积增加的比例。'],
 ranges:[['rate','往复频率',5,36,1,16,'次/分'],['stroke','行程',10,24,1,18,'cm'],['bore','缸径',4,8,.5,6,'cm']],
 read(s){const v=PI*s.bore*s.bore*s.stroke/4;return [['每次排量',fmt(v,1),'mL'],['理论流量',fmt(v*s.rate/1000),'L/min']]},
 animate:true,center:[0,2.93,0],height:6.37,span:8.01,pitch:12,yaw:13,detailFrame:{span:10.51,height:7.91},hint:'拖动红色手柄调整频率，观察底阀与活塞阀轮流开启',
 draw(k,s,t){
   const a=t*tau*s.rate/60,Y=3.214-s.stroke*.023*cos(a),up=sin(a)>=0,O=-.57,R=s.bore*.092
   const {cyl,box,ring,rod,steel,ink}=k
   k.lift('水箱与吸水管','水箱通大气，吸水管下端浸在水中。',[-.31,-.49,0],()=>{
     foot(k,0,0,7.43,2.51)
     box(-1.09,.808,0,3.519,1.12,1.93,k.glass,.048)
     box(-1.09,.672,0,3.464,.857,1.84,water,.025)
     cyl(O,1.185,0,.186,1.38,k.glass)
     cyl(O,1.185,0,.156,1.39,water)
     for(const q of [-1,1])box(O+.93*q,1.236,-.37,.109,1.965,.179,steel)
     box(O,1.948,0,2.15,.129,1.62,jade,.045)
     if(up)k.arrow([O,.83,.239],[O,1.72,.239],k.blue,.026)
   })
   k.lift('泵筒和底阀','上行时底阀打开，水被压入低压的下腔。',[-1.7,.3,.06],()=>{
     cyl(O,3.161,0,R,2.38,k.glass);cyl(O,3.015,0,R-.038,2.004,water)
     for(const y of [2.056,4.235])ring(O,y,0,R,.052,jade,'y')
     cyl(O,2.117+(up?.204:0),0,.196,.062,up?k.blue:k.red)
     for(const j of [-1,1])cyl(O+j*R,3.178,0,.041,2.174,steel)
   })
   k.lift('活塞和活塞阀','下行时活塞阀打开，水从活塞下方流到上方。',[0,.43,1.46],()=>{
     cyl(O,Y,0,R-.074,.12,ink)
     ring(O,Y,0,R-.043,.048,steel,'y')
     cyl(O,Y+.08+(up?0:.179),.129,.113,.038,up?k.red:k.blue)
     if(!up)k.arrow([O,Y-.35,.43],[O,Y+.42,.43],k.blue,.027)
     cyl(O,Y+.803,-.08,.069,1.606,steel)
   })
   k.lift('手柄与支点','绕支点按下右侧手柄，左侧连杆提起活塞。',[0,.9,-.53],()=>{
     const f=Y+1.606-4.82
     box(.762,3.284,-.457,.139,3.138,.19,jade);cyl(.762,4.82,-.192,.123,.659,bronze,'z')
     rod([O,Y+1.606,-.08],[2.83,4.82-f*2.068/1.332,-.08],.087,jade)
     cyl(O,Y+1.606,-.08,.131,.381,bronze,'z')
     drag(k,rod([2.38,4.82-f*1.618/1.332,-.08],[3.19,4.82-f*2.428/1.332,-.08],.152,k.red),'rate',11,5,36)
   })
   k.lift('出水管与接水桶','上方储水在活塞上行时经弯管流出。',[1.35,0,0],()=>{
     k.tube([[O+R-.08,4,0],[1.473,4,0],[1.853,3.931,0],[2,3.68,0]],.134,jade)
     cyl(2,3.61,0,.162,.103,bronze)
     cyl(2,1.056,0,.808,1.64,k.glass);ring(2,1.86,0,.807,.041,steel,'y');cyl(2,.63,0,.77,.77,water)
     if(up)cyl(2,2.276,0,.096*sqrt(Math.max(0,sin(a))),2.562,water)
   })
 }
}
const scale={
 id:'TH08',lesson:'P12.2',also:['P12.1'],title:'杆秤与秤砣调平',icon:'Scale',detail:'拆解杆秤',
 question:'为什么小小的秤砣能称出更重的物体？',
 principle:'杆秤利用杠杆平衡。模型中秤杆与空盘已配平，挂钩到支点为 8 cm，秤砣质量为 0.2 kg。两侧力矩相等时，由秤砣到支点的距离读出质量。',
 steps:['选择待测质量，将秤砣移到靠近支点的位置。','沿着秤杆向右拖动秤砣，直到秤杆水平。','换用更重物体，再比较秤砣到支点的距离。'],
 ranges:[['mass','物体质量',.1,1.2,.05,.6,'kg'],['arm','秤砣力臂标距',4,48,1,24,'cm']],
 read(s){return [['秤砣质量',200,'g'],['物臂标距',8,'cm'],['对应刻度',fmt(s.arm*25),'g'],['状态',Math.abs(s.arm-40*s.mass)<1e-5?'水平':s.arm>40*s.mass?'秤砣侧低':'秤盘侧低','']]},
 center:[.15,2.56,0],height:5.73,span:9.49,yaw:-9,pitch:8,detailFrame:{span:11.24,height:6.34},hint:'左右拖动秤砣，直到秤杆水平',
 draw(k,s){
   const x=-2.264,y=3.163,a=step((s.mass*40-s.arm)*.016,.002,-.151,.151)
   const X=v=>x+v*.122*cos(a),Y=v=>y+v*.122*sin(a)
   k.lift('提纽和支点','提纽固定在零刻线处，秤杆可绕支点转动。',[0,.8,-.2],()=>{
     k.rod([x-.09,y,.021],[x-.353,4.32,0],.034,cord)
     k.rod([x+.09,y,.021],[x+.353,4.32,0],.034,cord)
     k.ring(x,4.43,0,.381,.051,bronze);k.cyl(x,y,0,.104,.53,bronze,'z')
   })
   k.lift('秤杆与刻度','依据秤砣质量和物臂标距换算刻度。',[0,0,-1.12],()=>{
     k.rod([X(-10),Y(-10),0],[X(51),Y(51),0],.111,{color:'#b67439',surface:'wood'})
     for(let v=0;v<=48;v++)k.cyl(X(v),Y(v),.107,v%4?.014:.027,.017,k.gold,'z')
     for(const v of [-10,51])k.cyl(X(v),Y(v),0,.131,.199,bronze,'x').rotation.z+=a
   })
   k.lift('秤盘与货物','物体越重，使秤杆平衡所需的秤砣力臂越大。',[-.86,-.24,0],()=>{
     const u=X(-8),v=Y(-8)
     for(let j=0;j<3;j++)k.rod([u,v,0],[u+.901*sin(j*tau/3),v-1.847,.901*cos(j*tau/3)],.016,slate)
     k.cyl(u,v-1.85,0,.934,.121,bronze);k.ring(u,v-1.774,0,.904,.041,k.gold,'y')
     const h=.304+.474*s.mass
     k.box(u,v-1.783+h/2,0,.775,h,.695,jade,.044)
   })
   k.lift('秤砣和滑环','向右移动秤砣增大右侧力臂，向左移动则减小。',[.54,-.42,.6],()=>{
     const u=X(s.arm),v=Y(s.arm)
     k.ring(u,v,0,.156,.034,navy,'x');k.cyl(u,v-.484,0,.025,.911,navy)
     k.ring(u,v-.927,0,.114,.036,bronze)
     drag(k,k.cyl(u,v-1.247,0,.235,.474,navy),'arm',8.2,4,48,1,'x')
     k.cyl(u,v-1.455,0,.273,.077,bronze);badge(k,u,v-1.23,.245,.432,.131,'200 g')
   })
 }
}
const incline={
 id:'TH09',lesson:'P12.4',also:['P11.1','P8.3'],title:'斜面的机械效率',icon:'Triangle',detail:'拆解斜面',
 question:'同样粗糙的斜面变陡，拉力和效率分别怎样变化？',
 principle:'沿斜面匀速上拉时，拉力等于重力沿斜面向下的分力与滑动摩擦力之和。斜面长 2 m，有用功取重力势能的增加量，额外功取克服摩擦力做的功。力箭头仅标方向。',
 steps:['固定物重和接触面，增大斜面倾角。','比较所需拉力与提升高度。','将摩擦因数减至零，核对理想效率。'],
 ranges:[['angle','倾角',10,45,1,24,'°'],['mu','滑动摩擦因数',0,.5,.01,.18,''],['weight','物重',5,40,1,18,'N']],
 read(s){const a=s.angle*rad,p=s.weight*sin(a),q=s.weight*cos(a)*s.mu;return [['上拉力',fmt(p+q),'N'],['有用功',fmt(2*p),'J'],['额外功',fmt(2*q),'J'],['机械效率',fmt(100*p/(p+q),1),'%']]},
 animate:true,center:[0,2.451,0],height:5.94,span:8.32,pitch:11,yaw:-12,detailFrame:{height:7.1,span:10.79},hint:'上下拖动右侧支撑柱改变坡度，箭头表示匀速上拉方向',
 draw(k,s,t){
   const a=rad*s.angle,x=-3.12,l=6.415,u=1.181+3.3*((t*.2)%1)
   const p=(v,h,z=0)=>[x+v*cos(a)-h*sin(a),.459+v*sin(a)+h*cos(a),z]
   k.lift('底板与可调支架','升起右侧支架改变斜面倾角。',[0,-.29,0],()=>{
     foot(k,0,0,7.33,2.09)
     const [X,Y]=p(l-.237,-.12)
     k.box(X,.34,0,.88,.19,1.82,navy,.038)
     drag(k,k.cyl(X,(Y+.29)/2,0,.119,Y-.29,k.steel),'angle',11,10,45)
     k.cyl(X,Y-.041,0,.165,1.51,jade,'z')
   })
   k.lift('斜面与刻度','木板上表面为滑动接触面，旁边的标尺标注路程。',[0,.34,-1.16],()=>{
     k.box(...p(l*.5,-.098),l,.196,1.53,{color:'#deb078',surface:'wood'},.047).rotation.z=a
     k.cyl(x,.424,0,.132,1.61,navy,'z')
     ruler(k,...p(l*.5,-.089,.77),l-.19,.146,40,10,i=>i*5,'TH09','cm').rotation.z=a
     for(let j=0;j<s.mu*24;j++)k.box(...p(.284+j*.524,.006),.113,.014,1.5,bronze).rotation.z=a
   })
   k.lift('木块与配重','拉力做的功一部分转化为重力势能，另一部分克服摩擦。',[-.56,.49,.81],()=>{
     k.box(...p(u,.278),1.078,.536,1.032,jade,.055).rotation.z=a
     k.cyl(...p(u,.63),.213+s.weight*.004,.173,bronze).rotation.z=a
   })
   k.lift('牵引器','拉力平行于斜面向上，木块匀速时合力为零。',[.57,.68,.25],()=>{
     k.rod(p(u+.526,.291),p(l,.291),.022,slate);k.cyl(...p(l-.059,.291),.206,.539,navy,'z')
     k.box(...p(l-.071,.139,-.21),.184,.483,.177,navy,.03).rotation.z=a
     k.arrow(p(u,.962),p(u+.89,.962),k.red,.041)
   })
 }
}
export default [hoist(1),hoist(2),hoist(3),pump,scale,incline]
