import {makeTicker} from './ticker-detail.js'
import {openTicker} from './ticker-viewer.js'
import {tapeData,intervalData} from './hs-motion-linear.js'
import {hooke,resultant,centripetal} from './hs-motion-forces.js'
import {energyData,freeData,orbitState} from './hs-motion-energy.js'
const pi=Math.PI, tau=2*pi, sky='#156ddc',amber='#bf6510',sea='#029285',paper='#eff6ff',navy='#1c344e'
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const snap=(x,l,h,d=1)=>Math.max(l,Math.min(h,+(Math.round(x/d)*d).toFixed(5)))
const ink=(ctx,text,x,y,h,c=navy)=>{ctx.fillStyle=c;ctx.font='600 '+h+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x,y)}
function foot(k,x,z,w,d){
 k.shadow(x,.005,z,w*1.45,d*1.65,.38)
 k.box(x,.08,z,w-.09,.16,d-.08,k.ink,.055)
 k.box(x,.18,z,w,.1,d,k.steel,.045)
 for(const side of [-1,1])k.cyl(x+side*(w*.5-.19),.235,z+d*.3,.049,.023,navy)
}
function rule(k,x,y,z,w,h,n,parts,step,unit=''){
 return k.plate(x,y,z,w,h,(c,W,H)=>{
   c.fillStyle='#f6faff';c.fillRect(0,0,W,H)
   for(let i=0;i<=n;i++){
     const X=W*i/n
     c.fillStyle=navy;c.fillRect(X-1,0,i%parts?1.4:2.2,(i%parts?(i%5?.28:.41):.56)*H)
     if(i%parts===0)ink(c,+(i*step).toFixed(1),Math.min(W-H*.4,Math.max(H*.18,X)),H*.78,H*.36)
   }
   if(unit)ink(c,unit,W*.963,H*.8,H*.32)
 },'road'+[n,parts,step,unit])
}
function rail(k,y=1,z=0,scale=true){
 for(const a of [-4.05,4.05]){
   foot(k,a,z,.91,1.82)
   k.box(a,(y-.19)/2,z,.54,y-.47,1.25,k.ink,.066)
 }
 k.shadow(0,.007,z,11.5,2.7,.19)
 k.box(0,y-.33,z,9.65,.37,1.31,k.steel,.058)
 k.box(0,y-.175,z,9.63,.09,1.34,k.ink,.023)
 for(const d of [-.47,.47])k.box(0,y-.065,z+d,9.61,.13,.14,k.steel,.021)
 if(scale)rule(k,0,y-.335,z+.658,8,.28,100,10,1)
}
function trolley(k,x,y,z,theta,s=.95,c=k.blue){
 const {box,cyl,ink:edge,steel,shadow,playable}=k
 shadow(x,y+.001,z,2.2*s,1.38*s,.3)
 const parts=[box(x,y+.42*s,z,1.89*s,.26*s,1.11*s,edge,.056),
 box(x,y+.63*s,z,1.82*s,.38*s,1.05*s,c,.072),
 box(x,y+.84*s,z,1.48*s,.064*s,.92*s,steel,.025)]
 for(const i of [-1,1]){
   box(x+i*.92*s,y+.58*s,z,.11*s,.26*s,.89*s,steel,.03)
   for(const j of [-1,1]){
     const p=x+i*.59*s,q=z+j*.5*s
     parts.push(cyl(p,y+.262*s,q,.262*s,.21*s,edge,'z'))
     cyl(p,y+.262*s,q+j*.1*s,.209*s,.051*s,steel,'z')
     cyl(p,y+.262*s,q+j*.13*s,.083*s,.035*s,edge,'z')
     for(let a=0;a<5;a++){
       const ang=a*tau/5-theta
       cyl(p+.147*s*Math.cos(ang),y+(.262+.147*Math.sin(ang))*s,q+j*.13*s,.028*s,.017*s,edge,'z')
     }
   }
 }
 return parts
}
function tape(k,s){
 const {box,cyl,steel,blue,ink:edge,gold,label,hot}=k
 const X=i=>-3.84+7.68*(s.v0*i+.05*s.a*i*i)/(s.v0*8+3.2*s.a)
 rail(k,1.09,-.75,false)
 const px=-3.2+6.4*tapeData(s).x/tapeData(s,8).x
 const move=(a,dx)=>{const pos=X(a.i)+dx;return {i:seq(7,i=>i+1).reduce((i,j)=>Math.abs(X(i)-pos)<Math.abs(X(j)-pos)?i:j)}}
 for(const p of trolley(k,px,1.09,-.75,(px+3.2)*4,.85))hot(p,move,'ew-resize')
 box(-3.98,1.25,-.75,1.04,.32,1.08,edge,.054)
 box(-3.98,1.66,-.75,.96,.32,1,blue,.07)
 for(const x of [-4.22,-3.76]){cyl(x,1.91,-.75,.14,.22,gold);cyl(x,2.04,-.75,.119,.1,edge)}
 k.rod([-4.34,1.45,-.75],[-4.34,1.68,-.75],.046,steel)
 box((px-4.31)/2,1.452,-.75,px+4.49,.025,.4,paper)
 label(-3.99,2.48,-.8,'打点计时器',.2,navy,true)
 k.arrow([px-.48,2.22,-.75],[px+.6,2.22,-.75],sky)
 for(const i of [-1,1])foot(k,i*3.6,1.05,1.44,.93)
 box(0,.6,1.05,8.93,.95,.14,edge,.11)
 box(0,.62,1.13,8.75,.78,.021,'#fffcf0',.01)
 k.plate(0,.625,1.145,8.68,.74,(c,W,H)=>{
   const pt=i=>W*(.5+X(i)/8.68)
   for(let i=0;i<=40;i++){
     const x=pt(i/5)
     c.fillStyle=i%5?'#73879c':navy;c.beginPath();c.arc(x,H*.36,i%5?4:9,0,tau);c.fill()
     if(i%5===0)ink(c,i/5,x,H*.75,.29*H)
   }
 },'ticks'+s.v0+'-'+s.a)
 for(const [i,col] of [[s.i-1,sky],[s.i+1,sea]])k.line([[X(i),.33,1.16],[X(i),1.1,1.16]],col,.05)
 const x=X(s.i)
 hot(k.ring(x,.735,1.178,.103,.026,k.red),move)
 hot(box(x,1.117,1.17,.28,.19,.24,k.gold,.043),move)
 k.line([[x,.86,1.17],[x,1.19,1.17]],amber)
 hot(k.label(x,1.47,1.32,'第 '+s.i+' 点',.205,amber,true),move)
 if(!k.hidden)label(.6,3,-.2,'Δt = 0.10 s    ·    v = '+tapeData(s).v.toFixed(2)+' m/s',.24,sky,true)
}
function cart(k,s){
 const x=Math.min(1,s.force*s.t*s.t/(2*s.mass)),p=x*7.1-3.55
 rail(k,1,0,false)
 rule(k,0,.665,.662,7.1,.29,100,10,1)
 for(const d of [-1,1]){
   const a=d*3.55
   k.box(a,1.27,-.76,.22,1.43,.22,k.steel,.035)
   k.box(a,1.96,-.76,.4,.5,.31,k.ink,.058)
   k.cyl(a,1.96,-.591,.11,.06,d<0||x>=1?k.red:k.gold,'z')
   k.label(a,2.61,-.76,d<0?'起点':'终点',.2,navy,true)
 }
 for(const o of trolley(k,p,1,0,x*7.1/.227,.865))k.playable(o)
 for(let i=0;i<Math.round((s.mass-.2)/.05);i++){
   const q=p+((i%4)-1.5)*.24
   k.playable(k.box(q,1.809+Math.floor(i/4)*.145,0,.224,.137,.63,k.steel,.018))
 }
 k.label(p,1.48,.72,+s.mass.toFixed(2)+' kg',.18,navy,true)
 k.line([[p,.96,.71],[p,.65,.71]],'#cf3429')
 const q=snap(p,-2.9,3.13,.001),w=s.force*.83+.26
 k.arrow([q-.22,2.97,.18],[q+w-.22,2.97,.18],k.red,.04)
 k.label(q+w*.5-.22,3.36,.2,'F = '+s.force.toFixed(1)+' N',.22,'#c53324',true)
}
function gate(k,s){
 const {box,cyl,steel,ink:edge,blue,hot,label}=k
 const x=13.5*(s.v0*s.t+s.a*s.t**2/2),w=s.width*.0135,p=x-w/2
 rail(k)
 for(const obj of trolley(k,p,1,0,x/.35,1.22))k.playable(obj)
 box(p,2.19,0,.32,.36,.4,steel,.03)
 const change=(a,dx)=>({width:snap(a.width+dx/.0135,5,200,5)})
 hot(box(p,2.96,0,w,1.43,.089,edge,.02),change,'ew-resize')
 hot(box(p,3.68,0,w+.026,.07,.16,k.gold,.02),change,'ew-resize')
 label(p,4.12,.15,s.width+' mm',.22,amber,true)
 for(const d of [-1,1]){
   foot(k,0,d*1.11,.71,.56)
   cyl(0,1.65,d*1.11,.087,2.83,steel)
   box(0,2.87,d*1.11,.5,.64,.51,blue,.085)
   cyl(0,2.88,d*.82,.17,.27,edge,'z')
   cyl(0,2.88,d*.68,.109,.055,k.red,'z')
   k.rod([0,2.88,d*.69],[0,2.88,d*.06],.013,'#ff392f')
 }
 box(0,2.88,1.38,.29,.13,.04,s.t>=intervalData(s).dt?'#16d2a1':k.red,.017)
 k.arrow([2.68,2.63,0],[3.85,2.63,0],sky)
 if(!k.hidden)label(2.9,3.21,0,(s.t*1000).toFixed(2)+' ms',.25,sky,true)
}
function stand(k,x,y,h){
 foot(k,x+.61,0,2.3,1.54)
 k.cyl(x,y+h/2,0,.082,h,k.steel)
 k.cyl(x,y+.14,0,.16,.28,k.ink)
 k.cyl(x,y+h,0,.108,.08,k.ink)
}
function arm(k,x,y,z,color){
 const joint=k.box(x,y,z,.41,.38,.45,color,.067)
 k.cyl(x,y,z+.25,.102,.12,k.steel,'z')
 k.cyl(x+.69,y,z,.059,1.48,k.steel,'x')
 return joint
}
function spring(k,s){
 const {x,length}=hooke(s),scale=.123,y=4.56-length*scale
 const {box,cyl,label,hot,rod,steel,blue,ink:edge}=k
 stand(k,-1.83,.23,4.79)
 arm(k,-1.83,4.81,0,edge)
 const drag=(a,dx,dy)=>({mass:snap(a.mass-dy*a.k/12.3*100,0,300,25)})
 const px=-.54
 cyl(px,4.69,0,.083,.25,steel)
 k.ring(px,4.566,0,.078,.017,edge)
 hot(k.tube(seq(289,i=>[px+.193*Math.cos(i*pi/8),4.56-i*length*scale/288,.193*Math.sin(i*pi/8)]),.029,steel),drag,'ns-resize')
 k.ring(px,y-.09,0,.083,.023,edge)
 hot(box(px+.24,y,0,.91,.052,.088,k.red,.017),drag,'ns-resize')
 hot(cyl(px,y,0,.253,.119,blue),drag,'ns-resize')
 if(s.mass){
   rod([px,y-.09,0],[px,y-.26,0],.026,steel)
   const h=.093+s.mass*.00203
   hot(cyl(px,y-.25-h/2,0,.32,h,k.gold),drag,'ns-resize')
   for(const sign of [-1,1])cyl(px,y-.25-h/2+sign*h*.4,0,.323,.027,edge)
   label(px,y-.25-h/2,.354,s.mass+' g',.155,navy,true)
 }
 const mid=4.56-15*scale
 box(.58,mid,-.1,.56,3.92,.13,paper,.024)
 k.plate(.58,mid,-.023,.54,30*scale,(c,W,H)=>{
   for(let i=0;i<=150;i++){
     const y=H*i/150
     c.fillStyle=navy;c.fillRect(0,y,W*(i%5?.19:.38),i%5?1.25:2.1)
     if(i%25===0)ink(c,i/5,.69*W,snap(y,19,H-19),.3*W)
   }
 },'hooke')
 k.line([[-.9,3.33,.05],[1.3,3.33,.05]],sea,.052)
 k.label(1.91,3.49,0,'原长 10 cm',.197,sea,true)
 if(x>0)k.arrow([1.07,3.33,0],[1.07,y,0],k.red,.023)
 if(!k.hidden&&x>0)label(1.97,y-.2,0,'伸长 '+(+x.toFixed(2))+' cm',.2,amber,true)
 label(-2.52,3.87,0,s.k+' N/m',.2,sky,true)
}
function compose(k,s){
 const z=resultant(s),m=.635
 const X=m*z.x,Y=m*z.y,a=s.a*m,b=X-a
 const ox=-(Math.min(0,b)+Math.max(a,X))*.5,oy=2.45-Y*.5
 const at=(x,y,d=.16)=>[ox+x,oy+y,d]
 k.shadow(0,-.03,0,10.9,2.7,.31)
 k.box(0,2.45,-.16,9.18,4.85,.29,k.ink,.126)
 k.box(0,2.45,0,9.01,4.7,.074,paper,.07)
 for(let i=-13;i<=13;i++)k.line([[i*m/2,.18,.044],[i*m/2,4.72,.044]],'#ccdae9')
 for(let i=-7;i<=7;i++)k.line([[-4.38,2.45+i*m/2,.044],[4.38,2.45+i*m/2,.044]],'#ccdae9')
 const drag=(s,dx,dy)=>{
   const alpha=pi*s.angle/180,px=s.b*Math.cos(alpha)+dx/m,py=Math.max(0,s.b*Math.sin(alpha)+dy/m)
   return {b:snap(Math.hypot(px,py),1,5,.1),angle:snap(Math.atan2(py,px)*180/pi,0,180)}
 }
 const pins=[[a,0,k.blue,'F₁',(s,x)=>({a:snap(s.a+x/m,1,5,.1)})],[b,Y,sea,'F₂',drag]]
 if(s.show){
   k.line([at(a,0,.09),at(X,Y,.09),at(b,Y,.09)],'#6d889c',.085)
   if(z.f>0){
     k.arrow(at(0,0,.12),at(X,Y,.12),k.red,.034)
     k.label(...at(X,Y+.405,.18),'F',.24,'#c3391a',true)
   }
 }
 for(const [x,y,c,t,fn] of pins){
   const h=t==='F₁'?.225:.46
   k.arrow(at(0,0,h),at(x,y,h),c,.033)
   const pin=k.cyl(...at(x,y,h),.132,.29,c,'z')
   k.hot(pin,fn)
   k.hot(k.ball(...at(x,y,h+.167),.115,c),fn)
   k.label(...at(x,(t==='F₁'?-.43:y+.43),h),t,.235,c,true)
 }
 k.cyl(...at(0,0,.26),.124,.46,k.gold,'z')
 k.ring(...at(0,0,.49),.15,.038,k.steel)
}
function circle(k,s){
 const t=s.w*s.t,R=s.r*3.6,cs=Math.cos(t),sn=Math.sin(t)
 const xyz=(d,y=1.07,v=0)=>[d*cs-v*sn,y,-d*sn-v*cs]
 foot(k,0,0,4.08,3.53)
 for(const [r,y,h,c] of [[.85,.43,.57,k.ink],[1.12,.619,.2,k.steel],[3,.774,.187,k.ink],[2.97,.89,.071,k.steel],[2.88,.937,.055,paper]])k.playable(k.cyl(0,y,0,r,h,c))
 for(const r of [.72,1.26,1.8,2.34,2.7])k.ring(0,.978,0,r,.009,'#7e9aba','y')
 for(let i=0;i<60;i++){
   const a=tau*i/60,pt=r=>[r*Math.cos(a),.976,r*Math.sin(a)]
   k.rod(pt(i%5?2.78:2.67),pt(2.88),i%5?.009:.019,k.ink)
 }
 k.rod(xyz(-2.71,1),xyz(2.71,1),.044,k.blue)
 k.playable(k.cyl(0,1.156,0,.206,.374,k.ink))
 k.cyl(0,1.354,0,.142,.039,k.gold)
 const radius=.22+.25*s.mass,Y=1.05+radius,p=xyz(R,Y)
 k.rod(xyz(0,Y),p,.024,k.steel)
 const ball=k.ball(...p,radius,k.gold)
 k.hot(ball,(a,dx,dy,click)=>{
   if(click)return {play:!a.play,t:a.t>=2*centripetal(a).period?0:a.t}
   return {r:snap(a.r+(dx*cs+dy*sn)/3.6,.2,.75,.05)}
 })
 if(s.arrows){
   k.arrow(p,xyz(0,Y),k.red,.042)
   k.arrow(p,xyz(R,Y,1.25),k.blue,.044)
   k.label(...xyz(R,Y+.39,1.38),'v',.27,sky,true)
   k.label(...xyz(R*.54,Y+.35,-.24),'F',.25,'#d03e24',true)
 }
}
function globe(c,w,h){
 const sea=c.createLinearGradient(0,0,0,h)
 sea.addColorStop(0,'#b1ddfa');sea.addColorStop(.33,'#267fe0');sea.addColorStop(.64,'#1356ae');sea.addColorStop(1,'#90c3eb')
 c.fillStyle=sea;c.fillRect(0,0,w,h)
 c.scale(w/360,h/180);c.translate(180,90)
 // Simplified continental outlines, for orientation only.
 const land=[
 [-168,66,-130,70,-116,67,-93,74,-67,67,-78,54,-62,59,-53,47,-68,44,-80,34,-82,25,-90,30,-98,27,-96,19,-85,21,-85,13,-76,8,-80,6,-102,16,-113,28,-123,43,-126,51,-141,60,-154,55,-162,56,-155,61,-167,63],
 [-81,8,-72,12,-56,5,-51,0,-35,-6,-39,-18,-52,-30,-58,-39,-67,-55,-75,-52,-72,-32,-76,-16,-81,-4],
 [-18,15,-13,29,-6,36,12,37,24,32,32,32,43,12,51,11,43,-1,39,-10,35,-25,27,-34,18,-35,11,-18,12,-7,8,4,-4,4,-12,10],
 [-9,36,-10,44,1,45,-5,49,9,54,17,54,7,59,22,71,35,70,44,66,62,70,90,77,120,72,149,72,178,65,172,57,160,61,157,52,141,53,131,42,122,36,122,26,108,19,109,10,100,13,103,3,96,9,92,21,87,21,77,7,69,23,58,26,52,16,43,13,34,29,38,36,27,41,20,40,24,36,14,41,12,45,3,40],
 [112,-22,120,-16,129,-13,138,-17,143,-10,154,-27,147,-38,133,-32,116,-35],
 [47,-14,50,-18,44,-26,43,-21],[130,31,141,40,144,45,141,36],
 [95,5,108,-6,115,-8,108,-8],[110,2,119,5,119,-4,113,-5],[130,-1,152,-6,146,-10,135,-5],
 [-73,78,-21,83,-17,74,-43,60,-54,64],[-9,51,-4,59,1,54,-2,50],[165,-47,178,-36,173,-43],
 [-180,-71,-139,-75,-61,-65,-54,-73,1,-70,54,-63,100,-64,180,-72,180,-90,-180,-90]
 ]
 land.forEach((p,i)=>{
   c.beginPath()
   for(let j=0;j<p.length;j+=2)c.lineTo(p[j],-p[j+1])
   c.closePath();c.fillStyle=i===10||i===13?'#cbe9f1':'#6ec6ae';c.fill()
   c.strokeStyle='#d7ffef';c.lineWidth=.33;c.stroke()
 })
 c.beginPath()
 for(let i=-180;i<=180;i+=15){c.moveTo(i,90);c.lineTo(i,-90);c.moveTo(-180,i);c.lineTo(180,i)}
 c.strokeStyle='#f4fbff66';c.lineWidth=.19;c.stroke()
}
function orbit(k,s){
 const data=orbitState(s),r=3.45*6371/data.radius,a=data.angle,cs=Math.cos(a),sn=Math.sin(a)
 const xy=(R,v=0,z=0)=>[R*cs-v*sn,R*sn+v*cs,z]
 const earth=k.globe(0,0,0,r,globe)
 earth.rotation.y=-1.79+s.t*tau/86164
 k.playable(earth)
 k.ring(0,0,0,3.45,.015,'#5b99e7')
 k.line([[0,0,0],xy(3.45)],'#a3bee1',.08)
 const u=Math.min(1,(3.45-r)/.235)
 const part=(R,v,z,w,h,d,c)=>{
   const obj=k.box(...xy(3.45+R*u,v*u,z*u),w*u,h*u,d*u,c,.015)
   obj.rotation.z=a;k.playable(obj)
 }
 part(0,0,0,.42,.38,.4,k.gold)
 part(0,0,.21,.3,.28,.04,k.ink)
 k.cyl(...xy(3.45,0,.25*u),.082*u,.09*u,k.steel,'z')
 for(const sign of [-1,1]){
   k.rod(xy(3.45,.18*u*sign),xy(3.45,.48*u*sign),.04*u,k.steel)
   part(0,.65*sign,0,.39,.64,.05,'#183e82')
   for(let j=0;j<=4;j++)part(0,(.33+.16*j)*sign,.03,.393,.014,.012,k.steel)
   for(let j=-1;j<=1;j++)part(.19*j,.65*sign,.03,.013,.64,.012,k.steel)
 }
 if(s.arrows){
   k.arrow(xy(3.45,.22,.38),xy(3.45,1.72,.38),sea,.044)
   k.arrow(xy(3.26,0,.38),xy(2.13,0,.38),{color:'#ee372c',depthTest:false,opacity:.986},.044)
   k.label(...xy(3.45,2,.4),'v',.29,sea,true)
   k.label(...xy(1.93,0,.48),'F',.29,'#cb321a',true)
 }
}
function energy(k,s){
 const data=energyData(s),x=-1.8,y=4.18-2.89*data.x
 stand(k,x-1.17,.23,4.8);arm(k,x-1.17,4.78,0,k.ink)
 k.box(x,4.54,0,1.23,.57,.81,k.blue,.084)
 k.box(x,4.28,0,.89,.12,.89,k.ink,.022)
 for(const d of [-1,1])k.cyl(x+d*.42,4.88,0,.115,.18,k.gold)
 k.label(x,4.56,.44,'50 Hz',.18,navy,true)
 k.box(x,(4.29+y)/2,0,.342,4.29-y,.035,'#fffef0')
 for(let i=0;i<=Math.round(data.t/.02);i++){
   const q=y+2.89*4.9*(1-s.loss)*(.02*i)**2
   k.ball(x,q,.026,.022,k.ink)
 }
 const pull=(a,dx,dy,click)=>click?{play:!a.play,t:a.t>=.48?0:a.t}:{t:snap(Math.sqrt(Math.max(0,a.t**2-dy/(4.9*2.89*(1-a.loss)))),0,.48,.02),play:false}
 k.cyl(x,y,0,.154,.132,k.steel)
 k.hot(k.cyl(x,y-.28,0,.342,.49,k.gold),pull,'ns-resize')
 k.cyl(x,y-.53,0,.351,.052,k.ink)
 k.label(x,y-.26,.386,Math.round(1000*s.mass)+' g',.159,navy,true)
 foot(k,1.82,0,3.71,1.47)
 for(const [i,v,c,n] of [[1,data.p,sky,'重力势能减少'],[2.68,data.k,sea,'动能增加']]){
   const ht=3.52*v/(s.mass*9.8*4.9*.48**2)
   k.box(i,2.15,0,.75,3.83,.65,{color:c,opacity:.09},.035)
   k.playable(k.box(i,.23+ht/2,0,.7,Math.max(.025,ht),.6,c,.026))
   k.label(i,.565,.38,n,.2,c,true)
   if(!k.hidden)k.label(i,4.424,0,v.toFixed(3)+' J',.225,c,true)
 }
}
function freeFall(k,s){
 const x=-1.55,z=freeData(s),y=.66+2.16*s.h,ballY=y-2.16*z.x
 stand(k,x-1,.23,4.91)
 const handle=arm(k,x-1,y+.36,0,k.blue)
 const magnet=k.cyl(x,y+.36,0,.283,.35,k.blue)
 k.cyl(x,y+.227,0,.29,.082,k.ink)
 for(const obj of [magnet,handle])k.hot(obj,(a,dx,dy)=>({h:snap(a.h+dy/2.16,.3,1.8,.05)}),'ns-resize')
 k.playable(k.ball(x,ballY,0,.19,k.steel))
 k.cyl(x,.351,0,.403,.223,k.ink)
 k.cyl(x,.451,0,.381,.044,z.end<=s.t?k.gold:k.red)
 k.line([[x,ballY-.19,0],[x,.49,0]],'#61a4ee',.059)
 k.box(x+.59,2.64,-.07,.47,4.33,.099,paper,.018)
 k.plate(x+.59,2.604,-.015,.45,3.888,(c,W,H)=>{
   for(let i=0;i<=180;i++){
     c.fillStyle=navy;c.fillRect(0,H*i/180,i%10?W*.19:W*.35,1.55)
     if(!(i%20))ink(c,180-i,W*.65,Math.max(21,Math.min(H-21,H*i/180)),W*.31)
   }
 },'steel.scale')
 k.line([[x,ballY,.22],[x+.51,ballY,.22]],'#e56539')
 foot(k,1.92,0,3,1.69)
 k.box(1.92,.945,0,2.88,1.41,1.27,k.steel,.128)
 k.box(1.92,1.093,.62,2.58,.761,.113,k.ink,.044)
 k.plate(1.92,1.093,.68,2.42,.68,(c,W,H)=>ink(c,k.hidden?'—':s.t.toFixed(3)+' s',W/2,H/2,H*.645,'#77f5fa'),'free/'+s.t.toFixed(3)+k.hidden)
 k.playable(k.cyl(2.87,.477,.659,.13,.108,k.red,'z'))
 k.label(1.56,.5,.739,'电子计时器',.157)
 k.tube([[x+.37,.35,0],[-.41,.061,.12],[.1,.088,.62],[.51,.709,.19]],.037,k.ink)
 if(s.line){
   const pt=t=>[.55+4.9*t*t*1.52,2.31+s.g*t*t*.62,0]
   k.arrow([.55,2.31,0],[3.82,2.31,0],navy,.021);k.arrow([.55,2.31,0],[.55,4.93,0],navy,.021)
   k.label(3.87,2,0,'t²',.21);k.label(.26,4.9,0,'h',.21)
   k.rod(pt(0),pt(.627),.022,sky)
   k.ball(...pt(s.t),.095,k.gold)
 }
}
export default {
 M01:{draw:tape,viewer:openTicker,instrument:makeTicker,detail:'查看打点计时器',detailHint:'观察振针落纸或拆开计时器查看内部结构',hint:'拖动橙色标记，比较相邻计数点',pitch:23,yaw:-8,center:[0,1.45,0],height:4.45},
 M02:{draw:spring,hint:'上下拖动挂钩或钩码改变质量',pitch:5,yaw:-8,span:7.2,height:5.4},
 M03:{draw:compose,hint:'拖动蓝色和绿色端点，比较分力与合力',pitch:5,yaw:-10},
 M04:{draw:cart,hint:'点按小车释放或暂停，改变质量观察加速度',pitch:16,center:[0,1.55,0],height:3.95},
 M06:{draw:circle,hint:'点按转盘启动或暂停，拖动小球改变半径',pitch:44,center:[0,1.15,0],height:5.65,span:8.25},
 M07:{draw:orbit,hint:'点按地球或卫星运行一周，卫星放大示意',pitch:29,yaw:-14,center:[0,0,0],span:9.36,height:8.04},
 M08:{draw:energy,hint:'点击重物释放，沿纸带拖动可逐点回放',pitch:9,span:8.4,height:5.58},
 M09:{draw:gate,hint:'点按小车慢放，拖动黑色遮光片调宽度',pitch:16,yaw:-24,center:[0,2,0],height:4.97},
 M10:{draw:freeFall,hint:'拖动电磁铁选高度，点按钢球释放',pitch:7,yaw:-11,center:[.22,2.52,0],span:8.9,height:5.57}
}
