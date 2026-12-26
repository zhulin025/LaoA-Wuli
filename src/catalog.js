import {juniorMatches} from './basic.js'
import lens from './lens.js'
import buoyancy from './buoyancy.js'
import circuit from './circuit.js'
import measure from './measure.js'
import reflection from './reflection.js'
import statics from './statics.js'
import magnetic from './magnetic.js'
import highIndex from './high-school.json' with {type:'json'}
import {extensionTasks} from './extensions.js'
import high from './senior.js'
import {inStudio} from './studio.js'
import rigs from './rigs.js'
import course from './junior-school.json' with {type:'json'}

// Keep each bench's recommended first experiment at the top of its group.
const modules=[lens,buoyancy,circuit,measure,reflection,statics,magnetic]
const prepare=t=>inStudio(t,rigs[t.id])
const extensions=extensionTasks.map(prepare)
const links=l=>extensions.filter(t=>t.lesson===l.id||(t.lesson.startsWith('P')===l.id.startsWith('P')&&t.also.includes(l.id))).sort((a,b)=>Number(b.lesson===l.id)-Number(a.lesson===l.id))
const seniorLessons=highIndex.map(l=>({...l,labs:[...links(l).map(t=>t.id),...l.labs]}))
const order=(a,b)=>a.lesson.localeCompare(b.lesson,'en',{numeric:true})
const seniorTasks=[...high.map(prepare),...extensions.filter(t=>!t.lesson.startsWith('P'))].sort(order)
export const juniorTasks=[...modules.flat().map(prepare).sort((a,b)=>a.lab.localeCompare(b.lab)),...extensions.filter(t=>t.lesson.startsWith('P')).sort(order)]
export {course,seniorTasks,seniorLessons}
export const tasks=[...juniorTasks,...seniorTasks]
export const lessons=[...course.lessons,...seniorLessons]
export const gradeNames={
 '八上':'八年级上册','八下':'八年级下册','九全':'九年级全一册',
 B1:'必修第一册',B2:'必修第二册',B3:'必修第三册',
 X1:'选择性必修第一册',X2:'选择性必修第二册',X3:'选择性必修第三册',S:'选修拓展'
}
export const levelOf=id=>id.startsWith('P')?'初中':'高中'
export const byLesson=id=>lessons.find(l=>l.id===id)
export const requiredHS=new Set(['M09','M02','M03','M04','M08','M05','M06','E02','L01','E03','E04','E05','W01','W02','W04','W05','E09','E11','E13','W06','W07'])
export function related(l){
 if(l.labs)return l.labs.map(id=>seniorTasks.find(t=>t.id===id)).filter(Boolean)
 const additional={
   'P1.3':['4.1.5'],'P5.1':['4.2.8'],'P6.4':['4.1.2'],'P7.3':['4.1.6'],'P10.3':['4.2.4'],
   'P15.2':['4.2.11'],'P15.3':['4.2.11'],'P16.4':['4.2.12'],'P17.2':['4.2.12'],'P17.4':['4.2.11']
 }
 const direct=l.activities.flatMap(n=>juniorMatches(course.activities[n-1])).map(id=>juniorTasks.find(t=>t.id===id)).filter(Boolean)
 return [...new Set([...links(l),...direct,...juniorTasks.filter(t=>!t.extension&&(t.lesson===l.id||l.standardIds.includes(t.id)||additional[l.id]?.includes(t.id)||l.activities.some(n=>course.activities[n-1].lab===t.lab&&t.id===course.labs.find(x=>x.id===t.lab)?.required[0])))])]
}

// Names used by the gallery, the printable index and the subject filter.
export function topicOf(t){
 const {book,chapter:n}=byLesson(t.lesson)
 if(book==='八上'||book==='八下'||book==='九全'){
   if(n===2)return '声音与振动'
   if(n===4||n===5)return '光学与成像'
   if(n===3||n===13||n===14)return '热学与热机'
   if(n===9||n===10)return '压强与浮力'
   if(n===11||n===12)return '功与机械'
   if(n<=8)return '测量、力与运动'
   if(n<=19)return '电路与用电'
   if(n===20)return '磁与电机'
   return '通信与能源'
 }
 if(book==='B1'||(book==='X1'&&n===1))return '运动与力'
 if(book==='B2')return '曲线运动与能量'
 if(t.id==='EM24'||t.id==='EM27'||t.id==='EM28'||(book==='X2'&&n===1))return '电磁场中的运动'
 if(book==='B3')return n<=10?'静电场':'电路与测量'
 if(book==='X1')return n===4?'光学与成像':'振动与波'
 if(book==='X2')return n<=3?'感应与交流电':'通信与传感器'
 return n<=3?'分子与热学':'近代物理'
}
