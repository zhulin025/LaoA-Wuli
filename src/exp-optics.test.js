import test from 'node:test'
import assert from 'node:assert/strict'
import optics from './exp-optics.js'
import {lessonFrom} from './extension-kit.js'

function value(id,patch={}){
 const m=optics.find(s=>s.id===id)
 return m.read({...lessonFrom(m).initial,...patch}).map(row=>row[1])
}
test('光学、声学及通信模型在参数边界的组合下保留可绘制的读数',()=>{
 for(const m of optics){
  const choices=(m.choices??[]).map(([key,,items])=>[key,items.map(x=>x[0])])
  const edges=m.ranges.map(([key,,a,b,,v])=>[key,[a,v,b]])
  const cases=[...choices,...edges].reduce((rows,[k,list])=>rows.flatMap(row=>list.map(v=>({...row,[k]:v}))),[{}])
  for(const patch of cases){
   const rows=value(m.id,patch)
   assert.ok(rows.some(Number.isFinite),m.id)
   assert.ok(rows.every(v=>Number.isFinite(v)||(typeof v==='string'&&v.length>0)),m.id)
  }
 }
})
test('折射、偏振、双臂干涉和水滴光路的边界情况',()=>{
 assert.equal(value('OP07',{i:50,n:1.5,dense:1})[1],'全反射')
 assert.equal(value('OP07',{i:0,n:1.5,dense:1})[1],0)
 assert.equal(value('OP05',{power:54,correction:-400})[3],'视网膜上')
 assert.equal(value('OP13',{a:90})[1],0)
 assert.deepEqual(value('OP21',{dx:250,l:500}),[500,1,1])
 assert.ok(value('OP24',{a:59,l:650})[2]>value('OP24',{a:59,l:450})[2])
})
test('回声、干涉、波长和通信时延的单位换算结果',()=>{
 assert.equal(value('SO04',{depth:75,v:1500})[1],100)
 assert.equal(value('SO06',{x:0})[2],2)
 assert.equal(value('SO07',{v:0,f:400})[0],400)
 assert.equal(value('SO08',{m:2,L:50})[1],50)
 assert.equal(value('RF01',{f:100,n:1})[1],3)
 assert.equal(value('RF03',{bits:8,rate:16})[2],128)
 assert.equal(value('RF06',{d:30})[0],200)
})
test('新增实物的标定值、对称性和有符号多普勒频移',()=>{
 assert.equal(value('OP25',{D:160,fe:20})[1],30)
 assert.equal(value('OP26',{red:120,n:1200})[2],50)
 assert.equal(value('OP27',{hour:12})[0],0)
 assert.equal(value('OP27',{hour:9})[0],-value('OP27',{hour:15})[0])
 assert.equal(value('OP28',{A:60,delta:30})[0],1.4142)
 assert.deepEqual(value('OP29',{n:20,field:10,shuffle:1}),[400,500,'错序'])
 assert.equal(value('SO14',{teeth:48,rpm:120})[0],96)
 assert.equal(value('SO15',{n:45,f:440})[0],440)
 assert.equal(value('RF08',{v:54,f:24})[0],2400)
 assert.equal(value('RF08',{v:-54,f:24})[0],-2400)
})
