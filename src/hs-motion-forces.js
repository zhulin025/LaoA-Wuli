import {blue,ink,sub,red,aqua,F,repeat,G,R,E,C,T,P,L,grad,metal,silver,dark,base,drag,tag,shadow,screw,range,toggle,scene,dash,ids,vector,dot,axis,clamp,frac,rad,gold,replay,clockNormalize} from './hs-motion-kit.js'

export function hooke(s){
 const f=s.mass/100 // grams to kg, g = 10 N/kg
 const x=100*f/s.k
 return {f,x,length:x+10}
}
function springBoard(s){
 const {f,x,length}=hooke(s),y=69+length*10,dy=(y-88)/14
 const X=490+x*22,Y=338-f*81
 const coil='M0 0'+repeat(14,()=> ' l18 '+dy*.25+' l-36 '+dy*.5+' l18 '+dy*.25)
 return shadow(204,410,179,19)+R(91,43,17,344,6,metal)+
  R(41,386,318,20,6,dark)+R(50,379,300,14,4,silver)+
  R(78,43,159,12,5,metal)+R(83,33,34,32,6,dark)+screw(100,48,10)+
  R(184,42,32,21,5,dark)+P('M200 61V72q-2 12 7 6','none',sub,4)+
  R(273,59,78,304,6,'#fffcf3','#d6c5a8')+
  repeat(141,i=>L(275,69+2*i,i%5?284:296,69+2*i,sub,1.2)+
   (i%10?'':T(306,75+2*i,i/5,16,ink,500,'start')))+T(313,42,'cm',18,sub)+
  L(139,169,275,169,blue,1.5,dash)+T(135,175,'原长',17,blue,550,'end')+
  G(200,88,L(0,-17,0,0,sub,4)+P(coil,'none','#476480',4)+P(coil,'none','#bed2e6',1.5))+
  G(200,y,R(-23,-4,67,8,3,dark)+P('M44 -4h8l16 4-16 4h-8Z',red)+
    (s.mass?P('M0 0v14','none',sub,3)+R(-14,10,28,9,3,grad('brass'))+R(-40,17,80,34,6,grad('brass'),'#956a32')+E(0,17,39,4,'#e2b971')+T(0,42,s.mass+' g',16,'#563513',650):'')+
    R(-47,-18,100,72,5,'transparent'),'',drag('mass','ns-resize'))+
  axis(490,95,330,243,15,3,'伸长量 x / cm','弹力 F / N',5,6)+
  (s.line?L(490,338,490+22*300/s.k,95,blue,3):'')+
  L(X,338,X,Y,red,1.6,dash)+L(490,Y,X,Y,red,1.6,dash)+dot(X,Y,8,red)+
  tag(670,40,264,'伸长量  '+F(x,2)+' cm',aqua)
}
export const spring={
 ...ids('M02','B1.3.1','探究弹簧弹力与形变量的关系','Scale'),
 question:'悬挂钩码后，弹力与弹簧的总长还是伸长量成正比？',
 steps:['卸下钩码，读出指针所对的原长。','每次增加 50 g 钩码，记录静止时的总长与拉力。','显示理论直线，比较不同弹簧的斜率。'],
 principle:'取 g = 10 N/kg，忽略弹簧自重。物体静止时，弹簧弹力大小等于钩码重力。弹性限度内 F = kx，x = L − L₀。斜率换算为 N/m 时要把横轴的厘米换为米。',
 initial:{mass:150,k:25,line:true},examples:[['测量原长',{mass:0}],['加倍载荷',{mass:300}],['较硬的弹簧',{k:50}]],
 views:['实验台'],
 controls:s=>[range('mass','钩码质量',0,300,25,'g'),range('k','劲度系数',20,50,5,'N/m'),toggle('line','显示理论直线')],
 readouts(s){const z=hooke(s);return [['质量',s.mass+' g'],['总长',F(z.length,2)+' cm'],['伸长量',F(z.x,2)+' cm'],['弹力',F(z.f,2)+' N'],['劲度系数',s.k+' N/m']]},
 hint:()=> '上下拖动弹簧末端可增减钩码，读数取静止后的结果',
 mount:scene(springBoard,{move:(k,s,x,y,p,dx,dy)=>({mass:frac(p.mass+dy*p.k/10,0,300,25)})})
}

export function resultant(s){
 const x=s.a+s.b*Math.cos(rad(s.angle)),y=s.b*Math.sin(rad(s.angle))
 const f=Math.hypot(x,y)
 return {x,y,f:f<1e-10?0:f,angle:f<1e-10?null:Math.atan2(y,x)*180/Math.PI}
}
// Origin at O. Dragging the second ring changes both its direction and tension.
function composition(s,v){
 const z=resultant(s),u=39,A=s.a*u,Bx=(z.x-s.a)*u,By=-z.y*u,X=z.x*u,Y=-z.y*u
 const line=(x,y,c)=>vector(0,0,x,y,c,4)+G(x,y,C(0,0,20,'transparent')+dot(0,0,8,c),'',drag(c===blue?'a':'b','grab'))
 const a=rad(s.angle)
 const show=s.show||v==='等效替代'
 const r=32
 const patch=v==='等效替代'
 const length=64+z.f*3.5
 const band=G(0,0,
  R(-length,-6,length-8,12,5,'#c1854c')+R(-length,-4,length-8,3,2,'#f4c990')+
  C(-length,0,10,dark)+screw(-length,0,7),'rotate('+(-z.angle)+')')
 const pivot=G(271,266,
   L(-197,0,399,0,'#bdcfe0',1.5,dash)+band+
   (show?L(A,0,X,Y,sub,1.6,dash)+L(Bx,By,X,Y,sub,1.6,dash):'')+
   (!patch&&s.angle>8?P('M'+r+' 0A'+r+' '+r+' 0 0 0 '+r*Math.cos(a)+' '+(-r*Math.sin(a)),'none',sub,1.8):'')+
   (patch?'':line(A,0,blue)+line(Bx,By,aqua))+
    (show&&z.f?vector(0,0,X,Y,red,3.3)+C(X,Y,6,red,'white',1.5):'')+
    C(0,0,10,metal,'#56738f')+screw(0,0,6)+T(z.x>=0?28:-28,31,'O',18,ink,650))
 return R(43,35,816,343,17,'#ffffffa0','#cbdcec')+
  repeat(16,i=>L(76+i*u,52,76+i*u,362,'#dfe9f2'))+
  repeat(8,i=>L(61,71+39*i,674,71+39*i,'#dfe9f2'))+
  pivot+
  G(692,94,L(0,0,39,0,sub,2)+L(0,-5,0,5,sub,2)+L(39,-5,39,5,sub,2)+T(60,5,'1 N',17,sub,550,'start'))+
  G(692,145,vector(0,0,36,0,blue)+T(56,6,'F₁   '+F(s.a)+' N',19,blue,600,'start')+
   vector(0,37,36,37,aqua)+T(56,43,'F₂   '+F(s.b)+' N',19,aqua,600,'start')+
   (show?vector(0,74,36,74,red)+T(56,80,'F    '+F(z.f,2)+' N',19,red,600,'start'):'')+
   T(0,129,'两力夹角  '+s.angle+'°',18,sub,550,'start')+T(0,165,'橡皮条',17,gold,550,'start')+R(68,154,49,10,4,'#c1854c'))+
  T(450,414,patch?(z.f?'单个拉力沿红色箭头，橡皮条伸至同一标记 O':'两力平衡，橡皮条恢复原长'):'蓝、绿箭头表示两股拉力，方格每边代表 1 N',18,sub)
}
export const combine={
 ...ids('M03','B1.3.4','探究两个互成角度的力的合成规律','MoveHorizontal'),
 question:'两个拉力大小不变时，改变夹角，合力大小怎样变化？',
 steps:['拖动蓝色与绿色端点，调节两个分力的大小和方向。','显示平行四边形，观察合力方向与长度。','切换到等效替代，观察单个拉力。试试两个等大反向的力。'],
 principle:'两个力和一个力作用在同一点，产生相同效果时，一个力就是两个力的合力。以两力为邻边作平行四边形，从公共起点出发的对角线表示合力。|F₁ − F₂| ≤ F ≤ F₁ + F₂。合力为零时没有确定方向。替代图中橡皮条的长度为示意。',
 initial:{a:3,b:4,angle:90,show:true},examples:[['垂直的两个力',{angle:90}],['等大反向',{angle:180,b:3}],['同向相加',{angle:0}],['夹角 120°',{angle:120,b:3}]],
 views:['力的图示','等效替代'],
 controls:s=>[range('a','拉力 F₁',1,5,.1,'N',1),range('b','拉力 F₂',1,5,.1,'N',1),range('angle','两力夹角',0,180,1,'°'),toggle('show','力图显示合力与辅助线')],
 readouts(s){const z=resultant(s);return [['拉力 F₁',F(s.a)+' N'],['拉力 F₂',F(s.b)+' N'],['夹角',s.angle+'°'],['合力',F(z.f,2)+' N'],['与 F₁ 夹角',z.angle===null?'无方向':F(z.angle)+'°']]},
 hint:(s,v)=>v==='等效替代'?'橡皮条固定端位于合力的反向延长线上':'拖动绿色端点调节大小和方向，也可单独调节夹角',
 mount:scene(composition,{move:(k,s,x,y,p,dx,dy)=>{
  if(k==='a')return {a:frac(p.a+dx/39,1,5,.1)}
  const X=39*p.b*Math.cos(rad(p.angle))+dx,Y=Math.max(0,39*p.b*Math.sin(rad(p.angle))-dy)
  return {b:frac(Math.hypot(X,Y)/39,1,5,.1),angle:clamp(Math.round(Math.atan2(Y,X)*180/Math.PI),0,180)}
 }})
}

export const centripetal=s=>({force:s.mass*s.r*s.w**2,v:s.r*s.w,period:2*Math.PI/s.w})
function wheel(s){
 const r=s.r*218
 return shadow(250,400,218,26)+C(250,225,190,dark)+C(250,220,190,base,'#809eb7',2)+C(250,220,181,'#f9fcff')+
  repeat(72,i=>G(250,220,L(0,-178,0,i%6?-174:-168,sub,i%6?1:2),'rotate('+i*5+')'))+
  repeat(4,i=>C(250,220,43.6*(i+1),'none','#dbe8f3'))+
  C(250,220,r,'none','#93c6ff',2)+
  G(484,101,vector(0,0,37,0,red)+T(51,6,'向心力 F',19,red,600,'start')+
   vector(193,0,230,0,aqua)+T(244,6,'线速度 v',19,aqua,600,'start'))+
  axis(510,177,303,171,36,36*s.r*s.mass,'ω² / (rad²·s⁻²)','F / N',4,4,1,2)+
  L(510,348,813,177,blue,2.6)
}
function wheelMotion(s){
 const r=s.r*218,th=s.w*s.t,z=centripetal(s)
 const x=510+303*s.w**2/36,y=348-171*s.w**2/36
 return G(250,220,L(0,0,r,0,sub,2.6)+R(-25,-8,r+39,16,6,metal)+
  R(0,-3,r,4,2,'#b3c8da')+C(0,0,23,dark)+screw(0,0,15)+
  (s.arrows?vector(r,0,r-Math.min(r,31+9*z.force),0,red,3.6)+vector(r,0,r,-29-15*z.v,aqua,3.6):'')+
  G(r,0,dot(0,0,12+10*s.mass,grad('body'))+C(0,0,23,'transparent'),'',drag('ball','grab')),'rotate('+(-th*180/Math.PI)+')')+
  L(510,y,x,y,red,1.5,dash)+L(x,y,x,348,red,1.5,dash)+dot(x,y,8,red)+
  tag(665,45,256,'向心力  '+F(z.force,2)+' N',red)
}
const wheelEnd=s=>2*centripetal(s).period
export const circle={
 ...ids('M06','B2.6.2','探究向心力大小的表达式','Orbit'),
 question:'小球的角速度加倍，所需向心力会变为几倍？',
 steps:['转动圆盘，观察速度和向心力的方向。','保持质量和半径不变，逐步增大角速度，记录力的大小。','固定角速度，单独改变质量或半径，对照三组结果。'],
 principle:'俯视水平转台，球随盘做匀速圆周运动。合力指向圆心，大小 F = mω²r = mv²/r。线速度沿切线，大小 v = ωr。右图固定质量与半径，横轴是角速度的平方。箭头用于判断方向，长度为示意。',
 initial:{mass:.2,r:.5,w:3,t:0,play:false,arrows:true},examples:[['角速度加倍',{w:6}],['质量加倍',{mass:.4}],['半径减半',{r:.25}]],
 views:['转台俯视'],
 controls:s=>[replay(s,wheelEnd(s),'转动两圈'),range('mass','小球质量',.1,.5,.05,'kg',2),range('r','转动半径',.2,.75,.05,'m',2),range('w','角速度',1,6,.5,'rad/s',1),toggle('arrows','显示方向箭头')],
 normalize:clockNormalize(wheelEnd,['w']),
 readouts(s){const z=centripetal(s);return [['质量',F(s.mass,2)+' kg'],['半径',F(s.r,2)+' m'],['角速度',F(s.w)+' rad/s'],['线速度',F(z.v,2)+' m/s'],['向心力',F(z.force,3)+' N']]},
 hint:()=> '沿半径拖动小球调节位置。右图横轴为角速度的平方。',
 mount:scene(wheel,{end:wheelEnd,speed:()=>.6,overlay:wheelMotion,move:(k,s,x,y)=>({r:frac(Math.hypot(x-250,y-220)/218,.2,.75,.05)})})
}
