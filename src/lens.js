import {imageFor,clamp,roundTo} from './optics.js'
import {createBench} from './bench.js'
const initial={u:30,f:10,d:15,rays:true,labels:true}
const views=['三维实物','光路图','成像观察']
const lab={
 id:'4.2.8',lab:'T01',lesson:'P5.3',title:'凸透镜成像规律',views,initial,
 question:'蜡烛靠近凸透镜时，怎样移动光屏才能再次得到清晰的像？',
 steps:['保持透镜和光屏中心与烛焰中心等高。先将焦距固定在 10 cm，把物距设为 30 cm。','左右拖动光屏找到最清晰的像。打开「成像观察」，判断像的正倒与大小，记录这组数据。','将物距依次改为 20、15、10、5 cm。逐次调屏并记录，观察一倍、二倍焦距处的变化。','物距调到 12 cm。光屏接不到清晰像就一定是虚像吗？到光路图中观察出射光的方向。'],
 principle:'物距大于两倍焦距时，得到倒立缩小的实像。物距等于两倍焦距时，实像等大。在一倍和两倍焦距之间，得到倒立放大的实像。物距等于焦距时没有有限像。物距小于焦距时，透过镜片能看到正立放大的虚像。模型按理想薄透镜近轴成像计算，光屏最远距镜 30 cm，成像标记以烛焰为准。',
 controls:s=>[
 {type:'range',key:'u',label:'物距',symbol:'u',min:5,max:40,step:.1,unit:'cm',digits:1},
 {type:'range',key:'f',label:'焦距',symbol:'f',min:5,max:15,step:.1,unit:'cm',digits:1},
 {type:'range',key:'d',label:'光屏距离',min:5,max:30,step:.1,unit:'cm',digits:1},
 {type:'toggle',key:'rays',label:'显示光线'},
 {type:'toggle',key:'labels',label:'器材标注'}],
 normalize(s){return {...s,u:roundTo(clamp(s.u,5,40)),f:roundTo(clamp(s.f,5,15)),d:roundTo(clamp(s.d,5,30))}},
 hint(s,view){return view===views[0]?'拖动蜡烛或光屏调节距离，拖动空白处旋转视角':view===views[1]?'拖动蜡烛或光屏，观察光线的交点':'左侧为光屏上的实际效果，右侧为成像示意'},
 readouts(s){const a=imageFor(s);return [['物距',s.u.toFixed(1)+' cm'],['焦距',s.f.toFixed(1)+' cm'],['光屏距离',s.d.toFixed(1)+' cm'],['像距',a.infinite?'∞':a.v.toFixed(1)+' cm'],['成像情况',a.infinite||a.virtual?a.kind:a.focused?a.kind:a.outside?'实像超程':'未对焦']]},
 mount(el,set,get){
   const stage=document.createElement('div'),front=document.createElement('div')
   stage.className='bench';front.className='flat-lens'
   el.append(stage,front)
   let bench,unavailable=typeof WebGL2RenderingContext==='undefined',state=get(),flatDrag
   function update(s,v,ctx={}){
     state=s
     if(v===views[0]&&!bench&&!unavailable){
       try {bench=createBench(stage,set,get)} catch(e){console.warn('三维渲染不可用，启用光路侧视',e); unavailable=true;stage.replaceChildren()}
     }
     const three=v===views[0]&&!!bench
     stage.hidden=!three;front.hidden=three
     if(three)bench.update(s,ctx.hidden)
     else front.innerHTML=v===views[2]?detail(s,ctx.hidden):diagram(s,ctx.hidden,unavailable&&v===views[0])
   }
   front.onpointerdown=e=>{
     const item=e.target.closest('[data-drag]')
     if(!item)return
     const svg=front.querySelector('svg'), k=item.dataset.drag
     flatDrag={x:e.clientX,k,initial:state[k],scale:1/(svg.getScreenCTM().a*13)}
     front.setPointerCapture(e.pointerId)
   }
   front.onpointermove=e=>{if(flatDrag){const {x,k,initial,scale}=flatDrag;set({[k]:initial+(e.clientX-x)*scale*(k==='u'?-1:1)})}}
   front.onpointercancel=front.onlostpointercapture=front.onpointerup=()=>flatDrag=null
   return {update,reset(){bench?.reset()},get camera(){return bench?.camera},get fallback(){return unavailable},destroy(){bench?.destroy();el.replaceChildren()}}
 }
}
export default [lab]
function diagram(s,hide,fallback){
 const a=imageFor(s),cx=577,y=229,x=cx-s.u*13,img=cx+a.v*13,screen=cx+s.d*13,f=s.f*13,H=65
 const stroke=(x1,y1,x2,y2,c,w,dash='')=>'<line x1="'+x1+'" x2="'+x2+'" y1="'+y1+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>'
 const txt=(X,Y,label,size=17,c='#364866')=>'<text x="'+X+'" y="'+Y+'" font-size="'+size+'" fill="'+c+'" text-anchor="middle">'+label+'</text>'
 const arrow=(X,h,c,dash='')=>stroke(X,y,X,y-h,c,5,dash)+'<path d="M'+(X-9)+' '+(y-h+Math.sign(h)*15)+'l9 '+(-Math.sign(h)*15)+' 9 '+(Math.sign(h)*15)+'Z" fill="'+c+'"/>'
 const pts=[[cx-2*f,'2F'],[cx-f,'F'],[cx+f,'F′'],[cx+2*f,'2F′']]
 const A='#f0871f',B='#118ce5',D='#536783',stop=screen
 const rays=[[y-H,H/f,A],[y,H/(13*s.u),B]]
 return `<svg viewBox="0 0 1040 455" role="img" aria-label="凸透镜光路图">
 <defs><linearGradient id="lgb"><stop stop-color="#61b4f4"/><stop offset=".5" stop-color="#f5ffff"/><stop offset="1" stop-color="#88cbff"/></linearGradient>
 <clipPath id="area"><rect width="1040" height="372" y="26"/></clipPath></defs>
 ${fallback?txt(520,20,'当前设备使用二维光路视图'):''}
 ${stroke(14,y,1026,y,D,1.4,'9 6')}
 <path d="M577 92 Q527 229 577 366 Q627 229 577 92Z" fill="url(#lgb)" stroke="#3095dc" stroke-width="2"/>
 ${pts.map(([k,t])=>'<circle cx="'+k+'" cy="229" r="4" fill="'+D+'"/>'+txt(k,y+25,t)).join('')}
 <g clip-path="url(#area)">${s.rays?rays.map(([Y,k,c])=>stroke(x,y-H,cx,Y,c,2.5)+stroke(cx,Y,stop,Y+(stop-cx)*k,c,2.5)+(a.virtual?stroke(cx,Y,img,y-H*a.m,c,2,'6 5'):'')+'<path transform="translate('+((x+cx)/2)+' '+((y-H+Y)/2)+') rotate('+(Math.atan2(Y-y+H,cx-x)*180/Math.PI)+')" fill="'+c+'" d="M-6 -5L6 0 -6 5Z"/>').join(''):''}
 ${!hide&&!a.infinite&&(a.virtual||a.focused)?arrow(img,H*a.m,'#2474e1',a.virtual?'5 4':''):''}</g>
 <g data-drag="u" style="cursor:ew-resize"><rect x="${x-20}" y="126" width="40" height="160" fill="transparent"/>${arrow(x,H,'#eb671d')}${s.labels?txt(x,130,'物体'):''}</g>
 <g data-drag="d" style="cursor:ew-resize"><rect x="${screen-17}" y="100" width="40" height="264" fill="transparent"/><rect x="${screen+2}" y="106" width="8" height="248" rx="4" fill="#8097af"/>${s.labels?txt(screen,84,'光屏'):''}</g>
 ${s.labels?txt(cx,68,'凸透镜'):''}
 ${stroke(57,397,967,397,D,1.3)}
 ${Array.from({length:71},(_,i)=>stroke(57+13*i,397,57+13*i,i%5===0?382:390,D,1.3)+(i%5===0?txt(57+i*13,422,i,15):'')).join('')}${txt(1000,422,'cm',15)}
 </svg>`
}
function detail(s,hide){
 const a=imageFor(s)
 const symbol=(x,h,mag,blur=false)=>`<g transform="translate(${x},211) scale(${mag})" ${blur?'filter="url(#defocus)"':''}><rect x="-15" y="3" width="30" height="93" rx="5" fill="#f0543f"/><path d="M0 -44C-4 -26 -17 -17 -10 -8Q0 3 9 -8C18 -19 2 -35 0 -44" fill="#ff991b"/><path d="M0 -22Q-12 -1 0 -6Q11 -6 0 -22" fill="#ffed88"/></g>`
 const soft=Math.min(18,1.5+Math.abs(s.d-a.v)*2.5)
 const scale=a.infinite?1:Math.min(1,1.28/Math.abs(a.m))
 return `<svg viewBox="0 0 900 420"><defs><filter id="defocus" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="${soft}"/></filter><clipPath id="snap"><rect x="38" y="67" width="380" height="275" rx="14"/></clipPath></defs>
 <g font-size="20" text-anchor="middle" fill="#283952"><text x="229" y="39">光屏观察</text><text x="671" y="39">${!hide&&a.virtual?'透镜中的虚像':'物与像的大小对比'}</text>
 <rect x="38" y="67" width="380" height="275" rx="14" fill="white" stroke="#b7c4d6" stroke-width="4"/>
 <rect x="480" y="67" width="380" height="275" rx="14" fill="#edf6ff" stroke="#b7ccdf" stroke-width="2"/>
 <g clip-path="url(#snap)">${a.virtual||a.infinite?'<ellipse cx="228" cy="209" rx="94" ry="111" fill="#ffeac8" opacity=".65" filter="url(#defocus)"/>':symbol(228,0,-s.d/s.u,!a.focused)}</g>
 ${hide?'':a.infinite?'<text x="669" y="211">无有限像</text>':'<path d="M500 211H840" stroke="#8097af" stroke-dasharray="6 6"/>'+symbol(585,0,scale)+symbol(755,0,a.m*scale)+'<text x="585" y="328" font-size="16">物</text><text x="755" y="328" font-size="16">像</text>'}
 <text x="228" y="385" font-size="17">${hide?'请判断屏上的像':a.focused?'光屏已对焦':a.virtual||a.infinite?'无法在光屏上成像':'未对焦'}</text>
 <text x="670" y="385" font-size="17">${hide?'已隐藏结论':a.kind+(a.infinite?'':'  ·  '+Math.abs(a.m).toFixed(2)+' 倍')}</text></g></svg>`
}
