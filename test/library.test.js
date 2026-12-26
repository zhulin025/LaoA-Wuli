import test from 'node:test'
import assert from 'node:assert/strict'
import {tasks,course,seniorLessons,byLesson,related,levelOf,topicOf} from '../src/catalog.js'
import {specifications} from '../src/extensions.js'
import {examples,loadExample} from '../src/examples.js'
import thumbnails from '../src/thumbnails.json' with {type:'json'}
import {lineup} from '../film/lineup.js'
import {cuts} from '../film/cuts.js'

test('实验编号、缩略图、课节与学段对应，九册正式课节均可打开实验',()=>{
 const ids=tasks.map(t=>t.id)
 assert.equal(new Set(ids).size,ids.length)
 assert.deepEqual(Object.keys(thumbnails).sort(),ids.sort())
 for(const t of tasks){
   assert.ok(topicOf(t))
   assert.ok(related(byLesson(t.lesson)).includes(t),t.id)
   assert.ok(thumbnails[t.id].startsWith('data:image/webp;base64,UklGR'),t.id)
   if(t.extension){
     const samples=examples[t.id].map((_,i)=>JSON.stringify(loadExample(t,i)))
     assert.equal(samples.length,new Set(samples).size,t.id)
   }
 }
 for(const l of [...course.lessons,...seniorLessons].filter(l=>l.id!=='P0.0')){
   const rows=related(l)
   assert.ok(rows.length,l.id)
   assert.equal(new Set(rows).size,rows.length,l.id)
   assert.ok(rows.every(t=>levelOf(t.lesson)===levelOf(l.id)),l.id)
 }
})
test('逐项扫描模型参数，检查读数、列名与极值',()=>{
 for(const spec of specifications){
   const task=tasks.find(t=>t.id===spec.id)
   const initial=task.initial,labels=spec.read(initial).map(r=>r[0])
   const extremes=spec.ranges.flatMap(([k,,a,b])=>[{[k]:a},{[k]:b}])
   for(const s of [initial,...extremes.map(delta=>({...initial,...delta}))]){
     for(const [k,,a,b,h] of spec.ranges){
       const count=Math.min(72,Math.round((b-a)/h))
       for(let j=0;j<=count;j++){
         const state=task.normalize({...s,[k]:a+j*(b-a)/count})
         const rows=spec.read(state)
         assert.equal(rows.length,labels.length,task.id+' '+k)
         for(const [name,val] of rows){
           assert.ok(name&&val!=null&&!/NaN|undefined|Infinity/.test(String(val)),task.id+' '+name+' '+val)
         }
       }
     }
   }
 }
})
const read=(id,patch)=>specifications.find(m=>m.id===id).read({...tasks.find(t=>t.id===id).initial,...patch}).map(r=>r[1])
test('热机、反冲、振动、扭秤、空间站、缓冲与回旋加速的已知条件',()=>{
 assert.deepEqual(read('TH01',{pressure:200,stroke:10,rpm:120}).map(Number),[20,400,80,160])
 assert.deepEqual(read('ME02',{u:4,m:100,M:400}).slice(0,3),[-1,10,10])
 assert.ok(Math.abs(read('ME11',{m:1,k:4})[0]-Math.PI)<.001)
 assert.equal(read('ME25',{f:900,a:10})[1],82)
 assert.equal(read('ME27',{r:10,M:5})[0],.667)
 assert.deepEqual(read('ME36',{v:4,dt:50}),[40,2,10])
 assert.equal(read('EM21',{n:10,U:15})[1],150)
 assert.deepEqual(read('EM27',{U:5,sample:75}).slice(-2),[3.75,1.25])
 assert.equal(read('TH20',{T:320,m:2})[3],read('TH20',{T:320,m:4})[3])
})
test('同台展位可回溯至两百个不同的实验模型',()=>{
 assert.equal(lineup.length,200)
 assert.equal(new Set(lineup).size,200)
 assert.ok(lineup.every(id=>thumbnails[id]))
 assert.equal(new Set(lineup.map(id=>thumbnails[id])).size,200)
 assert.ok(cuts.C.some(([,id])=>id==='panorama'))
 assert.equal(cuts.C.at(-1)[0],1200)
})
