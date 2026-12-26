import { makeBench } from './buoyancy-bench.js'
import {enablePinch} from './pinch.js'

const liquids = {
  water: { name: '水', density: 1, color: '#159be1' },
  salt: { name: '盐水', density: 1.2, color: '#12aeae' },
  oil: { name: '油', density: 0.8, color: '#df9220' }
}
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const fixed = (v, digits = 2) => Number(v.toFixed(8)).toFixed(digits)

// 课堂模型采用 cm、g、N，g 取 10 N/kg。圆柱高 5 cm，截面积 20 cm²。
// 杯底设透水托网，触底时液体仍接触圆柱底面。每个状态都从满杯重新平衡。
export function equilibrium({ fluid, depth, mass }) {
  const liquid = liquids[fluid], rho = liquid.density
  const weight = mass / 100
  const full = rho * 100
  const actual = mass < full ? Math.min(depth, mass / (20 * rho)) : depth
  const volume = clamp(20 * actual, 0, 100)
  const displaced = rho * volume
  const lift = displaced / 100
  const extra = Math.max(0, weight - lift)
  const support = actual >= 9 ? extra : 0
  const tension = extra - support
  const slack = actual < depth
  const status = slack ? '自由漂浮' : support > 0 ? '接触托网' :
    actual <= 0 ? '空气中' : actual < 5 ? '部分浸入' : '完全浸没'
  return { liquid, actual, weight, volume, displaced, lift, support, tension, slack, status }
}

const task = {
  id: '4.2.4', lab: 'T02', title: '探究浮力的大小', lesson: 'P10.1',
  question: '圆柱完全浸没后继续下放，测力计的示数还会减小吗？',
  steps: [
    '先用 300 g 圆柱，在空气中读出重力。取 g = 10 N/kg。',
    '缓慢下放到 2.5 cm、5 cm、7 cm，比较排液体积和测力计示数。',
    '保持完全浸没，分别换用盐水和油，比较浮力。',
    '切换到受力剖面，把拉力的减少量和排开液体的重力作对照。'
  ],
  principle: '圆柱高 5 cm，体积 100 cm³。浮力 F浮 = ρ液 g V排。在同一种均匀液体中，完全浸没后排液体积不再改变。忽略绳重与空气浮力，静止悬挂时 F浮 = G − F示。轻质物体漂浮时拉力为零，触底时还要计入托网的支持力。每次调节都模拟从装满的溢水杯重新测量，收集杯已去皮。',
  initial: { depth: 2.5, fluid: 'water', mass: 300, magnify: true },
  views: ['三维实物', '受力剖面'],
  controls: () => [
    { type: 'range', key: 'depth', label: '下放深度', min: -2.5, max: 9, step: 0.1, digits: 1, unit: 'cm' },
    { type: 'select', key: 'fluid', label: '液体', options: Object.entries(liquids).map(([key, f]) => [key, f.name + ' ' + f.density.toFixed(1) + ' g/cm³']) },
    { type: 'range', key: 'mass', label: '圆柱质量', min: 50, max: 450, step: 10, unit: 'g', digits: 0 },
    { type: 'toggle', key: 'magnify', label: '放大刻度' }
  ],
  normalize(s) {
    return { ...s, depth: clamp(Math.round(s.depth * 10) / 10, -2.5, 9), mass: clamp(s.mass, 50, 450) }
  },
  readouts(s) {
    const p = equilibrium(s)
    return [['液体 / 质量', p.liquid.name + ' · ' + s.mass + ' g'], ['底面深度', fixed(p.actual, 2) + ' cm'], ['排液体积', fixed(p.volume, 1) + ' cm³'], ['测力计', fixed(p.tension) + ' N'], ['浮力', fixed(p.lift) + ' N']]
  },
  hint(s) {
    const p = equilibrium(s)
    if (p.slack) return '绳已松弛，浮力与重力平衡，继续下放也不会再下沉'
    if (p.support > 0) return '底部托网承受部分重力，此时不能直接用称重法'
    if (s.depth <= 0) return '负值表示底面高于液面。记下空气中的示数，再下放圆柱'
    if (s.depth >= 5) return '圆柱已完全浸没，试试保持深度不变，换一种液体'
    return '上下拖动圆柱或测力计，每次调节都从满杯重新测量'
  },
  mount(el, set, get) {
    const root = document.createElement('div')
    root.style.cssText = 'position:absolute;inset:0;overflow:hidden;outline-offset:-3px;touch-action:none;user-select:none;cursor:grab;'
    root.tabIndex = 0
    root.role = 'group'
    root.setAttribute('aria-label', '浮力实验台，上下方向键调节深度，左右方向键旋转')
    const board = document.createElement('canvas')
    board.style.cssText = 'width:100%;height:100%;display:block;'
    const overlay = document.createElementNS('http://www.w3.org/2000/svg','svg')
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:hidden;font-variant-numeric:tabular-nums'
    root.append(board, overlay)
    el.append(root)
    let bench, state, cut, drag, pixelsPerCm = 10, width, height, dead = false, hidden = false
    try {
      const gl = board.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true })
      if (gl) bench = makeBench(board, gl)
    } catch (err) { console.warn('切换到浮力图示', err) }
    board.onwebglcontextlost = e => { e.preventDefault(); bench?.dispose(); bench = undefined; draw() }
    function draw() {
      if (dead || !state) return
      width = root.clientWidth
      height = root.clientHeight
      if (!width || !height) return
      const p = equilibrium(state)
      const is3D = !cut && !!bench
      board.hidden = !is3D
      board.style.display = is3D ? 'block' : 'none'
      if (is3D) {
        const { anchor, px } = bench.draw(width, height, state, p)
        pixelsPerCm = px
        overlay.setAttribute('viewBox', '0 0 ' + width + ' ' + height)
        overlay.innerHTML = state.magnify ? magnifier(width, height, p, anchor) : ''
      } else {
        overlay.setAttribute('viewBox', '0 0 800 430')
        pixelsPerCm = Math.min(width/800, height/430) * 14
        overlay.innerHTML = diagram(state, p, cut, hidden)
      }
    }
    const resize = new ResizeObserver(draw)
    if(bench)enablePinch(root,()=>{drag=null},k=>{if(!cut){bench?.camera(k);draw()}})
    resize.observe(root)
    const position = e => {
      const bounds = root.getBoundingClientRect()
      return [e.clientX - bounds.left, e.clientY - bounds.top]
    }
    const isObject = e => !bench || cut || bench.hit(...position(e))
    root.onpointerdown = e => {
      if (drag || e.button !== 0) return
      root.setPointerCapture(e.pointerId)
      root.style.cursor = 'grabbing'
      drag = { id:e.pointerId, x:e.clientX, y:e.clientY, depth:get().depth, vertical:isObject(e) }
    }
    root.onpointermove = e => {
      if (!drag) {
        if (e.pointerType !== 'touch') root.style.cursor = isObject(e) ? 'ns-resize' : 'grab'
        return
      }
      if (drag.id !== e.pointerId) return
      if (drag.vertical) {
        const depth = clamp(Math.round((drag.depth + (e.clientY - drag.y)/pixelsPerCm) * 10) / 10, -2.5, 9)
        if (depth !== get().depth) set({depth})
      } else {
        bench?.rotate((e.clientX - drag.x)*0.008, (e.clientY - drag.y)*0.005)
        drag.x = e.clientX
        drag.y = e.clientY
        draw()
      }
    }
    root.onlostpointercapture = e => {
      if (drag?.id === e.pointerId) { drag = null; root.style.cursor = 'grab' }
    }
    root.onkeydown = e => {
      const key = e.key
      if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key)) return
      e.preventDefault()
      e.stopPropagation()
      if (key === 'ArrowUp' || key === 'ArrowDown') set({ depth: get().depth + (key==='ArrowUp' ? -.1:.1) })
      else { bench?.rotate(key==='ArrowLeft' ? -.1:.1, 0); draw() }
    }
    return {
      get fallback(){return !bench},
      update(s, view, options = {}) { state = s; hidden = !!options.hidden; cut = view === task.views[1]; draw() },
      camera: bench ? action => { bench?.camera(action); draw() } : undefined,
      reset() { bench?.reset(); draw() },
      destroy() { dead = true; resize.disconnect(); board.onwebglcontextlost = null; bench?.dispose(); root.remove() }
    }
  }
}
export default [task]

// A separate, legible copy of the physical dynamometer scale. The reading is
// left for the student to interpret. The pointer is interpolated continuously.
const ink='#253f57', dim='#5a7287', rule='#8fa7ba', coral='#e95232'
const rect=(x,y,w,h,r,fill,stroke='none',opacity=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" opacity="${opacity}"/>`
const line=(x,y,X,Y,stroke=rule,width=1,dash='')=>`<path d="M${x} ${y} L${X} ${Y}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash}"/>`
const text=(x,y,t,size=15,color=ink,anchor='middle',weight=500)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}" font-weight="${weight}">${t}</text>`
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')

function magnifier(w,h,p,a) {
  const factor=Math.min(1.25,h/410,w/760)
  const width=Math.max(128,248*factor)
  const scale=width/248
  const x=Math.min(w-width-8,Math.max(a.x+26,w*.63))
  const y=Math.max(h*.06,Math.min(a.y-39*scale,h*.35))
  if (x<a.x+9 || h<160) return ''
  const pointer=18+p.tension*42.4
  return line(a.x,a.y,x,y+50*scale,'#7994a9',1,'3 3')
    +`<circle cx="${a.x}" cy="${a.y}" r="2.7" fill="${coral}" stroke="white"/>
    <g transform="translate(${x} ${y}) scale(${scale})">
      ${rect(0,2,248,84,14,'#436488','none',.06)}
      ${rect(0,0,248,84,14,'white','#cad9e6',.94)}
      ${text(16,23,'弹簧测力计',14,dim,'start',550)}
      ${text(231,23,'N',14,dim,'end',600)}
      ${seq(51,i=>{
        const X=18+4.24*i
        return line(X,52,X,i%10===0?35:i%5===0?39:44,i%10===0?ink:rule,i%10===0?1.6:1)+
          (i%10===0?text(X,72,i/10,14):'')
      })}
      ${line(18,52,230,52)}
      ${line(pointer,33,pointer,54,coral,2)}
      <path d="M${pointer-5} 31 h10 l-5 9Z" fill="${coral}"/>
    </g>`
}
function arrow(x,y,value,color) {
  if(Math.abs(value)<1e-7)return ''
  const sign=Math.sign(value), end=y-value*25
  return line(x,y,x,end,color,3.6)+`<path d="M${x} ${end} l-6 ${10*sign} h12 Z" fill="${color}"/>`
}
function diagram(s,p,cut,hidden) {
  const fill=p.liquid.color, floor=378, surface=252
  const bottom=surface+p.actual*14
  const h=70, top=bottom-h, mid=bottom-35
  // The elevation view uses a compressed upper mounting assembly to keep the
  // cylinder's descent and the displacement volume on the same scale.
  const topGauge=18+(s.depth+2.5)*8
  const body=stageGauge(topGauge,p)
  const plate=rect(148,383,444,13,6,'#7995ae')+rect(153,382,434,6,3,'#c9d9e5')
  const tank=rect(187,228,235,151,6,'#dcecf6','#7294aa',.82)
  const fluid=rect(189,252,231,126,5,fill,'none',.21)+line(187,252,421,252,fill,2)
  const beaker=rect(455,301,92,60,3,'white','#839bad',.85)
    +rect(457,360-p.volume*.51,88,p.volume*.51,2,fill,'none',.5)
    +rect(448,361,106,21,5,'#30465d')
    +text(501,377,fixed(p.displaced,1)+' g',15,'#ceffff')
    +`<path d="M422 250 H460 L493 271 V290" stroke="#7999ad" stroke-width="8" fill="none" stroke-linejoin="round"/>`
  const hook=topGauge+106
  const cable=p.slack?`<path d="M300 ${hook} q-72 32 0 ${top-hook}" stroke="${ink}" fill="none" stroke-width="2"/>`:line(300,hook,300,top,ink,2)
  const cylinder=rect(265,top,70,h,4,'#f4b75a','#ba7836')+
    rect(267,top+2,11,h-4,3,'#ffe7b8','none',.65)+
    rect(322,top+2,10,h-4,3,'#ab6329','none',.32)
  const up=p.support>0?p.support:p.tension
  const len=Math.min(1,(416-mid)/(p.weight*25))
  const forces=cut? arrow(300,mid,-p.weight*len,coral)+arrow(318,mid,p.lift*len,'#167dcb')+arrow(282,mid,up*len,'#159880'):''
  const summary=rect(561,60,221,267,17,'white','#ccdbe6',.9)
    +text(580,95,cut?'静止时的受力':'溢水杯',20,ink,'start',650)
    +[[cut?'重力':'圆柱重',p.weight,coral],[cut?'浮力':'排液重',p.lift,'#167dcb'],[p.support?'支持力':'绳的拉力',up,'#117966']].map(([k,v,c],i)=>
      text(580,140+36*i,k,18,c,'start')+text(766,140+36*i,hidden?'? N':fixed(v)+' N',19,c,'end',600)).join('')
    +line(580,233,766,233,'#c3d6e5')+text(580,266,p.status,18,dim,'start')
    +text(580,299,hidden?'各个力有什么关系？':p.support?'浮力 + 支持力 = 重力':p.slack?'浮力 = 重力':'浮力 + 拉力 = 重力',17,ink,'start')
  return plate+tank+beaker+rect(140,9,11,374,4,'#6f849b')+
    line(146,topGauge+1,300,topGauge+1,ink,8)+body+cable+cylinder+fluid+
    seq(5,i=>line(191,252+i*28,205,252+i*28,ink,1.5)+text(220,258+i*28,i*2,15,ink))+
    text(210,244,'cm',15,dim)+line(187,378,422,378,ink,2,'4 3')+
    text(116,259,'液面',17,dim,'end')+line(122,252,183,252,rule,1,'3 2')+
    text(116,380,'托网',17,dim,'end')+line(122,374,184,374,rule,1,'3 2')+
    summary+forces+(s.magnify?magnifier(530,430,p,{x:336,y:topGauge+17+p.tension*15}):'')
}
function stageGauge(y,p) {
  const mark=y+17+p.tension*15
  return rect(267,y+3,66,100,10,'#fdfefe','#6a849e')+
    seq(6,i=>line(307,y+17+i*15,318,y+17+i*15,ink,1.2)+text(324,y+21+i*15,i,11,ink))+
    seq(14,i=>line(i%2?298:275,y+13+(mark-y-13)*i/14,i%2?275:298,y+13+(mark-y-13)*(i+1)/14,'#526881',1.7))+
    line(275,mark,316,mark,coral,3)+line(298,y+103,300,y+106,ink,2)
}
