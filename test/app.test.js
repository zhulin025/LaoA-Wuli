// Exercise the app's own event handlers in a DOM without a GPU or any browser.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {JSDOM} from 'jsdom'
import {tasks,levelOf} from '../src/catalog.js'

test('二维兼容模式下的课程、操作、视图和数据记录',async t=>{
  const dom=new JSDOM('<div id="app"></div>',{url:'http://127.0.0.1:4173/',pretendToBeVisual:true})
  const {window:w}=dom
  const delayed=new Set()
  t.mock.method(globalThis,'setTimeout',((original)=>(fn,ms,...args)=>{
    const timer=original(fn,ms,...args)
    delayed.add(timer)
    return timer
  })(globalThis.setTimeout))
  t.after(()=>{for(const timer of delayed)clearTimeout(timer);w.close()})
  for(const k of ['window','document','history','location','localStorage','requestAnimationFrame','cancelAnimationFrame'])globalThis[k]=w[k]
  globalThis.matchMedia=()=>({matches:true,addEventListener(){},removeEventListener(){}})
  globalThis.ResizeObserver=class{observe(){}disconnect(){}}
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
  w.HTMLDialogElement.prototype.close=function(){this.open=false}
  w.HTMLCanvasElement.prototype.getContext=()=>null
  for(const [k,n] of [['clientWidth',920],['clientHeight',450]])Object.defineProperty(w.HTMLElement.prototype,k,{get:()=>n})
  const errors=[]
  w.addEventListener('error',e=>{errors.push(e.error);e.preventDefault()})
  await import('../src/main.js')
  const one=s=>document.querySelector(s)
  const list=s=>Array.from(document.querySelectorAll(s))
  function click(s){assert.ok(one(s),s);one(s).click();if(errors.length)throw errors.shift()}
  function value(s,v){
    const e=one(s);e.value=v
    e.dispatchEvent(new w.Event('input',{bubbles:true}))
    if(errors.length)throw errors.shift()
  }
  assert.equal(one('h1').textContent,'凸透镜成像规律')
  assert.match(one('#readouts').textContent,/15.0 cm/)
  click('#guide');click('[data-example="4"]')
  assert.match(one('#readouts').textContent,/无有限像/)
  click('#reset')
  value('#f0',20)
  click('#focus')
  assert.equal(one('#f2').value,'20')
  click('#record')
  value('#f0',12)
  assert.match(one('#readouts').textContent,/导轨范围外/)
  click('#log')
  click('[data-restore]')
  assert.equal(one('#f0').value,'20')
  click('#log');click('[data-remove]');click('#undo')
  assert.equal(list('tbody tr').length,1)
  click('#clear');assert.equal(list('tbody tr').length,0)
  click('#star');click('#catalog');click('[data-page="stars"]')
  assert.equal(list('.lab-item').length,1)
  click('[data-page="books"]')
  assert.equal(list('.lesson-item').length,93)
  value('#search','P16.2')
  click('[data-lesson="P16.2"]')
  assert.ok(one('[data-task="4.2.11"]'))
  click('.back');click('#catalog')
  assert.equal(list('.lab-item').length,tasks.filter(t=>levelOf(t.lesson)==='初中').length)
  assert.equal(one('.brand').textContent,'物理实验室')
  click('#sheet [data-stage="高中"]')
  assert.equal(list('.lab-item').length,tasks.filter(t=>levelOf(t.lesson)==='高中').length)
  click('#core')
  assert.equal(list('.lab-item').length,21)
  click('[data-page="books"]')
  assert.equal(list('.lesson-item').length,136)
  value('#search','折射率')
  click('[data-lesson="X1.4.1"]')
  assert.ok(one('[data-task="W04"]'))
  click('[data-step="1"]')
  assert.match(one('.copy h2').textContent,/全反射/)
  click('.back')
  assert.equal(one('#search').value,'折射率')
  click('#sheet [data-stage="初中"]')
  assert.equal(list('.lesson-item').length,93)
  click('#close')
  click('#quick-stage [data-stage="高中"]')
  assert.ok(document.title.endsWith(' · 物理实验室'))
  assert.equal(one('h1').textContent,'探究平抛运动的特点')
  click('#quick-stage [data-stage="初中"]')
  assert.equal(one('h1').textContent,'凸透镜成像规律')
  click('#library')
  const countTiles=()=>list('.model-tile').length
  assert.equal(countTiles(),tasks.filter(t=>levelOf(t.lesson)==='初中').length)
  assert.equal(new Set(list('.model-tile').map(b=>b.dataset.task)).size,countTiles())
  one('#topic').value='热学与热机'
  one('#topic').dispatchEvent(new w.Event('change'))
  assert.ok(one('.model-tile[data-task="TH01"]'))
  assert.ok(!one('.model-tile[data-task="OP01"]'))
  click('[data-book="九全"]')
  value('#search','蒸汽机')
  assert.ok(one('.model-tile[data-task="TH01"]'))
  click('#sheet [data-stage="高中"]')
  assert.equal(countTiles(),tasks.filter(t=>levelOf(t.lesson)==='高中').length)
  click('#core')
  assert.equal(countTiles(),21)
  click('#core')
  value('#search','回旋加速器')
  click('.model-tile[data-task="EM21"]')
  assert.equal(one('h1').textContent,'回旋加速器')
  click('#library')
  click('#sheet [data-stage="初中"]')
  click('.model-tile[data-task="4.2.8"]')
  // Validate every curriculum button, then open each experiment through its
  // public deep link. Rebuilding all 190 rows for every lesson is quadratic.
  for(const level of ['初中','高中']){
    click('#catalog')
    if(level!==one('#sheet [data-stage][aria-pressed=true]').textContent)click('#sheet [data-stage="'+level+'"]')
    const ids=list('.lab-item').map(b=>b.dataset.task)
    assert.deepEqual(ids.sort(),tasks.filter(t=>levelOf(t.lesson)===level).map(t=>t.id).sort())
    const row=one('.lab-item:not(.current)')
    const expected=tasks.find(t=>t.id===row.dataset.task)
    row.click()
    assert.equal(one('h1').textContent,expected.title)
  }
  for(const task of tasks){
    history.pushState(null,'','#'+task.id)
    w.dispatchEvent(new w.PopStateEvent('popstate'))
    if(errors.length)throw errors.shift()
    assert.equal(one('h1').textContent,task.title)
    click('#guide');assert.ok(one('ol li'));click('#start')
    for(const b of list('#views button:not([hidden])')){
      b.click()
      if(errors.length)throw errors.shift()
      click('#hide');assert.ok(one('.blind'));click('#hide')
      const drawing=one('#model svg')
      assert.ok(drawing && drawing.children.length,task.title)
      assert.doesNotMatch(drawing.outerHTML,/NaN|undefined|Infinity/,task.title)
    }
    for(const c of list('#controls input[type=range]')){
      if(c.disabled||!c.isConnected)continue
      value('#'+c.id,c.max)
    }
    click('#reset')
    click('#record')
    assert.equal(one('#count').textContent,task.block?.(task.initial)?'':'1',task.title)
    if(one('#count').textContent){click('#log'); click('[data-restore]')}
  }
  assert.deepEqual(errors,[])
})
