import { makeBench } from './circuit-stage.js'
import { createCircuitScene } from './circuit-3d.js'

import {calculate, isPair, isUnknown, resistance, unknowns, ranges, wiringOptions} from './circuit-model.js'
export {calculate} from './circuit-model.js'

const isOhm = s => s.kind === 'ohm'
const current = i => i.toFixed(3).replace(/(\.\d\d)0$/, '$1') + ' A'
const voltage = v => v.toFixed(2) + ' V'
const pointNames = { total:'总量', first:'R₁', second:'R₂' }
const names = { series:'串联', parallel:'并联' }

const choice = (key,label,options) => ({ type:'select',key,label,options })
const pickR = (key,label,max=30) => choice(key,label,[5,10,15,20,25,30].filter(x=>x<=max).map(x => [x,resistance(x)]))
const slider = {type:'range',key:'slider',min:0,max:50,step:1,label:'滑动变阻器',unit:'Ω'}
const switchControl = {type:'toggle',key:'on',label:'闭合开关'}
function controls(s) {
  const cs=[]
  if (isPair(s)) {
    cs.push(choice('network','连接方式',Object.entries(names)),choice('point','测量位置',Object.entries(pointNames)),
      pickR('r1','电阻 R₁'),pickR('r2','电阻 R₂'))
  } else {
    if (isOhm(s)) {
      cs.push(choice('mode','探究条件',[['fixedR','保持电阻不变'],['fixedU','保持电压 2 V']]), pickR('r','待测电阻',s.mode==='fixedU'?25:30))
    } else if (isUnknown(s)) {
      cs.push(choice('sample','待测元件',Object.entries(unknowns)), {type:'toggle',key:'reveal',label:'显示计算结果'})
    } else {
      const m = s.kind === 'amp' ? 'A':'V', label=m==='A'?'电流表':'电压表'
      cs.push(choice(m.toLowerCase()+'Wire',label+'接法',wiringOptions(m)),
        choice(m.toLowerCase()+'Max',label+'量程',ranges(m).map(a=>[a,a+' '+m])))
    }
    cs.push(slider)
  }
  const {issue,fault}=calculate(s)
  cs.push({...switchControl,disabled:!!issue})
  if (issue) {
    const k=fault.toLowerCase()
    cs.push({type:'button',label:s[k+'Wire']==='ok'?'换用大量程':'修正'+(fault==='A'?'电流表':'电压表')+'接线',
      action(s,set){set(s[k+'Wire']==='ok'?{[k+'Max']:ranges(fault)[1]}:{[k+'Wire']:'ok'})}})
  } else if (!isPair(s)) {
    cs.push({type:'button',label:isOhm(s)&&s.mode==='fixedU'?'调回 2 V':'滑阻调至最大',action(s,set){
      if (s.mode==='fixedU' && isOhm(s)) set({slider:2*s.r})
      else set({slider:50})
    }})
  }
  return cs
}
function normalize(s,patch) {
  if (s.mode==='fixedU' && s.r>25) s.r=25
  if (['sample','aWire','vWire','vMax','aMax'].some(k=>k in patch) && !('on' in patch)) s.on=false
  if (calculate(s).issue) s.on=false
  return s
}
const held = (s,d) => s.mode==='fixedR' || Math.abs(d.U-2)<1e-6
function readouts(s){
  const d=calculate(s)
  const iv=[['电流 I',d.on?current(d.I):'—'],['电压 U',d.on?voltage(d.U):'—']]
  const sr=['滑阻',resistance(s.slider)]
  if (isPair(s)) return [['电路',names[s.network]],['R₁ / R₂',s.r1+' / '+s.r2+' Ω'],['测量位置',pointNames[s.point]], ...iv]
  if (isUnknown(s)) return [['元件',unknowns[s.sample]],sr,...iv,['U / I',d.on?(s.reveal?resistance(d.R):'待计算'):'—']]
  if (isOhm(s)) return [['待测电阻',resistance(s.r)],sr,...iv,['条件',!d.on?'已断开':s.mode==='fixedR'?'定阻':held(s,d)?'定压':'电压偏离']]
  const amp=s.kind==='amp'
  return [['量程',amp?s.aMax+' A':s.vMax+' V'],['每小格',amp?current(s.aMax/30):voltage(s.vMax/30)],sr,
    amp?iv[0]:iv[1],amp?['换算',d.on?Number((1000*d.I).toFixed(1))+' mA':'—']:['被测电阻',resistance(s.r)]]
}
function hint(s,view){
  const d=calculate(s)
  if (d.issue) return d.issue
  if (!d.on) return !isPair(s)&&s.slider!==50 ? '合闸前建议把滑阻调至最大，保护电路' : '接线和量程已检查，点击开关合闸'
  if (view==='关系图') return '实心点表示记录，空心圆表示当前状态'
  if (isPair(s)) return '切换测量位置，对照总量和 R₁、R₂ 的读数'
  if (isUnknown(s)) return '拖动滑片，记录同一时刻的两个示数'
  if (isOhm(s)&&s.mode==='fixedU') return held(s,d)?'已保持 2 V，记录后换电阻再调压':'暂未保持 2 V，记录后会标为偏离'
  return '拖动滑片调节电流，点表盘可放大读数'
}

const common = {
  lab:'T03',views:['实物接线','电路图'],controls,normalize,readouts,hint,
  block(s){return calculate(s).issue || (!s.on?'先闭合开关再记录':'')},
  mount:makeBench,
}
const initial={r:10,slider:20,aWire:'ok',vWire:'ok',aMax:0.6,vMax:3,on:true}
const has3D=typeof WebGL2RenderingContext!=='undefined'
function mountOhm(el,set,get) {
  if(!has3D)return makeBench(el,set,get)
  let scene
  try {scene=createCircuitScene(el,set,get)}
  catch {return {...makeBench(el,set,get),fallback:true}}
  const host=document.createElement('div')
  host.style.cssText='position:absolute;inset:0'
  el.appendChild(host)
  const flat=makeBench(host,set,get)
  return {
    camera:scene.camera,
    update(s,view,context){
      const is3D=view==='三维实物'
      host.hidden=is3D
      scene.update(s,is3D)
      if(!is3D)flat.update(s,view,context)
    },
    reset(){scene.reset();flat.reset()},
    destroy(){scene.destroy();flat.destroy();host.remove()}
  }
}
const tasks=[
  {id:'4.2.12',lesson:'P17.1',title:'电流与电压、电阻的关系',
    question:'把 10 Ω 换成 20 Ω，电阻两端还能保持 2 V 吗？',
    views:[...(has3D?['三维实物']:[]),...common.views,'关系图'],mount:mountOhm,initial:{...initial,kind:'ohm',mode:'fixedR'},
    steps:['固定 10 Ω，将滑阻调到 50、20、10 Ω，分别记录两表示数。','选择保持电压 2 V，先把滑阻调回 20 Ω，再换上 20 Ω 电阻，观察电压。','分别使用 5、10、20 Ω，每次都重新调至 2 V 再记录。在关系图比较各组数据。'],
    principle:'对温度不变的定值电阻，I = U/R。定阻时电流与电压成正比。定压时电流与电阻成反比。换电阻后分压会改变，应重新调节滑片。接线与换挡会自动断电，更换定值电阻时模拟断电后自动恢复。'},
  {id:'4.1.7',lesson:'P15.4',title:'用电流表测电流',
    question:'同一根指针指向相同刻度，换了量程，示数会相同吗？',
    initial:{...initial,kind:'amp',on:false,aMax:3,aWire:'none',vMax:15,slider:50},
    steps:['先选择电流表接法，使用 3 A 量程试测，闭合开关。','点击表盘放大，读出示数并记录。换到 0.6 A 量程后再次合闸。','缓慢减小滑阻，比较相同电流在不同量程上的偏转角度。'],
    principle:'电流表应串联，电流从正接线柱流入。表盘有 30 小格，大量程每格 0.1 A，小量程每格 0.02 A。同一个电流用较小的适当量程更容易分辨。'},
  {id:'4.1.8',lesson:'P16.1',title:'用电压表测电压',
    question:'电源电压固定，怎样改变定值电阻两端的电压？',
    initial:{...initial,kind:'volt',on:false,vWire:'none',vMax:15,aMax:3,slider:50},
    steps:['选择电压表接法，从 15 V 量程开始，闭合开关。','点击表盘放大，读出示数，再换到 3 V 量程并合闸。','分别在 50、20、10 Ω 的滑阻位置记录电压，对照滑阻与电压的变化。'],
    principle:'电压表并联在被测元件两端。电源为 6 V，串联滑阻增大时，定值电阻分得的电压减小。15 V 和 3 V 量程每小格分别为 0.5 V 和 0.1 V。'},
  {id:'4.1.9',lesson:'P17.3',title:'伏安法测电阻',
    question:'小灯泡在不同亮度下的电阻，适合直接求平均吗？',
    views:[...common.views,'关系图'],initial:{...initial,kind:'unknown',sample:'a',reveal:false,slider:32,vMax:15},
    steps:['用两块表同时测量电阻甲的电压和电流，改变滑阻，记录三组读数。','分别计算 U/I，打开计算结果核对。更换元件后需要重新合闸。','换成小灯泡再次记录，比较其电阻与电流的关系。'],
    principle:'在同一工作点，R = U/I。定值电阻可重复测量取平均。小灯泡的灯丝随发热升温，电阻随之改变，应分别记录。这里按示意特性 U = 6I + 24I² 模拟灯泡的稳态响应。'},
  {id:'4.2.11',lesson:'P15.5',title:'串并联电路的电流和电压',
    question:'两个不同的电阻，在串联和并联时分别有哪些量相同？',
    initial:{...initial,kind:'pair',network:'series',point:'total',r1:10,r2:20,aMax:3,vMax:15},
    steps:['串联两只电阻，按总量、R₁、R₂ 的顺序读两只表并记录。','切换成并联，重复测量三个位置。点电路图核对电表所在支路。','改变其中一个电阻，检验得到的规律是否仍然成立。'],
    principle:'串联电路各处电流相等，各段电压之和等于总电压。并联电路各支路电压相等，支路电流之和等于干路电流。采用理想电表和 6 V 电源，切换位置时模拟自动断开并重新接入。'}
]
export default tasks.map(t=>{
 const task={...common,...t}
 if(has3D&&['amp','volt','unknown'].includes(task.initial.kind)){
   task.views=['三维实物',...task.views]
   task.mount=mountOhm
 }
 return task
})
