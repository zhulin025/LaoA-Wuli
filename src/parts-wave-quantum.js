import {decay} from './hs-wave-quantum.js'
import {conductivity} from './materials.js'
import {lightClock} from './relativity.js'
import {singleCrystal,polycrystal,unordered,grainColors} from './rig-wave-quantum.js'
import {slate,white,cyan,coral,rad,step,fmt,translucent,badge,ruler} from './rig-wave-kit.js'
import {fixed,bolt,clicked,beam,spark} from './parts-wave-kit.js'

// Sort the *same* 128 sites into parent and daughter populations. The
// permutation is purely illustrative, not a lifetime assigned to any nucleus.
function populations(k,s){
 const p=decay(s)
 const other=clicked(o=>({kind:{carbon:'iodine',iodine:'phosphorus',phosphorus:'carbon'}[o.kind]}))
 const at=i=>[(i%8-3.5)*.414,2.766+(Math.floor(i/8)%4-1.5)*.445,(Math.floor(i/32)-1.5)*.483]
 const select=o=>k.hot(o,other,'pointer')
 for(const d of [-1,1]){
  const daughter=d===1,x=d*2.362
  k.part(daughter?'已生成的子核':'剩余母核',daughter?'只统计由这一批母核形成的子核，忽略后续衰变。':'按理论剩余比例从 128 个图标中取整，位置不代表衰变顺序。',[-x,0,0],()=>{
   // The complementary frame edges return to a single sample holder.
   for(const a of [-1,1]){
    k.cyl(x+d*1.754,2.762,a*.998,.025,1.91,slate)
    for(const b of [-1,1]){
     k.rod([x,2.766+.953*a,.993*b],[x+d*1.755,2.766+.953*a,.993*b],.022,'#6588a4')
     k.ball(x+d*1.754,2.766+.953*a,b*.993,.056,k.steel)
    }
    k.rod([x+d*1.754,2.766+.953*a,-.993],[x+d*1.754,2.766+.953*a,.993],.022,slate)
    if(k.open>.82){
     k.line([[x,2.766+.953*a,.993],[x-d*1.754,2.766+.953*a,.993],[x-d*1.754,2.766+.953*a,-.993],[x,2.766+.953*a,-.993]],'#648eb4',.065)
     k.line([[x-d*1.754,1.813,.993*a],[x-d*1.754,3.719,.993*a]],'#648eb4',.065)
    }
   }
   select(k.box(x+d*.86,1.681,0,1.736,.213,2.119,k.steel,.047))
   for(let i=0;i<128;i++){
    if(((i*73+19)%128>=p.count)!==daughter)continue
    const [X,Y,Z]=at(i)
    select(k.ball(x+X,Y,Z,.171,daughter?cyan:k.blue))
   }
  })
 }
 k.part('半衰期标尺','时间以当前核素的半衰期为单位。拖动滑块比较母核数。',fixed,()=>{
  k.shadow(0,.033,0,10.276,3.209,.223)
  k.box(0,.543,.362,7.709,.372,.882,k.ink,.068)
  ruler(k,0,.557,.819,7.137,.285,60,10,i=>i/10,'half-life')
  k.cyl(0,.804,.362,.069,7.241,k.steel,'x')
  const dx=7.137/6
  k.hot(k.box((s.t-3)*dx,.838,.36,.218,.239,.817,k.red,.043),(a,x)=>({t:step(a.t+x/dx,.05,0,6),play:false}),'ew-resize')
  badge(k,0,.204,.835,2.482,.207,'半衰期倍数   t / T½')
 })
 if(k.open<.82)return
 for(const d of [-1,1]){
  const name=d>0?'子核 '+p.daughter:'母核 '+p.parent
  const n=d>0?128-p.count:p.count
  k.label(d*2.367,4.149,-.256,k.hidden?name:name+' · '+n+' 个',.224,d>0?cyan:'#136cc9',true)
 }
 k.arrow([-.484,2.712,0],[.484,2.712,0],slate,.04)
 k.label(0,3.33,0,'β⁻',.239,slate,true)
 k.label(0,4.756,0,'128 个核 · 比例取整示意',.203,slate,true)
 k.label(0,1.353,.398,'T½ = '+p.half+' '+p.unit,.201,slate,true)
}

function slices(k,s){
 const {kind}=s,single=kind==='single',poly=kind==='poly'
 const list=single?singleCrystal(s.axis):poly?polycrystal:unordered
 const rotate=(a,dx,dy,click)=>click?{kind:{single:'poly',poly:'glass',glass:'single'}[a.kind]}:single?{axis:step(a.axis+dx*45,5,0,180)}:null
 const choose=(a,dx,dy)=>({angle:step(a.angle+(dx+dy)*53,1,0,180)})
 const text=single?'各层沿同一晶轴周期排列。':poly?'同一晶粒内规则排列，不同晶粒的取向不同。':'局部有近邻关系，但没有贯穿样品的周期性。'
 const zoom=.646,y=2.876
 for(let i=-1;i<=1;i++){
  const X=i*3.121
  k.part(['后层切片','中层切片','前层切片'][i+1],text,[-X,0,0],()=>{
   const z=i*.611*zoom
   for(const side of [-1,1]){
    k.rod([X+side*1.384,y-1.091,z],[X+side*1.384,y+1.091,z],.018,'#6e9abb')
    k.rod([X-1.384,y+side*1.091,z],[X+1.384,y+side*1.091,z],.018,'#6e9abb')
    for(const a of [-1,1])k.ball(X+side*1.384,y+a*1.091,z,.047,k.steel)
   }
   for(const [x,v,d,id] of list){
    if((d<-.31?-1:d>.31?1:0)!==i)continue
    const c=poly&&s.boundaries?grainColors[id]:single?k.blue:poly?k.blue:'#399abe'
    k.hot(k.ball(X+x*zoom,y+v*zoom,d*zoom,.113,c),rotate,single?'ew-resize':'pointer')
   }
   if(single){
    const f=b=>[X+b*Math.cos(s.axis*rad),y+b*Math.sin(s.axis*rad),z+.262]
    k.line([f(-1.036),f(1.036)],cyan,.065)
   }
  })
 }
 k.part('测量方向','拖动红色指针，比较材料在不同方向上的相对热导率。',[0,0,-.482],()=>{
  const point=r=>[r*Math.cos(s.angle*rad),y+r*Math.sin(s.angle*rad),1.349]
  k.hot(k.arrow(point(-1.128),point(1.128),coral,.031),choose,'ew-resize')
  k.hot(k.ball(...point(0),.106,k.red),choose,'ew-resize')
  k.ring(0,y,1.362,.164,.021,white)
 })
 k.part('相对热导率比较','取无择优取向的多晶和各向同性非晶体作对照。',fixed,()=>{
  const v=conductivity(s)
  k.shadow(0,.019,0,6.11,1.516,.218)
  k.box(0,.594,.097,5.176,.497,.57,k.ink,.078)
  k.box(0,.673,.394,4.693,.167,.062,slate,.013)
  k.hot(k.box((v-1.5)*1.553,.672,.437,v*3.106,.133,.061,cyan,.017),choose,'ew-resize')
  ruler(k,0,.489,.437,4.659,.172,30,10,j=>j/20,'thermal-sample')
  for(const q of [-1,1])bolt(k,q*2.46,.61,.389,.079)
 })
 if(k.open<.82)return
 const name=single?'单晶 · 同向有序':poly?'多晶 · 晶粒取向不同':'非晶体 · 无长程周期性'
 k.label(0,4.821,0,name,.231,slate,true)
 for(let d=-1;d<=1;d++)k.label(d*3.118,4.246,d*.399,['后层','中层','前层'][d+1],.198,slate,true)
 k.label(0,1.302,.887,k.hidden?'相对热导率':'相对热导率  '+conductivity(s).toFixed(2),.205,cyan,true)
 k.hot(k.label(3.013,1.251,1.076,'测量方向 '+s.angle+'°',.207,coral,true),choose,'ew-resize')
 if(single)k.label(-3.118,1.274,.407,'晶轴 '+s.axis+'°',.204,cyan,true)
}

// Ground-frame construction. The two halves of the path are congruent.
// One scene scale is used for the two legs and the hypotenuse, including
// high beta, where the triangle must shrink to remain in the camera frame.
function mirrors(k,s){
 const p=lightClock(s)
 const scale=Math.min((1.984+.063*s.proper)/p.distance,2.842/p.distance,4.155/Math.max(.001,p.distance*p.gamma*s.beta))
 const d=p.distance*scale,b=d*s.beta*p.gamma,y=1.167
 const X=-b+p.x*scale,Y=y+p.y*scale
 const source=[-b,y,0],turn=[0,y+d,0],end=[b,y,0]
 const speed=(o,dx)=>({beta:step(o.beta+dx*.96/8.477,.01,0,.96)})
 const move=(o,dx,dy)=>{
  const sign=o.t>50?-1:1
  const v=(b*dx+sign*d*dy)/(b*b+d*d)
  return {t:step(o.t+50*v,1,0,100),play:false}
 }
 k.part('上反射镜','光脉冲在半周期时到达上镜并反射。',[0,0,.935],()=>{
  k.hot(k.box(X,turn[1]+.109,-.935,1.228,.187,1.002,k.ink,.047),speed,'ew-resize')
  k.box(X,turn[1]+.009,-.935,1.111,.033,.897,k.steel,.014)
  for(const a of [-1,1])bolt(k,X+.477*a,turn[1]+.216,-.936,.066,true)
 })
 k.part('下镜与发射器','发射和接收发生在飞船系的同一位置。',[0,0,-.935],()=>{
  k.hot(k.box(X,y-.109,.935,1.228,.187,1.002,k.ink,.047),speed,'ew-resize')
  k.box(X,y-.009,.935,1.111,.033,.897,k.steel,.014)
  k.playable(k.cyl(X,y,.935,.176,.094,k.gold))
  for(const a of [-1,1])bolt(k,X+.467*a,y-.109,1.456,.059)
 })
 k.part('光脉冲','从地面系看，光在任一段上仍以 c 传播。',fixed,()=>{
  if(s.trace){
   beam(k,source,turn,'#0088dc',.027)
   if(b>.025)beam(k,turn,end,'#009f9c',.027)
  }
  spark(k,[X,Y,0],.105,'#f68523')
  k.hot(k.ball(X,Y,0,.171,translucent('#fcb043',.132)),move,'grab')
 })
 k.part('地面参考线','水平距离等于光钟速度乘以相应的地面时间。',fixed,()=>{
  k.shadow(0,.066,0,11.335,3.31,.218)
  k.box(0,.266,0,9.313,.243,.784,slate,.041)
  ruler(k,0,.266,.411,8.477,.192,48,8,i=>fmt(i*.02,2),'relative-beta','')
  const v=-4.2385+s.beta*8.477/.96
  k.hot(k.box(v,.427,0,.207,.199,.879,k.blue,.041),speed,'ew-resize')
  k.label(0,-.036,.531,'相对速度 v / c',.19,slate,true)
 })
 if(k.open<.82)return
 for(const sign of [-1,1]){
  const h=sign>0?y+d:y
  k.line([[X,h,0],[X,h,-sign*.935]],slate,.055)
  k.ring(X,h,0,.106,.012,slate,'y')
 }
 k.label(0,4.743,0,'地面系 · '+(k.hidden?'一个周期':fmt(p.gamma*s.proper,2)+' ns'),.213,slate,true)
 if(!s.trace)return
 if(b>.65){
  k.line([source,[0,y,0],turn],slate,.059)
  k.line([[-.183,y,0],[-.183,y+.183,0],[0,y+.183,0]],slate)
  k.label(-b/2-.423,y-.401,0,'vΔt / 2',.196,slate,true)
  k.label(.636,y+d*.476,0,'d',.215,slate,true)
  k.label(-b/2-.693,y+d*.563,0,'cΔt / 2',.212,'#1075b6',true)
 }else k.label(-1.424,y+d*.454,0,s.beta?'光程 cΔt / 2':'d = cΔt / 2',.219,'#1075b6',true)
 k.label(2.727,4.022,-.218,k.hidden?'镜距 d = cΔτ / 2':'d = cΔτ / 2 ≈ '+p.distance.toFixed(2)+' m',.202,slate,true)
}
export default {
 W10:{detail:'分组看衰变',drawDetail:populations,detailHint:'横拖时间滑块比较母核与子核的数量，点击核图标换核素',detailFrame:{span:10.077,height:5.489,center:[0,2.442,0],pitch:15,yaw:-11}},
 A01:{detail:'分层看结构',drawDetail:slices,detailHint:'点击粒子切换材料，横拖单晶调晶轴，拖红色指针调测量方向',detailFrame:{span:10.214,height:5.576,center:[0,2.487,0],pitch:11,yaw:-13}},
 A02:{detail:'分解光钟光路',drawDetail:mirrors,detailHint:'横拖镜面或底座滑钮改变速度，沿光路拖动光脉冲观察往返',detailFrame:{span:10.748,height:5.853,center:[0,2.278,0],pitch:9,yaw:-8}}
}
