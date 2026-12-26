import {
 blue, ink, sub, red, aqua, F, G, R, C, T, P, L, grad, metal, silver,
 repeat, screw, tag, range, toggle, replay, scene, ids, vector, dash, clamp, drag
} from './hs-motion-kit.js'

// A light-nanosecond is 0.299792458 m. The moving mirrors are parallel to v.
// Each frame shows the SAME photon event, with a different coordinate time.
export function lightClock(s){
 const ratio=Math.sqrt((1-s.beta)*(1+s.beta)),gamma=1/ratio
 const phase=clamp(s.t/100,0,1)
 const distance=0.299792458*s.proper/2
 return {
  ratio,gamma,phase,distance,
  properTime:s.proper*phase,groundTime:s.proper*phase*gamma,
  x:2*distance*s.beta*gamma*phase,y:distance*(1-Math.abs(2*phase-1)),
  length:10*ratio
 }
}

function frame(s){
 const {ratio,gamma,phase}=lightClock(s)
 const slope=s.beta*gamma,H=Math.min(172,186/Math.max(.01,slope))
 const dx=H*slope
 return {H,dx,bottom:207+H/2,top:207-H/2,X:590+(2*phase-1)*dx,Y:207-H/2+Math.abs(2*phase-1)*H,w:112*ratio}
}

const pane=(x,w)=>R(x,29,w,367,22,'#ffffff96','#cbdff2',1.2)
const mirrors=(x,top,bottom,w,ghost=false)=>{
 const mirror=up=>G(0,up?top:bottom,
  R(-w/2,up?-16:0,w,16,5,silver,'#728ca4')+
  R(-w/2,up?-4:0,w,4,2,grad('body'))+
  [-1,1].map(d=>screw(d*(w/2-8),up?-10:10,3.4)).join(''))
 return G(x,0,mirror(true)+mirror(false),'',ghost?'opacity=".2"':'')
}
const heading=(x,title,c)=>C(x,61,5,c)+T(x+14,68,title,20,ink,620,'start')
function background(s,v){
 if(v==='长度收缩')return lengths(s)
 const {dx,top,bottom,w}=frame(s)
 const {distance}=lightClock(s)
 let out=pane(29,267)+pane(311,558)+
  heading(55,'飞船系 · 光钟静止',blue)+heading(340,s.beta?'地面系 · 光钟运动':'地面系 · 光钟静止',aqua)+
  T(841,67,'v = '+F(s.beta,2)+' c',19,aqua,640,'end')+
  L(72,top,72,bottom,sub,1.4)+L(65,top,79,top,sub,1.4)+L(65,bottom,79,bottom,sub,1.4)+
  R(49,191,46,31,8,'#f7fbff')+T(72,213,'d',19,sub,620)+
  mirrors(173,top,bottom,112)+
  T(163,333,'飞船系用时 Δτ',17,sub)+T(590,333,'地面系用时 Δt',17,sub)+
  T(450,426,'两镜间距 d = '+F(distance,3)+' m　·　两图按光信号经过的事件逐一对照',17,sub)
 if(s.trace){
  out+=L(173,top,173,bottom,'#a2c4e8',2,dash)+
   P('M'+(590-dx)+' '+bottom+'L590 '+top+'L'+(590+dx)+' '+bottom,'none','#80bdc7',2.2,dash)
  if(dx>32)out+=mirrors(590-dx,top,bottom,w,true)+mirrors(590+dx,top,bottom,w,true)
 }
 if(s.beta>0)out+=vector(662,92,688+s.beta*130,92,aqua,2.5)
 return out
}

function light(x,y){
 return G(x,y,C(0,0,19,'#ffb43120')+C(0,0,12,'#ffb43168')+C(0,0,7,'#ff9d15','white',2)+C(-1,-1,3.4,'#fff4bb'))
}
function pulse(s,v){
 const {phase,properTime,groundTime}=lightClock(s)
 if(v==='长度收缩')return T(798,105,'对应时间  '+F(properTime,2)+' ns',17,blue,600,'end')+
   T(798,235,'对应时间  '+F(groundTime,2)+' ns',17,aqua,600,'end')
 const {dx,top,bottom,X,Y,w}=frame(s)
 const half=phase>.5
 let svg=''
 if(s.trace){
  svg+=L(173,bottom,173,half?top:Y,blue,3.5)
  if(half)svg+=L(173,top,173,Y,red,3.5)
  svg+=L(590-dx,bottom,half?590:X,half?top:Y,aqua,3.5)
  if(half)svg+=L(590,top,X,Y,red,3.5)
 }
 return svg+mirrors(X,top,bottom,w)+light(173,Y)+
  G(0,0,light(X,Y)+C(X,Y,24,'transparent'),'',dx>=18?drag('event'):'')+
  T(163,371,F(properTime,2)+' ns',26,blue,660)+T(590,371,F(groundTime,2)+' ns',26,aqua,660)
}

function lengths(s){
 const z=lightClock(s),start=163
 const rod=(y,w,c,lab)=>{
  const end=start+w
  return T(77,y+6,lab,19,ink,600)+
   R(start,y-16,w,32,7,c)+R(start+3,y-13,w-6,5,2,'#ffffff63')+
   R(start-2,y-20,8,40,3,metal)+R(end-6,y-20,8,40,3,metal)+
   L(start,y+21,start,y+38,sub,1.5)+L(end,y+21,end,y+38,sub,1.5)+L(start,y+36,end,y+36,sub,1.5)+
   tag((start+end)/2,y+36,118,F(w/64,2)+' m',c)
 }
 return pane(29,840)+heading(58,'同一根标尺 · 沿运动方向测量',blue)+
  T(834,67,'L / L₀ = '+F(z.ratio,3),20,aqua,630,'end')+
  repeat(11,i=>L(start+64*i,100,start+64*i,333,'#cdddeb',1,dash)+T(start+64*i,358,i,16,sub))+
  T(834,358,'m',17,sub)+
  rod(137,640,blue,'飞船系')+rod(267,z.length*64,aqua,'地面系')+
  (s.beta?vector(163,220,189+s.beta*132,220,aqua,2.5)+T(203+s.beta*132,226,'v = '+F(s.beta,2)+' c',17,aqua,600,'start'):'')+
  T(450,425,'分别在各自参考系内同时标出两端位置，左端对齐以便比较',17,sub)
}
const clock={
 ...ids('A02','B2.7.5','相对论与光钟','MoveHorizontal'),
 question:'两个参考系中的光速都相同，为什么一次往返的用时却不同？',
 steps:['先将速度设为零，观察光信号从下镜出发、经上镜反射再返回的过程。','把速度设为 0.60c，比较两个参考系中的光路长度和一次往返的用时。','切换到长度收缩，在同一参考系内同时测量标尺两端的位置。'],
 principle:'在光钟静止的飞船系，发射与返回发生在同一地点，间隔为固有时间 Δτ = 2d/c。地面系测得斜向光路更长，光速仍为 c，所以 Δt = γΔτ，其中 γ = 1/√(1 − v²/c²)。沿运动方向的标尺长度 L = L₀/γ，垂直运动方向的镜距 d 不变。两幅光路图按同一比例缩放，按光信号经过的事件对照。忽略加速和引力。',
 initial:{beta:.6,proper:8,t:0,play:false,trace:true},
 examples:[['相对静止',{beta:0,t:100}],['往返 8 ns 与 10 ns',{t:100}],['镜面反射瞬间',{beta:.8,t:50}],['接近光速',{beta:.96,t:100}]],
 views:['光钟对照','长度收缩'],
 controls:s=>[replay(s,100,'演示一次往返'),range('beta','相对速度',0,.96,.01,'c',2),range('proper','固有周期',2,20,1,'ns'),range('t','往返进度',0,100,1,'%',0,s.play),toggle('trace','显示光路')],
 normalize(s,p){
  const reset=('beta' in p||'proper' in p)&&!('t' in p)
  return {...s,t:clamp(s.t,0,100),play:reset?false:s.play}
 },
 readouts(s){
  const z=lightClock(s)
  return [['相对速度',F(s.beta,2)+' c'],['飞船系周期',s.proper+' ns'],['地面系周期',F(s.proper*z.gamma,2)+' ns'],['时间比 γ',F(z.gamma,3)],['长度比',F(z.ratio,3)]]
 },
 hint:(s,v)=>v==='长度收缩'?'标尺的原长为 10 m，运动方向与标尺平行':frame(s).dx>=18?'左右拖动地面系的光点，比较同一次反射在两系中的时刻':'两图按同一光信号的进度对照，读数栏给出完整周期',
 mount:scene(background,{
  overlay:pulse,end:()=>100,speed:s=>25/lightClock(s).gamma,
  move:(key,s,x,y,start,dx)=>{
   const span=frame(start).dx
   if(key!=='event'||span<18)return
   const t=clamp(Math.round(start.t+50*dx/span),0,100)
   return {t:Math.abs(t-50)<=1?50:t,play:false}
  }
 })
}
export default [clock]
