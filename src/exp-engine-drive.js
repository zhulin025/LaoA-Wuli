import {foot,step,fmt,tau,rad,white,translucent,badge} from './rig-wave-kit.js'

const bronze={color:'#cb7432',metalness:.79,roughness:.25}
const jade={color:'#0b7569',metalness:.39,roughness:.27}
const navy={color:'#254462',metalness:.38,roughness:.27}
const fire={color:'#ff972b',emissive:'#e3540a'}
const {sin,cos,sqrt,PI}=Math
const pin=(k,x,y,z,r=.055)=>k.cyl(x,y,z,r,.055,k.steel,'z')
function wheel(k,x,y,z,r,a,metal){
 k.ring(x,y,z,r,.086,metal)
 for(const d of [-1,1])k.ring(x,y,z+d*.044,r,.048,k.steel)
 for(let i=0;i<8;i++){
   const f=a+i*PI/4
   k.rod([x,y,z],[x+r*cos(f),y+r*sin(f),z],r*.043,metal)
 }
 k.cyl(x,y,z,r*.176,.28,metal,'z');pin(k,x,y,z+.15,r*.112)
}
function drag(k,o,key,scale,min,max,d=1){
 k.hot(o,(s,dx,dy)=>({[key]:step(s[key]+dx*scale,d,min,max)}),'ew-resize')
}
const steam={
 id:'TH01',lesson:'P14.4',also:['P14.2','P14.3','P11.2'],title:'蒸汽机与飞轮传动',icon:'Thermometer',detail:'拆解蒸汽机',
 question:'两侧交替进汽时，为什么飞轮会持续向同一个方向转动？',
 principle:'锅炉中的水吸热汽化。配汽机构使蒸汽交替推动活塞两面，连杆将往复运动转为旋转。理想双作用模型忽略活塞杆截面积，平均有效压强乘活塞面积给出有效推力。每转做功为推力乘两倍行程。动画慢放，读数为缸内理想值。',
 steps:['查看锅炉、进汽管和水平汽缸，观察曲柄过死点时的惯性作用。','提高平均有效压强，对比推力和每转做功。','保持其他条件不变，提高飞轮转速，观察功率。'],
 ranges:[['pressure','平均有效压强',50,400,10,160,'kPa'],['rpm','飞轮转速',60,360,10,180,'转/分'],['stroke','活塞行程',6,12,1,10,'cm']],
 read(s){const F=2*s.pressure,W=F*s.stroke*.02;return [['活塞面积',20,'cm²'],['有效推力',F,'N'],['每转做功',fmt(W),'J'],['理想功率',fmt(W*s.rpm/60),'W']]},
 animate:true,hint:'左右拖锅炉改变有效压强，观察汽缸内两侧进汽与飞轮联动',center:[0,1.99,0],height:4.92,span:10.5,pitch:13,yaw:14,detailFrame:{height:6.7,span:13.4},
 draw(k,s,t){
   const a=t*tau*s.rpm/600,r=s.stroke*.045,Y=1.65,X=3.11
   const u=X+r*cos(a),v=Y+r*sin(a),p=u-sqrt(2.47**2-(Y-v)**2),d=p-1.06
   const {cyl,box,ring,steel,ink,gold}=k
   k.lift('铸铁机座','为锅炉、滑道和主轴承提供共同的固定基准。',[0,-.53,0],()=>{
     foot(k,0,0,9.08,2.22,.27);box(0,.31,0,9.11,.15,2.23,jade,.059)
     for(const x of [-1.25,.22,X])box(x,.81,-.37,.27,.91,.47,jade,.052)
     box(.89,1.26,-.16,2.55,.12,.55,steel,.025)
     cyl(X,Y,-.24,.22,.65,jade,'z')
     badge(k,-.38,.303,1.124,1.45,.137,'双作用蒸汽机','#fff5d9','#255256')
   })
   k.lift('炉膛与锅炉','燃料释放的能量转移给水，产生用于做功的蒸汽。',[-.95,.18,0],()=>{
     box(-3.23,.89,0,1.65,1.06,1.19,ink,.086)
     box(-3.23,.86,.599,1.25,.72,.05,bronze,.05);box(-3.23,.86,.64,1.11,.59,.044,'#601f15',.056)
     for(let i=0;i<7;i++){
       const f=.08+.018*sin(t*12+i*4)+s.pressure*.00029
       const o=k.ball(-3.73+i/6,.61+f,.681,.083,fire);o.scale.y=f
     }
     drag(k,cyl(-3.26,2.04,0,.765,2.07,bronze,'x'),'pressure',80,50,400,10)
     for(const x of [-4.24,-2.32]){
       ring(x,2.04,0,.758,.056,gold,'x')
       for(let i=0;i<10;i++)cyl(x+.072,2.04+.653*sin(i*tau/10),.653*cos(i*tau/10),.042,.094,steel,'x')
     }
     cyl(-4.01,3.15,0,.169,1.03,ink);cyl(-4.01,3.68,0,.217,.108,bronze)
     cyl(-3.29,2.81,0,.094,.47,gold);cyl(-3.29,3.18,.05,.359,.221,ink,'z')
     cyl(-3.29,3.18,.17,.323,.048,white,'z')
     const n=(s.pressure/400-.5)*4.23
     for(let i=0;i<=8;i++)pin(k,-3.29+.256*sin(i*.528-2.115),3.18+.256*cos(i*.528-2.115),.2,.016)
     k.rod([-3.29,3.18,.21],[-3.29+.23*sin(n),3.18+.23*cos(n),.21],.015,k.red)
     pin(k,-3.29,3.18,.235,.036)
   })
   k.lift('配汽箱和汽管','滑阀交替打开两侧进汽口，另一侧同时排汽。',[0,1.13,-.29],()=>{
     k.tube([[-2.61,2.62,0],[-2.61,3.08,0],[-2.53,3.23,0],[-2.31,3.24,0],[-.62,3.24,0],[-.47,3.12,0],[-.47,2.39,0]],.073,bronze)
     for(const x of [-2.61,-.47])cyl(x,2.85,0,.127,.084,gold)
     box(-.44,2.33,0,1.48,.4,.63,jade,.045);box(-.44,2.35,.317,1.21,.24,.041,ink)
     box(-.44-.23*sin(a),2.35,.369,.57,.18,.06,gold,.027)
     for(const x of [-1.11,.23])cyl(x,2.16,0,.082,.37,bronze)
   })
   k.lift('透明汽缸','橙色区域代表做功侧，浅蓝色代表排汽侧。',[-.35,.51,1.38],()=>{
     cyl(-.42,Y,0,.497,1.77,k.glass,'x')
     for(const x of [-1.315,.474]){
       cyl(x,Y,0,.545,.131,jade,'x');ring(x,Y,0,.524,.034,gold,'x')
       for(let j=0;j<6;j++)cyl(x+.076,Y+.46*cos(j*PI/3),.46*sin(j*PI/3),.034,.084,steel,'x')
     }
   })
   k.lift('活塞与十字头','活塞杆沿滑道平移，把推力传到连杆。',[.48,-.19,1.07],()=>{
     for(const e of [-1,1]){
       const x=-.42+e*.815
       cyl((x+d)/2,Y,0,.444,Math.abs(d-x),translucent(e*sin(a)>0?'#fd9a24':'#68cafa',.34),'x')
       ring(d+.049*e,Y,0,.436,.025,ink,'x')
     }
     cyl(d,Y,0,.458,.154,steel,'x');cyl(d+.53,Y,0,.076,1.06,steel,'x')
     box(p,Y,0,.23,.57,.47,jade,.046)
   })
   k.lift('曲柄连杆','曲柄半径等于行程的一半。连杆两端通过销轴活动连接。',[0,0,2.06],()=>{
     k.rod([p,Y,.31],[u,v,.31],.084,steel);k.rod([X,Y,.125],[u,v,.125],.116,bronze)
     for(const [x,y] of [[u,v],[p,Y]]){cyl(x,y,.253,.129,.31,ink,'z');pin(k,x,y,.419,.092)}
   })
   k.lift('飞轮与主轴','飞轮储存转动动能，减小转速波动。',[1.24,.24,-.49],()=>wheel(k,X,Y,-.06,1.13,a,jade))
 }
}

function pistonEngine(diesel){
 const id=diesel?'TH03':'TH02'
 const piston=(s)=>PI*(s.bore/2)**2*s.stroke/1000
 const phase=['吸气','压缩','做功','排气']
 return {
   id,lesson:diesel?'P14.3':'P14.2',also:['P14.4'],title:diesel?'柴油机的压燃与喷油':'四冲程汽油机',icon:'Thermometer',detail:'拆解'+(diesel?'柴油机':'汽油机'),
   question:diesel?'柴油什么时候进入汽缸？压燃和火花点火有什么不同？':'四个冲程中，哪一个冲程使内能转化为机械能？',
   principle:diesel?'吸入的是空气。活塞压缩空气使其温度升高，压缩末期喷入柴油并自燃。压缩比为 18。演示忽略进排气提前与延迟，转速按慢动作呈现。':'混合气经过吸气、压缩、做功、排气四个冲程。压缩末期火花塞点火。曲轴转两周只做功一次，压缩比为 10。转速慢放，气门开闭时刻理想化。',
   steps:['点击气缸下方的飞轮，在自动演示和手动选相之间切换。','在手动模式调曲轴角，找出气门均关闭的两个冲程。','改变缸径或行程，对比每缸排量和余隙容积。'],
   ranges:[['angle','手动起始角',0,715,5,diesel?365:210,'°'],['rpm','曲轴转速',600,3000,100,1500,'转/分'],['bore','缸径',65,110,5,diesel?95:80,'mm'],['stroke','活塞行程',70,110,5,diesel?105:85,'mm']],
   choices:[['auto','曲轴控制',[[1,'慢放'],[0,'手动']],1]],
   read(s){return [['每缸排量',fmt(piston(s),1),'mL'],['余隙容积',fmt(piston(s)/(diesel?17:9),1),'mL'],['每缸做功频率',fmt(s.rpm/120,2),'次/秒'],['手动起始冲程',phase[Math.floor(s.angle/180)],'']]},
   animate:s=>!!s.auto,center:[0,2.57,0],height:6.09,span:8.3,pitch:7,yaw:-14,detailFrame:{span:9.94,height:7.97},hint:'点击飞轮切换手动模式，拖动飞轮选取曲轴角',
   draw(k,s,t){
     const angle=(s.angle+(s.auto?t*s.rpm*.087:0))%720,a=rad*angle,h=Math.floor(angle/180),R=s.stroke*.0052
     const radius=s.bore*.009,y=1.18,L=1.74,X=R*sin(a),Y=y+R*cos(a),p=Y+sqrt(L*L-X*X)
     const top=y+R+L+.235+2*R/(diesel?17:9),skin=diesel?navy:jade
     const {cyl,box,ring,rod,steel,ink,gold}=k
     k.lift('机体与轴承','缸体支撑曲轴并约束活塞的运动方向。',[0,-.36,-.59],()=>{
       foot(k,0,0,4.64,2.24,.28)
       for(const i of [-1,1]){
         box(i*.79,1.01,-.4,.29,1.53,.39,skin,.044)
         rod([i*.774,1.06,-.34],[0,1.17,-.34],.124,skin)
       }
       cyl(0,y,-.36,.242,.74,steel,'z')
       box(0,top+.125,0,radius*2+.51,.24,1.13,skin,.062)
       for(let j=0;j<4;j++)pin(k,(j-1.5)*radius*.6,top+.126,.575)
       badge(k,0,.174,1.13,1.73,.17,diesel?'压燃式  ·  18∶1':'点燃式  ·  10∶1','#ffffff','#1d3750')
     })
     k.lift('水冷缸套','透明化处理便于观察活塞和燃气，缸壁的圆环表示密封位置。',[-1.58,.08,-.2],()=>{
       cyl(0,(top+1.74)/2,0,radius+.079,top-1.74,k.glass)
       for(const j of [1.79,top-.035])ring(0,j,0,radius+.072,.045,skin,'y')
       for(const i of [-1,1])cyl(i*(radius+.07),(top+1.74)/2,0,.046,top-1.74,steel)
     })
     k.lift('活塞与密封环','气体膨胀推动活塞，活塞销把力传给连杆。',[1.64,.23,.39],()=>{
       const width=top-.225-p
       cyl(0,top-width/2,0,radius*.972,width,translucent([diesel?'#8ee5ff':'#67bfff','#e0a859','#ff671b','#70809c'][h],.43))
       cyl(0,p,0,radius,.435,steel)
       for(let j=0;j<3;j++)ring(0,p+.148-.068*j,0,radius,.022,ink,'y')
       cyl(0,p,0,.122,2*radius+.04,gold,'z')
       const m=1+Math.floor((s.bore-60)/15)
       for(let i=0;i<10*m;i++){
         const d=Math.sqrt((i+.3)/(10*m))*.86*radius
         k.ball(d*sin(i*2.4),top-width*(.12+.76*((i*13%31)/31)),d*cos(i*2.4),.028,[k.blue,bronze,fire,ink][h])
       }
     })
     k.lift('曲柄、连杆与飞轮','曲轴两周完成一个工作循环。飞轮帮助越过死点。',[.19,.09,1.55],()=>{
       wheel(k,0,y,-.055,.767,a*-1,skin)
       const fly=ring(0,y,.01,.725,.076,bronze)
       const disc=cyl(0,y,.54,.837,.033,translucent('#b0cde6',.025),'z')
       for(const obj of [fly,disc])k.hot(obj,(s,x,_dy,c)=>c?{auto:1-s.auto}:{auto:0,angle:step(s.angle+90*x,5,0,715)},'ew-resize')
       rod([0,y,.12],[X,Y,.12],.133,skin)
       rod([X,Y,.34],[0,p,.34],.093,steel)
       cyl(X,Y,.29,.144,.36,bronze,'z');pin(k,X,Y,.49,.09)
       cyl(0,y,.158,.131,.25,steel,'z')
     })
     for(const i of [-1,1])k.lift(i<0?'进气门':'排气门',i<0?(diesel?'吸气冲程只吸入空气。':'吸气冲程吸入空气和燃油的混合气。'):'排气冲程排出燃烧后的气体。',[i*.93,.95,0],()=>{
       const x=i*radius*.56,flow=i<0?h===0:h===3,drop=flow?.14*Math.abs(sin(a)):0
       k.tube([[x,top,0],[x,top+.338,0],[i*1.25,top+.37,0],[i*1.88,top+.37,0]],.126,i<0?k.blue:bronze)
       cyl(x,top+.32-drop,0,.041,.702,steel);cyl(x,top-.023-drop,0,.177,.063,steel)
       cyl(x,top+.69-drop,0,.146,.089,ink)
       for(let j=0;j<4;j++)ring(x,top+.46+j*(.05-drop/4),0,.098,.016,steel,'y')
       if(flow)k.arrow([i*(i<0?2.31:1.32),top+.37,.21],[i*(i<0?1.32:2.31),top+.37,.21],i<0?k.blue:k.red,.037)
     })
     k.lift(diesel?'高压喷油嘴':'火花塞',diesel?'在压缩终了时喷出雾化燃油，靠高温空气点燃。':'在压缩终了时由火花点燃混合气。',[0,1.28,.83],()=>{
       cyl(0,top+.26,0,.124,.64,diesel?steel:white);cyl(0,top+.61,0,.081,.177,gold)
       for(let j=0;j<4;j++)ring(0,top+.1+j*.1,0,.125,.022,ink,'y')
       if(diesel){
         box(2.23,2.72,-.17,.58,1.53,.63,skin,.077);cyl(2.23,3.56,-.17,.176,.346,gold)
         k.tube([[2.23,3.69,-.17],[2.23,top+.85,-.17],[2.06,top+.99,-.17],[.18,top+.99,0],[0,top+.92,0],[0,top+.69,0]],.039,bronze)
         badge(k,2.23,2.82,.157,.523,.221,'油泵')
       }
       if(angle>338&&angle<419){
         if(diesel)for(let i=-3;i<=3;i++)rod([0,top,.05],[i*.083,top-.083-(angle-338)*.002,.17],.018,fire)
         else k.line([[-.03,top+.04,.16],[.064,top-.035,.14],[-.052,top-.07,.15],[.08,top-.12,.15]],'#ff5600')
       }
     })
     k.lift('冲程指示板','从上止点开始，每转过 180° 进入下一个冲程。',[-.54,.08,0],()=>{
       box(-2.48,2.666,.32,1.55,2.71,.175,skin,.054)
       for(let i=0;i<4;i++)badge(k,-2.48,3.61-.63*i,.42,1.31,.47,(i+1)+'  '+phase[i],i===h?'#ffffff':'#3a5569',i===h?['#1667d4','#936326','#ba411d','#394956'][h]:'#eff5fb')
     })
   }
 }
}
export default [steam,pistonEngine(false),pistonEngine(true)]
