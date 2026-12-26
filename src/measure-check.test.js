import measure from './measure.js'
import reflection from './reflection.js'
import assert from 'node:assert/strict'
import test from 'node:test'

const tasks=[...measure,...reflection]
const id=k=>tasks.find(t=>t.id===k)
function read(k,p,block=false) {
 const t=id(k)
 const s={...t.initial,...p}
 const next=t.normalize?.(s,p)||s
 if(block)assert(t.block?.(next),k)
 else assert.equal(t.block?.(next)||'','',k)
 return Object.fromEntries(t.readouts(next))
}
test('测量和光学实验的读数与异常判定',()=>{
  assert.equal(read('4.1.4',{left:3}).长度,'4.80 cm')
  assert.equal(read('4.1.4',{mode:'time',t:7.5}).完整周期,'5 次')
  assert.equal(read('4.1.5',{t:1.5}).平均速度,'0.40 m/s')
  assert.equal(read('4.1.5',{part:'last',t:1.5}).路程,'0.30 m')
  assert.equal(read('4.1.3',{t:6}).示数,'48.0 ℃')
  assert.equal(read('4.2.1',{t:100,power:700}).温度,'100.0 ℃')
  assert.equal(read('4.2.1',{t:100,pressure:80,power:420}).温度,'93.5 ℃')
  assert.equal(read('4.1.1',{sample:'stone',zero:0,weight:50,rider:4}).样品质量,'54.0 g')
  assert.equal(read('4.1.2',{done:true}).密度,'2.70 g/cm³')
  assert.equal(read('4.1.2',{done:true,sample:'brine'}).密度,'1.20 g/cm³')
  assert.equal(read('4.1.6',{zero:0,mass:300}).示数,'3.0 N')
  assert.equal(read('4.1.6',{zero:0,mass:300,max:2.5},true).示数,'—')
  assert.equal(read('4.2.2',{t:2}).滑动摩擦力,'1.50 N')
  assert.equal(read('4.2.2',{t:1},true).滑动摩擦力,'—')
  assert.equal(read('4.2.6',{angle:35}).反射角,'35°')
  assert.equal(read('4.2.6',{angle:35,fold:45}).反射光迹,'离板')
  assert.equal(read('4.2.7',{u:8,d:8}).观察,'等大重合')
  assert.equal(read('4.2.7',{u:8,d:8,mode:'screen'}).观察,'无实像')
})
