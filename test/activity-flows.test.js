import {test} from 'node:test'
import assert from 'node:assert/strict'
import {JSDOM} from 'jsdom'
import {activities,trend} from '../src/activity-data.js'

test('从每个活动深链接进入，在真实参数面板完成自查、采集和调试',async t=>{
 const {window:w}=new JSDOM('<div id="app"></div>',{url:'http://127.0.0.1:4173/',pretendToBeVisual:true})
 t.after(()=>w.close())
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
 const $=s=>document.querySelector(s)
 const goto=key=>{
  history.pushState(null,'','#'+key)
  w.dispatchEvent(new w.PopStateEvent('popstate'))
  if(errors.length)throw errors.shift()
 }
 const click=s=>{const b=$(s);assert.ok(b,location.hash+' '+s);b.click();if(errors.length)throw errors.shift()}
 let count=0
 for(const {key,kind,a,task} of activities){
   goto(key)
   assert.equal($('h1').textContent,task.title)
   assert.equal($('#assignment').hidden,false)
   if(kind==='guide'){
     for(const _ of task.steps)click('#ac-step')
   }else if(kind==='compare'){
     for(const i of [2,0,1]){
       click('[data-sample="'+i+'"]')
       click('#ac-take')
     }
     const answer=Array.from(document.querySelectorAll('[data-pick]')).find(b=>b.textContent===trend(a.samples))
     assert.ok(answer,key+' '+$('#assignment').textContent)
     click('[data-pick="'+answer.dataset.pick+'"]')
   }else{
     const input=$('.ac-axis input[type=range]')
     assert.ok(input,key)
     input.value=String(a.solution)
     input.dispatchEvent(new w.Event('input',{bubbles:true}))
     click('#ac-test')
   }
   assert.ok($('#ac-retry'),key+' '+$('#assignment').textContent)
   if(++count%50===0)await new Promise(resolve=>setImmediate(resolve))
 }
 assert.equal(JSON.parse(localStorage.getItem('wllab-v1-completed')).length,activities.length)
 goto('JM12~compare')
 assert.match($('#assignment details').textContent,/上次实验结果.*逐次增大/)
 click('#ac-stop')
 assert.equal(location.hash,'#JM12')
 assert.equal($('#assignment').hidden,true)
 assert.deepEqual(errors,[])
})
