import {tasks,course,byLesson,levelOf} from './catalog.js'
import {basicMap} from './basic.js'
import sets from './inquiries.json' with {type:'json'}

export const types={guide:'基础实验',compare:'对照测量',tune:'目标调试'}
export const activities=tasks.flatMap(task=>{
 const book=byLesson(task.lesson).book,stage=levelOf(task.lesson)
 return Object.keys(types).filter(k=>k==='guide'||sets[task.id]?.[k]).map(kind=>{
  const a=sets[task.id]?.[kind]
  const title=kind==='guide'?task.question:kind==='compare'?`改变${a.axis}，${a.label}如何变化？`:`调节${a.axis}，使${a.label}达到 ${a.goal}`
  return {task,book,stage,kind,key:task.id+'~'+kind,title,a}
 })
}).sort((a,b)=>a.task.lesson.localeCompare(b.task.lesson,'en',{numeric:true}))
export const directory=basicMap(course)
export const trend=rows=>{
 const [x,y,z]=rows.map(r=>r[2])
 return x<y?(y<z?'逐次增大':'先升后降'):(y>z?'逐次减小':'先降后升')
}
export function measure({task,a},state){
 const read=task.readouts(state)[a.index]
 const controlled=task.controls(task.initial).every(c=>!c.key||c.key===a.key||state[c.key]===task.initial[c.key])
 return {value:String(read?.[1]??'—'),valid:controlled&&read?.[0]===a.label&&!task.block?.(state)}
}
