import {imageFor} from './optics.js'
import {view,off,axis,note,rad,path,snap,ink,aqua,blue,paper,red,amber,silver,rim,tint,plinth,print,stroke,text,ticks,bolt,sphere,onClick} from './parts-junior-kit.js'

function reflection(k,s){
 const side=s.reverse?1:-1,a=s.angle*rad,Y=.642
 const u=side*Math.sin(a),v=Math.cos(a)
 const P=(d,t=0,z=0)=>[u*d+v*t,Y+v*d-u*t,z]
 const move=(o,dx,dy)=>({angle:snap(Math.atan2(3.3*Math.sin(o.angle*rad)+dx*side,3.3*Math.cos(o.angle*rad)+dy)/rad,0,80)})
 const barrel=(a,b,r,c)=>k.hot(k.rod(P(a),P(b),r,c),move)
 k.part('光源外壳','沿圆弧拖动光源，改变光束与法线之间的夹角。',[-.889*u,-.889*v,0],()=>{
  barrel(3.622,4.298,.206,k.ink)
  for(let i=0;i<4;i++)barrel(3.953+i*.063,3.98+i*.063,.212,silver)
  barrel(3.617,3.706,.216,k.red)
  k.hot(k.ball(...P(3.799,0,.176),.079,k.red),move)
  const target=P(3.897)
  note(k,target,[target[0]+side*.576,Math.min(4.646,target[1]+.566),.25],'光源')
 })
 k.part('激光发光组件','发光组件产生光束，沿光轴通过前端出光孔。',[-.411*u,-.411*v,0],()=>{
  barrel(2.833,3.206,.145,k.gold)
  barrel(3.202,3.294,.157,k.steel)
  for(const r of [-.052,.052])k.rod(P(3.286,r),P(3.467,r),.019,k.gold)
  barrel(2.774,2.856,.082,k.red)
 })
 k.part('出光孔','光线沿光轴射出，入射角从法线开始量。',off,()=>{
  barrel(2.174,2.422,.183,k.steel)
  barrel(2.129,2.187,.139,k.ink)
  barrel(2.063,2.164,.047,k.red)
  const tip=P(2.278)
  note(k,tip,[tip[0]+side*.913,tip[1]+.509,.227],'出光孔',red)
 })
 const fold=a=>({fold:a.fold?0:55})
 k.part('可折纸板','折走反射侧纸板后，反射光仍在原来的入射平面内传播。',off,()=>{
  const theta=-side*s.fold*rad
  const pt=(x,y,z)=>[-side*x*Math.cos(theta)+z*Math.sin(theta),Y+y,side*x*Math.sin(theta)+z*Math.cos(theta)]
  const sheet=k.box(...pt(1.797,1.634,-.12),3.594,3.268,.071,paper,.033)
  sheet.rotation.y=theta;onClick(k,sheet,fold)
  const scale=print(k,...pt(1.793,1.631,-.078),3.586,3.262,'mirror-protractor-'+side,(c,w,h)=>{
   const x0=side>0?w:0
   const x=(r,a)=>x0-side*Math.sin(a*rad)*r,y=(r,a)=>h-r*Math.cos(a*rad)
   for(let i=0;i<=90;i++){
    const r=i%10?i%5?519:531:552
    stroke(c,x(504,i),y(504,i),x(r,i),y(r,i),i%10?1.6:4)
    if(i%10===0&&i>0&&i<90){
     text(c,i+'°',x(587,i),y(587,i),30)
     stroke(c,x(67,i),y(67,i),x(492,i),y(492,i),1.2,'#c8dae6')
    }
   }
  })
  scale.rotation.y=theta;onClick(k,scale,fold)
  onClick(k,k.rod(pt(3.583,.019,0),pt(3.583,3.249,0),.049,k.blue),fold)
  k.cyl(0,Y+1.654,-.139,.058,3.318,k.steel)
  for(const d of [.349,1.594,2.784])k.cyl(0,Y+d,-.139,.076,.407,k.ink)
  note(k,pt(2.692,3.264,0),pt(2.571,3.771,.088),'折页纸板',blue)
 })
 k.part('平面镜','反射角等于入射角。点击镜面可以反向入射。',off,()=>{
  plinth(k,0,0,8.334,1.541,.299)
  k.box(0,.49,0,8.206,.201,1.466,k.ink,.058)
  onClick(k,k.box(0,Y-.043,0,8.175,.086,1.443,silver,.024),a=>({reverse:!a.reverse,fold:0}))
  note(k,[side*2.837,.512,.691],[side*2.298,.119,.91],'平面镜')
 })
 axis(k,P(3.467),P(3.612))
 axis(k,P(2.427),P(2.764))
 k.line([[0,Y,.026],[0,4.215,.026]],ink,.044)
 k.rod(P(2.068),P(0),.021,k.red)
 k.arrow(P(1.347),P(.936),k.red,.031)
 const Q=t=>[-u*t,Y+v*t,.018]
 if(s.angle>0)k.rod(Q(0),Q(3.247),.018,aqua)
 k.arrow(Q(1.544),Q(1.949),aqua,.034)
 if(s.guide&&!k.hidden)k.label(-side*.589,Y+1.074,.211,s.angle+'°',.211,aqua,true)
}
function candle(k,x,y,z,type,drag){
 const image=type==='image',lit=type!=='sub'
 const bind=obj=>drag?k.hot(obj,drag):obj
 const color=lit?image?tint('#f08144',.31):'#ea7442':'#44b4aa'
 bind(k.cyl(x,y+.715,z,.206,1.43,color))
 bind(k.cyl(x,y+1.433,z,.205,.026,image?tint('#ffd9a3',.41):'#ffe4bf'))
 bind(k.cyl(x,y+1.505,z,.023,.137,image?tint(ink,.413):ink))
 if(lit){
  bind(sphere(k,x,y+1.741,z,.119,.238,.114,image?tint('#ff8a33',.421):'#f88114'))
  bind(sphere(k,x,y+1.684,z+.036,.095,.155,.097,image?tint('#ffcb34',.5):'#ffe875'))
  bind(sphere(k,x,y+1.895,z,.068,.177,.075,image?tint('#ff8a33',.357):'#f7891a'))
 }
}
function mirror(k,s){
 const u=s.u*.18,d=s.d*.18,y=.925,sub=s.mode==='sub'
 const move=(key,dir)=>(a,dx)=>({[key]:snap(a[key]+dir*dx/.18,5,22,.5)})
 k.part('镜架与刻度尺','把薄玻璃板竖直固定，用刻度尺比较两侧到镜面的距离。',off,()=>{
  plinth(k,0,0,9.258,2.445,.238)
  k.box(0,.436,0,.419,.263,1.987,k.ink,.052)
  for(const z of [-.843,.843]){
   for(const dir of [-1,1])k.box(.078*dir,.599,z,.074,.261,.264,k.steel,.023)
   bolt(k,.142,.553,z+.14,.046)
  }
  k.box(0,.364,1.031,8.906,.061,.538,paper,.01)
  print(k,0,.402,1.031,8.868,.529,'parts-mirror-cm',(c,w)=>ticks(c,22.8,2,w-45.6,96,4,i=>Math.abs(i-48)/2,1,38,29)).rotation.x=-Math.PI/2
  note(k,[.124,.547,.984],[1.36,.324,1.357],'刻度尺')
 })
 k.part('薄玻璃板','一部分光被反射，一部分透过玻璃板，便于观察虚像和替代物。',[0,-.443,0],()=>{
  const pane=k.box(0,2.511,0,.058,3.003,2.184,tint('#66c5f7',.348),.017)
  onClick(k,pane,a=>({lines:!a.lines}))
  for(const z of [-1.078,1.078])k.rod([0,1.024,z],[0,4.017,z],.019,rim)
  k.rod([0,4.017,-1.081],[0,4.017,1.081],.021,rim)
  note(k,[0,4.013,-.439],[.105,4.464,-.349],'薄玻璃板')
 })
 k.part('点燃的蜡烛','焰心和它的虚像关于玻璃板对称。',[0,-.413,0],()=>{
  const drag=move('u',-1)
  k.hot(k.cyl(-u,y-.089,0,.341,.183,k.ink),drag)
  candle(k,-u,y,0,'lit',drag)
  note(k,[-u,3.016,0],[-u-.203,3.534,.104],'点燃的蜡烛',red)
 })
 k.part(sub?'替代蜡烛':'光屏',sub?'移动相同的未点燃蜡烛，重合时可确定虚像位置。':'反射光在镜后没有真正会聚，光屏上没有清晰的像。',[0,-.413,0],()=>{
  const drag=move('d',1)
  k.hot(k.cyl(d,y-.089,0,.341,.183,k.ink),drag)
  if(sub)candle(k,d,y,0,'sub',drag)
  else{
   k.hot(k.box(d,y+1.214,0,.094,2.472,1.401,paper,.044),drag)
   k.hot(k.box(d,y+1.214,.693,.104,2.472,.044,k.steel,.019),drag)
  }
  note(k,[d,sub?2.417:3.315,.122],[d,sub?2.849:3.651,.216],sub?'替代蜡烛':'光屏',blue)
 })
 if(k.open>.732){
  candle(k,u,y,0,'image')
  if(s.lines){
   k.line([[-u,y+.134,0],[u,y+.134,0]],ink,.052)
   k.line([[-u,y+1.74,0],[u,y+1.74,0]],aqua,.052)
  }
  if(!k.hidden)note(k,[u,y+2.03,0],[u,4.061,0],'虚像',amber)
 }
}
function lens(k,s){
 // A single optical axis is retained through the exploded view. The supports
 // slide below the axis while the retainer opens into two semicircular jaws.
 const img=imageFor(s),u=s.u*.115,d=s.d*.115,f=s.f*.115,H=2.684,h=.226
 const adjust=(key,sign)=>(o,dx)=>({[key]:snap(o[key]+sign*dx/.115,5,key==='u'?40:30,.1)})
 k.part('光具座与滑块','移动滑块调节物距和光屏距离，中心对齐同一光轴。',off,()=>{
  plinth(k,-.563,0,8.969,1.294,.226)
  k.box(-.562,.382,0,8.916,.126,1.092,silver,.023)
  for(const z of [-.331,.331])k.cyl(-.544,.581,z,.062,8.843,k.steel,'x')
  print(k,-.575,.346,.661,8.321,.228,'optical-bench',(c,w)=>ticks(c,27,0,w-54,70,5,null,1,39))
  for(const x of [-u,0,d]){
   k.box(x,.699,0,.434,.258,.951,k.ink,.034)
   bolt(k,x,.712,.496,.084)
  }
  const supportTop=H-1.084-.437*k.open
  k.cyl(0,(supportTop+.813)/2,0,.073,supportTop-.813,silver)
  note(k,[-1.723,.534,.543],[-2.383,.011,.737],'光具座')
 })
 k.part('烛焰','物距是烛焰所在平面到透镜光心的距离。',off,()=>{
  const slide=adjust('u',-1)
  k.hot(k.cyl(-u,1.639,0,.131,1.617,'#e96835'),slide)
  k.cyl(-u,2.504,0,.016,.126,k.ink)
  k.hot(sphere(k,-u,H,0,.101,h,.087,'#fa8127'),slide)
  k.hot(sphere(k,-u,H-.073,.047,.071,.113,.058,'#ffe872'),slide)
  if(s.labels)note(k,[-u,2.973,0],[-u-.15,3.637,.118],'烛焰',red)
 })
 k.part('凸透镜','中间厚、边缘薄，平行主光轴的光经折射后通过焦点。',off,()=>{
  const lens=sphere(k,0,H,0,.096+1.078/s.f,1.014,1.014,tint('#5eb8ed',.379))
  k.hot(lens,(o,dx,dy)=>({f:snap(o.f+dy*3,5,15,.1)}))
  k.ring(0,H,0,1.013,.023,rim,'x')
  if(s.labels)note(k,[.021,H+.767,.321],[-1.411,4.142,.078],'凸透镜',blue)
 })
 k.part('镜框与压环','压环夹持镜片边缘，固定透镜光心高度和方向。',[0,0,0],()=>{
  // Both retaining half-rings travel vertically to meet at the optical axis.
  for(const side of [-1,1]){
   const dy=side*.437*k.open
   const arc=(x,r)=>path(38,a=>[x,H+dy+side*r*Math.sin(Math.PI*a),r*Math.cos(Math.PI*a)])
   k.tube(arc(0,1.078),.071,k.ink)
   k.tube(arc(-.054,1.043),.031,silver)
   for(const z of [-1.071,1.071]){
    k.box(0,H+dy+side*.046,z,.226,.105,.217,k.ink,.026)
    k.cyl(0,H+dy+side*.133,z,.04,.084,k.gold)
   }
  }
  if(s.labels)note(k,[0,H+1.472,0],[.417,4.648,-.108],'镜框与压环')
 })
 k.part('光屏','只有实像落在屏面上时，才可看到清晰的倒立烛焰像。',off,()=>{
  const slide=adjust('d',1)
  k.hot(k.cyl(d,1.089,0,.068,.529,k.steel),slide)
  k.hot(k.box(d+.034,H,0,.076,2.804,1.955,paper,.033),slide)
  for(const z of [-.963,.963])k.hot(k.box(d+.041,H,z,.115,2.849,.058,k.steel,.018),slide)
  if(img.focused&&!k.hidden){
   sphere(k,d-.024,H,0,.022,h*Math.abs(img.m),.081*Math.abs(img.m),'#ff9a24')
   k.box(d-.026,H+.407*Math.abs(img.m),0,.019,.398*Math.abs(img.m),.144*Math.abs(img.m),'#dd6332')
  }
  if(s.labels)note(k,[d,3.887,.479],[d+.072,4.407,.584],'光屏')
 })
 if(s.rays){
  k.line([[-4.843,H,0],[d,H,0]],ink,.054)
  for(const [y,m,c] of [[h,-h/f,'#ed751c'],[0,-h/u,blue]]){
   const reach=Math.min(d,(1.38+y)/Math.abs(m))
   k.rod([-u,H+h,0],[0,H+y,0],.012,c)
   k.rod([0,H+y,0],[reach,H+y+m*reach,0],.012,c)
   if(img.virtual)k.line([[0,H+y,0],[-Math.min(3.487,Math.abs(img.v)*.115),H+y-m*Math.min(3.487,Math.abs(img.v)*.115),0]],c,.047)
  }
 }
}
export default {
 '4.2.6':view('拆解反射装置',reflection,'拖动光源调节入射角，点击纸板折叠',10.422,5.85,[0,2.356,0],10,-11),
 '4.2.7':view('拆解平面镜',mirror,'左右拖动蜡烛和光屏，点击玻璃板切换辅助线',10.718,5.692,[0,2.23,0],15,-24),
 '4.2.8':view('拆解透镜组',lens,'拖动蜡烛或光屏改变距离，上下拖动镜片调整焦距',11.017,5.891,[-.507,2.246,0],12,-24)
}
