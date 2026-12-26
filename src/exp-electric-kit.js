// Shared laboratory hardware. Displayed readings are never taken from scene distances.
export const {PI:pi,sin,cos,sqrt,abs}=Math
export const tau=2*pi
export const copper={color:'#de7239',metalness:.77,roughness:.24}
export const bronze={color:'#a44927',metalness:.6,roughness:.35}
export const dark={color:'#1c3851',metalness:.38,roughness:.33}
export const enamel={color:'#eff6fa',metalness:.20,roughness:.34}
export const ice={color:'#76bce5',opacity:.12,roughness:.25}
export const glow={color:'#3aeee1',emissive:'#06bafc',emissiveIntensity:1.55}
export const amber={color:'#fff29a',emissive:'#ff942e',emissiveIntensity:1.48}
export const metal='#8ba3b5'
export const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
export const curve=(n,fn)=>seq(n+1,i=>fn(i/n))
export const limit=(n,a,b)=>Math.min(b,Math.max(a,n))
export const fix=(n,d=2)=>Number(n.toFixed(d))
export const click=fn=>(s,dx,dy,press)=>press?fn(s):null
export function adjust(k,object,key,min,max,step,vertical=false){
 k.hot(object,(s,dx,dy,press)=>{
   const value=s[key]+(press?step:(vertical?dy:dx)*(max-min)/3)
   return {[key]:press&&s[key]>=max?min:fix(limit(min+Math.round((value-min)/step)*step,min,max),6)}
 },vertical?'ns-resize':'ew-resize')
}
export function tag(k,x,y,z,txt,w=1.55,col=dark){
 k.box(x,y,z,w,.35,.043,col,.021)
 k.label(x,y,z+.026,txt,.18,'#f8fcff')
}
export function terminal(k,x,y,z,color){
 k.cyl(x,y,z,.14,.11,k.ink,'z')
 k.cyl(x,y,z+.097,.107,.146,color,'z')
 k.cyl(x,y,z+.177,.067,.026,k.gold,'z')
 k.cyl(x,y,z+.192,.032,.009,k.ink,'z')
}
export function base(k,title,value,width=7.65,d=2.55){
 k.lift('仪器底座','固定装置和面板。模型中的距离、粒子大小和运动速度按观察需要缩放。',[0,-.57,0],()=>{
   const z=d/2
   k.shadow(0,.01,0,width*1.26,d*1.61)
   k.box(0,.38,0,width,.52,d,dark,.08)
   k.box(0,.67,0,width+.05,.094,d+.04,enamel,.037)
   for(const side of [-1,1])for(const f of [-1,1]){
     const x=side*(width/2-.31),v=f*(z-.27)
     k.cyl(x,.074,v,.18,.13,k.ink)
     k.cyl(x,.721,v,.069,.023,k.steel)
     k.box(x,.736,v,.076,.006,.017,k.ink).rotation.y=.52
   }
   for(const side of [-1,1]){
     k.cyl(side*(width/2-.196),.395,z,.067,.028,k.steel,'z')
     k.box(side*(width/2-.196),.395,z+.016,.079,.017,.003,k.ink)
   }
   k.label(-width*.267,.39,z+.012,title,.215,'#f1f9ff')
   k.box(.89,.389,z+.002,2.73,.4,.05,'#081823',.023)
   k.label(.89,.389,z+.032,k.hidden?'—':value,.217,'#69fbdc')
   terminal(k,width/2-1.02,.39,z,k.red);terminal(k,width/2-.61,.39,z,k.ink)
 })
}
export function stand(k,x,z,top){
 k.cyl(x,.81,z,.29,.16,dark)
 k.cyl(x,.92,z,.206,.11,k.steel)
 k.cyl(x,(top+.955)*.5,z,.084,top-.955,k.steel)
 k.cyl(x,top-.11,z,.134,.2,dark)
}
export function helix(k,x,y,z,r,len,n,axis='x',radius=.037){
 const pts=curve(12*n,u=>{
   const a=tau*n*u,f=len*(u-.5),b=r*cos(a),c=r*sin(a)
   return axis==='x'?[x+f,y+b,z+c]:axis==='y'?[x+b,y+f,z+c]:[x+b,y+c,z+f]
 })
 k.tube(pts,radius,copper)
}
export function meter(k,x,y,z,unit,ratio){
 k.cyl(x,y,z,.93,.38,dark,'z')
 k.cyl(x,y,z+.17,.893,.08,k.steel,'z')
 k.cyl(x,y,z+.21,.837,.035,enamel,'z')
 k.ring(x,y,z+.233,.84,.026,metal)
 const xy=(a,d,h)=>[x+sin(a)*d,y-.298+cos(a)*d,z+h]
 for(let j=-10;j<=10;j++){
   const a=j*.088
   k.rod(xy(a,j%5?.91:.804,.242),xy(a,.992,.242),j%5?.009:.014,dark)
 }
 k.plate(x,y,z+.253,1.44,1.29,(c,w,h)=>{
   c.fillStyle='#29435a';c.textAlign='center';c.textBaseline='middle'
   c.font='bold '+w*.125+'px -apple-system,sans-serif'
   c.fillText(unit,w*.5,h*.367)
   c.font='600 '+w*.092+'px -apple-system,sans-serif'
   c.fillText('−',w*.103,h*.478);c.fillText('+',w*.897,h*.478)
 },'bipolar-meter-'+unit)
 k.rod(xy(ratio*.86,-.18,.286),xy(ratio*.86,.945,.286),.02,k.red)
 k.cyl(x,y-.298,z+.292,.079,.061,k.gold,'z')
 k.cyl(x,y,z+.343,.827,.011,ice,'z')
}
export function lamp(k,x,z,lit){
 k.cyl(x,.817,z,.457,.193,enamel)
 k.cyl(x,1.006,z,.311,.21,dark)
 for(let i=0;i<4;i++)k.cyl(x,1.136+.069*i,z,.23,.051,k.gold)
 const m=typeof lit==='number'?lit:lit?1:0
 k.ball(x,1.84,z,.53,m>0?{color:'#ffca68',opacity:.18+.28*m,emissive:'#faa038',emissiveIntensity:m*1.4}:k.glass)
 for(const side of [-1,1])k.rod([x+side*.1,1.34,z],[x+side*.235,1.89,z],.022,k.steel)
 k.tube(curve(55,u=>[x-.235+u*.47,1.89+sin(12*pi*u)*.063,z]),.023,m>0?amber:dark)
}
export function define(models){
 return models.map(m=>({
  icon:'Magnet',height:5.28,span:9.86,center:[0,2.18,0],pitch:14,yaw:-14,
  detail:'拆解装置',detailFrame:{span:11.6,height:7.1,center:[0,2.15,0]},...m
 }))
}
