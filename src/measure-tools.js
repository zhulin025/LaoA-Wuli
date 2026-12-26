export const blue='#1174e9', ink='#23374d', sub='#536e85', red='#ef5a36', aqua='#078e91'
export const clamp=(v,l,h)=>Math.min(h,Math.max(l,v))
export const F=(v,n=1)=>Number(v).toFixed(n)
export const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
export const G=(x,y,svg,transform='',attr='')=>`<g transform="translate(${x} ${y}) ${transform}" ${attr}>${svg}</g>`
export const R=(x,y,w,h,r,c,s='none',u=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="${u}"/>`
export const E=(x,y,rx,ry,c,s='none',u=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${s}" stroke-width="${u}"/>`
export const C=(x,y,r,c,s='none',u=1)=>E(x,y,r,r,c,s,u)
export const T=(x,y,t,size=19,c=ink,w=500,a='middle')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${w}" fill="${c}" text-anchor="${a}">${t}</text>`
export const P=(path,c='none',s='none',w=1,k='')=>`<path d="${path}" fill="${c}" stroke="${s}" stroke-width="${w}" ${k}/>`
export const L=(x,y,X,Y,c=ink,w=1,k='')=>P(`M${x} ${y} L${X} ${Y}`,'none',c,w,k)
export const grad=n=>'url(#ms-'+n+')'
export const metal=grad('metal'), silver=grad('silver'), dark=grad('dark'), base=grad('base')
export const drag=(k,cur='ew-resize')=>`data-drag="${k}" style="cursor:${cur};touch-action:none"`
export const tag=(x,y,w,t,col=blue)=>R(x-w/2,y-18,w,36,18,'#ffffffed','#c6dbed')+T(x,y+6,t,18,col,600)
export const shadow=(x,y,w,h=10)=>E(x,y,w,h,grad('shadow'))
export const screw=(x,y,r=5)=>C(x,y,r,silver,'#5d778a',1)+L(x-r*.6,y+r*.25,x+r*.6,y-r*.25,'#53697c',1.7)
export const range=(key,label,min,max,step,unit,digits=0,disabled=false)=>({type:'range',key,label,min,max,step,unit,digits,disabled})
export const select=(key,label,options,disabled=false)=>({type:'select',key,label,options,disabled})
export const button=(label,fn,disabled=false)=>({type:'button',label,action(s,set){set(fn(s))},disabled})
export const toggle=(key,label)=>({type:'toggle',key,label})
// Capture the exact stop time even when the panel is updating at a lower rate.
const activeClocks=new WeakMap()
export const replay=(s,end,label='开始实验')=>({duration:end,...button(s.play?'暂停':s.t>=end?'重新演示':s.t?'继续':label,s=>{
 const t=s.play?(activeClocks.get(s)?.()??s.t):s.t>=end?0:s.t
 return {t,play:!s.play}
})})
export const stopOn=(s,p,keys)=>!('t' in p)&&keys.some(k=>k in p)?{...s,t:0,play:false}:s
const colors={
  metal:['#667c92','#b3c6d7','#f7fcff','#c4d1dc','#687d92','#33475e'],
  silver:['#738ca2','#f5fbff','#d4dfe6','#b1c2cf','#8fa2b5','#607b93'],
  dark:['#627688','#314860','#233952','#172739','#3e5570'],
  base:['#f1f8ff','#c6d7e6','#90a8bc','#c1d4e0'],
  body:['#98ddff','#389df3','#1c82f3','#1560ca','#124da5'],
  water:['#7ed9ff8a','#4fb7ff84','#2095f5af'],
  glass:['#91bdd98c','#ffffffc4','#faffff47','#bbd5e535','#769cbc54','#ffffffaf','#97b6ce90'],
  red:['#b2321b','#ff9871','#fe562b','#be331f'],
  brass:['#975e24','#dd9947','#ffe8a9','#d4984a','#966027','#c3863b'],
  wood:['#f5cf92','#e7b76f','#c18a47'],
}
const defs='<defs>'+Object.entries(colors).map(([k,cs])=>
  `<linearGradient id="ms-${k}" ${['metal','red','glass','brass'].includes(k)?'':'x1="0" y1="0" x2="0" y2="1"'}>${cs.map((c,i)=>`<stop offset="${i/(cs.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('')+
  '<radialGradient id="ms-shadow"><stop stop-color="#304968" stop-opacity=".29"/><stop offset="1" stop-color="#415472" stop-opacity="0"/></radialGradient></defs>'

/** All motion uses experiment time. The host receives sparse snapshots for readouts. */
export function scene(draw,{end=()=>0,speed=()=>1,move,overlay,box=()=>[0,0,900,440]}={}){
 return (el,set,get)=>{
  el.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible;user-select:none;font-family:-apple-system,BlinkMacSystemFont,PingFang SC,Arial,sans-serif;font-variant-numeric:tabular-nums" stroke-linecap="round" stroke-linejoin="round">'+defs+'<g></g><g></g></svg>'
  const svg=el.firstElementChild, fixed=svg.children[1], dyn=svg.children[2]
  let view,frame=0,baseTime=0,origin=0,prev=0,pointer,dead=false,last=''
  let zoom=1,panX=0,panY=0
  function viewport(){
    const [x,y,w,h]=box(get(),view)
    const dx=w*(1-1/zoom)/2,dy=h*(1-1/zoom)/2
    panX=clamp(panX,-dx,dx)
    panY=clamp(panY,-dy,dy)
    svg.setAttribute('viewBox',[x+dx+panX,y+dy+panY,w/zoom,h/zoom].join(' '))
    svg.style.cursor=zoom>1?'grab':'default'
    svg.style.touchAction=zoom>1?'none':'auto'
    svg.style.overflow='hidden'
  }
  function camera(op){
    if(op==='home'){zoom=1;panX=panY=0}
    else zoom=clamp(zoom*(op==='in'?1.25:.8),1,3)
    viewport()
  }
  let rate=1
  const now=()=>Math.min(end(get()),baseTime+(performance.now()-origin)*speed(get())*rate/1000)
  function setRate(value){
    if(frame){baseTime=now();origin=performance.now()}
    rate=value
  }
  let project=null
  const paint=s=>{if(project)project(s);else if(overlay)dyn.innerHTML=overlay(s,view)}
  function animate(){
    if(dead||!get().play)return
    const t=now()
    if(t>=end(get())){
      set({t:end(get()),play:false})
      return
    }
    if(performance.now()-prev>=145){prev=performance.now();set({t})}
    else paint({...get(),t})
    frame=requestAnimationFrame(animate)
  }
  function update(s,v){
    if(v!==view){ zoom=1;panX=panY=0 }
    view=v
    const state={...s,t:undefined,play:undefined}
    const key=JSON.stringify([state,view])
    if(!project&&(key!==last||!overlay)){
      fixed.innerHTML=draw(s,v)
      last=key
      viewport()
    }
    if(s.play&&!frame){
      origin=prev=performance.now()
      baseTime=s.t
      frame=requestAnimationFrame(animate)
    } else if(!s.play&&frame){
      cancelAnimationFrame(frame);frame=0
    }
    if(s.play)activeClocks.set(s,now)
    paint(s.play?{...s,t:now()}:s)
  }
  const xy=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
  const touches=new Map()
  let pinch
  function pair(){
    const [a,b]=touches.values()
    return {
      clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2,
      distance:Math.max(4,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
    }
  }
  function zoomTo(next,pt,anchor){
    zoom=clamp(next,1,3)
    viewport()
    const after=xy(pt)
    panX+=anchor.x-after.x
    panY+=anchor.y-after.y
    viewport()
  }
  const wheel=e=>{
    if(pointer||pinch||!e.deltaY||zoom===1&&e.deltaY>0&&!e.ctrlKey)return
    e.preventDefault()
    const amount=clamp(e.deltaY*(e.deltaMode?18:1),-120,120)
    zoomTo(zoom*Math.exp(-amount*(e.ctrlKey?.009:.0025)),e,xy(e))
  }
  svg.addEventListener('wheel',wheel,{passive:false})
  svg.ondblclick=e=>{if(!e.target.closest('[data-drag]'))camera('home')}
  const onmove=e=>{
    if(touches.has(e.pointerId))touches.set(e.pointerId,e)
    if(pinch){
      const pt=pair()
      zoomTo(pinch.zoom*pt.distance/pinch.distance,pt,pinch.anchor)
      return
    }
    if(pointer?.id!==e.pointerId)return
    if(!pointer.k){
      const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(pointer.inverse)
      panX=pointer.panX+pointer.pt.x-pt.x
      panY=pointer.panY+pointer.pt.y-pt.y
      viewport()
      return
    }
    const pt=xy(e)
    const patch=move(pointer.k,get(),pt.x,pt.y,pointer.s,pt.x-pointer.pt.x,pt.y-pointer.pt.y,view)
    if(patch)set(patch)
  }
  svg.onpointerdown=e=>{
    if(e.button!==0||touches.size>=2)return
    const k=move&&e.target.closest('[data-drag]')?.dataset.drag
    e.preventDefault()
    touches.set(e.pointerId,e)
    svg.setPointerCapture(e.pointerId)
    if(touches.size===2){
      const center=pair()
      pinch={zoom,distance:center.distance,anchor:xy(center)}
      pointer=null
    }else if(k||zoom>1){
      pointer={id:e.pointerId,pt:xy(e),s:{...get()},k,panX,panY,inverse:svg.getScreenCTM().inverse()}
    }
  }
  svg.onpointermove=onmove
  svg.onpointercancel=svg.onpointerup=svg.onlostpointercapture=e=>{
    if(!touches.delete(e.pointerId))return
    if(pointer?.id===e.pointerId)pointer=null
    if(pinch&&touches.size===1){
      pinch=null
      const other=touches.values().next().value
      pointer={id:other.pointerId,pt:xy(other),panX,panY,inverse:svg.getScreenCTM().inverse()}
    }
  }
  return {setRate,project(fn){project=fn},update,camera,reset:()=>camera('home'),destroy(){dead=true;cancelAnimationFrame(frame);svg.removeEventListener('wheel',wheel);svg.remove()}}
 }
}
export function graph(x,y,w,h,xmax,ymax,xlabel,ylabel,xt=4,yt=4){
 let q=R(x-45,y-43,w+78,h+106,20,'#ffffffa0','#c6d9ea')
 for(let i=0;i<=yt;i++){
   const Y=y+h-i*h/yt
   q+=L(x,Y,x+w,Y,'#d7e3ed')+T(x-10,Y+6,+F(i*ymax/yt),16,sub,500,'end')
 }
 for(let i=0;i<=xt;i++){
   const X=x+i*w/xt
   q+=L(X,y,X,y+h,'#d7e3ed')+T(X,y+h+23,+F(i*xmax/xt,2),16,sub)
 }
 return q+L(x,y-5,x,y+h,sub,1.5)+L(x,y+h,x+w+5,y+h,sub,1.5)+
 T(x-12,y-15,ylabel,17,sub,600,'start')+T(x+w+6,y+h+49,xlabel,17,sub,600,'end')
}
