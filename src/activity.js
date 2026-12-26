import {activities,types,trend,directory,measure} from './activity-data.js'
import {byLesson,gradeNames,tasks,levelOf,topicOf} from './catalog.js'
import thumbnails from './thumbnails.json' with {type:'json'}

const $=selector=>document.querySelector(selector)
const stages=['初中','高中']
const keyed=new Map(activities.map(r=>[r.key,r]))
const stations=new Map(tasks.map(t=>[t.id,t]))
const levels=stages.map(stage=>activities.filter(r=>r.stage===stage))
const actions=['逐次增大','逐次减小','先升后降','先降后升']
const basicVolumes=['B1','B2','B3','X1','X2','X3']

export function createActivities({icon,esc,load,save,showSheet,launch,getState,set}){
 const box=$('#assignment')
 const summaries=load('completed-results',{})
 const done=new Set(load('completed',[]).filter(key=>keyed.has(key)))
 let active,filled,step,complete,message,previous
 function browse(stage,station='',resume=false){
   let index=stages.indexOf(stage),book='',type='',q='',only=false
   if(resume&&previous)({index,book,type,q,only,station}=previous)
   let count=24
   const buttons=stages.map((label,i)=>`<button data-grade="${i}">${label}</button>`).join('')
   showSheet('activities',`实验活动 <small>${activities.length} 项</small>`,`
    <div class="ac-bar">
      <div class="stages">${buttons}</div>
      <label class="search">${icon('Search',17)}<input id="ac-search" placeholder="搜索仪器、现象或测量目标" type="search" aria-label="搜索活动"></label>
      <select id="ac-book" aria-label="选择教材"></select>
    </div>
    <div class="ac-tabs">${Object.entries({'':'全部',...types,basic:'基本目录'}).map(([key,v])=>`<button data-kind="${key}">${v}</button>`).join('')}</div>
    <div class="ac-meta"><span></span><button id="ac-todo"></button></div>
    <div id="ac-scroll" class="scroll-area"><div id="ac-rows"></div><button id="ac-more">显示更多</button></div>`)
   const wrap=$('#ac-rows'),scroll=$('#ac-scroll')
   const search=$('#ac-search'),select=$('#ac-book'),todo=$('#ac-todo')
   search.value=q
   function books(){
    select.innerHTML='<option value="">全部教材</option>'+(index?basicVolumes:['八上','八下','九全']).map(k=>`<option value="${k}">${gradeNames[k]}</option>`).join('')
    select.value=book
   }
   function display(more=false){
    const rows=levels[index]
    const base=type==='basic',study=stages[index]
    const term=q.trim().toLowerCase()
    const match=(...values)=>!term||values.join(' ').toLowerCase().includes(term)
    const items=[]
    if(base){
      for(const d of directory.filter(r=>r.stage===study)){
       const models=d.ids.map(id=>stations.get(id)).filter(Boolean)
       if(!models.length)continue
       const volume=study==='高中'?basicVolumes[[11,17,33,55,69,79].findIndex(n=>d.n<=n)]:byLesson(models[0].lesson).book
       if(book&&volume!==book||!match(d.n,d.name,d.tip,...models.flatMap(t=>[t.id,t.title])))continue
       items.push({task:models[0],volume,label:'第 '+d.n+' 项',title:d.name,choices:models.map(t=>({key:t.id+'~guide',title:t.title,kind:'guide'}))})
      }
    }else{
     const groups=new Map()
     for(const r of rows){
       const {task:t}=r,l=byLesson(t.lesson)
       if(station&&t.id!==station||book&&book!==r.book||type&&r.kind!==type||only&&done.has(r.key))continue
       if(!match(t.id,t.title,r.title,l.title,l.chapterTitle,topicOf(t),types[r.kind]))continue
       if(!groups.has(t))groups.set(t,{task:t,volume:r.book,label:'第 '+l.chapter+' 章',title:t.title,choices:[]})
       groups.get(t).choices.push(r)
     }
     items.push(...groups.values())
     if(!term&&!station&&!book&&!type&&!only){
       const picks=index?['JM12','EM21','JO17','JM20','EM24','KM08']:['KT03','TH01','OP01','JT19','JE05','JM05']
       const order=g=>picks.includes(g.task.id)?picks.indexOf(g.task.id):picks.length
       items.sort((a,b)=>order(a)-order(b))
     }
    }
    for(const b of document.querySelectorAll('[data-grade]'))b.setAttribute('aria-pressed',Number(b.dataset.grade)===index)
    for(const b of document.querySelectorAll('#sheet [data-kind]'))b.setAttribute('aria-pressed',b.dataset.kind===type)
    todo.hidden=base
    todo.setAttribute('aria-pressed',only)
    todo.textContent=only?'查看全部进度':'仅看未完成'
    const n=items.reduce((s,g)=>s+g.choices.length,0),finished=rows.filter(r=>done.has(r.key)).length
    $('.ac-meta span').innerHTML=base?`${study} · ${items.length} 个实验主题，关联已有实验活动`:`${items.length} 套模型 · ${n} 项活动　${study}已完成 ${finished} / ${rows.length}`
    if(!more){scroll.scrollTop=0;count=24;wrap.replaceChildren()}
    const card=({task:t,volume,label,title,choices})=>`<article class="ac-card">
      <div class="ac-top"><img loading="lazy" src="${thumbnails[t.id]||''}" alt=""><div><small>${gradeNames[volume]} · ${label}</small><h3>${esc(title)}</h3></div></div>
      ${choices.map(c=>`<button data-activity="${c.key}"><b class="ac-${c.kind}">${base?'实验台':types[c.kind]}</b><span>${esc(c.title)}</span>${done.has(c.key)?'<i aria-label="已完成">'+icon('Check',16)+'</i>':icon('ChevronRight',15)}</button>`).join('')}
     </article>`
    wrap.insertAdjacentHTML('beforeend',items.slice(more?count-24:0,count).map(card).join(''))
    $('#ac-more').hidden=count>=items.length
    if(!items.length)wrap.innerHTML='<p class="ac-empty">没有符合条件的活动。<button id="ac-all">清除筛选</button></p>'
    if(station)$('.ac-meta span').innerHTML+='<button id="ac-all">全部模型</button>'
    if($('#ac-all'))$('#ac-all').onclick=()=>browse(study)
    previous={index,book,type,q,only,station}
   }
   $('#ac-more').onclick=()=>{count+=24;display(true)}
   $('.ac-tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;type=b.dataset.kind;if(type==='basic')station='';display()}
   $('.sheet-activities .stages').onclick=e=>{const b=e.target.closest('button');if(!b)return;index=Number(b.dataset.grade);book=station='';books();display()}
   todo.onclick=()=>{only=!only;display()}
   search.oninput=()=>{q=search.value;station='';display()}
   select.onchange=()=>{book=select.value;station='';display()}
   wrap.onclick=e=>{const b=e.target.closest('[data-activity]');if(b)launch(keyed.get(b.dataset.activity))}
   books();display()
 }
 function stop(){
   active=null;box.hidden=true;box.replaceChildren()
   document.querySelector('.ctl.ac-axis')?.classList.remove('ac-axis')
 }
 function begin(key){
   stop()
   active=keyed.get(key)
   if(!active)return
   box.hidden=false;filled=new Map();step=0;complete=false;message=''
   render()
 }
 function sync(){
   if(complete){document.querySelector('.ctl.ac-axis')?.classList.remove('ac-axis');return}
   if(!active?.a)return
   const {a,task}=active,state=getState()
   const info=measure(active,state)
   const live=$('#ac-live')
   if(live)live.textContent=a.label+'　'+info.value
   const ctl=task.controls(state).findIndex(c=>c.key===a.key&&c.type==='range')
   if(ctl!==-1)$('#f'+ctl)?.closest('.ctl')?.classList.add('ac-axis')
   const status=$('#ac-status')
   status.textContent=!info.valid?'请点上方重置，保持其余参数不变。':message
   if(a.samples)for(const b of box.querySelectorAll('[data-sample]')){
    const i=Number(b.dataset.sample)
    b.setAttribute('aria-pressed',Math.abs(a.samples[i][0]-state[a.key])<1e-8)
   }
 }
 function render(){
   const {title,task:t,a,key,kind}=active
   const pill=(id,label)=>`<button id="${id}" class="ac-action">${label}</button>`
   let body=''
   if(complete){
     const next=activities.find(r=>r.task===t&&!done.has(r.key))
     const result=kind==='compare'?a.axis+'依次为 '+a.samples.map(row=>row[0]).join('、')+' '+a.unit+' 时，'+a.label+'为 '+[...a.samples.keys()].map(i=>filled.get(i)).join('、')+'，'+trend(a.samples)+'。':kind==='tune'?a.axis+'为 '+getState()[a.key]+' '+a.unit+' 时，'+a.label+'达到 '+a.goal+'。':''
     body=`${result?'<p>'+esc(result)+'</p>':''}<details><summary>查看实验原理</summary><p>${esc(t.principle)}</p></details><div class="ac-line">${pill('ac-retry','再做一次')}${next?pill('ac-next','本台下一项'):''}</div>`
   }else if(kind==='guide'){
     body=`<p>${step+1} / ${t.steps.length}　${esc(t.steps[step])}</p><div class="ac-line">${step?pill('ac-prev','上一步'):''}${pill('ac-step',step===t.steps.length-1?'我已完成实验':'完成这一步')}</div>`
   }else{
     body=`<output id="ac-live"></output>`
     if(a.samples){
       body+=`<div class="ac-samples">${a.samples.map(([x],i)=>`<button data-sample="${i}">${x} ${esc(a.unit)}<strong>${esc(filled.get(i)??'—')}</strong></button>`).join('')}</div>`
       if(filled.size<3)body+='<div class="ac-line">点选上方数值，再采集读数。'+pill('ac-take','采集')+'</div>'
       else body+='<p>从左到右，三次读数呈什么趋势？</p><div class="ac-answers">'+actions.map((s,i)=>`<button data-pick="${i}">${s}</button>`).join('')+'</div>'
     }else body+=`<div class="ac-line">${pill('ac-hint','提示') }${pill('ac-test','检验读数')}</div>`
   }
   box.innerHTML=`<div class="ac-line"><button id="ac-back">${icon('ArrowLeft',14)} 活动列表</button><b>${complete?'✓ 已完成':types[kind]}</b><button id="ac-stop" aria-label="退出活动">${icon('X',16)}</button></div><h3>${esc(title)}</h3>${body}<div role="status" id="ac-status"></div>`
   if(!complete&&summaries[key]?.title===title){
     const last=document.createElement('details')
     last.innerHTML='<summary>上次实验结果</summary><p>'+esc(summaries[key].result)+'</p>'
     box.append(last)
   }
   const finish=()=>{
     complete=true
     done.add(key)
     render()
     const summary=box.querySelector('h3 + p')
     if(summary)summaries[key]={title,result:summary.textContent}
     if(!save('completed-results',summaries)||!save('completed',[...done]))$('#ac-status').textContent='存储不可用，进度仅本次有效。'
   }
   $('#ac-stop').onclick=()=>{stop();history.replaceState(null,'','#'+t.id)}
   $('#ac-back').onclick=()=>browse(levelOf(t.lesson),'',true)
   if(complete){
     $('#ac-retry').onclick=()=>launch(active)
     if($('#ac-next'))$('#ac-next').onclick=()=>launch(activities.find(r=>r.task===t&&!done.has(r.key)))
   }else if(kind==='guide'){
     if(step)$('#ac-prev').onclick=()=>{step--;render()}
     $('#ac-step').onclick=()=>{if(++step===t.steps.length)finish();else render()}
   }else if(a.samples){
     for(const b of box.querySelectorAll('[data-sample]'))b.onclick=()=>{
       message='';set({[a.key]:a.samples[Number(b.dataset.sample)][0]})
     }
     if($('#ac-take'))$('#ac-take').onclick=()=>{
       const state=getState(),info=measure(active,state)
       const i=a.samples.findIndex(([x,txt])=>Math.abs(x-state[a.key])<1e-8&&info.value===txt)
       if(!info.valid||i<0){message='请先点选一组指定的参数。';sync();return}
       filled.set(i,info.value);message='';render()
     }
     for(const b of box.querySelectorAll('[data-pick]'))b.onclick=()=>{
       if(actions[+b.dataset.pick]===trend(a.samples))finish()
       else {message='再比较相邻两次读数的大小。';sync()}
     }
   }else{
     $('#ac-test').onclick=()=>{
       const info=measure(active,getState())
       if(info.valid&&info.value===a.goal)finish()
       else {message='尚未达到目标，试着微调高亮的参数。';sync()}
     }
     $('#ac-hint').onclick=()=>{message=`试着把${a.axis}调到 ${a.solution} ${a.unit}，其余参数保持初值。`;sync()}
   }
   sync()
 }
 return {browse,begin,stop,sync,clearMessage(){message=''}}
}
