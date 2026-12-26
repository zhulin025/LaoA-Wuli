// One definition supplies the apparatus, exploded view, records and parameter scan.
import {clamp,range,select} from './measure-tools.js'
const tidy=n=>+n.toPrecision(10)
const fmt=n=>typeof n==='number'?+n.toPrecision(5):String(n)
const escape=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const text=([,x,u])=>fmt(x)+(u?' '+u:'')
const digits=n=>(String(n).split('.')[1]||'').length
const snapped=(a,v)=>tidy(clamp(a[2]+Math.round((v-a[2])/a[4])*a[4],a[2],a[3]))
function curveView(spec){
 return (el,set,get)=>{
   const box=document.createElement('section')
   box.className='scan'
   box.innerHTML='<div><label>改变 <select aria-label="横坐标"></select></label><label>观察 <select aria-label="纵坐标"></select></label></div><svg viewBox="0 0 780 328" role="img" aria-label="参数与实验读数"></svg>'
   const [xAxis,yAxis]=box.querySelectorAll('select'),svg=box.lastChild
   const option=(name,id)=>{const opt=document.createElement('option');opt.value=id;opt.textContent=name;return opt}
   spec.ranges.forEach((a,i)=>xAxis.append(option(a[1],i)))
   const rows=spec.read(get())
   const numeric=rows.map((r,i)=>r[1]!==''&&Number.isFinite(Number(r[1]))?i:-1).filter(i=>i>=0)
   const indexes=numeric.length?numeric:rows.map((_,i)=>i)
   for(const i of indexes)yAxis.append(option(rows[i][0],i))
   const key=spec.ranges[0]
   const first=spec.read({...get(),[key[0]]:key[2]}),last=spec.read({...get(),[key[0]]:key[3]})
   yAxis.value=indexes.find(i=>String(first[i][1])!==String(last[i][1])&&rows[i][0]!==key[1])??indexes[0]
   const add=(x,y,str,anchor='middle',color='#47607d',size=16)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}">${escape(str)}</text>`
   const line=(x,y,u,v,c='#d5e1f1')=>`<path d="M${x},${y} L${u},${v}" stroke="${c}" />`
   function paint(s,v,context={}){
     const a=spec.ranges[+xAxis.value],i=+yAxis.value,row=spec.read(s)[i]
     const [key,name,min,max,step,,unit]=a, count=Math.max(1,Math.min(72,Math.round((max-min)/step)))
     const scale=x=>110+(x-min)*628/(max-min)
     const values=[...new Set([...Array.from({length:count+1},(_,j)=>snapped(a,min+(max-min)*j/count)),s[key]])].sort((a,b)=>a-b)
     const sample=values.map(x=>spec.read({...s,[key]:x})[i])
     const cats=[...new Set(sample.map(r=>r[1]))]
     const continuous=sample.every(r=>isFinite(Number(r[1]))&&r[1]!==''&&r[2]===row[2])
     const ys=sample.map(r=>continuous?Number(r[1]):cats.indexOf(r[1]))
     const hi=Math.max(...ys),lo=Math.min(...ys),pad=hi===lo?Math.max(1,Math.abs(lo)*.1):0
     const y=b=>253-195*(b-lo+pad)/(hi-lo+2*pad)
     const tick=n=>Math.abs(n)>99999||(n&&Math.abs(n)<.001)?n.toExponential(2):+n.toPrecision(4)
     const marker=scale(s[key])
     let out=add(110,28,row[0]+(row[2]?' / '+row[2]:''),'start','#162f53',18)
     for(let j=0;j<=4;j++){
       const x=110+j*157
       out+=line(x,47,x,253)+add(x,281,tick(min+j*(max-min)/4))
     }
     out+=line(110,253,738,253,'#90a8c6')+add(738,313,name+(unit?' / '+unit:''),'end')
     if(context.hidden){svg.innerHTML=out+add(412,147,'先预测曲线的变化，再显示结果');return}
     if(!continuous&&cats.length>7){svg.innerHTML=out+add(405,145,text(row),'middle','#145fbd',29);return}
     const marks=continuous?Array.from({length:5},(_,j)=>lo-pad+j*(hi-lo+2*pad)/4):cats.map((_,j)=>j)
     for(const z of marks)out+=line(110,y(z),738,y(z))+add(98,y(z)+6,continuous?tick(z):String(cats[z]).slice(0,7),'end',undefined,15)
     const pts=ys.map((val,i)=>[scale(values[i]),y(val)])
     if(continuous)out+=`<polyline points="${pts.join(' ')}" fill="none" stroke="#1872e5" stroke-width="3.5" stroke-linejoin="round"/>`
     if(!continuous||count<=24)out+=pts.map(([x,v])=>`<circle cx="${x}" cy="${v}" r="4" fill="#176add"/>`).join('')
     out+=line(marker,48,marker,253,'#ec8a25')+`<circle cx="${marker}" cy="${y(ys[values.indexOf(s[key])])}" r="7" stroke="white" stroke-width="2.5" fill="#ee8521"/>`
     svg.innerHTML=out+add(737,28,name+' '+s[key]+' '+(unit||'')+'    ·    '+text(row),'end','#1557ae',18)
   }
   function scrub(e){
     const a=spec.ranges[+xAxis.value]
     const x=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()).x
     set({[a[0]]:snapped(a,a[2]+(x-110)*(a[3]-a[2])/628)})
   }
   svg.onpointerdown=e=>{svg.setPointerCapture(e.pointerId);scrub(e)}
   svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))scrub(e)}
   xAxis.onchange=yAxis.onchange=()=>set({})
   el.append(box)
   const initialY=yAxis.value
   return {update:paint,reset(){xAxis.value='0';yAxis.value=initialY},destroy(){box.remove()}}
 }
}
export function lessonFrom(spec){
 const {id,title,icon,lesson,question,principle,steps,ranges,choices=[],also=[]}=spec
 const initial={...spec.initial}
 for(const [k,,,v] of choices)initial[k]=v
 for(const [k,,,,,v] of ranges)initial[k]=v
 const controls=[...choices.map(([k,n,o])=>select(k,n,o)),...ranges.map(([k,n,a,b,h,,u])=>range(k,n,a,b,h,u||'',Math.max(digits(a),digits(h))))]
 const [axis,name,min,max,,start,unit]=ranges[0]
 const sample=[min,max,snapped(ranges[0],(min+max)/2)].filter(x=>x!==start).slice(0,2)
 return {id,lesson,also,title,icon,initial,lab:id,question,principle,steps,extension:true,
  views:['参数图'],controls:()=>controls,
  examples:spec.examples??[['初始设置',{}],...sample.map(x=>[name+' '+x+' '+(unit||''),{[axis]:x}])],
  normalize(s){for(const a of ranges)s[a[0]]=snapped(a,s[a[0]]);return s},
  readouts:s=>spec.read(s).map(r=>[r[0],text(r)]),
  hint:()=> '切换横纵坐标，拖动图线取样 · 其余条件保持不变',
  mount:curveView(spec)
 }
}
export function rigFrom(spec){
 const {center=[0,2.1,0],height=5.45,span=10,pitch=15,yaw=-14,animate=false,detail='拆解装置',detailFrame={},ranges}=spec
 const handle=ranges[0]
 return {center,height,span,yaw,pitch,animate,detail,
  hint:spec.hint||('横拖装置调节'+handle[1]+' · 切换参数图比较读数'),
  detailHint:'点选部件查看用途，拖动进度条分离或装回',
  detailFrame:{span:span*1.23,height:height*1.28,...detailFrame},
  draw(k,s){
    // Work in assembled coordinates. Restore the real lift method in the exploded view.
    const tools=Object.create(k)
    tools.open=0
    const pieces=[]
    tools.lift=(name,note,v,fn)=>pieces.push(k.part(name,note,[0,0,0],fn))
    spec.draw(tools,s,k.time)
    const targets=pieces.flatMap(p=>p.objects).filter(o=>o.isMesh&&o.visible&&o.material.isMeshStandardMaterial&&!o.material.transparent)
    if(!targets.some(o=>o.userData.action)){
      const adjust=(s,dx,dy,click)=>click?null:{[handle[0]]:snapped(handle,s[handle[0]]+dx*(handle[3]-handle[2])/5)}
      for(const o of targets)k.hot(o,adjust,'ew-resize')
    }
  },
  drawDetail(k,s){spec.draw(k,s,k.time)}
 }
}
