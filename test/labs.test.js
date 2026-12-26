import {test} from 'node:test'
import assert from 'node:assert/strict'
import {tasks,course,juniorTasks,seniorTasks,seniorLessons,byLesson,requiredHS,related} from '../src/catalog.js'
import {imageFor} from '../src/optics.js'
import {examples,loadExample} from '../src/examples.js'
import {reading} from '../src/length.js'

test('高中六册 27 章 125 节、选修拓展 11 个主题均可检索并关联有效实验',()=>{
  const books=seniorLessons.filter(l=>l.book!=='S')
  assert.deepEqual(['B1','B2','B3','X1','X2','X3','S'].map(book=>seniorLessons.filter(l=>l.book===book).length),[19,18,23,23,19,23,11])
  assert.equal(books.length,125)
  assert.equal(new Set(books.map(l=>l.book+'.'+l.chapter)).size,27)
  assert.equal(new Set(seniorLessons.map(l=>l.id)).size,136)
  assert.equal(new Set(tasks.map(t=>t.id)).size,tasks.length)
  assert.equal(seniorTasks.filter(t=>!t.extension).length,39)
  assert.equal(seniorTasks.filter(t=>requiredHS.has(t.id)).length,21)
  for(const l of seniorLessons){
    assert.ok(l.question && l.answer.length>20 && l.points.length>=3 && l.labs.length,l.id)
    assert.deepEqual(related(l).map(t=>t.id),l.labs,l.id)
  }
  for(const t of seniorTasks){
    assert.ok(related(byLesson(t.lesson)).includes(t),t.id)
    assert.ok(t.steps.length>=2 && t.principle && t.question,t.id)
  }
})

test('游标对齐刻线、半毫米刻度与量程提示',()=>{
  assert.equal(reading({tool:'ruler',sample:'ball'}).value,12.4)
  const vernier=reading({tool:'vernier',sample:'ball'})
  assert.equal(vernier.mark,7)
  assert.equal(vernier.main,12)
  const micro=reading({tool:'micro',sample:'wire'})
  assert.equal(micro.main,.5)
  assert.equal(micro.mark,22.6)
  assert.equal(reading({tool:'micro',sample:'stick'}).over,true)
})

test('每个演示场景的参数合法，误操作被拦截，正常数据均能记录',()=>{
  for(const t of tasks){
    const scenes=examples[t.id]
    assert.ok(scenes.length>=2 && scenes.some(row=>!row[2]))
    for(const [i,[name,,invalid=false]] of scenes.entries()){
      const s=loadExample(t,i)
      assert.equal(Boolean(t.block?.(s)),invalid,name)
      for(const c of t.controls(s)){
        const v=s[c.key]
        if(c.type==='range')assert.ok(v>=c.min && v<=c.max,name)
        if(c.type==='select')assert.ok(c.options.some(([val])=>v===val),name)
      }
    }
  }
})

test('课标、教材和可操作的实验台一一对应',()=>{
  assert.equal(course.lessons.filter(x=>x.chapter).length,92)
  assert.equal(new Set(course.lessons.filter(x=>x.chapter).map(l=>l.chapter)).size,22)
  assert.equal(course.activities.length,68)
  const core=juniorTasks.filter(t=>!t.extension)
  assert.equal(new Set(core.map(t=>t.lab)).size,12)
  assert.equal(core.length,21)
  assert.deepEqual(core.map(t=>t.id).sort(),course.standards.map(g=>g.id).filter(id=>id.startsWith('4.')).sort())
  for(const task of juniorTasks){
    if(!task.extension)assert.ok(course.labs.find(l=>l.id===task.lab).required.includes(task.id),task.title)
    assert.ok(related(byLesson(task.lesson)).includes(task),task.id)
    assert.ok(course.lessons.some(l=>l.id===task.lesson))
    assert.ok(task.principle && task.question && task.steps.length>=2,task.title)
  }
  for(const item of course.lessons){
    assert.ok(item.standardIds.every(id=>course.standards.some(s=>s.id===id)))
    assert.ok(item.activities.every(n=>course.activities[n-1]?.number===n))
  }
})

test('凸透镜的五个成像区间、超程和对焦条件',()=>{
  const optics=(u,d=15)=>imageFor({u,f:10,d})
  assert.equal(optics(30).v,15)
  assert.equal(optics(30).m,-.5)
  assert.equal(optics(30).focused,true)
  assert.equal(optics(30,14.9).focused,false)
  assert.equal(optics(20,20).m,-1)
  assert.equal(optics(15,30).m,-2)
  assert.equal(optics(10).infinite,true)
  assert.equal(optics(5).virtual,true)
  assert.equal(optics(5).v,-10)
  assert.equal(optics(12).outside,true)
  assert.equal(optics(12).v,60)
  assert.equal(optics(12).virtual,false)
  const t=tasks[0]
  for(let i=50;i<=400;i++) for(let j=50;j<=150;j+=5){
    const u=i/10,f=j/10
    const {v,virtual,infinite,outside}=imageFor({u,f,d:15})
    if(infinite)continue
    assert.ok(Math.abs(1/u+1/v-1/f)<1e-8)
    if(!outside&&!virtual&&v>=5)assert.ok(imageFor(t.normalize({u,f,d:v})).focused)
  }
})
test('在所有任务中遍历初始参数、数值端点和菜单选项',()=>{
  for(const t of tasks){
    const base=t.initial
    const check=patch=>{
      const next={...base,...patch}
      const s=t.normalize?.(next,patch)??next
      assert.doesNotMatch(JSON.stringify(t.readouts(s)),/NaN|undefined|Infinity/,t.title)
      assert.deepEqual(t.readouts(base).map(x=>x[0]),t.readouts(s).map(x=>x[0]),t.title)
    }
    check({})
    for(const c of t.controls(base)){
      if(c.type==='button')continue
      const values=c.type==='range'?[c.min,c.max]:c.type==='select'?c.options.map(([v])=>v):[true,false]
      for(const v of values)check({[c.key]:v})
    }
  }
})
