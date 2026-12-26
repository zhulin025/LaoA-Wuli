// Exploded teaching views. The same meter deflection and the same winding
// counts as the assembled instruments drive the exposed moving components.
import {meter} from './hs-electric-dc.js'

const pi=Math.PI,rad=a=>a*pi/180
const navy='#19314d',blue='#086fe4',red='#da472f',lead='#6284a6'
const copper={color:'#d37737',metalness:.78,roughness:.23}
const gold={color:'#e4a64b',metalness:.71,roughness:.28}
const isolator={color:'#183046',metalness:.17,roughness:.41}
const path=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
function letter(c,x,y,str,h,color=navy){
 c.fillStyle=color;c.font='600 '+h+'px system-ui, "PingFang SC", sans-serif'
 c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y)
}
function engraving(k,x,y,z,w,h,text,color){
 return k.plate(x,y,z,w,h,(c,W,H)=>letter(c,W/2,H/2,text,H*.81,color),'elpart:'+text+':'+color)
}
function screw(k,x,y,z,r=.062){
 k.cyl(x,y,z,r,.042,k.steel,'z')
 k.box(x,y,z+.023,r*1.48,r*.23,.006,navy).rotation.z=.59
}
function callout(k,from,to,name){
 const [x,y,z]=to
 k.line([from,[x,y+.191,z],to],lead)
 k.ball(...from,.034,lead)
 k.label(x,y,z,name,.217,navy,true)
}
function face(k,x,y){
 // The scale and needle both use a 116° sweep about the exposed pivot.
 k.plate(x,y+1.258,.035,4.474,2.516,(c,W,H)=>{
   c.save();c.translate(W/2,H);c.scale(W/4.474,H/2.516)
   const polar=(r,a)=>[r*Math.sin(a),-r*Math.cos(a)]
   const stroke=(ang,r1,r2,color,w)=>{
     c.beginPath();c.moveTo(...polar(r1,ang));c.lineTo(...polar(r2,ang))
     c.strokeStyle=color;c.lineWidth=w;c.stroke()
   }
   const a=rad(64)
   c.beginPath();c.arc(0,0,2.351,-pi/2-a,-pi/2+a)
   c.arc(0,0,1.132,-pi/2+a,-pi/2-a,true);c.closePath()
   c.fillStyle='#fffef5';c.fill()
   for(let j=0;j<=50;j++){
     const ang=rad(j*116/50-58)
     stroke(ang,1.85,j%5?1.77:1.69,navy,j%5?.009:.018)
     if(j%5===0){
       letter(c,...polar(1.586,ang),j/5,.143)
       letter(c,...polar(1.366,ang),j,.127,'#466489')
     }
   }
   for(const val of [0,2,5,10,15,20,30,50,100,200,Infinity]){
     const angle=rad(116*15/(15+val)-58)
     stroke(angle,2.02,1.922,red,.016)
     letter(c,...polar(2.144,angle),val===Infinity?'∞':val,.138,'#b6341c')
   }
   c.restore()
 },'elpart:scale')
 const at=(r,phi)=>[x+r*Math.sin(phi),y+r*Math.cos(phi),0]
 for(const r of [1.126,2.359])k.tube(path(48,t=>at(r,rad(t*128-64))),.034,k.steel)
 for(const i of [-1,1]){
   k.rod(at(1.126,i*rad(64)),at(2.359,i*rad(64)),.034,k.steel)
   const [X,Y]=at(1.907,i*rad(61.5))
   screw(k,X,Y,.053,.047)
 }
}
function movement(k,s){
 const x=-2.476,y=1.538,a=rad(116*meter(s).f-58)
 k.part('刻度盘','同一偏角在不同挡位对应不同的示数。',[2.476,0,0],()=>face(k,x,y))
 k.part('永磁体与铁芯','弧形磁极与软铁芯在气隙中形成径向磁场。',[2.476,0,0],()=>{
 k.shadow(x,.007,0,4.12,1.741,.25)
 // Low-reluctance yoke, curved pole faces and cylindrical soft-iron core.
 k.box(x,y-.95,-.23,2.927,.298,.534,k.ink,.08)
 for(const i of [-1,1]){
   const col=i<0?k.red:k.blue,px=x+i*1.239
   k.box(px,y-.307,-.19,.466,1.261,.549,col,.061)
   k.box(px,y,-.177,.643,.649,.583,col,.073)
   for(let j=-6;j<=6;j++){
     const p=j*rad(8.98)
     k.box(x+i*.846*Math.cos(p),y+.846*Math.sin(p),-.156,.39,.174,.538,col,.009).rotation.z=i*p
   }
   engraving(k,px,y,.131,.422,.348,i<0?'N':'S','white')
   screw(k,px,y-.941,.061,.08)
 }
 k.cyl(x,y,-.153,.47,.535,k.steel,'z')
 k.cyl(x,y,.125,.394,.031,isolator,'z')
 })
 // Rectangular wire turns surround the iron cylinder. Their axial sides
 // cross the air gap, the pointer is perpendicular to the coil's width.
 const arm=(r,z)=>[x+r*Math.cos(a),y-r*Math.sin(a),z]
 const needle=(r,z)=>[x+r*Math.sin(a),y+r*Math.cos(a),z]
 k.part('可动线圈与指针','通电线圈受磁场作用，带动指针偏转。',[2.476,0,0],()=>{
 for(let j=0;j<5;j++){
   const r=.504+.024*j,z=.185+.023*j
   const p=arm(-r,z),q=arm(r,z),u=arm(r,-.473-.02*j),v=arm(-r,-.473-.02*j)
   for(const [A,B] of [[p,q],[q,u],[u,v],[v,p]])k.rod(A,B,.014,copper)
 }
 k.cyl(x,y,.321,.057,.559,k.steel,'z')
 k.rod(needle(-.428,.44),needle(.799,.44),.027,navy)
 k.rod(needle(-.428,.44),needle(-.282,.44),.063,k.steel)
 k.rod(needle(.784,.44),needle(2.072,.44),.016,red)
 k.cyl(x,y,.452,.11,.057,gold,'z')
 screw(k,x,y,.499,.067)
 })
 k.part('游丝','游丝提供回复力矩，断电后使指针回零。',[2.476,0,0],()=>{
   k.tube(path(142,t=>{
     const r=.068+.222*t,angle=(1-t)*pi*8.2+pi
     return [x+r*Math.cos(angle),y+r*Math.sin(angle),.382]
   }),.013,gold)
   k.rod([x-.29,y,.382],[x-.349,y-.129,.382],.014,copper)
 })
 if(k.open<.75)return
 callout(k,[x-1.415,y-.48,.125],[-4.371,.253,.5],'永磁体')
 callout(k,[x-.166,y-.16,.392],[-2.692,.143,.667],'游丝')
 callout(k,arm(.548,.282),[-.978,.215,.721],'可动线圈')
 k.label(x,4.234,.194,'磁电式表头',.234,navy,true)
}
function selectorBoard(k,s){
 const x=2.392,y=1.982,z=-.31
 const modes=['v','i','r'],idx=modes.indexOf(s.mode),a=meter(s)
 const select=mode=>(start,dx,dy,click)=>{
   if(!click)return null
   return {mode,object:mode,zero:mode==='r'&&start.mode==='r'&&start.zero}
 }
 k.shadow(x,.011,z,5.494,1.407,.25)
 k.box(x,y,z,4.493,3.651,.158,{color:'#245b61',roughness:.38},.047)
 for(const i of [-1,1])for(const j of [-1,1]){
   const X=x+2.071*i,Y=y+1.65*j
   k.ring(X,Y,z+.081,.101,.014,gold)
   screw(k,X,Y,z+.094,.062)
 }
 // The two wires which feed the galvanometer emerge behind the selector.
 for(const i of [-1,1]){
   const h=y+.302*i
   const u=k.open??1
   k.tube([[2.448-4.868*u,1.501,.904-1.5*u],[2.452-4.12*u,h,.54-1.333*u],[.126-.627*u,h,-.422],[.461,h,-.36]],.026,i>0?red:navy)
   k.cyl(.46,h,-.194,.064,.112,k.steel,'z')
 }
 const dialX=1.043,alpha=(idx-1)*rad(56)
 k.cyl(dialX,y,-.142,.551,.178,'#e4e9de','z')
 k.ring(dialX,y,-.047,.496,.022,gold)
 const p=(a,r,Z)=>[dialX+r*Math.cos(a),y-r*Math.sin(a),Z]
 for(let j=0;j<3;j++){
   const A=(j-1)*rad(56),pos=p(A,.481,.043)
   k.cyl(...pos,.076,.17,j===idx?k.gold:k.steel,'z')
   const Y=y+(1-j)*1.077-.18
   k.line([p(A,.485,-.168),p(A,.717,-.168),[1.891,Y,-.168],[2.137,Y,-.168]],'#d8c589')
   for(const X of [2.137,4.27]){
     k.cyl(X,Y,-.154,.095,.149,gold,'z')
     k.cyl(X,Y,-.041,.04,.078,k.steel,'z')
   }
   const caption=['电压挡 · 串联分压电阻','电流挡 · 并联分流电阻','电阻挡 · 电池与调零'][j]
   engraving(k,3.152,Y+.418,-.206,2.743,.256,caption,j===idx?'#ffde94':'#e1f7f7')
   k.cyl(1.997,Y+.416,-.186,.045,.085,j===idx?'#ffc15b':'#142e3a','z')
   k.hot(k.box(3.089,Y+.102,.046,2.721,.858,.631,{color:blue,opacity:.004}),select(modes[j]),'pointer')
 }
 // Multiplier resistor, low-resistance folded shunt, cell and rheostat.
 const top=y+1.077-.18
 k.cyl(3.204,top,.008,.036,2.138,k.steel,'x')
 k.cyl(3.204,top,.008,.157,1.465,'#e2b989','x')
 for(const [a,c] of [[-.669,k.steel],[-.43,'#803421'],[-.222,navy],[-.015,k.red],[.421,k.gold],[.669,k.steel]]){
   k.cyl(3.204+a,top,.008,.167,.102,c,'x')
 }
 const mid=y-.18
 for(const X of [2.306,4.092]){
   k.box(X,mid,.019,.39,.297,.086,gold,.026)
   screw(k,X,mid,.084)
 }
 const points=[[2.456,mid,.042],[2.578,mid,.083]]
 for(let i=0;i<8;i++)points.push([2.67+.147*i,mid+(i%2?.144:-.144),.117])
 points.push([3.858,mid,.07],[3.944,mid,.035])
 k.tube(points,.04,k.steel)
 const bot=y-1.257
 k.cyl(2.894,bot,.033,.196,1.236,k.blue,'x')
 k.cyl(2.534,bot,.033,.201,.449,gold,'x')
 k.cyl(2.229,bot,.033,.066,.119,k.steel,'x')
 k.cyl(3.509,bot,.033,.159,.06,k.steel,'x')
 engraving(k,2.894,bot,.245,1.081,.187,'+  1.5 V  −','white')
 k.cyl(3.994,bot,.053,.281,.387,isolator,'z')
 k.cyl(3.994,bot,.245,.235,.098,k.blue,'z')
 k.rod([3.994,bot,.304],[3.994+(s.zero?.149:-.149),bot+.093,.304],.024,'white')
 k.hot(k.cyl(3.994,bot,.201,.299,.411,{color:blue,opacity:.014},'z'),(start,dx,dy,click)=>click?{mode:'r',object:'r',zero:true}:null,'pointer')
 const start=p(alpha,0,.164),end=p(alpha,.483,.164)
 k.rod(start,end,.075,gold)
 k.cyl(...start,.249,.194,isolator,'z')
 k.cyl(dialX,y,.265,.18,.068,k.steel,'z')
 k.rod(p(alpha,.06,.308),p(alpha,.171,.308),.028,blue)
 k.hot(k.cyl(dialX,y,.086,.552,.513,{color:blue,opacity:.005},'z'),(start,dx,dy,click)=>{
   const j=modes.indexOf(start.mode)
   const m=modes[click?(j+1)%3:Math.min(2,Math.max(0,Math.round(j-dy)))]
   return m===start.mode?null:{mode:m,object:m,zero:false}
 })
 engraving(k,.98,y-.908,-.211,1.154,.241,'转换开关','#f0fafa')
 engraving(k,.98,y+1.017,-.211,1.062,.263,['10 V','50 mA','Ω × 10'][idx],'#ffe4a3')
 if(a.issue||s.mode==='r'){
   const status=a.issue?(s.mode==='r'&&s.object==='r'?'待调零':'保护断开'):'已调零'
   engraving(k,.98,.608,-.211,1.13,.229,status,a.issue?'#ffbb84':'#9bf3cf')
 }
}
export function meterDetail(k,s){
 movement(k,s)
 k.part('转换开关与量程电路','电压挡串联高阻，电流挡并联低阻，欧姆挡使用内置电池。',[-2.392,0,-1.5],()=>selectorBoard(k,s))
}

// Stacked U-I laminations. Leave the cap lifted, a single U lamination
// pulled forward, and the two bobbins slid off the open legs.
const leg=1.132,section=.653
function core(k){
 const width=2*leg+section,top=3.083,foot=.637,cap=3.834
 const gray={color:'#697f94',metalness:.63,roughness:.33}
 k.shadow(0,.005,.044,4.705,2.715,.27)
 function lamination(i){
   const z=(i-4.5)*.067+(i===10?.508:0),material=i===10?k.steel:i%2?k.steel:gray
   k.box(0,foot,z,width,section,.061,material,.007)
   for(const sign of [-1,1]){
     const h=top-foot-section/2
     k.box(sign*leg,top-h/2,z,section,h,.061,material,.007)
   }
 }
 k.part('下铁轭与铁芯柱','提供磁通路径，使两组线圈耦合。',[0,0,0],()=>{
   for(let i=0;i<10;i++)lamination(i)
   for(const sign of [-1,1]){
    k.cyl(sign*leg,foot,.375,.149,.119,isolator,'z')
    screw(k,sign*leg,foot,.45,.111)
   }
 })
 k.part('上铁轭','装上上铁轭，形成闭合的铁芯磁路。',[0,top+section/2-cap,.183],()=>{
   for(let i=0;i<11;i++)k.box(0,cap,(i-5)*.067-.183,width,section,.061,i%2?k.steel:gray,.008)
   for(const sign of [-1,1]){
     k.cyl(sign*leg,cap,.18,.141,.076,isolator,'z')
     screw(k,sign*leg,cap,.228,.089)
   }
 })
 k.part('绝缘硅钢片','薄片间相互绝缘，减小涡流产生的热损耗。',[0,0,-.508],()=>{
   lamination(10)
   for(const sign of [-1,1]){
    k.ring(sign*leg,foot,.917,.098,.017,gray)
    k.cyl(sign*leg,foot,.934,.078,.018,isolator,'z')
   }
 })
 if(k.open<.75)return
 for(const sign of [-1,1]){
   const x=sign*leg
   k.line([[x,top,.004],[x,cap-section/2,-.179]],lead,.068)
   for(const y of [top-.194,foot+.071])k.line([[x,y,.329],[x,y,.845]],lead,.071)
 }
 k.label(0,4.676,-.241,'上铁轭',.234,navy,true)
 k.label(0,2.257,.05,'叠片铁芯',.235,navy,true)
 k.label(0,1.696,.045,'薄片间绝缘',.194,lead,true)
 callout(k,[.38,foot,.917],[0,.279,1.442],'硅钢片')
}
function winding(k,s,side){
 const x=side*3.337,y=1.964,z=.105,n=side<0?s.n1:s.n2,key=side<0?'n1':'n2'
 const turns=n/20,L=1.87,R=.732,r=Math.min(.119,L*.466/turns)
 const hot=(start,dx,dy,click)=>{
   const current=start[key]
   const to=click?(current>=400?100:current+20):Math.max(100,Math.min(400,current+20*Math.round(dy*5)))
   return to===current?null:{[key]:to}
 }
 k.part(side<0?'原线圈':'副线圈',side<0?'接交流电源，在铁芯中产生交变磁通。':'交变磁通穿过副线圈，产生感应电动势。',[side*leg-x,.061,-z],()=>{
 k.shadow(x,.004,z,2.749,2.359,.265)
 // This sleeve has a real square opening sized to the iron leg.
 for(const i of [-1,1]){
   k.box(x+i*.394,y,z,.07,L,.858,isolator,.012)
   k.box(x,y,z+i*.394,.72,L,.07,isolator,.012)
   const Y=y+i*(L/2+.061)
   for(const j of [-1,1]){
     k.box(x+j*.609,Y,z,.482,.115,1.7,isolator,.025)
     k.box(x,Y,z+j*.609,.746,.115,.482,isolator,.025)
   }
 }
 // One continuous helix, with each visible turn representing 20 actual turns.
 const p=t=>[x+R*Math.sin(2*pi*turns*t),y-L/2+r+(L-2*r)*t,z+R*Math.cos(2*pi*turns*t)]
 k.tube(path(30*turns,p),r,side<0?copper:{color:'#de9855',metalness:.74,roughness:.263})
 for(const i of [-1,1]){
   const Y=y+i*L/2,px=x+.53*i
   k.cyl(px,Y+.049*i,z+.88,.092,.246,gold,'z')
   screw(k,px,Y+.049*i,z+1.006,.067)
   k.tube([p((i+1)/2),[x+.176*i,Y-i*.134,z+.852],[px,Y+.049*i,z+.884]],.038,copper)
 }
 k.hot(k.box(x,y,z,1.667,L+.251,1.764,{color:blue,opacity:.003}),hot,'ns-resize')
 })
 if(k.open<.75)return
 k.line([[side*1.487,y,0],[x-side*.909,y,z]],lead,.077)
 k.label(x,3.514,z,side<0?'原线圈':'副线圈',.244,navy,true)
 k.label(x,.357,z+.248,n+' 匝',.262,blue,true)
}
export function transformerDetail(k,s){
 core(k)
 winding(k,s,-1)
 winding(k,s,1)
}
