import {reading} from './length.js'
const pi=Math.PI
const dark='#2f445c',paper='#e9f1fa',sky='#196cdd',red='#d14b1e'
const choose=(key,options)=>(a,dx,dy,click)=>click?{[key]:options[(options.indexOf(a[key])+1)%options.length]}:null
const sample=choose('sample',['ball','wire','stick']),tool=choose('tool',['vernier','micro','ruler'])
function word(c,x,y,t,h,color=dark){
 c.fillStyle=color;c.font='600 '+h+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y)
}
function tick(k,x,y,z,w,h,n,step,down=false){
 return k.plate(x+w/2,y,z,w,h,(c,W,H)=>{
   c.fillStyle='#f6f9ff';c.fillRect(0,0,W,H)
   if(down){c.translate(0,H);c.scale(1,-1)}
   for(let i=0;i<=n;i++){
     const X=W*i/n
     c.fillStyle=dark
     c.fillRect(X-1,0,i%step?1.7:3,H*(i%step?(i%5?.34:.46):.61))
     if(i%step===0){
       const pos=Math.min(W-H*.32,Math.max(H*.18,X))
       c.save()
       c.translate(pos,H*.807)
       if(down)c.scale(1,-1)
       word(c,0,0,i,H*.31)
       c.restore()
     }
   }
 },'vernier'+[w,n,step,down])
}
function piece(k,s,x,y,w){
 const metal={color:'#bbc9db',roughness:.21,metalness:.84}
 const o=s.sample==='ball'?k.ball(x+w/2,y,0,w/2,metal):k.cyl(x+w/2,y,0,w/2,1.57,k.gold,'z')
 k.hot(o,sample,'pointer')
 return o
}
function vernier(k,s,a){
 const m=.222,x=-3.84,width=(a.over?14:a.value)*m,X=x+width
 const {box,steel,ink,hot,cyl,label}=k
 k.shadow(-.05,.025,0,10.37,3.61,.32)
 hot(box(0,3.48,0,9.43,.912,.38,steel,.057),tool,'pointer')
 box(-4.2,3.26,0,.708,1.358,.46,ink,.073)
 box(x-.112,1.91,0,.224,2.81,.275,steel,.048)
 box(x-.18,4.061,0,.36,1.25,.242,steel,.032)
 tick(k,x,3.45,.198,m*36,.77,36,5,true)
 hot(box(X+1.946,2.643,0,4.55,.764,.515,steel,.041),sample,'pointer')
 hot(box(X+.115,1.417,0,.23,1.878,.286,steel,.046),sample,'pointer')
 box(X-.187,4.116,0,.374,1.076,.257,steel,.038)
 box(X+.386,3.959,0,1.245,.325,.514,ink,.033)
 cyl(X+.55,4.215,0,.137,.225,steel)
 cyl(X+.55,4.368,0,.192,.138,ink)
 cyl(X+3.823,2.349,0,.139,.111,ink,'z')
 tick(k,X+0,2.762,.263,19*m,.57,20,5)
 if(!a.over){
   piece(k,s,x,1.545,width)
   label((x+X)/2,.176,1.1,a.name,.208,dark,true)
   if(s.assist){
     const aligned=X+.95*m*a.mark
     k.rod([X,2.508,.276],[X,3.436,.276],.016,sky)
     k.rod([aligned,2.574,.282],[aligned,3.5,.282],.016,red)
     label(aligned,1.686,.1,'第 '+a.mark+' 格对齐',.212,red,true)
   }
 }
 label(2.352,4.537,0,'20 分度游标卡尺',.224,dark,true)
}
function micro(k,s,a){
 const x=-2.56,m=.188,width=(a.over?12.5:a.value)*m,X=x+width
 k.shadow(0,.039,0,10.21,3.33,.3)
 const C=[[-3.37,3.153,0],[-3.71,2.59,0],[-3.69,1.49,0],[-3.19,.86,0],[-2,.57,0],[-.225,.57,0],[.773,.868,0],[1.268,2,0],[1.183,3.158,0]]
 k.hot(k.tube(C,.316,k.blue),tool,'pointer')
 k.cyl(-3.34,3.158,0,.448,.935,k.ink,'x')
 k.cyl(-2.77,3.158,0,.206,.421,k.steel,'x')
 k.cyl((X+1.2)/2,3.158,0,.206,1.2-X,k.steel,'x')
 k.cyl(1.27,3.158,0,.474,.57,k.ink,'x')
 k.cyl(1.97,3.158,0,.422,1.134,k.steel,'x')
 k.box(1.157,3.84,0,.269,.64,.226,k.gold,.051)
 const end=1.676+(a.over?1.05:a.value*.077)
 k.cyl(end+.65,3.158,0,.607,1.3,k.steel,'x')
 k.cyl(end+1.387,3.158,0,.556,.331,k.ink,'x')
 for(let i=0;i<10;i++)k.cyl(end+1.245+i*.03,3.158,0,.564,.012,k.steel,'x')
 k.hot(k.cyl(end+1.721,3.158,0,.245,.359,k.gold,'x'),sample,'pointer')
 k.rod([1.535,3.158,.425],[end,3.158,.425],.015,red)
 if(!a.over){
   for(let i=0;i<=a.main*2;i++)k.rod([1.676+i*.0385,3.158,.425],[1.676+i*.0385,3.158+(i%2?-.146:.189),.425],.006,dark)
   for(let i=0;i<50;i++){
     const angle=(a.mark-i)*2*pi/50,p=v=>[end+v,3.158-.61*Math.sin(angle),.61*Math.cos(angle)]
     k.rod(p(0),p(i%5?.157:.27),.009,dark)
   }
   piece(k,s,x,3.158,width)
   k.label(x+width/2,4.81,0,a.name,.22,dark,true)
   if(s.assist)k.label(2.77,2.043,0,'微分筒  '+a.mark+' 格',.205,sky,true)
 }
 k.label(-1,1.504,0,'螺旋测微器',.233,dark,true)
}
function ruler(k,s,a){
 k.shadow(0,1.653,0,11.41,2.44,.25)
 k.hot(k.box(0,2.366,0,9.605,1.094,.19,k.steel,.045),tool,'pointer')
 tick(k,-4.5,2.339,.1,9,.97,300,10)
 const w=a.value*.03
 if(s.sample==='stick'){
   k.hot(k.box(-4.5+w/2,3.45,0,w,1.073,.634,{color:'#cea26a',surface:'maple',metalness:0,roughness:.52},.053),sample,'pointer')
   for(let j=0;j<7;j++){
     const points=Array.from({length:28},(_,i)=>[-4.476+(w-.048)*i/27,3.061+j*.118+Math.sin(i*.35+j)*.024,.321])
     k.line(points,'#b98649')
   }
 }else piece(k,s,-4.5,2.922+w/2,w)
 if(s.assist)for(const X of [-4.5,-4.5+w])k.rod([X,2.22,.334],[X,3.955,.334],.013,red)
 k.label(0,1.196,.16,'毫米刻度尺   ·   0 – 300 mm',.23,dark,true)
}
function draw(k,s){
 const a=reading(s)
 const render={ruler,vernier,micro}[s.tool]
 render(k,s,a)
 if(a.over)k.hot(k.label(0,1.552,.71,'木条超出量程 · 换用毫米刻度尺',.224,red,true),()=>({tool:'ruler'}),'pointer')
}
export default {L01:{draw,detail:'量具结构',drawDetail,
 detailHint:'点击尺身切换量具，点击样品更换，点击刻度标记切换读数辅助',
 detailFrame:{span:11.87,height:6.177,center:[.093,2.621,0],pitch:8,yaw:-8},span:10.25,height:5.53,center:[0,2.483,0],pitch:6,yaw:-8,
 hint:s=>reading(s).over?'点击提示换用合适量具':'点击样品更换，切到刻度观察可放大读数'}}

// Enlarged instrument positions and graduations match the assembled bench.
// Only the component translations change as the student opens this view.
const assist=(a,dx,dy,click)=>click?{assist:!a.assist}:null
function note(k,p,q,name,color=dark){
 if(k.open<.78)return
 k.line([p,[(p[0]+q[0])*.5,q[1],q[2]],q],'#768da4')
 k.ball(...p,.025,color)
 k.label(...q,name,.21,color,true)
}
function detailVernier(k,s,a){
 const m=.222,x=-3.84,width=(a.over?14:a.value)*m,X=x+width
 k.lift('主尺与固定量爪','外测量爪的内侧贴住物体，主尺读出整毫米。',[0,.333,-.426],()=>{
  k.hot(k.box(0,3.48,0,9.43,.912,.38,k.steel,.057),tool,'pointer')
  k.box(-4.2,3.26,0,.708,1.358,.46,k.ink,.073)
  k.box(x-.112,1.91,0,.224,2.81,.275,k.steel,.048)
  k.box(x-.18,4.061,0,.36,1.25,.242,k.steel,.032)
  k.box(x-.01,1.439,0,.022,1.696,.281,'#829bb4')
  for(const y of [2.961,3.622]){
   k.cyl(-4.207,y,.246,.108,.076,k.steel,'z')
   k.box(-4.207,y,.291,.128,.021,.014,k.ink).rotation.z=.632
  }
  k.hot(tick(k,x,3.45,.198,m*36,.77,36,5,true),tool,'pointer')
  note(k,[2.325,3.923,.084],[2.875,4.344,.11],'主尺')
  note(k,[x-.182,1.663,.134],[-4.85,1.222,.182],'固定量爪')
 })
 k.lift('游标尺与活动量爪','游标 20 格对应主尺 19 mm，每格相差 0.05 mm。',[0,-.151,.669],()=>{
  k.hot(k.box(X+1.946,2.643,0,4.55,.764,.515,k.steel,.041),sample,'pointer')
  k.hot(k.box(X+.115,1.417,0,.23,1.878,.286,k.steel,.046),sample,'pointer')
  k.box(X+.01,1.426,0,.021,1.719,.291,'#829bb4')
  k.box(X-.187,4.116,0,.374,1.076,.257,k.steel,.038)
  k.box(X+.386,3.959,0,1.245,.325,.514,k.ink,.033)
  k.box(X+.063,3.381,-.289,.211,.966,.104,k.steel,.031)
  k.cyl(X+3.823,2.349,0,.139,.111,k.ink,'z')
  k.cyl(X+3.823,2.349,.066,.082,.037,k.steel,'z')
  k.hot(tick(k,X,2.762,.263,19*m,.57,20,5),assist,'pointer')
  note(k,[X+.216,1.023,.149],[X+.955,.878,.216],'活动量爪')
  note(k,[X+3.827,2.221,.246],[X+4.287,1.686,.319],'游标尺',sky)
 })
 k.lift('紧固螺钉','夹好样品后锁定游标，避免读数时位置变化。',[0,.797,.37],()=>{
  k.cyl(X+.55,4.136,0,.062,.422,k.steel)
  for(let i=0;i<7;i++)k.cyl(X+.55,3.949+i*.048,0,.082,.016,k.steel)
  k.hot(k.cyl(X+.55,4.368,0,.192,.138,k.ink),assist,'pointer')
  k.ring(X+.55,4.421,0,.183,.014,k.steel,'y')
  for(let i=0;i<14;i++){
   const r=2*pi*i/14
   k.cyl(X+.55+.191*Math.sin(r),4.363,.191*Math.cos(r),.011,.116,k.steel)
  }
  note(k,[X+.746,4.364,.082],[X+1.439,4.255,.162],'紧固螺钉')
 })
 if(a.over)return
 k.lift('被测物','量爪轻贴两侧。细金属丝更适合使用螺旋测微器。',[0,.043,.084],()=>{
  piece(k,s,x,1.545,width)
  if(s.sample==='wire')k.hot(k.label(x+width/2,.256,1.1,a.name,.195,dark,true),sample,'pointer')
  else k.label(x+width/2,.179,1.1,a.name,.2,dark,true)
 })
 if(s.assist){
  // Both registration marks share the same physical x coordinates, even
  // when their two supporting scales are separated in depth.
  const aligned=X+.95*m*a.mark
  for(const [end,color] of [[X,sky],[aligned,red]]){
   const p=[end,2.574-k.open*.151,.293+k.open*.669],q=[end,3.481+k.open*.333,.236-k.open*.426]
   k.hot(k.rod(p,q,.016,color),assist,'pointer')
   k.ball(...p,.047,color);k.ball(...q,.047,color)
  }
  if(k.open>.79&&!k.hidden)k.label(aligned,1.771,.376,'第 '+a.mark+' 格对齐',.186,red,true)
 }
}

function detailMicro(k,s,a){
 const x=-2.56,m=.188,width=(a.over?12.5:a.value)*m,X=x+width
 const y=3.158,end=1.676+(a.over?1.05:a.value*.077)
 k.lift('尺架','刚性尺架保持测砧和测微螺杆的轴线一致。',[0,-.157,-.951],()=>{
  const C=[[-3.37,y,0],[-3.71,2.59,0],[-3.69,1.49,0],[-3.19,.86,0],[-2,.57,0],[-.225,.57,0],[.773,.868,0],[1.268,2,0],[1.183,y,0]]
  k.hot(k.tube(C,.316,k.blue),tool,'pointer')
  k.cyl(-3.34,y,0,.448,.935,k.ink,'x')
  k.cyl(1.27,y,0,.474,.57,k.ink,'x')
  k.box(1.157,3.84,0,.269,.64,.226,k.gold,.051)
  k.box(1.157,4.143,0,.518,.113,.225,k.ink,.037)
  k.box(-1.377,.581,0,1.414,.639,.612,k.ink,.139)
  for(const side of [-1,1])k.cyl(-1.377+side*.49,.581,.302,.059,.042,k.steel,'z')
  note(k,[-2.763,.696,.269],[-2.118,1.249,.299],'尺架')
 })
 k.lift('固定测砧','测砧提供固定基准面，测量前应清洁并检查零点。',[-1.127,.169,.12],()=>{
  k.cyl(-3.176,y,0,.148,.981,k.steel,'x')
  k.cyl(-2.77,y,0,.206,.421,k.steel,'x')
  k.cyl(-2.58,y,0,.208,.041,k.ink,'x')
  note(k,[-3.417,3.29,.105],[-3.637,3.897,.124],'测砧')
 })
 k.lift('测微螺杆','螺杆每转一周前进 0.5 mm，接触样品后应停止强拧。',[0,.169,.146],()=>{
  k.hot(k.cyl((X+1.2)/2,y,0,.206,1.2-X,k.steel,'x'),sample,'pointer')
  k.cyl(X+.021,y,0,.207,.043,k.ink,'x')
  k.cyl(1.38,y,0,.106,.466,k.steel,'x')
  for(let i=0;i<6;i++)k.cyl(1.203+i*.056,y,0,.133,.022,k.steel,'x')
  note(k,[.428,3.033,.167],[.16,2.489,.238],'测微螺杆')
 })
 k.lift('固定套筒','读取微分筒左边露出的整毫米和半毫米刻度。',[0,.169,.146],()=>{
  k.hot(k.cyl((1.397+end)/2,y,0,.422,end-1.397,k.steel,'x'),assist,'pointer')
  k.rod([1.535,y,.425],[end,y,.425],.014,red)
  if(!a.over)for(let i=0;i<=a.main*2;i++){
   const r=1.676+i*.0385
   k.rod([r,y,.427],[r,y+(i%2?-.146:.189),.427],.007,dark)
  }
  note(k,[1.603,3.542,.24],[1.814,4.283,.166],'固定套筒')
 })
 k.lift('微分筒','微分筒分 50 格，每格 0.01 mm，还需估读一位。',[.589,.169,.146],()=>{
  k.hot(k.cyl(end+.65,y,0,.607,1.3,k.steel,'x'),assist,'pointer')
  k.cyl(end+1.218,y,0,.616,.099,k.ink,'x')
  k.ring(end+.042,y,0,.596,.014,silverGray,'x')
  for(let i=0;i<50;i++){
   const phase=((a.over?0:a.mark)-i)*2*pi/50,p=v=>[end+v,y-.61*Math.sin(phase),.61*Math.cos(phase)]
   k.rod(p(0),p(i%5?.157:.27),.009,dark)
   if(i%5===0){
    // Place each numeral on its own tangent plane, so it rotates with its mark.
    const number=k.plate(end+.411,y-.615*Math.sin(phase),.615*Math.cos(phase),.228,.153,
     (c,W,H)=>word(c,W/2,H*.51,i,H*.936),'micrometer-thimble-'+i)
    number.rotation.x=phase
    k.hot(number,assist,'pointer')
   }
  }
  for(let i=0;i<23;i++){
   const r=i*2*pi/23
   k.rod([end+.618,y+.602*Math.cos(r),.602*Math.sin(r)],[end+1.132,y+.602*Math.cos(r),.602*Math.sin(r)],.014,k.ink)
  }
  note(k,[end+.671,2.591,.213],[end+.48,1.937,.198],'微分筒',sky)
 })
 k.lift('测力棘轮','轻转棘轮，听到打滑声即停止，避免用力过大。',[1.043,.169,.146],()=>{
  k.cyl(end+1.387,y,0,.556,.331,k.ink,'x')
  for(let i=0;i<10;i++)k.cyl(end+1.245+i*.03,y,0,.564,.012,k.steel,'x')
  k.hot(k.cyl(end+1.721,y,0,.245,.359,k.gold,'x'),sample,'pointer')
  k.ring(end+1.857,y,0,.244,.017,k.steel,'x')
  note(k,[end+1.534,3.532,.117],[end+1.27,4.138,.117],'测力棘轮')
 })
 if(!a.over)k.lift('被测物','微分筒读数要加上固定套筒读数，注意半毫米刻线。',[0,.169,.146],()=>{
  piece(k,s,x,y,width)
  k.hot(k.label(x+width/2,4.643,0,a.name,.219,dark,true),sample,'pointer')
 })
 if(s.assist&&!a.over){
  k.rod([end,y+.169*k.open,.429+.146*k.open],[end+.589*k.open+.281,y+.169*k.open,.615+.146*k.open],.012,red)
  if(k.open>.79&&!k.hidden)k.label(3.236,1.08,.057,'微分筒 '+a.mark.toFixed(1)+' 格',.196,sky,true)
 }
}
const silverGray='#ccdae7'
function detailRuler(k,s,a){
 const left=-4.5,w=.03*a.value,right=left+w
 k.lift('毫米刻度尺','尺面贴近被测物，零线对准左端，视线垂直刻度面。',[0,0,0],()=>{
  k.hot(k.box(0,2.366,0,9.605,1.094,.19,k.steel,.045),tool,'pointer')
  // Keep all 300 millimetre divisions and reduce the label size on the
  // full-length face. The strip below magnifies the final twelve intervals.
  k.hot(k.plate(0,2.339,.101,9,.97,(c,W,H)=>{
   c.fillStyle='#f6f9ff';c.fillRect(0,0,W,H)
   for(let i=0;i<=300;i++){
    const X=i*W/300
    c.fillStyle=dark
    c.fillRect(X-1,0,i%10===0?2.8:1.4,H*(i%10===0?.485:i%5===0?.326:.21))
    if(i%10===0)word(c,Math.min(W-H*.117,Math.max(X,H*.064)),H*.64,i,H*.108)
   }
   word(c,W*.94,H*.877,'mm',H*.163)
  },'length-300mm-display'),tool,'pointer')
  note(k,[3.813,2.873,.127],[3.461,3.524,.127],'毫米刻度尺')
 })
 k.lift('被测物','读右端时估读到毫米的下一位，记录时写明单位。',[0,.581,0],()=>{
  if(s.sample==='stick'){
   k.hot(k.box(left+w/2,3.45,0,w,1.073,.634,{color:'#cea26a',surface:'maple',metalness:0,roughness:.52},.053),sample,'pointer')
   for(let j=0;j<7;j++)k.line(Array.from({length:28},(_,i)=>[left+.024+(w-.048)*i/27,3.061+j*.118+Math.sin(i*.35+j)*.024,.321]),'#b98649')
  }else piece(k,s,left,2.922+w/2,w)
  const at=left+w/2
  k.hot(k.label(s.sample==='stick'?at:at+.424,s.sample==='stick'?4.378:3.812,.336,a.name,.206,dark,true),sample,'pointer')
 })
 const first=Math.max(0,Math.floor(a.value)-6)
 k.lift('末端刻度放大','放大图仍以毫米为单位，相邻大刻线之间相差 1 mm。',[0,-1.416,.548],()=>{
  const yy=2.348,start=-3.744,pitch=.624
  k.hot(k.box(0,yy,-.219,7.975,1.071,.119,silverGray,.04),assist,'pointer')
  k.hot(k.plate(0,yy,-.151,7.916,.984,(c,W,H)=>{
   c.fillStyle='#f7fbff';c.fillRect(0,0,W,H)
   for(let i=0;i<=12;i++){
    const X=W*(.5+(i-6)*pitch/7.916)
    c.fillStyle=dark;c.fillRect(X-2,0,4,H*.452)
    word(c,X,H*.683,first+i,H*.211)
   }
  },'ruler-inset-'+first),assist,'pointer')
  const X=start+pitch*(a.value-first)
  k.hot(k.box((start+X)/2,yy+.394,-.106,X-start,.176,.046,s.sample==='stick'?'#cea26a':k.steel,.017),sample,'pointer')
  if(s.assist){
   k.arrow([X,yy+.467,-.051],[X,yy+.056,-.051],k.red,.031)
   if(!k.hidden)k.label(0,yy-.817,-.072,'末端估读   '+a.value.toFixed(1)+' mm',.193,sky,true)
  }
 })
 if(s.assist){
  for(const p of [left,right])k.rod([p,2.312,.334],[p,2.935+.581*k.open,.334],.012,red)
  if(k.open>.811)k.line([[right,2.174,.325],[.624*(a.value-first-6),1.48,.44]],red,.054)
 }
}
function drawDetail(k,s){
 const a=reading(s)
 ;({vernier:detailVernier,micro:detailMicro,ruler:detailRuler})[s.tool](k,s,a)
 if(a.over)k.hot(k.label(0,1.418,.78,'木条超出量程 · 点击换用毫米刻度尺',.211,red,true),()=>({tool:'ruler'}),'pointer')
}
