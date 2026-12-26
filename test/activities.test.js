import {test} from 'node:test'
import assert from 'node:assert/strict'
import {activities,measure,directory,trend} from '../src/activity-data.js'
import {tasks,lessons,related} from '../src/catalog.js'
import {lineupD} from '../film/lineup-d.js'
import {cuts} from '../film/cuts.js'
import thumbnails from '../src/thumbnails.json' with {type:'json'}
import {JSDOM} from 'jsdom'
import {createActivities} from '../src/activity.js'

test('九册逐节检查主实验与目录映射',()=>{
 const chapters=lessons.filter(l=>l.book!=='S'&&l.id!=='P0.0')
 assert.equal(chapters.length,217)
 for(const l of chapters)assert.ok(related(l).some(t=>t.lesson===l.id),l.id+' '+l.title)
 for(const [level,n] of [['初中',68],['高中',79]]){
   const list=directory.filter(d=>d.stage===level)
   assert.equal(list.length,n)
   list.forEach(({ids,name,n},i)=>{
     assert.equal(n,i+1)
     assert.ok(name&&ids.length>0)
     for(const id of ids)assert.ok(tasks.find(t=>t.id===id),name+' '+id)
   })
 }
})

test('活动编号惟一，逐点从控件重放读数，目标可达且初始状态不能直接通过',()=>{
 assert.equal(activities.length,888)
 assert.equal(new Set(activities.map(r=>r.key)).size,activities.length)
 const axes=new Set()
 for(const r of activities){
  const {a,kind,task:t,key}=r
  assert.ok(r.title&&t.steps.length&&t.principle,key)
  if(kind==='guide')continue
  assert.ok(!axes.has(t.id+'~'+a.key),key)
  axes.add(t.id+'~'+a.key)
  const c=t.controls(t.initial).find(c=>c.key===a.key&&c.type==='range')
  assert.ok(c&&!c.disabled,key)
  if(kind==='tune')assert.notEqual(measure(r,t.initial).value,a.goal,key)
  else {
    assert.equal(a.samples.length,3)
    assert.equal(new Set(a.samples.map(row=>row[2])).size,3)
    assert.ok(a.samples[0][0]<a.samples[1][0]&&a.samples[1][0]<a.samples[2][0])
   }
  for(const [x,text,y] of a.samples??[[a.solution,a.goal]]){
    const ratio=(x-c.min)/c.step
    assert.ok(x>=c.min-1e-8&&x<=c.max+1e-8&&Math.abs(Math.round(ratio)-ratio)<1e-6,key)
    const patch={[a.key]:x},s={...t.initial,...patch}
    const next=t.normalize?.(s,patch)??s
    assert.deepEqual(measure(r,next),{valid:true,value:text},key)
    if(y!==undefined)assert.equal(parseFloat(text),y,key)
  }
 }
})

test('活动列表可检索、切换学段、采样、做判断、查看提示、复查进度与退出',()=>{
 const dom=new JSDOM('<div id="sheet"></div><div id="assignment"></div>')
 globalThis.document=dom.window.document
 const $=s=>document.querySelector(s),click=s=>{assert.ok($(s),s);$(s).click()}
 let state,completed=[],now
 const api=createActivities({icon:()=>'',esc:String,load:()=>[],save:(k,v)=>{completed=v;return true},
  showSheet:(_k,_title,body)=>{$('#sheet').className='sheet-activities';$('#sheet').innerHTML=body},
  getState:()=>state,launch:r=>{now=r;state={...r.task.initial};api.begin(r.key)},set:v=>{Object.assign(state,v);api.sync()}})
 api.browse('初中')
 click('[data-grade="1"]')
 click('[data-kind="basic"]')
 assert.match($('.ac-meta').textContent,/79 个实验主题/)
 click('[data-kind="compare"]')
 $('#ac-search').value='阿特伍德'
 $('#ac-search').oninput()
 click('[data-activity="JM12~compare"]')
 click('#ac-take')
 assert.equal(completed.length,0)
 for(let n=0;n<3;n++){click('[data-sample="'+n+'"]');click('#ac-take')}
 click('[data-pick="1"]')
 assert.equal(completed.length,0)
 assert.equal(trend(now.a.samples),'逐次增大')
 click('[data-pick="0"]')
 assert.deepEqual(completed,['JM12~compare'])
 click('#ac-back')
 click('[data-kind="tune"]')
 $('#ac-search').value=''
 $('#ac-search').oninput()
 click('[data-activity]')
 click('#ac-test')
 assert.equal(completed.length,1)
 click('#ac-hint')
 assert.match($('#ac-status').textContent,/试着/)
 state[now.a.key]=now.a.solution
 api.sync();click('#ac-test')
 assert.equal(completed.length,2)
 click('#ac-next')
 for(const s of now.task.steps)click('#ac-step')
 assert.equal(completed.length,3)
 api.stop();assert.equal($('#assignment').hidden,true);dom.window.close()
})
test('第四版的 300 个不同模型及全部镜头可回溯',()=>{
 assert.equal(lineupD.length,300)
 assert.equal(new Set(lineupD).size,300)
 assert.equal(new Set(lineupD.map(id=>thumbnails[id])).size,300)
 for(const id of lineupD)assert.ok(thumbnails[id],id)
 for(const [f,id] of cuts.D.slice(0,-1)){
   assert.ok(Number.isInteger(f))
   assert.ok(thumbnails[id]||['timer','explosion','panorama','screen','orbit','title'].includes(id),id)
 }
 assert.equal(cuts.D.at(-1)[0],2406)
})
