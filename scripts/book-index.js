// Run with node scripts/book-index.js after updating the course and activity registries.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {course,gradeNames,lessons,related,tasks,levelOf} from '../src/catalog.js'
import {basicMap} from '../src/basic.js'
import {activities,types} from '../src/activity-data.js'

mkdirSync(new URL('../outputs/',import.meta.url),{recursive:true})
const base='http://127.0.0.1:4173/'
const source='https://jyt.hunan.gov.cn/jyt/sjyt/jyzbc/zbczcwj/syjx/202506/t20250605_33692362.html'
const volumes=['八上','八下','九全','B1','B2','B3','X1','X2','X3']
const levels=['初中','高中']
const kinds=['guide','compare','tune']
const formal=lessons.filter(l=>l.id!=='P0.0'&&l.book!=='S')
const stations=new Map(tasks.map(t=>[t.id,t]))
const lookup=new Map(formal.map(l=>[l.id,l]))
const directory=basicMap(course)
const entries=new Map(activities.map(a=>[a.key,a]))
const byId=(a,b)=>a.id.localeCompare(b.id,'en',{numeric:true})
const unique=values=>[...new Set(values)]
const text=str=>String(str).replace(/[\r\n]+/g,' ').replaceAll('|','&#124;')
  .replaceAll('[','&#91;').replaceAll(']','&#93;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const local=(id,label)=>'['+text(label)+']('+base+'#'+id+')'
const row=(...cells)=>'| '+cells.join(' | ')+' |'
const bookLink=book=>'['+gradeNames[book]+'](#'+gradeNames[book]+')'
const count=(arr,predicate)=>arr.filter(predicate).length
const stationLink=(t,stage)=>local(t.id,t.id+' '+t.title)+(levelOf(t.lesson)!==stage?'（'+levelOf(t.lesson)+'装置）':'')
const list=(items,stage)=>items.map(t=>stationLink(t,stage)).join('、')||'—'
const links=new Map(formal.map(l=>[l.id,unique(related(l).map(t=>t.id)).map(id=>stations.get(id))]))
const primary=l=>links.get(l.id).filter(t=>t.lesson===l.id)
const secondary=l=>links.get(l.id).filter(t=>t.lesson!==l.id)
const missing=group=>group.filter(l=>!links.get(l.id).length)
const shared=group=>group.filter(l=>!primary(l).length&&secondary(l).length)
const chapters=group=>unique(group.map(l=>l.chapter))
const inBook=book=>formal.filter(l=>l.book===book).sort(byId)
const activityCounts=group=>[...kinds.map(kind=>count(group,a=>a.kind===kind)),group.length]
const totalChapters=volumes.reduce((n,book)=>n+chapters(inBook(book)).length,0)

// Reject broken references before touching either output. A missing association, on the
// other hand, is a legitimate curriculum gap and belongs in the printed report.
assert.equal(stations.size,tasks.length,'实验编号重复')
assert.equal(entries.size,activities.length,'活动地址重复')
assert.equal(lookup.size,formal.length,'课节编号重复')
assert.equal(formal.length,217,'请重核九册正式课节数')
assert.equal(directory.length,147,'请重核两个学段基本目录的项目数')
for(const l of formal){
  assert.ok(volumes.includes(l.book)&&l.title&&l.chapterTitle,l.id)
  for(const t of links.get(l.id))assert.ok(t,l.id+' 课节指向未知实验')
}
for(const [i,stage] of levels.entries()){
  const group=directory.filter(d=>d.stage===stage)
  assert.equal(group.length,[68,79][i],stage+'目录项数')
  group.forEach((d,j)=>{
    assert.equal(d.n,j+1,stage+'目录顺序')
    assert.ok(d.name&&d.ids.length,stage+d.n)
    for(const id of d.ids)assert.ok(stations.has(id),stage+d.n+' 未知实验 '+id)
  })
}
for(const a of activities){
  const t=stations.get(a.task.id)
  assert.ok(t&&a.title&&kinds.includes(a.kind)&&types[a.kind],a.key)
  assert.equal(a.key,t.id+'~'+a.kind)
  assert.equal(a.book,lookup.get(t.lesson)?.book,a.key)
  assert.equal(a.stage,levelOf(t.lesson),a.key)
  if(a.kind==='compare')assert.equal(a.a.samples.length,3,a.key)
  if(a.kind==='tune')assert.ok(a.a.goal,a.key)
}
for(const id of stations.keys())assert.ok(entries.has(id+'~guide'),id+' 缺少基础实验')

const covered=group=>group.length-missing(group).length
const sharedCount=shared(formal).length
const report=[
  '# 物理实验室 · 九册教材实验核对','',
  '九册共 **'+totalChapters+' 章、'+formal.length+' 个正式课节**。'+(missing(formal).length
    ?'其中 '+missing(formal).length+' 节尚无实验入口。':'每一节都能从课程目录打开实验。')
    +(sharedCount?'其中 '+(covered(formal)-sharedCount)+' 节有归在本节的实验，'+sharedCount+' 节全部借用其他课节的实验。':'所有正式课节均有以本节内容为主的实验。'),'',
  '初中按人教修订版三册组织，高中按人教版必修与选择性必修六册组织。课名采用项目教学短标题。统计排除初中导入 P0.0 和高中选修拓展 S。','',
  '在项目目录运行 `npm run dev` 后，点击下表的实验名即可打开本地课件。要查看同一装置可做的不同任务，见[实验活动索引](./实验活动索引.md)。','',
  '## 分册核对','',
  '“主课节”指实验在项目目录中归属的课节。“只借用”指该课节需要打开其他课节的实验。表中统计课节数，多个课节可能共用一套装置。','',
  row('学段','教材','章数','正式课节','有主课节实验','只借用','无关联'),
  row('---','---','---:','---:','---:','---:','---:')
]
for(const book of volumes){
  const group=inBook(book)
  report.push(row(levelOf(group[0].id),bookLink(book),chapters(group).length,group.length,
    count(group,l=>primary(l).length),shared(group).length,missing(group).length))
}
report.push(row('合计','九册',totalChapters,formal.length,covered(formal)-sharedCount,sharedCount,missing(formal).length),
  '','[按初中基本目录查找](#初中基本目录) · [按高中基本目录查找](#高中基本目录)','',
  '## 教材逐章核对','',
  '先按教材找章，再按课节找实验。右栏列出跨节使用的装置。链接表示有相关现象可演示，具体测量方法、误差和适用范围请查看各实验的原理说明。')
for(const book of volumes){
  const group=inBook(book)
  report.push('','### '+gradeNames[book])
  for(const chapter of chapters(group)){
    const block=group.filter(l=>l.chapter===chapter)
    report.push('','#### 第 '+chapter+' 章　'+block[0].chapterTitle,'',
      row('课节编号','课节名称','主课节实验','关联其他课节的实验'),row('---','---','---','---'))
    for(const l of block)report.push(row(l.id,text(l.title),list(primary(l),levelOf(l.id)),list(secondary(l),levelOf(l.id))))
  }
}
report.push('','## 实验教学基本目录核对','',
  '编号按湖南省教育厅转发的[教育部《中小学实验教学基本目录》（2023 年版）]('+source+')中初中、高中物理两表分别排列。'
  +'下列 '+directory.length+' 项的主题短名、课堂提示和装置对应关系均为项目自拟，供备课时与原目录逐项对照。','',
  '一个主题可以组合多个实验，同一实验也可支撑多个主题。跨学段引用已标出。目录条目不另计入活动数。涉及实物测量、接线、故障排查等操作，虚拟演示只体现课件中已实现的环节。')
for(const stage of levels){
  const group=directory.filter(d=>d.stage===stage)
  report.push('','### '+stage+'基本目录','','共 '+group.length+' 个物理主题，按本学段的目录序号排列。','')
  const withTips=group.some(d=>d.tip)
  report.push(row('目录序号','项目教学主题',...(withTips?['课堂提示']:[]),'对应实验'),
    row('---:','---',...(withTips?['---']:[]),'---'))
  for(const d of group)report.push(row(d.n,text(d.name),...(withTips?[text(d.tip||'—')]:[]),list(d.ids.map(id=>stations.get(id)),stage)))
}

const [guides,comparisons,targets,total]=activityCounts(activities)
const index=[
  '# 物理实验室 · 实验活动索引','',
  '**'+total+' 项课堂活动**分为 '+guides+' 项基础实验、'+comparisons+' 项对照测量和 '+targets+' 项目标调试。'
    +'这些任务共用 '+stations.size+' 个实验台编号，包含仪器、原理模型和应用场景。','',
  '活动按实验台的主课节归册。同一个实验台上的不同任务分别计数。一个任务中的多次采样、重复操作和预设切换只计一次。跨课节使用同一装置时，可查[九册教材实验核对](./九册教材实验核对.md)。','',
  '在项目目录运行 `npm run dev` 后，点击活动题目进入本地实验。也可进入[初中活动]('+base+'?activities=junior)或[高中活动]('+base+'?activities=high)筛选。','',
  '- **基础实验**按提示操作，逐步观察或记录。','- **对照测量**保持其他条件不变，按表中的三组取值采集读数并判断趋势。',
  '- **目标调试**只改变指定参数，达到目标后点击「检验读数」。','',
  row('学段','教材',...kinds.map(k=>types[k]),'活动合计'),row('---','---','---:','---:','---:','---:')
]
for(const book of volumes){
  const group=activities.filter(a=>a.book===book)
  index.push(row(levelOf(inBook(book)[0].id),bookLink(book),...activityCounts(group)))
}
for(const stage of levels)index.push(row(stage,'小计',...activityCounts(activities.filter(a=>a.stage===stage))))
index.push(row('合计','九册',guides,comparisons,targets,total))
let ordinal=0
for(const book of volumes){
  const group=inBook(book)
  index.push('','## '+gradeNames[book])
  for(const chapter of chapters(group)){
    const block=group.filter(l=>l.chapter===chapter)
    const rows=activities.filter(a=>a.book===book&&lookup.get(a.task.lesson).chapter===chapter)
    if(!rows.length)continue
    index.push('','### 第 '+chapter+' 章　'+block[0].chapterTitle,'',
      row('序号','主课节','实验台','类型','打开活动','任务提示'),row('---:','---','---','---','---','---'))
    for(const entry of rows){
      const {kind,key,title,task:t,a}=entry
      const note=kind==='guide'?t.steps.length+' 个步骤':kind==='compare'
        ?a.samples.map(([x])=>x+(a.unit?' '+a.unit:'')).join('、'):'调整'+a.axis
      index.push(row(++ordinal,t.lesson,text(t.id+' '+t.title),types[kind],local(key,title),text(note)))
    }
  }
}
assert.equal(ordinal,activities.length,'活动表遗漏')

function write(file,rows){
  writeFileSync(new URL('../outputs/'+file+'.md',import.meta.url),rows.join('\n')+'\n')
}
write('九册教材实验核对',report)
write('实验活动索引',index)
console.log('正式课节',formal.length,'有实验入口',covered(formal),'基本目录主题',directory.length,
  '基础实验',guides,'对照测量',comparisons,'目标调试',targets,'活动合计',total)
