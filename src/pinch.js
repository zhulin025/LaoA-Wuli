// Keep existing one-finger object drags and stop them when a pinch begins.
export function enablePinch(surface,stopDrag,zoomBy){
  const points=new Map()
  let gap=0
  function distance(){
    const [a,b]=points.values()
    return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
  }
  surface.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch')return
    if(points.size>=2){e.stopImmediatePropagation();return}
    points.set(e.pointerId,e)
    if(points.size===2){
      stopDrag()
      gap=distance()
      surface.setPointerCapture(e.pointerId)
      e.stopImmediatePropagation()
    }
  },true)
  surface.addEventListener('pointermove',e=>{
    if(!points.has(e.pointerId))return
    points.set(e.pointerId,e)
    if(points.size!==2)return
    const next=distance()
    zoomBy(next/gap)
    gap=next
    e.stopImmediatePropagation()
  },true)
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    surface.addEventListener(event,e=>points.delete(e.pointerId),true)
  }
}
