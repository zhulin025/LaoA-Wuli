import {calculate,ranges} from './circuit-model.js'
import {dial} from './circuit-3d.js'
import {pi,red,blue,navy,leader,aqua,copper,brass,ceramic,black,clear,range,f,path,click,pick,detail,label,note,stamp,bolt,turns,resistor} from './parts-electric-kit.js'
const changePower=click(s=>calculate(s).issue?null:{on:!s.on})
function meterPanel(k,s,m,d=calculate(s)){
 const key=m.toLowerCase(),max=s[key+'Max'],value=d.on?(m==='A'?d.I:d.U):0
 const x=-3.274,y=2.363,z=1.037
 const connect=r=>click(()=>({[key+'Max']:r,[key+'Wire']:'ok'}))
 k.part(m==='A'?'电流表表盘':'电压表表盘','表盘共 30 小格，按所接红色接线柱的量程读数。',[-x,0,-.163],()=>{
   k.box(x,y,z,3.171,2.992,.316,black,.134)
   k.box(x,y,z+.058,3.126,2.929,.305,ceramic,.112)
   k.box(x,y+.39,z+.219,2.985,2.001,.064,k.ink,.067)
   const face=k.plate(x,y+.39,z+.258,2.846,2.846*146/224,(c,W,H)=>{
     c.scale(W/224,H/146);dial(c,m,max,value,d.fault===m)
   },['detail',m,max,f(value,7),d.fault].join('-'))
   k.hot(face,changePower,'pointer')
   for(const [i,r] of [...ranges(m),null].entries()){
     const tx=x+(i-1)*1.052
     stamp(k,tx,1.549,z+.23,.693,.197,r===null?'−':r+' '+m,r===null?navy:red)
     k.cyl(tx,1.193,z+.258,.166,.099,k.steel,'z')
     const object=k.cyl(tx,1.193,z+.377,.144,.227,i<2?k.red:k.ink,'z')
     k.cyl(tx,1.193,z+.502,.08,.039,brass,'z')
     k.cyl(tx,1.193,z+.524,.051,.024,black,'z')
     if(i<2)k.hot(object,connect(r),'pointer')
     if(r===max&&s[key+'Wire']!=='none')k.ring(tx,1.193,z+.31,.212,.023,k.blue)
   }
   note(k,[x-.233,1.133,z+.312],[x,.483,z+.418],'量程接线柱')
 })
 const theta=(value/max-.5)*1.95
 k.part('永久磁体和铁芯','磁极与铁芯形成气隙，线圈可在磁场中转动。',[0,0,0],()=>{
   k.cyl(0,y,-.061,.534,.739,k.steel,'z')
   k.box(0,y-.981,-.16,2.558,.244,.645,black,.079)
   for(const i of [-1,1]){
    k.box(i*1.088,y-.282,-.149,.437,1.598,.647,i<0?k.red:k.blue,.075)
    stamp(k,i*1.088,y,.188,.311,.331,i<0?'N':'S','white')
    for(let n=-4;n<=4;n++){
      const a=n*pi/15
      k.box(.841*i*Math.cos(a),y+.841*Math.sin(a),-.165,.264,.209,.569,i<0?k.red:k.blue,.015).rotation.z=i*a
    }
   }
   note(k,[-1.071,y-.913,.139],[-.927,.553,.348],'永久磁体')
 })
 k.part('动圈和游丝','流过线圈的电流越大，指针的偏转角越大。',[0,0,0],()=>{
   const point=(p,z)=>[p*Math.cos(theta),y-p*Math.sin(theta),z]
   for(let i=0;i<5;i++){
    const r=.565+.026*i,z=.361+i*.031
    for(const side of [-1,1]){
      k.rod(point(-r,side*z),point(r,side*z),.017,copper)
      k.rod(point(side*r,-z),point(side*r,z),.017,copper)
    }
   }
   k.cyl(0,y,.324,.068,.792,brass,'z')
   k.tube(path(168,t=>[(.063+.224*t)*Math.sin(t*28),y+(.063+.224*t)*Math.cos(t*28),.532]),.014,brass)
   k.hot(k.rod([0,y,.607],[1.39*Math.sin(theta),y+1.39*Math.cos(theta),.607],.022,k.red),changePower,'pointer')
   bolt(k,0,y,.644,.114)
   note(k,point(.572,.471),[.731,.553,.71],'动圈与游丝')
 })
 const X=3.213,z0=-.633,amp=m==='A'
 k.part(amp?'并联分流电阻':'串联分压电阻',amp?'低阻分流器与表头并联，让大部分电流绕过表头。':'高阻元件与表头串联，分担电压并限制电流。',[-X,0,-.743],()=>{
   k.box(X,y,z0,2.486,2.402,.193,ceramic,.102)
   for(const i of [-1,1]){
     k.box(X,y+i*.839,z0+.156,1.841,.264,.133,brass,.038)
     bolt(k,X-.731,y+i*.839,z0+.251,.092)
     bolt(k,X+.731,y+i*.839,z0+.251,.092)
   }
   if(amp){
     const pts=[[X-.71,y+.841,z0+.195]]
     for(let j=0;j<6;j++){
       const yy=y+.61-.246*j
       pts.push([X+(j%2?.615:-.615),yy,z0+.321],[X+(j%2?-.615:.615),yy,z0+.321])
     }
     pts.push([X-.71,y-.841,z0+.197])
     k.tube(pts,.048,k.steel)
   }else{
     k.cyl(X,y,z0+.249,.04,1.759,k.steel)
     k.cyl(X,y,z0+.249,.193,1.256,'#d8b38c')
     for(let j=0;j<13;j++)k.ring(X,y-.507+j*.085,z0+.249,.197,.033,copper,'y')
     for(const i of [-1,1])k.cyl(X,y+i*.588,z0+.249,.217,.105,k.steel)
   }
   pick(k,[X,y,z0+.231],[2.461,2.291,.512],connect(max===ranges(m)[0]?ranges(m)[1]:ranges(m)[0]))
   note(k,[X+.091,y+.873,z0+.189],[X,4.013,z0+.175],amp?'并联分流器':'串联分压电阻')
 })
 const u=k.open
 const plus=[x*u+(max===ranges(m)[0]?-1.052:0),1.196,.692+u*.28]
 const minus=[x*u+1.052,1.196,.692+u*.28]
 const gp=[-.291,y+.486,-.552],gn=[.291,y-.486,-.552]
 const rp=[X*u-.73,y+.839,z0-.743*(1-u)+.258],rn=[X*u-.73,y-.839,z0-.743*(1-u)+.258]
 const lead=(p,q,via,color)=>k.tube([p,...via,q],.031,color)
 lead(plus,amp?gp:rp,[[-1.214*u,1.013,-.44],[-1.673*u,3.191,-.81]],red)
 lead(minus,gn,[[-.141*u,.982,-.404]],black)
 if(amp){
   lead(gp,rp,[[1.285*u,3.331,-.795]],red)
   lead(gn,rn,[[1.146*u,1.151,-.745]],black)
 }else lead(rn,gp,[[1.517*u,2.281,-.792]],blue)
 label(k,[0,4.211,0],d.on?'已闭合':'已断开',d.on?aqua:navy)
}
function bulb(k,s,d){
 const y=2.351,active=d.on,heat=active?Math.min(1,d.I*d.U/1.41):0
 k.part('玻璃泡壳','泡壳内抽成真空或充保护气体，使高温灯丝不易氧化。',[3.306,.202,0],()=>{
   const x=-3.306
   k.hot(k.ball(x,y,0,1.234,k.glass),click(()=>({sample:'a'})),'pointer')
   k.cyl(x,y-1.176,0,.559,.491,k.glass)
   k.ring(x,y-1.409,0,.543,.044,k.steel,'y')
   note(k,[x,y+1.227,0],[x,4.034,0],'玻璃泡壳')
   k.shadow(x,.002,0,3.067,1.641)
 })
 k.part('钨丝','电流使灯丝升温，温度升高时其电阻增大。',[0,0,0],()=>{
   const glow={color:active?'#fa912d':'#5a5350',emissive:'#ff9518',emissiveIntensity:heat*1.356,metalness:.376}
   turns(k,0,y+.372,0,1.48,.072,28,.019,glow)
   for(const i of [-1,1])k.rod([i*.74,y+.444,0],[i*.833,y+.257,0],.021,glow)
   if(active)k.cyl(0,y+.372,0,.142,1.423,clear('#ffb646',.275*heat),'x')
   pick(k,[0,y+.372,0],[1.779,.504,.487],changePower)
   note(k,[0,y+.427,0],[0,3.828,.013],'螺旋钨丝')
 })
 k.part('引线与玻璃芯柱','两根引线分别连接灯丝两端与灯头的两个触点。',[0,0,0],()=>{
   for(const i of [-1,1])k.tube([[i*.833,y+.257,0],[i*.643,y-.216,0],[i*.146,y-.677,0],[i*.146,y-1.411,0]],.039,k.steel)
   k.cyl(0,y-.952,0,.244,.672,k.glass)
   k.cyl(0,y-1.316,0,.461,.141,k.glass)
   note(k,[.226,y-.916,.115],[.085,.457,.36],'玻璃芯柱')
 })
 k.part('灯头与绝缘层','螺纹金属壳和底部触点由绝缘层隔开。',[-3.105,-1.652,0],()=>{
   const x=3.105
   k.cyl(x,y+.012,0,.611,.973,k.steel)
   for(let j=0;j<6;j++)k.ring(x,y-.391+.163*j,0,.622,.059,k.steel,'y')
   k.cyl(x,y-.549,0,.521,.215,black)
   k.cyl(x,y-.749,0,.292,.21,brass)
   note(k,[x,y+.435,.154],[x,3.731,0],'螺纹灯头')
   note(k,[x,y-.856,.178],[x,.721,.276],'底部触点')
 })
}
function sample(k,s){
 const d=calculate(s)
 if(s.sample==='lamp')return bulb(k,s,d)
 const y=2.214
 k.part('绝缘保护层','外层保护电阻体，表面标记用来区分两只待测电阻。',[3.348,0,0],()=>{
   const x=-3.348
   k.hot(k.cyl(x,y,0,.786,2.586,clear('#3384cf',.55),'x'),click(()=>({sample:'lamp'})),'pointer')
   for(const i of [-1,1])k.ring(x+i*1.27,y,0,.755,.042,k.blue,'x')
   stamp(k,x,y,.812,1.412,.329,d.specimen,'white')
   note(k,[x,y+.783,0],[x,3.812,0],'绝缘保护层')
 })
 k.part('陶瓷骨架','芯体起绝缘和支撑作用。此处以线绕电阻示意。',[-1.092,0,0],()=>{
   k.cyl(1.092,y,0,.451,2.372,ceramic,'x')
   note(k,[1.092,y-.423,.149],[1.092,.782,0],'陶瓷骨架')
 })
 k.part('电阻丝','相同材料、温度和横截面积下，电阻丝越长电阻越大。',[-1.092,0,0],()=>{
   const n=s.sample==='a'?16:30
   turns(k,1.092,y,0,1.998,.512,n,.032,'#a55e32')
   pick(k,[1.092,y,0],[2.076,1.246,1.262],click(a=>({sample:a.sample==='a'?'b':'a'})))
   note(k,[1.092,y+.532,0],[1.092,3.675,0],'电阻丝')
 })
 for(const i of [-1,1]){
   const X=1.092+i*2.182
   k.part(i<0?'左侧端帽':'右侧端帽','导电端帽连接电阻丝与外部电路。',[i*1.061-X,0,0],()=>{
     k.cyl(X,y,0,.577,.364,k.steel,'x')
     k.cyl(X+i*.451,y,0,.071,.596,copper,'x')
     k.cyl(X+i*.195,y,0,.167,.115,brass,'x')
     if(i<0)note(k,[X,y+.549,0],[-1.15,3.708,0],'金属端帽')
     else note(k,[X+.51,y,.084],[3.991,.936,.161],'引线')
   })
 }
 label(k,[0,4.431,0],'线绕电阻示意',navy)
}
function branchRig(k,s){
 const d=calculate(s),p=d.par,u=k.open,y=2.703,h=.742
 const selected=click(a=>({network:a.network==='series'?'parallel':'series'}))
 const X=3.983,portZ=0
 k.part('电源与干路','串联电路中电流处处相等，并联干路电流等于各支路电流之和。',[0,0,0],()=>{
   for(const side of [-1,1]){
     k.rod([X*side,.54,0],[X*side,y,0],.044,side<0?red:black)
     k.rod([X*side,.54,0],[side<0?-.941:2.973,.54,0],.044,side<0?red:black)
     k.ball(X*side,y,0,.114,brass)
   }
   k.cyl(0,.54,0,.278,1.976,k.blue,'x')
   k.cyl(-.667,.54,0,.281,.534,brass,'x')
   stamp(k,0,.54,.295,1.351,.242,'+   6 V    −','white')
   k.rod([.941,.54,0],[1.922,.54,0],.044,black)
   pick(k,[0,.54,0],[2.133,.604,.626],click(()=>({point:'total'})))
   if(d.on&&!k.hidden)label(k,[-2.682,.166,.116],f(d.total,3)+' A',aqua)
 })
 k.part('干路开关','开关断开后，两只电阻中都没有电流。',[0,0,0],()=>{
   const end=[2.973,d.on?.54:1.012,0]
   k.ball(1.922,.54,0,.092,brass)
   k.ball(2.973,.54,0,.092,brass)
   k.rod([1.922,.54,0],end,.068,copper)
   k.box(...end,.246,.231,.296,black,.034)
   pick(k,[2.447,.624,0],[1.308,.968,.457],changePower)
 })
 const parallelGap=.523*u
 for(const i of [1,2]){
   const v=i===1?-1:1,point=i===1?'first':'second',x=p?0:v*2.091,Y=p?y-v*(h+.523):y
   const L=p?1.968:1.054
   k.part((p?'支路 ':'电阻段 ')+(i===1?'R₁':'R₂'),p?'并联支路两端电压相等，支路电流随电阻变化。':'串联各段电流相等，电压按电阻分配。',p?[0,v*.523,0]:[-v*.298,0,0],()=>{
    resistor(k,x,Y,0,.219,1.337)
    for(const sign of [-1,1]){
      k.rod([x+sign*.846,Y,0],[x+sign*L,Y,0],.056,brass)
      k.cyl(x+sign*L,Y,0,.126,.195,k.steel,'x')
    }
    const getPoint=click(a=>({point:a.point===point?'total':point}))
    pick(k,[x,Y,0],[2.271,.654,.796],getPoint)
    label(k,[x,Y+(p&&i===1?-.55:.613),.161],(i===1?'R₁ · ':'R₂ · ')+s['r'+i]+' Ω',s.point===point?blue:navy)
   })
   const cy=p?y-v*(h+parallelGap):y,cx=p?0:v*(1.793+.298*u)
   if(p){
    for(const sign of [-1,1]){
      const X1=sign*X,x1=sign*(L+.085+.1*u)
      k.tube([[X1,y,0],[X1,cy+v*.255,0],[X1-sign*.388,cy,0],[x1,cy,0]],.046,sign<0?red:black)
    }
   }else{
    k.rod([v*X,y,0],[cx+v*L,y,0],.054,i===1?red:black)
    k.line([[v*.746,y,portZ],[cx-v*L,y,0]],leader,.051)
   }
   if(d.on&&!k.hidden)label(k,[p?2.729:v*2.116,cy+(p&&i===2?.423:-.496),.112],f(i===1?d.i1:d.i2,3)+' A',aqua)
 }
 k.part('连接方式','点击转换片，比较一条电流路径与并联分支。',[0,0,0],()=>{
    if(!p)k.rod([-.75,y,0],[.75,y,0],.073,copper)
    const key=k.box(0,y,.121,1.184,.439,.252,k.blue,.076)
    k.hot(key,selected,'pointer')
    stamp(k,0,y,.253,.982,.258,p?'并联':'串联','white')
 })
}
function rheostat(k,s){
 const x=-2.539+5.078*s.slider/50,y=2.238,move=(start,dx)=>({slider:range(start.slider+dx*50/5.078,0,50)})
 k.part('陶瓷管','绝缘耐热的骨架支撑均匀绕制的电阻丝。',[0,-.113,0],()=>{
   k.cyl(0,y,0,.528,5.451,ceramic,'x')
   for(const i of [-1,1])k.cyl(2.733*i,y,0,.367,.062,black,'x')
   note(k,[2.68,y-.315,.117],[2.502,.886,.486],'陶瓷管')
 })
 k.part('电阻丝','接入电路的电阻与从固定端到触点的电阻丝长度成正比。',[0,-.113,0],()=>{
   if(s.slider)turns(k,(-2.539+x)/2,y,0,x+2.539,.586,s.slider,.046,copper)
   if(s.slider<50)turns(k,(2.539+x)/2,y,0,2.539-x,.586,50-s.slider,.046,k.steel)
   note(k,[-1.444,y-.554,0],[-1.135,.902,.441],'电阻丝')
 })
 k.part('滑片与触点','拖动滑片，改变接入电路的有效电阻丝长度。',[0,-.756,0],()=>{
   k.box(x,3.684,0,.365,.462,.618,brass,.052)
   k.box(x,4.039,0,.595,.361,.749,k.blue,.076)
   for(const j of [-1,0,1])k.box(x+j*.113,4.218,0,.042,.017,.525,ceramic,.003)
   k.box(x,3.553,.251,.114,.318,.069,copper)
   k.rod([x,3.409,.255],[x,3.499,.027],.046,k.steel)
   pick(k,[x,3.828,.02],[.744,1.064,.901],move,'ew-resize')
   label(k,[x,4.721,.419],s.slider+' Ω',blue)
 })
 k.part('金属杆','选一个上接线柱接金属杆，另一个下接线柱接电阻丝。',[0,-.756,0],()=>{
   k.cyl(0,3.686,0,.097,5.982,k.steel,'x')
   const side=x>0?-1:1
   note(k,[1.487*side,3.723,.052],[1.45*side,4.431,.063],'金属杆')
 })
 for(const i of [-1,1]){
  const X=3.763*i
  k.part(i<0?'左端接线柱':'右端接线柱',i<0?'使用左下接线柱时，滑片向右移动，接入电阻增大。':'右上接线柱通过金属杆与滑片相连。',[-i*.889,0,0],()=>{
    k.box(X,1.784,0,.242,2.564,1.187,black,.061)
    k.box(X,.476,0,.922,.249,1.786,k.steel,.06)
    k.cyl(X,2.127,0,.312,.275,k.steel,'x')
    for(const j of [-1,1]){
      const Y=2.116+.812*j
      k.cyl(X,Y,0,.085,.743,brass,'x')
      k.cyl(X+.369*i,Y,0,.163,.226,j===i?k.red:k.ink,'x')
    }
    if(i<0)note(k,[X-.381,1.305,0],[-4.698,.524,.263],'固定端')
    else note(k,[X+.365,2.932,0],[3.902,3.715,0],'滑动端')
  })
 }
 if(k.open>.6)k.line([[x,3.499,0],[x,y+.604,0]],blue,.041)
}
export default {
 '4.1.7':detail('拆解电流表','点红色接线柱接入或换挡，点表盘通断。分流器为原理示意',(k,s)=>meterPanel(k,s,'A'),{pitch:10,yaw:-7}),
 '4.1.8':detail('拆解电压表','点红色接线柱接入或换挡，点表盘通断。分压器为原理示意',(k,s)=>meterPanel(k,s,'V'),{pitch:10,yaw:-7}),
 '4.1.9':detail('拆解待测元件','点击外层切换灯泡与电阻，点灯丝通断，点绕线更换电阻',sample,{pitch:13,yaw:-18}),
 '4.2.11':detail('拆解电路','点击蓝色转换片切换串并联，点电阻或电源切换测量位置',branchRig,{pitch:17,yaw:-10}),
 '4.2.12':detail('拆解变阻器','拖动蓝色滑片，铜色表示接入的电阻丝，按左下一端与右上一端接线',rheostat,{pitch:14,yaw:-15})
}
