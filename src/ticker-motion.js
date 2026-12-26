// Coordinates are in model units. Measurements and the time ruler use SI.
export const duration=.8
export const writingX=2.37, writingY=.094, armY=1.06, amplitude=.111
export const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n))
export const smooth=t=>t*t*t*(10+t*(-15+t*6))
export const interval=(t,a,b)=>smooth(clamp((t-a)/(b-a)))
export function transport(kind,hz,s){
 const v0=kind==='slow'?s.v0+duration*(s.a||1):s.v0
 const a=kind==='steady'?0:kind==='slow'?-(s.a||1):s.a||1
 const position=t=>v0*t+.5*a*t*t
 const count=Math.round(duration*hz)
 const marks=Array.from({length:count+1},(_,i)=>position(i/hz))
 return {v0,a,hz,count,marks,position,end:position(duration)}
}
export function stroke(run,t){
 const instant=clamp(t,0,duration),q=instant*run.hz
 // t=0 is the first contact. The tip returns to the carbon on every
 // integer period. No mark can precede its corresponding downstroke.
 const rise=amplitude*(1-Math.cos(2*Math.PI*q))
 return {instant,q,index:Math.floor(q+1e-8),rise,travel:run.position(instant)}
}
// The reed passes through the spool: withdraw the mounting block first,
// slide the coil beyond the reed, then lift and spread the subassemblies.
export function assembly(open){
 const f=(a,b)=>interval(open,a,b)
 const release=f(0,.26),slide=f(.18,.46),lift=f(.453,.73),spread=f(.655,1)
 const magnet=f(.24,.64),pin=f(.13,.62),paper=f(.63,.97),stop=f(.63,.98)
 const x=-3.71*slide+2.66*spread,y=1.41*lift
 return {
   base:[0,0,0],bench:[0,0,0],
   clamp:[-1.68*f(.095,.335),-.26*f(.242,.34),1.08*f(.075,.186)],
   weight:[.71*f(.45,1),1.46*f(.32,.96),-.46*spread],
   posts:[-1.48*f(0,.143),1.43*f(0,.166),2.39*f(.127,.298)],
   holder:[-.13*slide,3.77*lift,-1.67*f(.073,.285)+1.46*spread],
   wrap:[x,y,-.18*lift],coil:[x,y,-.18*lift],core:[x-1.31*spread,y,-.18*lift],
   strip:[0,3.77*lift,-.21*spread],
   magnet:[.66*magnet,2.04*magnet,-1.37*release+.79*spread],
   needle:[.946*f(.25,.86),3.69*f(.01,.78),.37*magnet],
   pin:[2.024*pin,3.05*f(.035,.625),-.75*pin],
   carbon:[1.82*f(.358,.85),1.16*f(.224,.652),1.346*f(.4,.9)],
   guides:[-1.076*stop,.592*f(.394,.61),2.12*stop],
   tape:[.396*paper,.239*f(.566,.715),2.32*paper]
 }
}
