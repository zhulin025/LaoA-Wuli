// Sign convention: u and f are positive. A virtual image has negative v.
export function imageFor({u,f,d}) {
  const infinite=Math.abs(u-f)<1e-7
  const v=infinite?Infinity:f*u/(u-f)
  const virtual=u<f&&!infinite
  const outside=!virtual&&!infinite&&v>30.00001
  const focused=!virtual&&!infinite&&!outside&&Math.abs(d-v)<=0.051
  const m=infinite?null:-v/u
  const size=Math.abs(u-2*f)<1e-7?'等大':u>2*f?'缩小':'放大'
  const kind=infinite?'无有限像':virtual?'正立、放大的虚像':'倒立、'+size+'的实像'
  const status=infinite?'出射光平行，光屏无法接收':virtual?'从透镜右侧朝蜡烛观察虚像':outside?'实像在导轨范围外':focused?'光屏已对焦':d<v?'光屏向右移可对焦':'光屏向左移可对焦'
  return {v,m,focused,infinite,virtual,outside,kind,status,size}
}
export const roundTo=(n,p=1)=>Number(n.toFixed(p))
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
