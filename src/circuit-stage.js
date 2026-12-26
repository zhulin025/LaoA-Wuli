import { calculate, wiringOptions, ranges } from './circuit-model.js'

// Draw the same two instruments on the workbench and in the close-up reader.
const ink='#18334a', blue='#1274ec', muted='#526d85', red='#db3c32', dark='#24374a'
const fill=k=>'url(#dc-'+k+')'
const shape=(d,f='none',stroke='none',width=1,extra='')=>`<path d="${d}" fill="${f}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`
const line=(d,s=ink,w=2,extra='')=>shape(d,'none',s,w,extra)
const rect=(x,y,w,h,r,f,s='none',extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" ${extra}/>`
const dot=(x,y,r,f,s='none',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
const tx=(x,y,t,n=16,c=ink,b=550,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${c}" font-size="${n}" font-weight="${b}">${t}</text>`
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const act=(id,label,body,extra='')=>`<g data-act="${id}" tabindex="0" role="button" aria-label="${label}" ${extra}><title>${label}</title>${body}</g>`
const move=(x,y,body)=>`<g transform="translate(${x} ${y})">${body}</g>`
const shadow=(body,large=false)=>`<g filter="${fill(large?'cast':'fine')}">${body}</g>`
const grad=(id,stops,vertical=true)=>`<linearGradient id="dc-${id}" x1="0" y1="0" x2="${vertical?0:1}" y2="${vertical?1:0}">${stops.map((color,i)=>`<stop offset="${(100*i/(stops.length-1)).toFixed(3)}%" stop-color="${color}"/>`).join('')}</linearGradient>`
const defs=`<defs>
  <filter id="dc-cast" x="-35%" y="-40%" width="180%" height="200%">
    <feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#142d44" flood-opacity=".2"/>
    <feDropShadow dx="0" dy="9" stdDeviation="9" flood-color="#102939" flood-opacity=".17"/>
  </filter>
  <filter id="dc-fine" x="-40%" y="-50%" width="180%" height="230%">
    <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#172e44" flood-opacity=".32"/>
  </filter>
  <radialGradient id="dc-bulb" cx=".38" cy=".28" r=".72"><stop stop-color="#fff" stop-opacity=".95"/><stop offset=".8" stop-color="#b4cbe2" stop-opacity=".36"/><stop offset="1" stop-color="#748899" stop-opacity=".68"/></radialGradient>
  <radialGradient id="dc-glow"><stop stop-color="#fff8bc"/><stop offset=".6" stop-color="#ffba37" stop-opacity=".86"/><stop offset="1" stop-color="#ffbe37" stop-opacity="0"/></radialGradient>
  ${grad('card',['#ffffff','#f5f8fc','#e8eff4','#d8e3ed'])}
  ${grad('glass',['#dae4ed','#fff','#fcfeff','#f6f9fc'])}
  ${grad('side',['#b0c2d1','#6d7e91'])}
  ${grad('steel',['#728398','#eef9ff','#c2ccd8','#8193a9','#4c637d'])}
  ${grad('bright',['#abbdd3','#f7ffff','#889caf'])}
  ${grad('dial',['#1d344b','#294058','#415670'])}
  ${grad('navy',['#506678','#24384b','#0a192b'])}
  ${grad('trim',['#fff','#cad8df','#fff','#bccbd7'],false)}
  ${grad('knob',['#4b9bff','#1675ea','#0d60cb','#0453b4'])}
  ${grad('red',['#ff8276','#e64135','#ad2018'])}
  ${grad('gold',['#94642f','#e8bb74','#fff5b4','#e3ae5e','#905827'])}
  ${grad('goldpin',['#b57534','#f8c777','#a57337'])}
  ${grad('copper',['#78402c','#f3bd84','#ffd5aa','#bb6a34','#71402d'])}
  ${grad('coal',['#abc1c8','#658185','#253642'])}
  ${grad('bodyR',['#577faa','#b9dcf4','#93bfe5','#6c9ed0','#38659d'])}
</defs>`
const mounting=(x,y,w,h,r=17)=>shadow(rect(x,y+7,w,h,r,fill('side'),'#8ca1b2')+rect(x,y,w,h,r,fill('card'),'#acbdca')+rect(x+2,y+2,w-4,h-4,r-2,'none','#fff'),true)
const screw=(x,y)=>dot(x,y,4.4,'#829aad')+dot(x,y,3.3,fill('steel'))+line(`M${x-2} ${y+1.7}l4 -3.4`,'#304967',1)
const post=(x,y,positive,linked=false)=>move(x,y,
  dot(0,2,15,'#14253e44')+dot(0,0,14.2,fill('steel'),'#62707c')+dot(0,0,12.4,positive?'#ac2116':'#162432')+dot(0,-1.5,11.6,fill(positive?'red':'navy'))+
  dot(0,-1,9,'none','#ffffff50')+dot(0,-1,6.6,fill('goldpin'))+dot(0,-1,4.6,'#172432')+(linked?dot(0,-1,4,fill('steel')):''))
function dial(m,max,value,wire,failed){
  const low=ranges(m)[0],high=ranges(m)[1],selected=wire!=='none'
  const unit=m==='A'?'电流表':'电压表'
  let body=mounting(-134,-155,268,208,20)
  body+=rect(-125,-147,250,145,13,fill('side'),'#92a4b5')+rect(-122,-144,244,140,11,fill('glass'),'#f6fafc')
  const arc=(r,stroke,w)=>line(`M${-r*Math.sin(.88)} ${-r*Math.cos(.88)} A${r} ${r} 0 0 1 ${r*Math.sin(.88)} ${-r*Math.cos(.88)}`,stroke,w)
  const a=selected&&max===low?blue:'#65768a',b=selected&&max===high?blue:'#65768a'
  body+=arc(111,a,1.3)+arc(92,b,1.3)
  body+=seq(31,i=>{
    const angle=(i/30-.5)*1.76, major=i%10===0
    const f=r=>[r*Math.sin(angle),-r*Math.cos(angle)]
    const tick=(start,end,c)=>line(`M${f(start)}L${f(end)}`,c,major?1.8:1.15)
    let ticks=tick(111,111-(major?11:i%5===0?8:5),a)+tick(92,92+(major?9:i%5===0?6:4),b)
    if (major) {
      const label=(r,v,c)=>tx(f(r)[0],f(r)[1]+5,Number((v*i/30).toFixed(1)),15,c,650)
      ticks+=label(125,low,a)+label(78,high,b)
    }
    return ticks
  })
  body+=tx(0,-36,m,27,'#112f49',600)+tx(-78,-22,'DC',12,muted)+line('M-92 -40 h28','#678298',1.5)+line('M-92 -35 h28','#678298',1.5,'stroke-dasharray="5 6"')
  const angle=((value/max)-.5)*1.76*180/Math.PI
  body+=`<g transform="rotate(${angle})">${shape('M-2.1 0 L0 -116 L2.1 0 Z','#ee3826','#a81b06',.45)}</g>`
  body+=shape('M-18 -4 C-16 -31 16 -31 18 -4Z',fill('steel'),'#68798b')+dot(0,-6,8,fill('navy'))+dot(0,-6,3,fill('bright'))
  body+=shape('M-117 -109Q-36 -150 115 -121L115 -137Q115 -141 106 -141H-112Q-119 -141 -119 -131Z','#ffffff55')
  body+=dot(89,-28,12.5,'#eaf2fa')+dot(87,-30,5.1,'none',muted,1.6)+line('M91 -26L96 -21',muted,1.8)
  body+=rect(-126,-145,252,145,13,'transparent')
  let out=act('zoom'+m,'放大'+unit+'并设置接线',body)
  ;[low,high,0].forEach((v,i)=>{
    const x=-83+83*i, connected=selected&&(max===v||i===2)
    const label=v?v+' '+m:'−'
    let cap=post(x,33,i!==2,connected)
    cap+=tx(x,12,label,14,connected?ink:muted,650)
    if (v&&max===v&&selected) cap+=dot(x,33,17,'none',failed?'#dd4536':blue,2)
    cap+=rect(x-34,0,68,57,5,'transparent')
    out+=act('post'+m+i,i===2?'断开'+unit:'接入 '+label+' 量程',cap)
  })
  return out
}
function supply(on){
  let o=mounting(49,21,202,208,20)+rect(58,29,184,131,13,fill('navy'))
  o+=rect(60,31,180,127,11,fill('dial'))+rect(75,49,150,86,10,'#0f1d2b','#506b86')
  o+=tx(92,72,'DC',13,'#a8bbcb',550,'start')+dot(203,67,4.5,on?'#52f2b1':'#b6cbdc')
  o+=tx(142,116,'6.0',44,'#f1faff',500)+tx(198,116,'V',21,'#b7d3ec')
  o+=tx(150,181,'直流电源',16,muted,550)+tx(95,184,'−',17)+tx(206,184,'+',17,red)
  return o+post(95,207,false,true)+post(206,207,true,true)
}
function knife(on,failed) {
  let body=mounting(49,312,202,104,16)
  body+=rect(70,351,48,27,6,fill('goldpin'))+rect(184,351,47,27,6,fill('goldpin'))
  body+=post(95,365,false,true)+post(206,365,false,true)
  body+=rect(109,351,15,27,4,fill('gold'))+rect(175,350,21,29,5,fill('gold'))
  body+=`<g transform="rotate(${on?0:-35} 115 365)">${shadow(rect(113,357,79,16,4,fill('gold'),'#a16d2d')+rect(129,352,45,24,6,fill('knob'),'#1c5aaf')+seq(4,i=>line('M'+(142+i*6)+' 356v15','#cee7ff',1.8)))}</g>`
  body+=screw(115,365)+dot(112,399,4,failed?red:on?'#12a76e':muted)+tx(156,404,failed?'保护断开':on?'已闭合':'已断开',15,failed?red:ink)
  return act('power',on?'断开开关':'闭合开关',body)
}
function rheostat(s) {
  const f=s.slider/50,x=335+194*f
  let o=mounting(279,306,305,111)
  o+=rect(313,344,238,41,13,fill('steel'),'#8297aa')
  o+=rect(327,344,210,41,3,fill('copper'),'#995526')
  o+=seq(76,i=>line(`M${329+i*2.73} 345v39`,'#622c1880',1.25))
  o+=rect(311,310,14,66,4,fill('bright'),'#8394a5')+rect(539,310,14,66,4,fill('bright'),'#8394a5')
  o+=rect(308,313,249,11,4,fill('steel'),'#8192a2')
  o+=post(303,365,false,true)+post(561,365,true,true)
  o+=tx(299,404,0,13,muted)+tx(553,404,'50 Ω',13,muted)
  o+=line('M321 402H530','#b3c4d7',4)+line('M321 402H'+(321+209*f),blue,4)
  o+=dot(321+209*f,402,5,'#fff',blue,2)
  const tool=shadow(rect(x-11,318,22,42,5,fill('goldpin'),'#997535')+rect(x-22,299,44,31,8,fill('knob'),'#1c5aa6')+seq(4,i=>line('M'+(x-9+6*i)+' 307v15','#bbd9ff',1.9)))
  o+=tool+tx(x,281,s.slider+' Ω',17,blue,620)+line('M'+(x-4)+' 288l4 4 4 -4',blue,1.9)+rect(283,276,296,146,10,'transparent')
  return `<g data-act="slide" role="slider" tabindex="0" aria-label="滑动变阻器" aria-valuemin="0" aria-valuemax="50" aria-valuenow="${s.slider}" aria-valuetext="${s.slider} 欧姆">${o}</g>`
}
function resistor(cx,cy,label,lit=false,compact=false){
  const top=compact?-38:-53,h=compact?76:105
  let o=mounting(-117,top,234,h,15)
  o+=rect(-84,-5,168,10,3,fill('steel'))
  if(lit!==false){
    o+=dot(0,-5,37,fill('navy'))+dot(0,-5,32,fill('gold'))
    o+=dot(0,-5,28,fill('bulb'))
    o+=`<g opacity="${lit}">${dot(0,-5,50,fill('glow'))}</g>`
    o+=line('M-16 9v-22h32v22','#77573f',1.1)+line('M-14 -13l4 -3 4 6 4 -6 4 6 4 -6 4 6 4 -3',lit?'#fffbe1':'#694724',2)
  }else{
    o+=shadow(rect(-53,-19,106,38,8,fill('bodyR'),'#72869e')+rect(-61,-23,19,46,6,fill('steel'))+rect(42,-23,19,46,6,fill('steel')))
    o+=line('M-34 -11h68','#d2edff',1)
  }
  o+=post(-87,0,true,true)+post(87,0,false,true)
  if(lit===false) o+=tx(0,6,label,17,'#122f49',650)
  else o+=tx(0,47,label,14,ink)
  return move(cx,cy,o)
}

// Wires follow the selected points, with a dark outer jacket, lit edge and contact ferrules.
function lead(a,b,c,control){
  const k=`M${a}C${control} ${b}`
  const end=([x,y])=>dot(x,y,8,fill('steel'),'#677c90')+dot(x,y,5.9,c)+dot(x-1.1,y-2,2.3,'#ffffff80')
  const border=c===red?'#9a2a20':c===blue?'#0e4f9a':'#182332'
  return line(k,'#182d4b25',10,'transform="translate(1 4)"')+
    line(k,border,8)+line(k,c,6.5)+line(k,'#ffffff70',1.5,'transform="translate(0 -1.5)"')+end(a)+end(b)
}
const curve=(a,b,bend=50)=>[a[0],a[1]+bend,b[0],b[1]+bend]
function cables(s,d) {
  const a=[s.aMax===.6?348:431,209],am=[514,209],v=[s.vMax===3?670:753,209],vm=[836,209]
  const bat=[206,207], common=[95,207], positive=s.aWire==='reversed'?am:a, negative=s.aWire==='reversed'?a:am
  const vplus=s.vWire==='reversed'?vm:v,vminus=s.vWire==='reversed'?v:vm
  const left=[666,365],right=[840,365],sw=[206,365],slot=[561,365]
  let o=lead([95,365],common,dark,[45,333,42,239])
  const clampCurrent=(from,to,pre,post)=>{
    if(s.aWire==='none') return ''
    if(s.aWire==='wrong')return lead(from,to,red,curve(from,to,124))+lead(bat,a,red,curve(bat,a))+lead(am,common,dark,[545,300,82,254])
    return lead(from,positive,red,pre)+lead(negative,to,red,post)
  }
  const vLeads=(from,to,cc1,cc2)=>{
    if(s.vWire==='none')return ''
    return lead(from,vplus,blue,cc1)+lead(to,vminus,dark,cc2)
  }
  if(!d.pair) {
    o+=clampCurrent(bat,left,curve(bat,positive,80),[521,283,602,246])
    o+=lead([303,365],sw,dark,[287,407,230,431])
    if(s.vWire==='wrong'){
      o+=vLeads(right,slot,[832,277,741,297],[609,223,863,301])
    } else {
      o+=lead(right,slot,dark,[860,478,576,485])
      o+=vLeads(left,right,[601,324,676,300],[900,344,881,282])
    }
  } else if(!d.par){
    const l1=[344,365],r1=[518,365],p1=s.point==='first',p2=s.point==='second'
    if (p2) {
      o+=lead(bat,l1,red,[216,295,266,316])
      o+=clampCurrent(r1,left,[507,303,338,296],[517,257,614,270])
    } else {
      o+=clampCurrent(bat,l1,curve(bat,positive,75),[516,272,322,250])
      o+=lead(r1,left,red,[536,406,646,408])
    }
    o+=lead(right,sw,dark,[879,478,220,491])
    o+=vLeads(p2?left:l1,p1?r1:right,[p2?622:291,277,676,308],[p1?558:891,286,873,323])
  } else {
    const l1=[624,303],r1=[798,303],l2=[624,408],r2=[798,408]
    const entry=[312,354],sol=[879,354]
    if(s.point==='total')o+=clampCurrent(bat,entry,curve(bat,positive,70),[542,315,310,250])
    else o+=lead(bat,entry,red,[235,317,253,316])
    if(s.point==='first')o+=clampCurrent(entry,l1,[363,312,325,235],[538,287,566,230])
    else o+=lead(entry,l1,red,[370,288,604,340])
    if(s.point==='second')o+=clampCurrent(entry,l2,[339,341,377,256],[464,369,574,400])
    else o+=lead(entry,l2,red,[364,410,476,447])
    o+=lead(r1,sol,dark,[850,300,871,309])+lead(r2,sol,dark,[863,408,868,380])
    o+=lead(sol,sw,dark,[909,513,262,494])
    const p2=s.point==='second'
    o+=vLeads(p2?l2:l1,p2?r2:r1,p2?[484,394,617,257]:[601,272,665,253],p2?[882,391,846,289]:[826,288,849,237])
  }
  return o
}

function realScene(s,d){
  let body=supply(d.on)+knife(d.on,d.issue)
  body+=move(431,176,dial('A',s.aMax,d.on?d.I:0,s.aWire,d.fault==='A'))
  body+=move(753,176,dial('V',s.vMax,d.on?d.U:0,s.vWire,d.fault==='V'))
  if(d.par){
    body+=resistor(711,303,'R₁ '+s.r1+' Ω',false,true)+resistor(711,408,'R₂ '+s.r2+' Ω',false,true)
  }else{
    body+=d.pair?resistor(431,365,'R₁ '+s.r1+' Ω'):rheostat(s)
    const bulb=s.sample==='lamp'
    body+=resistor(753,365,d.pair?'R₂ '+s.r2+' Ω':d.specimen,bulb?(d.on?Math.min(1,d.U*d.I*.8):0):false)
  }
  return body+'<g pointer-events="none">'+cables(s,d)+'</g>'
}

// Schematic representation. Meter A always follows the selected current path.
// A disconnected/incorrect arrangement is shown as an open, unpowered circuit.
function diagram(s,d) {
  const active=d.on
  const col=active?'#243d58':'#7790a6',rc=active?blue:muted
  const wire=p=>line(p,col,3)
  const positive=x=>tx(x,50,'+',18,red)
  const node=(x,y)=>dot(x,y,5,col)
  const r=(x,y,label,variable=false,lamp=false)=>{
    const body=lamp?dot(0,0,22,active?'#fff2bf':'white',col,3)+wire('M-15 -15L15 15 M-15 15L15 -15'):rect(-43,-15,86,30,3,'#fff',col,'stroke-width="3"')
    const sliderX=-39+s.slider*78/50
    const slider=variable?wire(`M88 0V-62H${sliderX}V-20`)+shape(`M${sliderX} -13 l-7 -13h14Z`,col):''
    const left=variable?wire('M75 0h-32')+dot(75,0,4,'white',col,2):''
    const variableLabel=variable?tx(0,42,'滑阻  '+s.slider+' Ω',18,rc):tx(0,-33,label,20,ink)
    const content=body+slider+left+variableLabel
    return move(x,y,variable?`<g data-act="slideDiagram" role="slider" tabindex="0" aria-label="滑动变阻器" aria-valuemin="0" aria-valuemax="50" aria-valuenow="${s.slider}">${content}${rect(-83,-70,168,123,7,'transparent')}</g>`:content)
  }
  const meter=(x,y,m)=>{
    const positiveRight=(s[m.toLowerCase()+'Wire']==='reversed')
    const ok=s[m.toLowerCase()+'Wire']!=='none',color=d.fault===m?red:rc
    return act('zoom'+m,'放大'+(m==='A'?'电流表':'电压表'),dot(x,y,27,'#fff',color,3)+
      tx(x,y+9,m,25,color,650)+tx(x+(positiveRight?36:-36),y-11,'+',19,red)+tx(x+(positiveRight?-36:36),y-11,'−',19,muted)+
      tx(x,y+52,ok?s[m.toLowerCase()+'Max']+' '+m:'未接入',16,color))
  }
  // Conventional current goes from the positive (left) battery terminal down the left side.
  let o=wire('M115 238V69H299 M353 69 H469 M491 69H818V238')
  o+=line('M469 39V99',ink,4)+line('M491 53V85',ink,6)+positive(448)+tx(513,50,'−',18,muted)+tx(480,27,'6 V',19)
  o+=act('power',d.on?'断开开关':'闭合开关',rect(250,10,135,109,6,'transparent')+line(d.on?'M299 69H353':'M299 69L347 32',d.issue?red:col,3.8)+dot(299,69,5,'white',col,3)+dot(353,69,5,'white',col,3)+tx(323,103,d.issue?'保护断开':d.on?'闭合':'断开',17,d.issue?red:muted))
  const gap=s.aWire==='none',wrongA=s.aWire==='wrong',wrongV=s.vWire==='wrong'
  const plus=(x,y,m='A')=>meter(x,y,m)
  if(!d.pair){
    o+=wire('M115 238 H337 M423 238H616M747 238H818')
    o+=r(380,238,d.specimen,false,s.sample==='lamp')
    if(s.sample==='lamp')o+=wire('M337 238H358 M402 238H423')
    o+=r(704,238,'',true)
    if(gap) o+=line('M185 238H253','#f2f6fb',8)+dot(185,238,5,'white',col,2)+dot(253,238,5,'white',col,2)+tx(219,221,'断口',16,red)
    else if(!wrongA) o+=plus(219,238)
    if (!wrongV&&s.vWire!=='none'){
      o+=wire('M285 238V368H477V238')+node(285,238)+node(477,238)+plus(380,368,'V')
    }
    if(wrongA)o+=wire('M400 69V151H581V69')+node(400,69)+node(581,69)+plus(491,151)
    if(wrongV)o+=plus(533,238,'V')
  } else {
    const first=s.point==='first',second=s.point==='second',total=s.point==='total'
    const y1=d.par?171:238,y2=d.par?304:238
    const x1=d.par?510:360,x2=d.par?510:643
    if(d.par) {
      o+=wire('M115 238H290V171H715V304H290V238 M715 238H818')
      o+=node(290,238)+node(715,238)
    }else o+=wire('M115 238H818')
    o+=r(x1,y1,'R₁  '+s.r1+' Ω')+r(x2,y2,'R₂  '+s.r2+' Ω')
    const ax=total?202:d.par?370:first?269:545,ay=second?y2:total?238:y1
    o+=plus(ax,ay)
    const a=d.par?(total?286:428):(second?590:total?239:306)
    const b=d.par?(total?716:610):(first?438:744)
    const y=total?238:second?y2:y1
    o+=wire(`M${a} ${y} V393 H${b} V${y}`)+node(a,y)+node(b,y)+plus((a+b)/2,393,'V')
    if(first&&d.par) {
      for (const xx of [a,b]) o+=line(`M${xx} 293V315`,'#eff5fb',8)+wire(`M${xx-8} 304h16 M${xx} 286v5q15 13 0 26v5`)
    }
  }
  return o
}

function chart(s,d,records){
  const fixed=s.kind==='ohm'&&s.mode==='fixedU'
  const lamp=s.sample==='lamp'
  const maxX=fixed?30:6
  const maxY=fixed ? 0.5 : lamp ? 0.4 : Math.max(.4,Math.ceil(6/d.R*10)/10)

  const fromRecord=p=>{
    const sample=calculate(p)
    return {x:fixed?sample.R:sample.U,y:sample.I,held:!fixed||Math.abs(sample.U-2)<1e-6,on:sample.on}
  }
  const points=records.filter(p=>(s.kind==='ohm'&&p.mode===s.mode&&(fixed||p.r===s.r))||
    (s.kind==='unknown'&&p.sample===s.sample)).map(fromRecord).filter(p=>p.on)
  const live=fromRecord(s)

  const yMax=Math.max(maxY,...points.map(p=>p.y),live.on?live.y:0)
  const end=Math.ceil(yMax*10)/10
  const coord=(x,y)=>[114+746*x/maxX,391-305*y/end]
  const pos=p=>coord(p.x,p.y)
  let o=tx(115,43,fixed?'保持 2 V':(s.kind==='unknown'?d.specimen:'固定 '+d.specimen),19,ink,650,'start')
  o+=line('M435 37h37',muted,2,'stroke-dasharray="6 6"')+tx(484,43,'理论',16,muted,550,'start')+dot(575,37,5,blue)+tx(587,43,'已记录',16,muted,550,'start')
  o+=dot(693,37,6,'#fff',blue,2.5)+tx(706,43,'当前',16,muted,550,'start')
  if (fixed) o+=dot(794,37,5,'#dd7722')+tx(806,43,'偏离',16,muted,550,'start')
  o+=seq(6,i=>line(`M${coord(0,end*i/5)}H860`,'#c7d6e6',1)+tx(96,coord(0,end*i/5)[1]+6,Number((end*i/5).toFixed(3)),16,muted,500,'end'))
  o+=seq(7,i=>line(`M${coord(maxX*i/6,0)}V86`,'#c7d6e6',1)+tx(coord(maxX*i/6,0)[0],418,maxX*i/6,17,muted))
  o+=line('M114 76V391H875',ink,2)+tx(76,77,'I / A',18,ink)+tx(848,448,fixed?'R / Ω':'U / V',18)
  const theory=seq(101,i=>{
    const x=fixed?2/end+(30-2/end)*i/100:6*i/100
    const y=fixed?2/x:lamp?(Math.sqrt(36+96*x)-6)/48:x/d.R
    return (i?'L':'M')+coord(x,y)
  })
  o+=line(theory,muted,2.4,'stroke-dasharray="6 7"')
  points.forEach(p=>o+=dot(...pos(p),6,p.held?blue:'#dd7722','white',1.5))
  if(live.on) {
    const [xx,yy]=pos(live),c=live.held?blue:'#dd7722'
    o+=line(`M114 ${yy}H${xx}V391`,c,1.5,'stroke-dasharray="4 5"')
    o+=dot(xx,yy,9,'#ffffff88',c,3.8)
  }
  return o
}

function zoomControls(m,s,d){
  const k=m.toLowerCase(),max=s[k+'Max'],wire=s[k+'Wire'],unit=m==='A'?'电流表':'电压表'
  let o=rect(20,21,900,428,24,'#ffffffea','#d2e1ed')
  o+=act('close','返回接线台',rect(830,36,74,64,15,'transparent')+dot(872,65,22,'#ebf2f9')+line('M864 57l16 16 M880 57l-16 16',ink,2.5))
  o+=`<g transform="translate(288 317) scale(1.66)">${dial(m,max,d.on?(m==='A'?d.I:d.U):0,wire,d.fault===m)}</g>`
  o+=tx(561,89,unit+'读数',24,ink,650,'start')
  o+=tx(561,137,'量程  '+max+' '+m,19,muted,500,'start')
  o+=tx(561,174,'每小格  '+Number((max/30).toFixed(2))+' '+m,19,muted,500,'start')
  o+=tx(561,219,d.pair?'点红色接线柱换挡':'接线方式',18,ink,600,'start')
  if(!d.pair){
    wiringOptions(m).forEach(([key,t],i)=>{
      const x=561+i%2*153,y=239+Math.floor(i/2)*64,active=key===wire
      o+=act('wire'+m+key,t,rect(x,y,141,52,12,active?'#e3f0ff':'#f2f6fa',active?blue:'#d8e3ef')+tx(x+70,y+33,t,17,active?blue:ink))
    })
  }else{
    o+=tx(561,267,'使用测量位置选项切换测点。',18,muted,500,'start')
  }
  o+=tx(561,398,'更换接法或量程后需重新合闸。',16,muted,500,'start')
  return o
}

export function makeBench(el,set,get){
  let view='',zoom='',drag=null,records=[]
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 940 480')
  svg.setAttribute('class','dc-stage')
  svg.style.cssText='width:100%;height:100%;display:block;font-family:"PingFang SC","Microsoft YaHei",system-ui,sans-serif;user-select:none;-webkit-user-select:none'
  svg.innerHTML=`<style>
    .dc-stage [data-act] {cursor:pointer; touch-action:manipulation;outline:none}
    .dc-stage [data-act]:focus-visible{outline:3px solid #1479e8;outline-offset:3px}
    .dc-stage [role=slider]{cursor:ew-resize;touch-action:none}
    @media(hover:hover){.dc-stage [data-act]:hover{filter:brightness(1.035)}}
  </style>${defs}<g class="dc-contents"></g>`
  el.appendChild(svg)
  const canvas=svg.lastElementChild
  const draw=()=>{
    const s=get(), d=calculate(s)
    const active=svg.contains(document.activeElement)?document.activeElement.getAttribute('data-act'):null
    canvas.innerHTML=zoom?zoomControls(zoom,s,d):view==='电路图'?diagram(s,d):view==='关系图'?chart(s,d,records):realScene(s,d)
    if(active) canvas.querySelector('[data-act="'+active+'"]')?.focus({preventScroll:true})
  }
  const choose=act=>{
    if(!act)return
    const s=get()
    if (act==='power'){set({on:!s.on});return}
    if (act==='close'||act.startsWith('zoom')) {
      zoom=act==='close'||zoom?'':act[4]
      draw()
      if(zoom)canvas.querySelector('[data-act="close"]')?.focus({preventScroll:true})
      return
    }
    if(act.startsWith('post')) {
      const m=act[4],k=m.toLowerCase(),i=Number(act[5])
      if(i===2){if(s.kind!=='pair') set({[k+'Wire']:'none'});return}
      const patch={[k+'Max']:ranges(m)[i]}
      if (s[k+'Wire']==='none')patch[k+'Wire']='ok'
      set(patch)
    }
    if(act.startsWith('wire'))set({[act[4].toLowerCase()+'Wire']:act.slice(5)})
  }
  const target=e=>e.target.closest('[data-act]')?.getAttribute('data-act')
  const xOf=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()).x
  const slide=e=>{
    if(!drag||drag.id!==e.pointerId)return
    const slider=Math.min(50,Math.max(0,Math.round(50*(xOf(e)-drag.origin)/drag.w)))
    if(get().slider!==slider)set({slider})
  }
  svg.addEventListener('pointerdown',e=>{
    const act=target(e)
    if(!act?.startsWith('slide')||e.button!==0||drag)return
    e.preventDefault()
    const diagram=act==='slideDiagram',start=diagram?665:335,w=diagram?78:194
    const dx=xOf(e)-(start+get().slider*w/50)
    drag={id:e.pointerId,origin:start+(Math.abs(dx)<(diagram?12:22)?dx:0),w}
    svg.setPointerCapture(e.pointerId)
    slide(e)
  })
  svg.addEventListener('pointermove',slide)
  const end=e=>{if(drag?.id===e.pointerId)drag=null}
  svg.addEventListener('pointerup',end)
  svg.addEventListener('pointercancel',end)
  svg.addEventListener('lostpointercapture',end)
  svg.addEventListener('click',e=>choose(target(e)))
  svg.addEventListener('keydown',e=>{
    const act=target(e)
    if(e.key==='Escape'&&zoom){e.stopPropagation();choose('close');return}
    if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(act)}
    if(act?.startsWith('slide')&&e.key.startsWith('Arrow')){
      e.preventDefault()
      const v=['ArrowDown','ArrowLeft'].includes(e.key)?-1:1
      set({slider:Math.max(0,Math.min(50,get().slider+v))})
    }
  })
  return {
    update(s,next,context={}){
      if(view!==next)zoom=''
      view=next
      records=context.records||[]
      draw()
    },
    reset(){zoom='';drag=null;draw()},
    destroy(){svg.remove()}
  }
}
