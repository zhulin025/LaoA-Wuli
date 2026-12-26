import {calculate,ranges} from './circuit-model.js'
import {dial} from './circuit-3d.js'

const ink='#223750',bright='#1174e9',white='#e4edf6',copper={color:'#d58240',metalness:.78,roughness:.27}
const red='#dd3a2d',blue='#116be5',dark='#26354b'
const whenClicked=fn=>(s,dx,dy,click)=>click?fn(s):null
const cycle=whenClicked(s=>({point:{total:'first',first:'second',second:'total'}[s.point]}))
function text(k,x,y,z,w,h,t,color=ink){
 return k.plate(x,y,z,w,h,(c,W,H)=>{
   c.fillStyle=color;c.font='600 '+(.85*H)+'px system-ui, "PingFang SC", sans-serif'
   c.textAlign='center';c.textBaseline='middle';c.fillText(t,W/2,H/2,W)
 },'pair:'+color+':'+t)
}
function box(k,x,z,w,h,d){
 k.shadow(x,.005,z,w*1.37,d*1.47)
 for(const sign of [-1,1])k.box(x+sign*w*.35,.059,z,.258,.118,d*.762,k.ink,.037)
 k.box(x,h/2+.079,z,w,h-.074,d,k.ink,.105)
 k.box(x,h/2+.095,z+.036,w-.042,h-.08,d-.027,white,.086)
}
function frontTerminal(k,x,y,z,positive,action){
 k.cyl(x,y,z,.132,.065,k.ink,'z')
 k.cyl(x,y,z+.046,.122,.049,k.steel,'z')
 const port=k.cyl(x,y,z+.128,.103,.146,positive?k.red:k.ink,'z')
 k.cyl(x,y,z+.201,.056,.023,copper,'z')
 k.cyl(x,y,z+.219,.04,.022,dark,'z')
 if(action)k.hot(port,action,'pointer')
 return [x,y,z+.23]
}
function terminal(k,x,z,positive=false){
 k.cyl(x,.418,z,.148,.07,k.steel)
 k.cyl(x,.492,z,.083,.122,copper)
 k.cyl(x,.599,z,.126,.141,positive?k.red:k.ink)
 k.cyl(x,.682,z,.062,.035,k.steel)
 k.cyl(x,.705,z,.042,.018,dark)
 return [x,.716,z]
}
function supply(k,d){
 const x=-3.338,z=-1.52,front=z+.689
 box(k,x,z,2.283,2.421,1.328)
 k.box(x,1.816,front,1.982,1.004,.124,k.ink,.076)
 k.box(x,1.816,front+.064,1.858,.889,.042,'#122a41',.048)
 text(k,x,2.083,front+.094,1.54,.175,'直流电源','#c2d7e7')
 const screen=text(k,x,1.683,front+.096,1.438,.453,'6.0 V','#9af0fa')
 k.hot(screen,whenClicked(()=>({point:'total'})),'pointer')
 for(const [i,network] of ['series','parallel'].entries()){
   const px=x+(i-.5)*.903,selected=d.par===!!i
   const b=k.box(px,.994,front+.019,.831,.352,.115,selected?k.blue:k.steel,.051)
   text(k,px,.994,front+.084,.71,.208,i?'并联':'串联',selected?'white':ink)
   k.hot(b,whenClicked(()=>({network})),'pointer')
 }
 k.cyl(x,.477,front,.077,.075,d.issue?k.red:d.on?'#0dcc92':k.ink,'z')
 text(k,x-.362,.472,front+.02,.215,.212,'−')
 text(k,x+.362,.472,front+.02,.215,.212,'+',red)
 return {plus:frontTerminal(k,x+.731,.469,front,true),minus:frontTerminal(k,x-.731,.469,front,false)}
}
function meter(k,s,d,x,m){
 const z=-1.498,front=z+.681,unit=m.toLowerCase(),max=s[unit+'Max']
 const fault=d.fault===m,value=d.on?(m==='A'?d.I:d.U):0
 box(k,x,z,2.982,2.912,1.311)
 k.box(x,1.984,front+.051,2.823,1.874,.133,fault?k.red:k.ink,.073)
 k.box(x,1.984,front+.118,2.731,1.793,.06,k.steel,.041)
 const face=k.plate(x,1.984,front+.153,2.621,2.621*146/224,(c,W,H)=>{
  c.scale(W/224,H/146)
  dial(c,m,max,value,fault)
 },['pair:meter',m,max,value.toFixed(7),fault].join(':'))
 k.hot(face,cycle,'pointer')
 // A range change opens the switch in the shared circuit normalizer.
 const posts=[...ranges(m),null].map((r,i)=>{
  const tx=x+(i-1)*.965
  text(k,tx,.85,front+.043,.641,.184,r===null?'−':r+' '+m,r?red:ink)
  if(r===max)k.ring(tx,.472,front+.046,.173,.019,k.blue)
  const action=r&&whenClicked(()=>({[unit+'Max']:r}))
  return frontTerminal(k,tx,.472,front,!!r,action)
 })
 return [posts[ranges(m).indexOf(max)],posts[2]]
}
function deck(k,x,z,w,d,lit=false){
 k.shadow(x,.005,z,w*1.35,d*1.62)
 k.box(x,.167,z,w,.323,d,k.ink,.068)
 k.box(x,.229,z,w-.016,.301,d-.015,white,.073)
 if(lit)k.box(x,.112,z+d/2,w-.175,.038,.027,k.blue,.013)
}
function switchBlock(k,d){
 const x=-3.362,z=1.266
 deck(k,x,z,2.358,1.149,d.on)
 const contacts=[terminal(k,x-.907,z),terminal(k,x+.907,z)]
 const toggle=whenClicked(s=>calculate(s).issue?null:{on:!s.on})
 for(const side of [-1,1]){
   k.box(x+side*.654,.418,z,.525,.047,.213,k.gold,.019)
   for(const sign of [-1,1])k.box(x+side*.462,.56,z+sign*.079,.157,.301,.05,copper,.018)
 }
 const from=[x-.462,.628,z],to=d.on?[x+.546,.628,z]:[x+.307,1.3,z]
 k.cyl(from[0],from[1],z,.056,.241,k.steel,'z')
 k.rod(from,to,.062,k.gold)
 k.box(to[0],to[1]+.107,z,.258,.304,.234,k.blue,.049)
 k.hot(k.box(x,.737,z,2.231,d.on?.832:1.509,.977,{color:bright,opacity:.008}),toggle,'pointer')
 text(k,x,.224,z+.581,1.854,.182,d.issue?'保护断开':d.on?'闭合':'断开',d.issue?red:ink)
 return contacts
}
function resistor(k,x,z,n,s){
 const r=s['r'+n],point=n===1?'first':'second',selected=s.point==='total'||s.point===point
 deck(k,x,z,2.625,1.094,selected)
 const posts=[terminal(k,x-1.06,z,true),terminal(k,x+1.06,z)]
 k.cyl(x,.551,z,.037,2.13,k.steel,'x')
 k.cyl(x,.551,z,.16,1.391,{color:'#e1bc8f',roughness:.45},'x')
 for(const sign of [-1,1])k.cyl(x+sign*.625,.551,z,.183,.178,k.steel,'x')
 const colors=[dark,'#773919',red,'#eb7925','#ffd236','#0c8b6b']
 const digits=r<10?r*10:r
 const bands=[colors[Math.trunc(digits/10)],colors[digits%10],r===5?k.gold:dark,k.gold]
 for(let j=0;j<4;j++)k.cyl(x+[-.391,-.209,-.027,.338][j],.551,z,.165,.076,bands[j],'x')
 text(k,x,.242,z+.554,1.917,.213,(n===1?'R₁':'R₂')+'   '+r+' Ω',selected?bright:ink)
 const choose=whenClicked(start=>({point:start.point===point?'total':point}))
 k.hot(k.box(x,.398,z,2.49,.763,1.134,{color:bright,opacity:.012}),choose,'pointer')
 return posts
}
function junction(k,x,z,positive){
 deck(k,x,z,.668,.664)
 return terminal(k,x,z,positive)
}
const cord=(k,a,b,color,...points)=>k.tube([a,...points,b],.042,color)
function connectMeters(k,s,d,source,A,V,sw){
 const first=s.point==='first',second=s.point==='second',total=s.point==='total'
 const [ap,an]=A,[vp,vn]=V
 const power=target=>cord(k,source.plus,target,red,[-2.318,.342,-.112],[(source.plus[0]+target[0])/2,.271,.085])
 const ret=target=>cord(k,target,sw[1],dark,[4.485,.535,1.467],[4.276,.164,2.599],[1.35,.13,2.783],[-1.946,.143,2.509],[-2.353,.517,1.799])
 cord(k,source.minus,sw[0],dark,[-4.613,.413,-.141],[-4.819,.287,.641],[-4.666,.587,1.241])
 if(!d.par){
   const [L1,R1]=resistor(k,-.497,1.197,1,s)
   const [L2,R2]=resistor(k,2.847,1.197,2,s)
   if(second){
     power(L1)
     cord(k,R1,ap,red,[.504,.545,.508],[ap[0]-.373,.34,.158])
     cord(k,an,L2,red,[.802,.36,-.02],[1.412,.474,.405])
   } else {
     power(ap)
     cord(k,an,L1,red,[.054,.297,-.051],[-1.178,.415,.278])
     cord(k,R1,L2,red,[.744,.637,1.536],[1.391,.576,1.561])
   }
   ret(R2)
   const measuredLeft=second?L2:L1,measuredRight=first?R1:R2
   cord(k,vp,measuredLeft,blue,[vp[0]-.41,.696,.024],[measuredLeft[0]+.227,.869,.449])
   if(first)cord(k,vn,measuredRight,dark,[3.547,.662,-.094],[1.399,.538,.142],[.715,.633,.437])
   else cord(k,vn,measuredRight,dark,[4.185,.36,-.088],[4.284,.385,.746])
 } else {
   const entry=junction(k,-1.04,1.281,true),exit=junction(k,3.993,1.281,false)
   const [L1,R1]=resistor(k,1.416,.559,1,s),[L2,R2]=resistor(k,1.416,2.003,2,s)
   if(total){
     power(ap)
     cord(k,an,entry,red,[.076,.462,-.098],[-.735,.451,.229])
   }else{
     power(entry)
     cord(k,entry,ap,red,[entry[0]-.449,.712,.661],[ap[0]-.199,.658,.104])
   }
   if(first)cord(k,an,L1,red,[.597,.519,-.168])
   else cord(k,entry,L1,red,[-.798,.547,.512],[-.31,.431,.308])
   if(second)cord(k,an,L2,red,[.069,.655,.014],[-.212,.62,.974],[-.121,.517,1.676])
   else cord(k,entry,L2,red,[-.763,.55,1.846],[-.155,.543,2.107])
   cord(k,R1,exit,dark,[3.255,.425,.22],[3.956,.484,.52])
   cord(k,R2,exit,dark,[3.245,.561,2.076],[3.878,.545,1.812])
   ret(exit)
   const l=first?L1:second?L2:entry,r=first?R1:second?R2:exit
   if(second){
     cord(k,vp,l,blue,[2.26,.852,.137],[1.165,.884,.721],[.621,.581,1.089])
     cord(k,vn,r,dark,[3.587,.75,.151],[3.049,.734,1.375])
   } else{
     cord(k,vp,l,blue,[vp[0]-.651,.562,-.199],[l[0]+.131,.792,.062])
     cord(k,vn,r,dark,[4.346,.487,-.034],[r[0]+.295,.679,.318])
   }
 }
}
function draw(k,s){
 const d=calculate(s),source=supply(k,d)
 const A=meter(k,s,d,-.537,'A'),V=meter(k,s,d,2.941,'V')
 const sw=switchBlock(k,d)
 connectMeters(k,s,d,source,A,V,sw)
}
export default {
 '4.2.11':{
   pitch:27,yaw:-7,span:10.14,height:5.49,center:[0,1.156,0],draw,
   hint:s=>calculate(s).issue||'点击表盘或电阻选测点，电源面板切换串并联'
 }
}
