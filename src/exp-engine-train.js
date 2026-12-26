import {foot,fmt,white,step,badge} from './rig-wave-kit.js'

const {cos,sin,min}=Math
const jade={color:'#13685f',metalness:.27,roughness:.33}
const ruby={color:'#bd3025',metalness:.27,roughness:.28}
const glass={color:'#255274',metalness:.42,roughness:.16}
const dial=(k,x,z,value,max,title,unit,hidden)=>{
 const y=.884,r=.668
 k.cyl(x,y,z,r,.216,k.ink,'z')
 k.cyl(x,y,z+.12,r*.932,.052,white,'z')
 k.ring(x,y,z+.147,r*.959,.031,k.steel)
 for(let i=-10;i<=10;i++){
   const a=i*.211,d=i%2?.866:.786
   k.rod([x+r*.916*sin(a),y+r*.916*cos(a),z+.15],[x+r*d*sin(a),y+r*d*cos(a),z+.15],i%2?.006:.01,k.ink)
 }
 badge(k,x,y-.222,z+.16,.639,.172,title)
 if(!hidden){
   const a=(value/max-.5)*4.22
   k.rod([x,y,z+.181],[x+r*.78*sin(a),y+r*.78*cos(a),z+.181],.015,ruby)
   badge(k,x,y-.402,z+.166,.766,.16,fmt(value,1)+' '+unit,'#ffc864','#243545')
 }
 k.cyl(x,y,z+.173,.064,.06,k.gold,'z')
}
function run(s){
 const v=s.v/3.6,F=min(s.limit,s.power/v),a=(F-s.drag)/s.mass
 return {F,a,p:F*v}
}
export default {
 id:'TH10',lesson:'B2.8.1',also:['B1.4.5','B1.4.3'],title:'机车启动与功率限制',icon:'MoveHorizontal',detail:'拆解机车试验台',
 question:'机车达到额定功率后继续提速，牵引力会怎样变化？',
 principle:'机车在平直轨道上运行。启动时按最大牵引力牵引，达到额定功率后最大牵引力随速度增大而减小。实际牵引力取两项限制中的较小值。阻力视为恒定，读数是所选速度下的瞬时值，滚动演示按比例慢放。',
 steps:['从低速逐步提高取样速度，观察功率表何时停止增加。','继续提速，对照牵引力和加速度。','改变机车总质量，判断牵引力相同条件下瞬时加速度怎样变化。'],
 ranges:[['power','额定功率',1000,5000,100,3000,'kW'],['limit','牵引力上限',80,280,10,180,'kN'],['v','取样速度',5,180,5,65,'km/h'],['drag','运行阻力',10,60,5,30,'kN'],['mass','列车总质量',200,800,50,500,'t']],
 read(s){const z=run(s);return [['功率临界速度',fmt(3.6*s.power/s.limit),'km/h'],['瞬时牵引力',fmt(z.F),'kN'],['瞬时功率',fmt(z.p,1),'kW'],['瞬时加速度',fmt(z.a,3),'m/s²']]},
 animate:true,hint:'左右拖动车身调节取样速度，比较三只仪表的变化',
 center:[0,1.986,0],height:5.25,span:10.4,yaw:13,pitch:10,detailFrame:{height:6.8,span:11.81},
 draw(k,s,t){
   const {F,p}=run(s),light='#ffbd61'
   const {cyl,rod,box,steel,ink}=k,y=1.193
   k.lift('滚动试验台','保持机车在画面中央，车轮的旋转速度随取样速度增加。',[0,-.472,-.352],()=>{
     foot(k,0,.437,9.17,3.784,.254)
     box(0,.506,0,8.959,.546,2.023,jade,.124)
     for(let j=-7;j<=7;j++)box(j*.586,.813,0,.214,.085,1.839,ink,.025)
     for(const i of [-1,1]){
       box(0,.911,.52*i,8.831,.131,.089,steel,.018)
       cyl(i*3.646,2.393,-.812,.066,3.39,steel)
       box(i*3.646,4.04,-.425,.103,.073,1.173,steel)
       for(let j=0;j<5;j++)cyl(i*3.646,3.71+j*.051,0,.109,.024,white)
     }
     rod([-4.39,3.669,0],[4.39,3.669,0],.021,ink)
   })
   k.lift('轮对与转向架','轮轴支撑车体，通过轮轨间的摩擦提供牵引。',[0,-.154,.842],()=>{
     for(const i of [-1,1]){
       const x=1.68*i
       box(x,1.376,0,1.77,.348,1.142,ink,.084)
       for(let j=-1;j<=1;j++){
         const X=x+j*.59,a=-s.v*t*.054
         cyl(X,y,0,.059,1.391,steel,'z')
         for(const d of [-1,1]){
           cyl(X,y,d*.529,.225,.154,steel,'z')
           cyl(X,y,d*.61,.171,.056,ink,'z')
           cyl(X,y,d*.651,.061,.06,k.gold,'z')
           cyl(X+.125*cos(a),y+.125*sin(a),d*.651,.022,.041,white,'z')
         }
       }
     }
   })
   k.lift('电力机车车体','总质量包括机车与载荷，改变质量可比较相同牵引力下的加速度。',[-.71,.61,-.48],()=>{
     box(0,1.579,0,6.37,.187,1.492,ink,.052)
     const shell=box(0,2.194,0,5.94,1.148,1.437,ruby,.169)
     const movable=o=>k.hot(o,(u,dx)=>({v:step(u.v+dx*25,5,5,180)}),'ew-resize')
     movable(shell)
     box(0,1.803,0,5.976,.126,1.446,light,.016);box(0,2.774,0,5.64,.194,1.31,steel,.074)
     for(const i of [-1,1]){
       movable(box(i*2.46,2.402,0,.637,.463,1.452,glass,.046))
       box(i*2.971,2.4,0,.066,.452,1.144,glass,.034)
       for(const j of [-1,1])cyl(i*3,1.928,.471*j,.098,.074,{color:light,emissive:'#ff9d28'},'x')
       for(let j=0;j<9;j++)box(i*(.855+j*.123),2.277,0,.057,.576,1.456,ink,.014)
       box(i*1.97,2.286,.716,.183,.778,.045,ink,.013)
       for(let j=0;j<3;j++)box(i*1.98,1.851-j*.143,.795,.383,.045,.132,steel)
     }
     badge(k,0,2.361,.727,1.233,.323,'电力机车','#fbead7','#bc3228')
   })
   k.lift('受电弓','受电弓的滑板接触架空导线，向车内供电。',[.23,1.04,.193],()=>{
     for(const side of [-1,1]){
       const x=side*1.157
       box(x,2.931,0,1.079,.113,.676,ink,.021)
       for(const z of [-.214,.214]){
         rod([x,2.967,z],[x+.561*side,3.266,z],.034,ruby)
         rod([x+.561*side,3.266,z],[x,3.59,z],.034,ruby)
       }
       box(x,3.613,0,.17,.073,.723,steel)
     }
   })
   k.lift('三联仪表','左表是瞬时功率，中表是牵引力，右表是取样速度。',[.149,0,1.31],()=>{
     box(0,.925,1.855,6.072,1.51,.642,ink,.105)
     for(const [x,v,max,title,u] of [[-1.954,p,5000,'功率','kW'],[0,F,280,'牵引力','kN'],[1.954,s.v,180,'速度','km/h']])dial(k,x,2.227,v,max,title,u,k.hidden)
   })
 }
}
