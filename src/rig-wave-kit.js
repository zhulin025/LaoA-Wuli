// Common hardware for the senior wave, optics and thermal benches.
// Positive y is up. Canvas scales are painted in normalised coordinates so
// the same artwork can be reused at any renderer resolution and camera angle.
export const rad=Math.PI/180, tau=Math.PI*2
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export const step=(v,d,a,b)=>+clamp(Math.round(v/d)*d,a,b).toFixed(7)
export const fmt=(v,d=2)=>+v.toFixed(d)
export const slate='#3a5675', white='#eaf1fa', coral='#e95437', cyan='#008e9d', light='#83c2e6'
export const translucent=(color,opacity)=>({color,opacity,metalness:.06,roughness:.18})
export const matte=(color,metalness=.24)=>({color,metalness,roughness:.31})
export const arc=(a,b,n,fn)=>Array.from({length:n+1},(_,i)=>fn(a+(b-a)*i/n))
export function title(c,x,y,t,h,color='#244261',weight=600,align='center'){
 c.font=weight+' '+h+'px -apple-system,BlinkMacSystemFont,"PingFang SC",Arial,sans-serif'
 c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y)
}
export function badge(k,x,y,z,w,h,t,c='#183754',bg='#f2f8fe'){
 return k.plate(x,y,z,w,h,(a,W,H)=>{
  a.fillStyle=bg;a.fillRect(0,0,W,H)
  title(a,W/2,H/2,t,Math.min(.7*H,W/(t.length*.74+.3)),c)
 },'wave.badge.'+t+c+bg+w+h)
}
export function ruler(k,x,y,z,w,h,n,major,value,key,u=''){
 return k.plate(x,y,z,w,h,(c,W,H)=>{
  c.fillStyle='#f7fafd';c.fillRect(0,0,W,H)
  for(let j=0;j<=n;j++){
   const X=W*j/n,big=j%major===0
   c.fillStyle='#38536e'
   c.fillRect(X,0,Math.max(1,W/(big?945:1410)),H*(big?.43:.22))
   if(big)title(c,X,H*.73,value(j),.46*H,'#253952',600,j===0?'left':j===n?'right':'center')
  }
  if(u)title(c,W*(n-major*.48)/n,H*.7,u,H*.35)
 },'wave.scale.'+key)
}
export function foot(k,x,z,w,d,h=.23){
 k.shadow(x,.002,z,1.68*w,1.6*d,.34)
 k.box(x,h*.31,z,w*.91,h*.6,d*.88,k.ink,.05)
 k.box(x,h*.7,z,w,h*.58,d,k.steel,.045)
 for(const a of [-1,1])k.cyl(x+a*w*.35,h,z+d*.28,.041,.033,slate)
}
export function track(k,width=9.55,z=0){
 for(const x of [-1,1])foot(k,x*width*.416,z,.73,1.78,.31)
 k.shadow(0,.006,z,width*1.16,2.25,.25)
 k.box(0,.44,z,width,.3,1.3,k.ink,.07)
 k.box(0,.59,z,width,.1,1.32,k.steel,.033)
 for(const d of [-1,1])k.box(0,.679,z+d*.384,width-.07,.078,.157,slate,.018)
 for(const d of [-1,1])k.box(d*(width/2-.06),.48,z,.116,.48,1.33,k.ink,.036)
}
export function dial(k,x,y,z,r,gauge=false){
 const circle=k.cyl(x,y,z-.15,r,.34,k.steel,'z')
 k.cyl(x,y,z+.045,r*.95,.095,k.ink,'z')
 k.cyl(x,y,z+.101,r*.884,.038,white,'z')
 const front=k.plate(x,y,z+.124,1.74*r,1.74*r,(c,W,H)=>{
  const a=W/2,b=H/2
  const n=gauge?50:60
  c.fillStyle='#f8fcff';c.beginPath();c.arc(a,b,a,0,tau);c.fill()
  for(let i=0;i<(gauge?n+1:n);i++){
   const ang=gauge?rad*(5*i-125):tau*i/n
   const sx=Math.sin(ang),sy=-Math.cos(ang)
   c.lineWidth=i%5?W*.003:W*.008;c.strokeStyle='#395471'
   c.beginPath();c.moveTo(a+a*.96*sx,b+b*.96*sy)
   c.lineTo(a+a*(i%5?.89:.835)*sx,b+b*(i%5?.89:.835)*sy)
   c.stroke()
   if(i%(gauge?10:5)===0)title(c,a+.693*a*sx,b+.693*b*sy,gauge?i*5:i,.081*H)
  }
  title(c,a,b-.315*b,gauge?'kPa':'s',H*.084,'#5a7991')
 },gauge?'wave.manometer':'wave.stopwatch')
 return [circle,front]
}
export function needle(k,x,y,z,r,angle){
 const p=f=>[x+r*f*Math.sin(angle),y+r*f*Math.cos(angle),z]
 k.rod(p(.76),p(-.16),.021,k.red)
 k.cyl(x,y,z+.018,.103,.07,k.ink,'z')
 k.cyl(x,y,z+.067,.068,.03,k.steel,'z')
}
