// Two magnetic experiments. The compass and the field lines use the same
// exterior pole approximation. Screen coordinates have +x right and +y down.
const ink='#193249',dim='#536d83',red='#e24538',blue='#1372e0',field='#3787cf',green='#108b7f'
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const tr=(x,y,o,other='')=>`<g transform="translate(${x} ${y}) ${other}">${o}</g>`
const p=(d,f='none',c='none',w=1,opt='')=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${opt}/>`
const line=(d,c,w=2,opt='')=>p(d,'none',c,w,opt)
const r=(x,y,w,h,a,f,c='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${a}" fill="${f}" stroke="${c}"/>`
const dot=(x,y,a,f,c='none',w=1)=>`<circle cx="${x}" cy="${y}" r="${a}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`
const oval=(x,y,a,b,f,c='none',w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`
const t=(x,y,str,n=16,c=ink,b=550)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${n}" fill="${c}" font-weight="${b}">${str}</text>`
const fill=id=>'url(#mg-'+id+')'
const sh=(o,mode='shadow')=>`<g filter="${fill(mode)}">${o}</g>`
const grad=(id,colors,vert=true)=>`<linearGradient id="mg-${id}" x2="${vert?0:1}" y2="${vert?1:0}">${colors.map((c,i)=>`<stop offset="${100*i/(colors.length-1)}%" stop-color="${c}"/>`).join('')}</linearGradient>`
const button=(id,title,body)=>`<g role="button" tabindex="0" class="mag-hit" data-action="${id}" aria-label="${title}"><title>${title}</title>${body}</g>`
const arrow=(x,y,deg,color=blue,len=26,width=2.5)=>tr(x,y,line(`M${-len/2} 0H${len/2-6}`,color,width)+p(`M${len/2+2} 0l-12 -6 2 6 -2 6Z`,color),`rotate(${deg})`)
const rev=sign=>sign>0?0:180
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const gradDefs=`<defs>
<filter id="mg-shadow" x="-60%" width="220%" y="-60%" height="240%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#164568" flood-opacity=".19"/></filter>
<filter id="mg-slim" x="-35%" width="180%" y="-70%" height="240%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#142c4a" flood-opacity=".27"/></filter>
${grad('card',['#fff','#f1f5fa','#e2ebf4'])}
${grad('black',['#627893','#293d57','#15283f'])}
${grad('red',['#ff9683','#f35244','#c52824'])}
${grad('blue',['#6ac2ff','#2588ee','#1362c9'])}
${grad('shell',['#b1c1d4','#f7fdff','#ccd9e8','#869fb8','#486885'])}
${grad('edge',['#b1c1d4','#f7fdff','#ccd9e8','#869fb8','#486885'],false)}
${grad('gold',['#985421','#f7c56a','#ffe9b2','#c9843c','#74431e'])}
${grad('copper',['#713413','#dd753e','#ffddad','#f3a264','#c55b25','#7b3d16'])}
${grad('coil',['#ad5322','#ffa765','#ffe5bd','#dd7b42','#c6602d','#8c3a0c'])}
</defs>`
const terminal=(x,y,pos)=>dot(x,y+3,14,'#203a54')+dot(x,y,14,fill('shell'),'#8ca6bf')+dot(x,y,11,fill(pos?'red':'black'))+dot(x,y,6,fill('gold'))+dot(x,y,4,'#263441')
const bind=(el,activate)=>{
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 940 480')
  svg.style.cssText='display:block;width:100%;height:100%;font-family:"PingFang SC","Microsoft Yahei",system-ui,sans-serif;user-select:none;-webkit-user-select:none'
  svg.innerHTML=`<style>.mag-hit{cursor:pointer;touch-action:manipulation}.mag-hit:focus-visible{outline:3px solid #1381ed;outline-offset:3px}.mag-hit[data-action="compass"]{touch-action:none;cursor:grab}.mag-hit[data-action="compass"]:active{cursor:grabbing}</style>${gradDefs}<g></g>`
  const root=svg.lastElementChild
  const draw=content=>{
    const old=svg.contains(document.activeElement)?document.activeElement.dataset.action:null
    root.innerHTML=content
    if(old)root.querySelector('[data-action="'+old+'"]')?.focus({preventScroll:true})
  }
  el.appendChild(svg)
  svg.addEventListener('click',e=>{const k=e.target.closest('[data-action]')?.dataset.action;if(k)activate(k)})
  svg.addEventListener('keydown',e=>{
    if ((e.key==='Enter'||e.key===' ')&&e.target.dataset.action){
      e.preventDefault();activate(e.target.dataset.action)
    }
  })
  return {draw,svg}
}
const choose=(key,label,options)=>({type:'select',key,label,options:Object.entries(options)})
const toggle=(key,label)=>({type:'toggle',key,label})

// +x moment: viewed head-on, the closest turns carry current downwards.
const poleSign=s=>s.current==='off'?0:(s.current==='forward'?1:-1)*(s.winding==='down'?1:-1)
const positions={right:[785,226],left:[155,226],top:[470,77],bottom:[470,405]}
const names={right:'右端',left:'左端',top:'正上方',bottom:'正下方',free:'自由移动'}
const dirs=['向右','右下','向下','左下','向左','左上','向上','右上']
const loc=s=>positions[s.position]||[s.x,s.y]
function fieldVector(x,y){
  const dy=y-226,dx=x-633,dx2=x-307
  const m1=Math.max(1,Math.hypot(dx,2.3*dy))**-3,m2=Math.max(1,Math.hypot(dx2,2.3*dy))**-3
  const bx=dx*m1-dx2*m2,by=dy*(m1-m2)
  const mag=Math.hypot(bx,by)||1
  return [bx/mag,by/mag]
}
function compassAngle(s){
  const [x,y]=loc(s),[bx,by]=fieldVector(x,y)
  return Math.atan2(by,bx)*180/Math.PI+rev(poleSign(s))
}
// RK2 traces from the perpendicular bisector toward each of the two poles.
// The solenoid shell clips the end of each exterior curve.
function trace(offset){
  const pts=[[470,226+offset]]
  let [x,y]=pts[0]
  while(pts.length<320){
    const [nx,ny]=fieldVector(x,y)
    const [u,v]=fieldVector(x-nx*1.5,y-ny*1.5)
    x-=u*3;y-=v*3
    pts.push([x,y])
    if(Math.hypot(x-633,y-226)<4)break
  }
  const path=[...pts.slice(1).reverse().map(([x,y])=>[940-x,y]),...pts]
  return {d:'M'+path.map(([a,b])=>a.toFixed(1)+','+b.toFixed(1)).join('L'),tips:[.23,.5,.77].map(q=>path[Math.round(q*(path.length-1))])}
}
const traces=[-188,-133,-89,96,145,201].map(trace)
function fieldLines(sign){
  const lines=traces.map(({d,tips})=>{
    let a=line(d,'#74addf',1.7)
    for(const [x,y] of tips){
      const [vx,vy]=fieldVector(x,y)
      a+=arrow(x,y,Math.atan2(vy,vx)*180/Math.PI+rev(sign),field,13,1.5)
    }
    return a
  }).join('')
  return lines+line('M14 226H926','#74addf',1.7)+[69,214,726,871].map(x=>arrow(x,226,rev(sign),field,16)).join('')
}
const pitch=32
function solenoid(s,sign,cut){
  const flow=s.current==='forward'?1:-1
  const winding=s.winding==='down'?1:-1
  const startY=226-66*winding
  const front=(i,back=false)=>{
    const x=310+i*pitch+(back?16:0),dy=132*winding*(back?-1:1)
    const y=back?226+66*winding:startY,h=back?25:-25
    const d=`M${x} ${y}c${h} 0 ${h+16} ${dy} 16 ${dy}`
    return line(d,back?'#844323':'#8f4016',12)+line(d,back?fill('copper'):fill('coil'),10.5)+
      line(d,'#fff4df77',1.75,'transform="translate(-2 -1)"')
  }
  let o=line(`M310 ${startY}C267 ${startY+32} 266 337 337 352 M630 ${startY}C686 ${startY} 681 329 603 352`,'#a35125',9)
  o+=line(`M310 ${startY}C267 ${startY+32} 266 337 337 352 M630 ${startY}C686 ${startY} 681 329 603 352`,'#ffc79a',3)
  o+=oval(310,226,20,70,fill('edge'),'#7c94a8')
  o+=seq(10,i=>front(i,true))
  const tube=p('M310 163H630V289H310C284 289 284 163 310 163',fill('shell'),'#8ba2b6')+oval(630,226,20,64,fill('edge'),'#8096ae')+oval(630,226,15,56,fill('black'))
  const turns=seq(10,i=>front(i))
  if(cut){
    o+='<g opacity=".24">'+tube+turns+'</g>'
    o+=r(312,174,313,104,43,'#e8f4fbd9')
    if(sign)for(const y of [189,226,263]){
      o+=line('M310 '+y+'h324',field,1.6)
      for(const x of [372,470,568])o+=arrow(x,y,rev(sign),field,20)
    }
  }else{
    o+=tube+turns
    if(sign)for(const x of [363,459,555]){
      o+=arrow(x,226,sign>0?83:263,'#7c3613',41,7)+arrow(x,226,sign>0?83:263,'#fff',38,3)
    }
  }
  o+=button('reverse','反接电源',terminal(337,352,sign&&flow===1)+terminal(603,352,sign&&flow===-1)+
    t(337,388,sign?flow===1?'+':'−':'○',22,sign&&flow===1?red:ink)+t(603,388,sign?flow===1?'−':'+':'○',22,sign&&flow===-1?red:ink)+
    r(300,326,66,72,5,'transparent')+r(571,326,66,72,5,'transparent'))
  if(sign&&s.poles) {
    for(const side of [-1,1]){
      const n=side===sign
      o+=dot(470+side*222,226,23,'#fafcff',n?red:blue,1.5)+t(470+side*222,234,n?'N':'S',24,n?red:blue,700)
    }
  }
  return o
}
function compass(sign,angle){
  let c=sh(dot(0,4,62,fill('black'))+dot(0,0,62,fill('shell'),'#879caf')+dot(0,0,56,'white','#a6bfd3',2))
  c+=seq(36,i=>`<g transform="rotate(${i*10})">${line('M0 -50v'+(i%9===0?9:4),i%9===0?ink:'#8aa2b9',i%9===0?2:1.1)}</g>`)
  if(sign){
    const blade=p('M-42 0L0 -9V9Z','#2379d5')+p('M42 0L0 -9V9Z','#f54639')+p('M-42 0L0 9L42 0Z','#00254830')
    c+=`<g class="mg-needle" transform="rotate(${angle})">${blade}</g>`+dot(0,0,7,fill('gold'),'#77421d')
    const a=angle*Math.PI/180
    c+=t(27*Math.cos(a)+15*Math.sin(a),5+27*Math.sin(a)-15*Math.cos(a),'N',15,red,680)
  }else c+=t(0,6,'方向不定',16,dim)
  return c
}

function mountCoil(el,set,get){
  const {draw,svg}=bind(el,key=>{
    const s=get()
    if(key==='reverse')set({current:s.current==='forward'?'reverse':'forward'})
    else if(key==='compass')set({position:['right','top','left','bottom'][(['right','top','left','bottom'].indexOf(s.position)+1)%4]})
  })
  let drag,lastAngle=null
  const xy=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
  svg.addEventListener('pointerdown',e=>{
    if(!e.target.closest('[data-action="compass"]')||drag||e.button!==0)return
    e.preventDefault()
    const p=xy(e),[x,y]=loc(get())
    drag={id:e.pointerId,dx:p.x-x,dy:p.y-y}
    svg.setPointerCapture(e.pointerId)
  })
  svg.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const p=xy(e)
    let x=clamp(Math.round(p.x-drag.dx),70,870),y=clamp(Math.round(p.y-drag.dy),70,409)
    if(x>207&&x<733&&y>90&&y<363){
      const nearest=Math.min(x-207,733-x,y-90,363-y)
      if(nearest===x-207)x=207
      else if(nearest===733-x)x=733
      else if(nearest===y-90)y=90
      else y=363
    }
    if(y>360&&Math.min(Math.abs(x-337),Math.abs(x-603))<74)x=x<337?263:x<470?411:x<603?529:677
    set({position:'free',x,y})
  })
  svg.addEventListener('lostpointercapture',()=>drag=null)
  return {update(s,view,{hidden=false}={}){
    const sign=poleSign(s),angle=compassAngle(s)
    const fieldVisible=s.lines&&sign
    const close=view==='内部磁场'
    draw((fieldVisible?fieldLines(sign):'')+solenoid({...s,poles:s.poles&&!hidden},sign,close)+
      tr(...loc(s),button('compass','拖动小磁针或按回车切换观察点',compass(sign,angle))))
    if(!drag&&sign&&lastAngle!==null&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const delta=((angle-lastAngle+540)%360)-180
      if(Math.abs(delta)>2)svg.querySelector('.mg-needle')?.animate([{transform:'rotate('+(angle-delta)+'deg)'},{transform:'rotate('+angle+'deg)'}],{duration:260,easing:'cubic-bezier(0.23,1,0.32,1)'})
    }
    lastAngle=sign?angle:null
  },destroy(){svg.remove()}}
}
const coil={
  id:'4.2.9',lab:'T11',lesson:'P20.2',title:'通电螺线管的外部磁场',
  question:'单独反转电流，或同时改变绕向与电流，磁极各怎样变化？',
  steps:['闭合回路，拖动小磁针，分别记录两端和正上方红色 N 极的朝向。','保持绕向不变，反接电源，回到同一位置比较磁针方向。','再改变绕向，和最初的结果比较。切换内部磁场，用右手安培定则验证。'],
  principle:'用右手四指顺着线圈电流弯曲，拇指指向螺线管 N 极。小磁针的红色 N 极指向当地磁场方向。磁感线在外部从 N 到 S，在内部从 S 到 N。外部方向采用等效两极近似，忽略地磁场。断电时磁针方向不定。',
  initial:{current:'forward',winding:'down',position:'right',x:785,y:226,lines:true,poles:true},
  views:['线圈实物','内部磁场'],
  controls(){return [choose('current','电流方向',{forward:'左端流入',reverse:'右端流入',off:'断开电源'}),choose('winding','绕线方式',{down:'前侧向右下绕',up:'前侧向右上绕'}),choose('position','小磁针位置',names),toggle('lines','外部磁感线'),toggle('poles','标出磁极')]},
  readouts(s){
    const sign=poleSign(s),direction=dirs[(Math.round(compassAngle(s)/45)+8)%8]
    return [['电流入口',{forward:'左端',reverse:'右端',off:'已断开'}[s.current]],['绕向',s.winding==='down'?'前侧右下':'前侧右上'],['左极 / 右极',!sign?'无':sign>0?'S / N':'N / S'],['观察点',s.position==='free'?'('+s.x+', '+s.y+')':names[s.position]],['N 极朝向',sign?direction:'不定']]
  },
  hint(s){return poleSign(s)?'拖动小磁针，观察红色 N 极的方向':'已忽略地磁场，断电后磁针没有指定方向'},
  mount:mountCoil,
}


// Motion along ±x, with field along ±y. The front rail (B) is closer to the
// viewer. A positive signal means B -> A in the moving rod and into G's red post.
const moveNames={right:'向右切割',left:'向左切割',down:'竖直向下',up:'竖直向上',still:'保持静止'}
const vertical=s=>s.motion==='up'||s.motion==='down'
const motionSign=s=>s.motion==='still'?0:['right','down'].includes(s.motion)?1:-1
const inductionSign=s=>s.closed&&!vertical(s)?motionSign(s)*(s.flipped?-1:1):0
const flux=s=>s.flipped?'向上':'向下'
const reason=s=>!s.closed?'回路断开，电流计不偏转':!motionSign(s)?'导体静止，电流计回零':vertical(s)?'导体沿磁场方向或反向移动，不切割磁感线':'点击导体可定格，反转运动或磁场可改变偏向'
function detector(s,sign){
  const color=s.closed?green:dim
  let panel=sh(r(27,104,255,286,23,fill('shell'),'#8ba3b9')+r(27,95,255,285,23,fill('card'),'#b8c7d5'))
  panel+=r(41,110,227,198,15,'#c5d3e0','#a6b8cb')+r(44,114,221,191,12,'#fff','#e2e9ee')
  panel+=t(154,147,'灵敏电流计',17,ink)
  const polar=(i,length)=>[154+Math.sin(i*.18)*length,287-Math.cos(i*.18)*length]
  panel+=line('M'+polar(-5,101)+'A101 101 0 0 1 '+polar(5,101),ink,1.7)
  panel+=seq(21,i=>{
    const j=(i-10)/2
    return line('M'+polar(j,101)+'L'+polar(j,i%2===0?88:94),j===0?red:ink,1.55)+
      (i%10===0?t(polar(j,118)[0],polar(j,118)[1]+5,j===0?'0':j>0?'+':'−',18,j===0?ink:dim):'')
  })
  panel+=t(154,247,'G',23,ink,650)
  panel+=`<g class="mg-pointer" transform="translate(154 287) rotate(${sign*s.speed*.18*180/Math.PI})">${p('M-2.3 0L0 -106L2.3 0Z',red,'#b5281b',.45)}</g>`
  panel+=dot(154,287,10,fill('shell'),'#73859d')+dot(154,287,5,fill('black'))
  panel+=terminal(82,344,true)+terminal(228,344,false)+t(108,349,'+',17,red)+t(205,349,'−',17,dim)
  const toggle=sh(r(312,321,99,51,10,fill('card'),'#b6c8d9'))
  panel+=button('connect','切换开关',toggle+line(s.closed?'M329 346H394':'M329 346L386 309','#b67f40',7)+
    dot(329,346,7,fill('gold'),'#784420')+dot(394,346,7,fill('gold'),'#784420')+
    t(361,400,s.closed?'已闭合':'已断开',16,color))
  return panel
}

function blocks(s){
  const block=(y,n)=>sh(p(`M433 ${y+6}l25 -16h378l-25 16Z`,n?'#ff9b85':'#95c8ff')+
    p(`M811 ${y+6}l25 -16v54l-25 16Z`,n?'#ab352b':'#215cad')+
    r(432,y+5,380,54,5,fill(n?'red':'blue'),n?'#ce332c':'#175eb9')+
    t(622,y+42,n?'N':'S',28,'white',700))
  let o=block(32,!s.flipped)+block(387,s.flipped)
  if(s.arrows)for(let j=0;j<6;j++){
    const x=461+j*64
    o+=line('M'+x+' 99V373','#69a0db',1.75,'stroke-dasharray="7 6"')
    for(const y of [123,234,349])o+=arrow(x,y,s.flipped?270:90,'#4e96da',16,2)
  }
  return o
}
function dcLead(d,c){
  return line(d,'#34547928',9,'transform="translate(0 4)"')+line(d,c,7)+line(d,'#ffffff70',1.5,'transform="translate(0 -1)"')
}
function leads(s,flat){
  if(flat)return ''
  const stack=vertical(s)
  const back=stack?[584,325]:[426,196]
  const front=stack?[668,354]:[510,276]
  let o=dcLead(`M82 344C56 422 18 466 160 453S291 424 299 316Q303 191 382 192L${back}`,red)
  o+=dcLead('M228 344Q249 399 329 346','#2f4561')
  o+=dcLead(`M394 346Q420 ${front[1]+15} ${front}`,'#2f4561')
  o+=dot(82,344,5,red)+dot(228,344,5,'#254460')
  return o
}
function guide(s,flat){
  let o=''
  const stack=vertical(s)
  const rail=(d)=>line(d,'#546e86',13)+line(d,'#b7cedf',11)+line(d,'#fafcff',3,'transform="translate(-2 -2)"')
  if(flat) {
    o+=r(34,411,243,39,11,'#ffffffba')+t(156,436,'从 B 端看向 A 端',17,ink)
    return o
  }
  if(stack) {
    o+=rail('M584 127V325')+rail('M668 156V354')
    for(const [x,y] of [[584,127],[668,156],[584,325],[668,354]])o+=dot(x,y,8,fill('edge'),'#7e93a9')
  } else {
    o+=rail('M426 196H783')+rail('M510 276H867')
    for(const [x,y] of [[426,196],[783,196],[510,276],[867,276]])o+=dot(x,y,8,fill('edge'),'#7e93a9')
  }
  return o
}
function copperRod(s,sign,flat) {
  const stack=vertical(s)
  const x=84,y=stack?29:80,a=Math.atan2(y,x)*180/Math.PI,length=Math.hypot(x,y)
  const dir=motionSign(s)
  let o=''
  if(flat){
    o+=dot(0,0,21,fill('gold'),'#704726',2)+dot(0,0,16,'#fdf6e5','#d4983b')
    if(sign===1)o+=line('M-7 -7L7 7 M7 -7L-7 7',ink,3.5)
    else if(sign===-1)o+=dot(0,0,5,ink)
    o+=dot(0,0,36,'transparent')
  }else{
    const beam=r(-length/2-8,-9,length+16,18,8,fill('copper'),'#9d4c22')+
      [-length/2,length/2].map(x=>r(x-6,-12,12,24,5,fill('shell'),'#879eb3')).join('')
    o+=sh(tr(0,0,beam,'rotate('+a+')'),'slim')
    if(sign&&s.arrows)o+=arrow(0,0,a+(sign===1?180:0),'#fff',49,3.2)
    o+=dot(-x/2-4,-y/2-23,13,'#f7fbffe3')+dot(x/2+4,y/2+23,13,'#f7fbffe3')+t(-x/2-4,-y/2-17,'A',18,ink,650)+t(x/2+4,y/2+29,'B',18,ink,650)
    o+=r(-52,-46,104,92,10,'transparent')
  }
  if(dir){
    const aa=rev(dir)+(stack?90:0)
    const sx=stack?-86:0,sy=stack?0:flat?-51:-102
    o+=r(sx-(stack?33:41),sy-(stack?41:30),stack?55:82,stack?82:43,12,'#f7fbffc9')+arrow(sx,sy,aa,green,65,3.6)+t(sx+(stack?-20:0),sy+(stack?6:-12),'v',19,green,650)
  }
  return button('freeze','定格或继续观察',o)
}

function mountInduction(el,set,get){
  const {draw,svg}=bind(el,key=>{
    if(key==='connect')set({closed:!get().closed})
    if(key==='freeze'&&motionSign(get()))set({paused:!get().paused})
  })
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let frame=0,phase=.5,last=0,rod=null,state,flat=false,previousAngle=null
  const paint=()=>{
    if(!rod)return
    const verticalMove=vertical(state)
    const x=verticalMove?626:flat?622:646.5
    const y=flat?234:verticalMove?240.5:236
    const offset=(phase-.5)*(verticalMove?(flat?105:160):flat?246:286)
    rod.setAttribute('transform','translate('+(x+(verticalMove?0:offset))+' '+(y+(verticalMove?offset:0))+')')
    // Each pass restarts at the opposite limit. No reverse stroke is simulated.
    rod.style.opacity=state.paused||reduced.matches?'1':String(Math.min(1,.35+Math.min(phase,1-phase)*28))
  }
  function run(ts){
    if(last)phase=(phase+motionSign(state)*Math.min(50,ts-last)*state.speed/11200+1)%1
    last=ts; paint()
    frame=requestAnimationFrame(run)
  }
  const play=()=>{
    cancelAnimationFrame(frame)
    last=0
    if (motionSign(state)&&!state.paused&&!reduced.matches)frame=requestAnimationFrame(run)
    paint()
  }
  reduced.addEventListener('change',play)
  return {
    update(s,view,{hidden=false}={}){
      if(state?.motion!==s.motion)phase=.5
      state=s
      flat=view==='方向图'
      const sign=inductionSign(s)
      let content=blocks(s)+detector(s,sign)+leads(s,flat)+guide(s,flat)
      content+='<g class="mg-moving">'+copperRod(s,sign,flat)+'</g>'
      if(flat){
        content+=r(496,321,252,38,13,'#ffffffeb')+t(622,347,hidden?'观察电流计':sign===1?'⊗   由 B 到 A，指向纸内':sign===-1?'⊙   由 A 到 B，指向纸外':'无感应电流',17,ink)
      }
      if(s.paused&&motionSign(s))content+=t(150,63,'已定格',17,green)
      draw(content)
      const angle=sign*s.speed*.18*180/Math.PI
      if(previousAngle!==null&&angle!==previousAngle&&!reduced.matches){
        svg.querySelector('.mg-pointer').animate([previousAngle,angle].map(x=>({transform:'translate(154px,287px) rotate('+x+'deg)'})),{duration:220,easing:'cubic-bezier(0.23,1,0.32,1)'})
      }
      previousAngle=angle
      rod=svg.querySelector('.mg-moving')
      play()
    },
    reset(){phase=.5;last=0;previousAngle=null},
    destroy(){cancelAnimationFrame(frame);reduced.removeEventListener('change',play);svg.remove()}
  }
}
const induction={
  id:'4.2.10',lab:'T12',lesson:'P20.6',title:'产生感应电流的条件',
  question:'导体在磁场中运动，回路里就一定有感应电流吗？',
  steps:['闭合开关，分别选静止、向右、竖直向下，记录电流计的偏转情况。','保持向右切割，断开开关再观察。重新闭合后反转运动方向。','只交换磁极，观察偏转方向。再同时反转磁场与运动方向，核对前次记录。'],
  principle:'在此模型中，闭合回路中的一段导体切割磁感线时产生感应电流。运动方向或磁场方向单独反转，电流反向。两者一起反转，电流方向不变。导体沿磁场移动时不切割磁感线。电流计示意相对偏转，每趟均为一次同向扫过。',
  views:['导轨装置','方向图'],
  initial:{motion:'right',closed:true,flipped:false,speed:3,paused:false,arrows:true},
  controls(s){return [choose('motion','导体运动',moveNames),{type:'range',key:'speed',label:'相对速率',min:1,max:5,step:1,unit:'档',disabled:!motionSign(s)},toggle('closed','闭合开关'),toggle('flipped','交换磁极'),toggle('arrows','显示方向'),{type:'button',label:s.paused?'继续演示':'定格观察',disabled:!motionSign(s),action(s,set){set({paused:!s.paused})}}]},
  normalize(s,patch){if('motion' in patch)s.paused=false;return s},
  readouts(s){const dir=inductionSign(s);return [['回路',s.closed?'闭合':'断开'],['磁场',flux(s)],['运动',moveNames[s.motion]],['相对速率',motionSign(s)?s.speed+' 档':'0'],['指针',!dir?'不偏转':dir>0?'向右':'向左']]},
  hint:reason,mount:mountInduction,
}

export default [coil,induction]
