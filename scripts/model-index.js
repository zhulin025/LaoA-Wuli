import {lineupD} from '../film/lineup-d.js'
// Generate live links and part names from the exact lesson registry and default geometry.
import {Group} from 'three'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {studioKit} from '../src/studio-kit.js'
import {components} from '../src/ticker-detail.js'
import rigs from '../src/rigs.js'
import {lineup} from '../film/lineup.js'

globalThis.WebGL2RenderingContext=class{}
const {tasks,juniorTasks,seniorTasks,gradeNames,byLesson,topicOf,related,lessons}=await import('../src/catalog.js')
const {examples}=await import('../src/examples.js')
const noop=()=>{},gradient=()=>({addColorStop:noop})
const pen=new Proxy({measureText:()=>({width:100}),createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??noop})
globalThis.document={createElement:()=>({getContext:()=>pen})}
const inventory=new Map()
for(const t of tasks){
 const rig=rigs[t.id],kit=studioKit(new Group(),noop)
 if(!rig.viewer)kit.paint({draw:rig.drawDetail},t.initial,.43,false,1)
 inventory.set(t.id,rig.viewer?components.map(c=>c.name):kit.groups.map(c=>c.name))
 kit.dispose()
}
const sum=(arr,fn)=>arr.reduce((n,t)=>n+fn(t),0)
const parts=sum(tasks,t=>inventory.get(t.id).length)
mkdirSync('outputs',{recursive:true})
const root='http://127.0.0.1:4173/'
const write=(name,rows)=>writeFileSync('outputs/'+name+'.md',rows.join('\n')+'\n')
const link=(t,detail=false)=>'['+(detail?rigs[t.id].detail:t.title)+']('+root+(detail?'?detail=1':'')+'#'+t.id+')'
const intro=`初中 ${juniorTasks.length} 项，高中 ${seniorTasks.length} 项，合计 ${tasks.length} 项三维交互实验。默认设置下共有 ${parts} 组可选部件或原理层。`
const structure=['# 物理实验室 · 三维结构索引','',intro+'切换量具、场景或参数后，具体部件可能变化。','',
 '点击结构入口，拖动滑杆分离或装回。依次选取部件，查看说明或点「单看」。几何间距和部分细节为教学示意。','']
const index=['# 物理实验室 · 模型库索引','',intro+'按实验编号统计，包含完整装置、应用场景和原理演示。不同实验可能使用相同器材。','',
 '[初中模型库]('+root+'?models) · [高中模型库]('+root+'?models=high) · [完整结构索引](./三维结构索引.md) · [第四版 300 组同台展位表](./九册物理同台展位表.md) · [第三版 200 组同台展位表](./展位表.md)','',
 '启动本机预览后点击实验名称进入课件，或打开离线版后在「模型库」中搜索编号。表中按主要课节归类，其他课节也可引用同一实验。表内展位编号对应第四版，按远至近、每排从左到右排列。','',
 '| 教材 | 正式课节 | 有关联实验的课节 | 主要实验 | 演示预设 | 默认结构分组 |','| --- | ---: | ---: | ---: | ---: | ---: |']
for(const [key,book] of Object.entries(gradeNames)){
 if(key==='S')continue
 const set=tasks.filter(t=>byLesson(t.lesson).book===key)
 const l=lessons.filter(l=>l.book===key&&l.id!=='P0.0')
 const row=`| ${book} | ${l.length} | ${l.filter(l=>related(l).length).length} | ${set.length} | ${sum(set,t=>examples[t.id].length)} | ${sum(set,t=>inventory.get(t.id).length)} |`
 index.push(row);console.log(row)
}
const marker=id=>{const i=lineupD.indexOf(id);return i<0?'—':1+i}
for(const [level,arr] of [['初中',juniorTasks],['高中',seniorTasks]]){
 const head='## '+level+' · '+arr.length+' 项'
 index.push('',head);structure.push('',head)
 for(const key of Object.keys(gradeNames)){
   const list=arr.filter(t=>byLesson(t.lesson).book===key).sort((a,b)=>a.lesson.localeCompare(b.lesson,'en',{numeric:true}))
   if(!list.length)continue
   const heading='### '+gradeNames[key]+' · '+list.length+' 项'
   structure.push('',heading,'','| 实验 | 结构入口 | 默认可选内容 |','| --- | --- | --- |')
   index.push('',heading,'','| 编号 | 实验 | 主要课节 | 主题 | 结构入口 | 展位 |','| --- | --- | --- | --- | --- | ---: |')
   for(const t of list){
     const l=byLesson(t.lesson)
     structure.push(`| ${link(t)} | ${link(t,true)} | ${inventory.get(t.id).join('、')} |`)
     index.push(`| ${t.id} | ${link(t)} | ${l.chapter}.${l.section} ${l.title} | ${topicOf(t)} | ${link(t,true)} | ${marker(t.id)} |`)
   }
 }
}
assert.equal(new Set(lineup).size,200)
const stage=['# 物理实验室 · 200 组实验模型展位表','','10 排，每排 20 组。编号与影片的全景镜头对应。每组来自一个不同的实验编号。缩小展示时保留主要构件和材质，省略注解文字，并降低部分曲面的细分。','','| 展位 | 排 | 列 | 实验编号 | 打开课件 | 结构入口 |','| ---: | ---: | ---: | --- | --- | --- |']
lineup.forEach((id,i)=>{
 const t=tasks.find(t=>t.id===id)
 assert.ok(t,id)
 stage.push(`| ${1+i} | ${1+Math.floor(i/20)} | ${1+i%20} | ${id} | ${link(t)} | ${link(t,true)} |`)
})
write('模型库索引',index)
write('三维结构索引',structure)
write('展位表',stage)
assert.equal(new Set(lineupD).size,300)
assert.equal(lineupD.length,300)
const show=['# 物理实验室 · 九册物理同台','','第四版短片全景共 12 排，每排 25 组。按从远到近、从左向右的顺序列出。为控制同屏渲染量，远景使用简化几何并省略注解。点击名称可打开完整模型。','',...stage.slice(4,6)]
lineupD.forEach((id,i)=>{
 const t=tasks.find(t=>t.id===id)
 assert.ok(t,id)
 show.push(`| ${i+1} | ${1+Math.floor(i/25)} | ${i%25+1} | ${id} | ${link(t)} | ${link(t,true)} |`)
})
write('九册物理同台展位表',show)
console.log(intro,'总预设',sum(tasks,t=>examples[t.id].length),'高中预设',sum(seniorTasks,t=>examples[t.id].length),'视图',sum(tasks,t=>t.views.length))
