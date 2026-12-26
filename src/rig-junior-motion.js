import {rad,tau,snap,ink,aqua,blue,red,paper,ice,silver,maple,plinth,bolt,mass,stand,clampHead,print,text,stroke,ticks,vTicks,dial,onClick} from './rig-junior-kit.js'
import {leverValues} from './statics.js'

function ruler(k,s){
 const Z=-1.185,broken=s.broken,x=-4.08,u=.816,left=x+u*s.left,w=u*(s.card==='short'?4.8:6.4)
 const start=x+(broken?.86*u:-.173),end=x+10*u+.184
 k.shadow(.14,.008,Z+.34,9.85,2.45,.19)
 k.box((start+end)/2,.136,Z+.018,end-start,.156,1.36,maple,.039)
 k.box((start+end)/2,.209,Z+.018,end-start-.018,.023,1.324,'#ffe4ad',.009)
 if(broken){
  // The cut removes the zero edge. The first usable full mark is 1 cm.
  for(let i=0;i<14;i++){
   const width=.077+.085*Math.sin(i*1.29)**2+.051*(i%3)
   k.box(start-width/2+.01,.137,Z-.605+i*.096,width+.025,.154,.098,maple,.005)
  }
 }
 const scale=print(k,0,.222,Z+.015,8.52,1.33,'desk-ruler-'+broken,(c,w)=>{
  for(let i=broken?9:0;i<=100;i++){
   const X=36+i*16.32
   stroke(c,X,3,X,i%10===0?104:i%5===0?73:42,i%10===0?4:2.15)
   if(i%10===0)text(c,i/10,X,152,46)
  }
  text(c,'cm',w-79,226,33)
  stroke(c,broken?189:11,201,w-12,201,2,'#a47a3b')
 })
 scale.rotation.x=-Math.PI/2
 k.shadow(left+w/2,.007,Z-1.61,w*1.12,2.18,.21)
 const card=k.box(left+w/2,.129,Z-1.546,w,.151,1.664,k.blue,.048)
 const face=print(k,left+w/2,.208,Z-1.546,w,1.664,'sample-'+s.card,(c,W,H)=>{
  c.strokeStyle='#b2deff';c.lineWidth=2.5;c.strokeRect(13,13,W-26,H-26)
  text(c,'实验卡片',W/2,H*.429,59,'white')
  text(c,'←    →',W/2,H*.742,47,'#c9eaff')
 })
 face.rotation.x=-Math.PI/2
 const move=(a,dx)=>({left:snap(a.left+dx/u,a.broken?1:0,a.card==='short'?5.2:3.6,.1)})
 k.hot(card,move);k.hot(face,move)
 for(const p of [left,left+w]){
  k.rod([p,.235,Z-.92],[p,.235,Z-.058],.017,k.red)
  k.ball(p,.234,Z-.658,.043,k.red)
 }
 k.label(0,.172,Z+1.338,'分度值 1 mm',.231,ink,true)
}
function timer(k,s){
 const x=-2.111,y=4.24,h=3.21,a=-.305*Math.cos(tau*s.t/1.5)
 const b=plinth(k,x,-.116,2.9,1.76)
 stand(k,x,-.628,4.39,b)
 clampHead(k,x,y,-.628,x,.342)
 k.line([[x,y,.342],[x,y-h-.25,.342]],'#8399af',.06)
 const p=[x+h*Math.sin(a),y-h*Math.cos(a),.342]
 k.line(Array.from({length:31},(_,i)=>[x+h*Math.sin(.61*(i/30-.5)),y-h*Math.cos(.61*(i/30-.5)),.339]),'#9fbedb',.056)
 k.rod([x,y,.342],p,.015,ink)
 k.playable(k.ball(...p,.262,k.blue))
 k.ring(p[0],p[1],p[2],.255,.014,silver,'y')
 k.label(x-1.42,1.19,.396,'起点',.18,ink)
 const cx=1.956,cy=2.087
 const bottom=plinth(k,cx,0,2.242,1.304,.191)
 k.box(cx,bottom+.274,-.125,1.598,.682,.458,k.ink,.113)
 k.ring(cx,cy+1.782,0,.309,.046,k.steel)
 k.cyl(cx,cy+1.688,0,.162,.289,silver)
 k.playable(k.cyl(cx,cy+1.885,0,.185,.135,k.blue))
 for(const sign of [-1,1]){
  const button=k.rod([cx+sign*1.003,cy+1.049,0],[cx+sign*1.294,cy+1.336,0],.136,sign>0?k.red:k.ink)
  onClick(k,button,()=>({t:0,play:false}))
 }
 k.cyl(cx,cy,0,1.645,.433,k.steel,'z')
 k.cyl(cx,cy,.216,1.539,.079,k.ink,'z')
 k.playable(k.cyl(cx,cy,.271,1.452,.092,paper,'z'))
 k.ring(cx,cy,.31,1.493,.037,silver)
 const dialPlate=print(k,cx,cy,.322,2.826,2.826,'stopwatch',(c,w,h)=>{
  dial(c,w/2,h/2,w*.487,0,tau,60,5,i=>i%60)
  text(c,'秒 表',w/2,h*.342,31,'#7b95aa')
 })
 k.playable(dialPlate)
 const th=s.t*tau/60
 k.rod([cx-.185*Math.sin(th),cy-.185*Math.cos(th),.358],[cx+1.221*Math.sin(th),cy+1.221*Math.cos(th),.358],.019,k.red)
 bolt(k,cx,cy,.384,.084)
 k.box(cx,cy-.455,.35,1.237,.437,.069,k.ink,.049)
 k.label(cx,cy-.45,.411,s.t.toFixed(2)+' s',.221,'#a2ffeb')
 k.label(cx,.315,.914,Math.floor((s.t+1e-7)/1.5)+' 个完整周期',.198,ink,true)
}

// Convert a local longitudinal and normal coordinate to the inclined frame.
function plane(k,origin,angle){
 const co=Math.cos(angle),si=Math.sin(angle)
 const pos=(x,y,z)=>[origin[0]+co*x-si*y,origin[1]+si*x+co*y,z]
 const turn=m=>{m.rotation.z=angle;return m}
 const block=(x,y,z,...args)=>turn(k.box(...pos(x,y,z),...args))
 const plate=(x,y,z,...args)=>turn(print(k,...pos(x,y,z),...args))
 return {pos,block,plate,turn}
}
function incline(k,s){
 const angle=-Math.asin(s.height/60),pitch=.12,span=3.6
 const {pos,block,plate}=plane(k,[0,1.044+.5*pitch*s.height],angle)
 const foot=plinth(k,0,0,9.13,1.62,.175)
 for(const sign of [-1,1]){
  const [x,yy]=pos(4.178*sign,-.265,0)
  k.cyl(x,foot+.194,0,.149,.388,k.ink)
  k.cyl(x,(yy+foot)/2,0,.092,yy-foot,k.steel)
  k.cyl(x,yy-.004,0,.126,.992,k.steel,'z')
  bolt(k,x,yy,.551,.105)
 }
 block(0,-.148,0,8.993,.296,1.156,silver,.042)
 block(0,-.02,0,8.954,.042,1.133,k.ink,.012)
 for(const z of [-.455,.455])block(0,.019,z,8.979,.055,.068,k.steel,.014)
 plate(0,-.166,.582,7.51,.216,'incline-scale',(c,w)=>ticks(c,31,1,w-62,60,5,null,1,39))
 const lo=s.part==='last'?s.split:0,hi=s.part==='first'?s.split:60
 block((lo+hi)*pitch/2-span,-.039,.587,(hi-lo)*pitch,.067,.028,k.blue,.012)
 const d=Math.min(60,50*10*s.height/60*s.t**2)
 for(const [i,v] of [0,s.split,60].entries()){
  const x=v*pitch-span
  const a=block(x,.693,-.651,.18,1.632,.173,i===1?k.blue:k.ink,.03)
  const arm=block(x,1.468,-.081,.206,.135,1.285,k.steel,.034)
  const b=block(x,-.106,.659,.25,.354,.144,i===1?k.blue:k.ink,.034)
  block(x,1.366,0,.102,.084,.152,d>=v?aqua:k.red,.019)
  k.line([pos(x,.02,0),pos(x,1.356,0)],d>=v?aqua:red,.062)
  const letter=k.label(...pos(x,1.828,-.056),['A','B','C'][i]+'  '+v+' cm',.197,i===1?blue:ink,true)
  if(i===1)for(const obj of [a,arm,b,letter])k.hot(obj,(o,dx,dy)=>({split:snap(o.split+(dx*Math.cos(angle)+dy*Math.sin(angle))/pitch,10,50)}))
 }
 const x=d*pitch-span
 k.playable(block(x,.39,0,1.598,.398,.788,k.blue,.121))
 k.playable(block(x-.044,.679,0,.876,.326,.623,ice,.102))
 block(x,.26,0,1.702,.125,.816,k.ink,.047)
 block(x,.456,.4,.082,.265,.027,k.red,.006)
 block(x,.468,-.4,.082,.265,.027,k.red,.006)
 for(const z of [-.313,.313])for(const side of [-1,1])block(x+side*.205-.045,.684,z,.305,.211,.022,'#2c6087',.022)
 for(const z of [-.397,.397])for(const w of [-.497,.497]){
  const [wx,wy]=pos(x+w,.202,z)
  k.playable(k.cyl(wx,wy,z,.202,.105,k.ink,'z'))
  k.cyl(wx,wy,z*1.13,.132,.02,silver,'z')
  const mark=-d*pitch/.202
  k.rod([wx,wy,z*1.17],[wx+.109*Math.cos(mark),wy+.109*Math.sin(mark),z*1.17],.018,ink)
 }
 const at=cm=>Math.sqrt(.12*cm/s.height)
 const elapsed=Math.max(0,Math.min(s.t,at(hi))-at(lo))
 k.label(0,4.236,0,'区间计时   '+elapsed.toFixed(2)+' s',.253,blue,true)
}
function lever(k,s){
 const p=leverValues(s),tilt=s.released?-p.stop*rad*(s.play?1-(1-s.t/.32)**2:1):0
 const pitch=.112,H=3.073
 const {pos,block,plate}=plane(k,[0,H],tilt)
 const floor=plinth(k,0,-.225,2.81,1.749,.197)
 stand(k,0,-.469,H+.171,floor)
 for(const d of [-1,1])k.rod([d*.823,floor,-.469],[0,H,-.469],.052,silver)
 k.cyl(0,H,-.119,.126,1.039,k.steel,'z')
 k.playable(block(0,0,0,7.562,.429,.239,ice,.039))
 block(0,-.178,.119,7.517,.069,.023,k.blue,.012)
 plate(0,.127,.128,6.96,.159,'lever',(c,w)=>ticks(c,24,0,w-48,60,5,null,1,29))
 for(let i=-6;i<=6;i++)if(i){
  const pt=pos(i*5*pitch,-.054,.134)
  k.cyl(...pt,.047,.022,k.ink,'z')
  k.ring(...pt,.054,.013,silver)
 }
 k.cyl(0,H,.143,.266,.26,k.ink,'z')
 k.cyl(0,H,.287,.204,.038,silver,'z')
 bolt(k,0,H,.331,.121)
 const [lx,ly]=pos(-s.leftDistance*pitch,-.054,.156)
 const [rx,ry]=pos(s.rightDistance*pitch,-.054,.156)
 const slide=(key,dir)=>(a,dx)=>({[key]:snap(a[key]+dir*dx/pitch,5,30,5)})
 const L=slide('leftDistance',-1),R=slide('rightDistance',1)
 k.hot(k.ring(lx,ly-.097,.264,.111,.035,k.gold),L)
 k.hot(k.cyl(lx,ly-.33,.264,.027,.539,k.steel),L)
 for(let i=0;i<s.leftForce;i++)k.hot(mass(k,lx,ly-.704-i*.254,.264,.287,.26),L)
 k.hot(k.ring(rx,ry-.074,.241,.093,.029,k.steel),R)
 const a=Math.PI/2-rad*s.angle
 const gauge=plane(k,[rx,ry-.064],a)
 k.hot(k.rod(gauge.pos(0,-.04,.247),gauge.pos(0,-.571,.247),.026,k.steel),R)
 k.hot(gauge.block(0,-1.019,.236,.389,1.113,.341,k.ink,.064),R)
 k.hot(gauge.block(0,-1.019,.422,.319,.991,.045,paper,.019),R)
 k.hot(gauge.plate(0,-1.013,.452,.288,.923,'lever-force',(c,w,h)=>vTicks(c,2,10,h-20,10,2,null,1,42)),R)
 k.hot(gauge.block(0,-.602-s.rightForce*.1646,.465,.358,.043,.027,k.red,.01),R)
 k.hot(k.ring(...gauge.pos(0,-1.685,.237),.109,.031,k.steel),R)
 for(const [sign,x,y,f,len] of [[-1,lx,ly,s.leftForce,s.leftDistance],[1,rx,ry,s.rightForce,s.rightDistance]]){
  k.label(x,y+.577,0,f+' N',.201,sign<0?aqua:blue,true)
  k.label(x,y+.984,0,len+' cm',.18,ink)
 }
 if(s.released)k.line([[-3.796,H,0],[3.796,H,0]],'#8fa8bd',.067)
 k.label(0,.447,.476,s.released?(k.hidden?'已放开':p.verdict):'水平锁定',.21,ink,true)
}

export default {
 '4.1.4':{draw:(k,s)=>s.mode==='time'?timer(k,s):ruler(k,s),pitch:35,yaw:-7,center:[0,1.251,-.59],height:5.75,span:9.32,
  hint:s=>s.mode==='time'?'点击摆球或秒表启动与暂停':'拖动蓝色卡片，读出两端刻度'},
 '4.1.5':{draw:incline,pitch:15,yaw:-15,span:9.9,height:5.16,center:[0,2.123,0],hint:'点击小车启动或暂停，拖动蓝色计时门 B'},
 '4.2.5':{draw:lever,pitch:10,yaw:-7,span:10.12,height:5.36,center:[.395,2.223,0],hint:'拖动钩码或测力计调整挂点，点击横梁放开或复位'}
}
