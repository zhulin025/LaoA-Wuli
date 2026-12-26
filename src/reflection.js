import {blue,ink,sub,red,aqua,clamp,repeat,G,R,E,C,T,P,L,grad,metal,silver,dark,base,drag,tag,shadow,screw,range,select,button,toggle,scene} from './measure-tools.js'

const rad=n=>n*Math.PI/180
const dash='stroke-dasharray="6 6"'
const gold='#e17616'
const flip=s=>s.reverse?1:-1
const showOnBoard=s=>!s.fold||!s.angle
function ray(x,y,X,Y,col,ratio=.55){
 const ax=x+(X-x)*ratio,ay=y+(Y-y)*ratio
 return L(x,y,X,Y,col,3.4)+G(ax,ay,P('M9 0 L-8 -6 V6Z',col),'rotate('+Math.atan2(Y-y,X-x)*180/Math.PI+')')
}
function arc(side,angle,r,c){
 const u=r*Math.sin(rad(angle))*side,v=-r*Math.cos(rad(angle))
 return P('M0 '+(-r)+' A'+r+' '+r+' 0 0 '+(side===1?1:0)+' '+u+' '+v,'none',c,2)
}
function protractor(side,fold,visible){
 const xf='matrix('+Math.cos(rad(fold))+' '+(-side*.12*Math.sin(rad(fold)))+' 0 1 0 0)'
 const sheet=side===1?'M0 0 V-317 H314 Q327 -317 327 -304 V0Z':'M0 0 V-317 H-314 Q-327 -317 -327 -304 V0Z'
 return G(0,0,P(sheet,fold?'#d4e4f2d4':'#ffffffa1','#adc1d3',1.4)+
 (visible?arc(side,90,234,'#8599ac')+arc(side,90,172,'#d6e0ea')+
 repeat(90,i=>G(0,0,L(0,-234,0,i%10===0?-210:i%5===0?-216:-226,sub,i%5?1:1.8),'rotate('+side*(i+1)+')'))+
 repeat(9,i=>{
   const theta=rad((i+1)*10)
   return T(side*192*Math.sin(theta),-192*Math.cos(theta)+(i===8?-9:6),(i+1)*10,16,sub,600)
 }):''),xf)
}
function mirrorBlock(){
 return shadow(0,30,386,25)+R(-350,0,700,28,4,silver,'#7895ac',1.5)+
 L(-345,1,345,1,'#c3f6ff',3)+
 repeat(43,i=>L(-342+i*16,24,-331+i*16,9,'#65819c',1.2))+
 [-300,300].map(x=>R(x-23,25,46,12,4,dark)+screw(x,13,6)).join('')
}
const reflect={
 id:'4.2.6',lab:'T06',lesson:'P4.2',title:'探究光的反射定律',
 question:'入射光线改变方向时，反射光线会往哪一侧转动？',
 steps:['让纸板展开，拖动光源，从法线开始量角，记录几组读数。','选斜入射，将反射侧纸板折出原来的平面，再展开。观察纸板上的光迹。','沿原反射方向反向入射，对比两次光路，再试试垂直入射。'],
 principle:'反射光线、入射光线和法线在同一平面内。斜入射时两条光线分居法线两侧，反射角等于入射角。纸板折起时，反射光仍沿原方向传播，只是不能在折起的纸板上留下光迹。光路可逆。垂直入射时光沿原路返回。',
 initial:{angle:35,fold:0,reverse:false,guide:true},
 views:['折页纸板','光路图'],
 controls(s){return [
  range('angle','入射角',0,80,1,'°'),
  range('fold','纸板折角',0,85,5,'°'),
  toggle('guide','标示角度'),
  button('沿光路反向入射',s=>({reverse:!s.reverse,fold:0}))
 ]},
 hint:(s,v)=>s.angle===0?'垂直入射时两条光线重合，沿原路返回':v==='光路图'?'光路图始终显示原平面内的光线，纸板折起不改变光的传播':s.fold?'观察折起的一侧，再展开纸板比较':'拖动光源改变入射方向，量角时以虚线为起点',
 readouts:s=>[['入射角',s.angle+'°'],['反射角',s.angle+'°'],['折角',s.fold+'°'],['反射光迹',showOnBoard(s)?'可见':'离板']],
 mount:scene((s,v)=>{
  const dir=flip(s),diagram=v==='光路图',a=rad(s.angle)
  const ux=Math.sin(a),uy=-Math.cos(a),x=dir*ux,y=uy,show=diagram||showOnBoard(s)
  let svg=protractor(dir,0,!diagram)+protractor(-dir,diagram?0:s.fold,!diagram)+mirrorBlock()
  svg+=L(0,-324,0,0,'#4d6781',1.7,dash)+T(0,-333,'法线',19,ink,600)
  if(!diagram&&s.angle>12)svg+=T(0,-248,'0',16,sub,600)
  if(s.guide){
    const label=(side,c)=>T(side*119*Math.sin(a/2),-119*Math.cos(a/2)+7,s.angle+'°',20,c,650)
    if(s.angle>=22){
     svg+=arc(dir,s.angle,78,red)+label(dir,red)
     if(show)svg+=arc(-dir,s.angle,78,aqua)+label(-dir,aqua)
    }
    else svg+=T(dir*73,-126,s.angle+'°',20,red,650)+(show?T(-dir*73,-126,s.angle+'°',20,aqua,650):'')
  }
  const distance=254
  svg+=ray(x*distance,y*distance,0,0,red,.40)
  if(show)svg+=s.angle?ray(0,0,-x*306,y*306,aqua,.51):
    L(0,0,0,-254,aqua,3,dash)+P('M0 -103 l-6 14 h12Z',aqua)
  svg+=C(0,0,5,ink,'#fff',2)
  const laser=R(-15,-311,30,53,7,dark,'#233148')+R(-16,-271,32,14,3,silver)+
    R(-10,-257,20,5,2,dark)+R(-5,-258,10,7,3,red)+R(-14,-305,28,5,2,red)+
    C(0,-287,6,red,'#ffd8cf',1)+R(-29,-318,58,71,0,'transparent')
  svg+=G(0,0,laser,'rotate('+dir*s.angle+')',drag('light','grab'))
  return G(450,354,svg)+T(450,425,'平面镜',18,ink,600)+
   G(70,411,L(0,7,30,7,red,3)+T(41,13,'入射光',18,sub,550,'start'))+
   G(735,411,L(0,7,30,7,aqua,3)+T(41,13,'反射光',18,sub,550,'start'))
 },{move:(k,s,x,y,o,dx,dy)=>{
   const phi=rad(o.angle)
   const xx=254*Math.sin(phi)+dx*flip(o),yy=254*Math.cos(phi)-dy
   return {angle:clamp(Math.round(Math.atan2(xx,yy)*180/Math.PI),0,80)}
 }})
}

const isSub=s=>s.mode==='sub'
function candle(type){
 const ghost=type==='image',on=type!=='sub'
 const wax=ghost?'#ffb692':type==='sub'?'#73d6cf':'#ff8151'
 const body=R(-21,-106,42,106,6,wax,'#ad6b48',1.3)+
  R(-21,-106,42,106,6,grad('glass'))+
  E(0,-104,21,5,'#fff0d4','#d1a883')+
  P('M0 -103 L-2 -116','none',ink,3)+
  (on?P('M0 -112 Q-24 -120 1 -156 Q22 -121 0 -112',red,'#d36731',1)+
   P('M0 -112 Q-14 -121 1 -142 Q13 -118 0 -112','#ffcf32')+
   E(0,-120,4,7,'#fffacd'):'')
 return ghost?G(0,0,body,'','opacity=".47"'):
  shadow(0,5,46,10)+R(-32,0,64,12,4,dark)+R(-34,-5,68,8,3,silver)+body
}
function mirror(){
 return shadow(450,315,91,18)+R(444,45,12,255,4,grad('glass'),'#6c9cbe',1.5)+L(450,45,450,305,'#5dbce6',2)+
  R(398,297,104,23,6,dark)+R(396,292,108,15,6,base)+screw(412,300)+screw(488,300)+
  T(450,31,'薄玻璃板',19,ink,600)
}
function ruler(){
 return R(78,340,744,48,7,base,'#849cad')+
 repeat(48,i=>L(97.5+15*i,340,97.5+15*i,346,sub,1.1))+repeat(49,i=>{
   const x=450+15*(i-24)
   return L(x,340,x,i%2?351:358,sub,i%2?1:1.8)+(i%2?'':T(x,379,Math.abs(i-24),16,ink,600))
 })+T(839,379,'cm',16,sub,500,'start')
}
function marker(x,t,c){
 return G(x,0,L(0,294,0,341,c,1.8,dash)+P('M-7 330 H7 L0 340Z',c)+T(0,417,t,18,c,600))
}
const match=s=>s.u===s.d
const plane={
 id:'4.2.7',lab:'T06',lesson:'P4.3',title:'平面镜成像的特点',
 question:'把物体移近镜面，像的位置和大小会怎样变化？',
 steps:['拖动左边的蜡烛，改变物体到薄玻璃板的距离。','移动右侧相同的未点燃蜡烛，使它与虚像的烛身重合，比较两侧刻度。','换用光屏移到像的位置，观察能否承接清晰的像，再切换到光路图。'],
 principle:'用薄玻璃板便于同时观察像与替代物。物体与虚像关于镜面对称，像与物等大，像距等于物距。反射光线在镜后没有真正会聚，只有反向延长线相交，光屏承接不到虚像。这里采用理想单一反射面模型。',
 initial:{u:12,d:18,mode:'sub',lines:true},
 views:['实物观察','光路图'],
 controls(s){return [
   range('u','物距',5,22,.5,'cm',1),
   range('d',isSub(s)?'替代物距离':'光屏距离',5,22,.5,'cm',1),
   select('mode','镜后器材',[['sub','替代蜡烛'],['screen','光屏']]),
   toggle('lines','显示对称辅助线'),button('对准像的位置',s=>({d:s.u}))
 ]},
 readouts:s=>[['物距',s.u+' cm'],['镜后器材',isSub(s)?'蜡烛':'光屏'],['器材距离',s.d+' cm'],['观察',isSub(s)?match(s)?'等大重合':'未重合':'无实像']],
 block:s=>isSub(s)&&!match(s)?'移动替代蜡烛，使烛身和虚像重合后再记录':'',
 hint:(s,v)=>v==='光路图'?'青色虚线表示反射光的反向延长线，镜后没有实际光线会聚':!isSub(s)?'把光屏移到像的位置，观察能否成像':match(s)?'烛身重合了。观察两侧刻度，再换成光屏':'拖动右侧蜡烛，让烛身与虚像重合',
 mount:scene((s,v)=>{
  const dx=s.u*15,x=450-dx,X=450+dx,q=450+s.d*15,diagram=v==='光路图'
  let svg=mirror()+ruler()
  if(s.lines)svg+=L(x,278,X,278,sub,1.5,dash)+L(x,175,X,175,'#8eabba',1.3,dash)
  const target=isSub(s)?candle('sub'):
    R(-12,-173,24,173,5,base,'#829ab0')+R(-36,-6,72,13,4,dark)+
    R(-7,-170,12,158,3,'#f8fcff')
  if(diagram){
   const top=155
   for(const end of [61,270]){
    const y=top+(end-top)*dx/(X-60)
    svg+=ray(x,top,450,y,red)+ray(450,y,60,end,aqua,.29)+L(450,y,X,top,aqua,2,dash)
   }
   svg+=G(x,0,P('M0 155 l-13 24 h8 v111 h10 v-111 h8 Z',red)+R(-25,136,50,160,0,'transparent'),'',drag('obj'))+
     G(X,0,P('M0 155 l-13 24 h8 v111 h10 v-111 h8 Z','#f9a17a',red,1.5,dash))+
     marker(x,'物',red)+marker(X,'虚像',aqua)+
     G(q,0,L(0,95,0,319,blue,2,dash)+P('M-11 319 h22 l-11 16Z',blue)+
       R(-19,87,38,245,0,'transparent'),'',drag('target'))
  }else{
   svg+=G(x,291,candle('object')+R(-34,-160,68,178,0,'transparent'),'',drag('obj'))+
    G(q,291,target+R(-34,-176,68,195,0,'transparent'),'',drag('target'))+
    G(X,291,candle('image'),'','pointer-events="none"')+
    marker(x,'物',red)+marker(q,isSub(s)?'替代蜡烛':'光屏',blue)+
    T(X,104,'虚像',18,gold,600)
  }
  return svg
 },{move:(k,s,x,y,o,dx)=>{
   const val=d=>clamp(Math.round(d*2)/2,5,22)
   return k==='obj'?{u:val(o.u-dx/15)}:{d:val(o.d+dx/15)}
 }})
}
export default [reflect,plane]
