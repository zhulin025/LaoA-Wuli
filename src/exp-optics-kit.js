// All kit coordinates are in model units. A readout uses the calibration in its own experiment.
export const pi=Math.PI,tau=pi*2,rad=pi/180,{sin,cos,tan,asin,hypot,sqrt}=Math
export const light='#f3f7fc',deep='#163347',sea='#138985',amber='#f5a433',coral='#e04439',az='#1478dc'
export const glow=(color,opacity=1)=>({color,emissive:color,emissiveIntensity:.6,opacity,roughness:.47})
export const round=(n,k=2)=>+n.toFixed(k)
export const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
export function slide(key,k,min,max,step=1,axis='x'){
 return (s,x,y)=>({[key]:round(Math.min(max,Math.max(min,min+step*Math.round((s[key]-min+(axis==='y'?y:x)*k)/step))),6)})
}
export function base(k,x=0,w=8,d=1.92,col=deep,z=0){
 k.shadow(x,0,z,w*1.32,d*1.77,.3)
 for(const a of [-1,1])for(const b of [-1,1])k.cyl(x+a*(w*.5-.29),.075,z+b*(d*.5-.23),.135,.15,k.ink)
 k.box(x,.235,z,w,.23,d,col,.07)
 k.box(x,.36,z,w-.04,.044,d-.05,k.steel,.019)
 for(const a of [-1,1])for(const b of [-1,1])k.cyl(x+a*(w*.5-.19),.386,z+b*(d*.5-.19),.06,.018,k.ink)
}
export function post(k,x,h=2,z=0){
 k.box(x,.461,z,.76,.157,1.12,k.ink,.037)
 k.cyl(x,.613,z,.199,.19,k.steel)
 k.cyl(x,(h+.65)/2,z,.08,h-.65,k.steel)
 k.cyl(x,.652,z+.22,.084,.124,k.blue,'z')
}
export function dial(k,x,y,z,r,color,angle=0){
 k.cyl(x,y,z,r,.21,color,'z')
 k.ring(x,y,z+.06,r,.018,k.steel)
 k.cyl(x,y,z+.113,.75*r,.028,k.ink,'z')
 k.rod([x,y,z+.134],[x+sin(angle)*.68*r,y+cos(angle)*.68*r,z+.134],.019,light)
 for(let i=0;i<20;i++)k.cyl(x+r*cos(tau*i/20),y+r*sin(tau*i/20),z,.018,.119,color,'z')
}
export function panel(k,x,y,z,w,h,key,fn){
 k.box(x,y,z,w+.24,h+.24,.16,k.ink,.066)
 k.box(x,y,z+.074,w+.082,h+.082,.06,k.steel,.029)
 return k.plate(x,y,z+.11,w,h,fn,key)
}
export function stamp(k,x,y,z,w,h,name,col=light,bg=deep){
 return k.plate(x,y,z,w,h,(c,W,H)=>{
   c.fillStyle=bg;c.fillRect(0,0,W,H)
   c.fillStyle=col;c.font='bold '+H*.69+'px sans-serif';c.textAlign='center';c.textBaseline='middle'
   c.fillText(name,W/2,H/2,W*.96)
 },'opt/'+name+col+bg)
}
export function lens(k,x,y,r){
 k.ring(x,y,0,r,.055,k.ink,'x')
 k.ring(x+.046,y,0,r,.023,k.steel,'x')
 const o=k.ball(x,y,0,r,k.glass);o.scale.x=r*.154
 return o
}
export function emitter(k,x,y,col){
 k.cyl(x,y,0,.31,.966,k.ink,'x')
 for(let i=0;i<5;i++)k.cyl(x-.33+i*.08,y,0,.337,.037,k.steel,'x')
 k.cyl(x+.375,y,0,.33,.051,k.blue,'x')
 k.cyl(x+.524,y,0,.253,.13,k.steel,'x')
 return k.cyl(x+.603,y,0,.166,.038,glow(col),'x')
}
export function circle(c,W,H,r=1){
 c.translate(W/2,H/2);c.scale(W/2,H/2)
 c.beginPath();c.arc(0,0,r,0,tau);c.clip()
}
export function curve(c,xy,n=160){
 c.beginPath()
 for(let i=0;i<=n;i++){const p=xy(i/n);if(i)c.lineTo(...p);else c.moveTo(...p)}
 c.stroke()
}
