import {electro,rc,wire,source} from './hs-electric-dc.js'
import {pi,navy,red,blue,aqua,leader,copper,brass,ceramic,black,clear,f,range,detail,label,note,stamp,bolt,shell,sign,vector} from './parts-electric-kit.js'

function fieldLayers(k,s){
 const y=2.328,u=.033
 const field=q=>{
   const e=electro({...s,sign:0},q*s.x,s.y)
   return e&&{x:q*e.ex,y:e.ey}
 }
 const left=field(1),right=s.sign&&field(-1)
 const e1=left||{x:0,y:0},e2=right?{x:right.x*s.sign,y:right.y*s.sign}:{x:0,y:0}
 const sum={x:e1.x+e2.x,y:e1.y+e2.y}
 const norm=Math.max(1,...[e1,e2,sum].map(e=>Math.max(
   Math.hypot(e.x,e.y),1.039*Math.abs(e.x)/(1.437-Math.sign(e.x)*s.x*u),
   1.039*Math.abs(e.y)/(1.314-Math.sign(e.y)*s.y*u)
 )))
 const drag=(a,dx,dy)=>({x:range(a.x+dx/u,-38,38),y:range(a.y+dy/u,-16,16)})
 const valid=electro(s)
 for(const i of [-1,1,0]){
   const x=i*3.245,z=i?-.284:.298,p=[x+s.x*u,y+s.y*u,z+.065]
   const name=i===-1?'左电荷的场':i===1?'右电荷的场':'合电场'
   k.part(name,i?'同一点的电场方向与正试探电荷受力方向一致。':'同一点各场强作矢量加法得到合场强。',[-x,0,-z],()=>{
     k.box(x,y,z-.134,3.039,2.828,.027,clear('#9fcbf4',.13),.01)
     for(let j=-4;j<=4;j++){
       k.line([[x+j*10*u,y-1.322,z-.113],[x+j*10*u,y+1.322,z-.113]],'#c9dcec')
       k.line([[x-1.342,y+j*10*u,z-.113],[x+1.342,y+j*10*u,z-.113]],'#c9dcec')
     }
     if(i&&!(i===1&&!s.sign)){
       const X=x+i*s.d*u/2,pos=i===-1||s.sign>0
       for(let j=0;j<12;j++){
         const a=2*pi*j/12
         const at=l=>[X+l*Math.cos(a),y+l*Math.sin(a),z]
         const d=Math.min(1.22,(1.453-(X-x)*Math.sign(Math.cos(a)))/(Math.abs(Math.cos(a))||1))
         k.arrow(at(pos?.237:d),at(pos?d:.237),pos?'#e19c8b':'#8ab5e0',.017)
       }
       sign(k,[X,y,z],pos,.198)
     }
     k.hot(k.ball(...p,.092,aqua),drag)
     k.hot(k.ring(...p,.166,.015,aqua),drag)
     k.hot(k.ball(p[0],p[1],p[2]+.177,.22,clear(aqua,.012)),drag)
     if(valid){
       const e=i===-1?e1:i===1?e2:sum
       const at=v=>[p[0]+v.x/norm*1.039,p[1]+v.y/norm*1.039,p[2]]
       if(!i){
         for(const [v,c] of [[e1,red],[e2,blue]]){
           k.line([p,at(v),at(sum)],c,.065)
           k.ball(...at(v),.041,c)
         }
       }
       vector(k,p,at(e),i===-1?red:i===1?blue:aqua,.038)
       if(!k.hidden)label(k,[x,.538,z],f(Math.hypot(e.x,e.y),0)+' N/C',i===-1?red:i===1?blue:aqua,.204)
     }
     label(k,[x,4.105,z],i===1&&!s.sign?'未放置右电荷':name)
   })
 }
}
function rcAssembly(k,s){
 const a=rc(s),y=2.355,u=a.u/s.v
 const invoke=(start,dx,dy,click)=>click?{charge:!start.charge}:null
 for(const i of [-1,1]){
   const x=2.681*i,c=i<0?red:blue
   k.part(i<0?'上极板 · 正':'下极板 · 负',i<0?'充电时该板失去电子，带正电。':'电子在该板积累，两板电荷量大小相等。',[-i*2.413,0,0],()=>{
     const plate=k.cyl(x,y,0,1.429,.132,k.steel,'x')
     k.hot(plate,invoke,'pointer')
     k.cyl(x-i*.068,y,0,1.406,.019,brass,'x')
     k.cyl(x+i*.118,y,0,.383,.154,k.steel,'x')
     k.cyl(x+i*.438,y,0,.095,.572,brass,'x')
     k.cyl(x+i*.832,y,0,.195,.353,i<0?k.red:k.blue,'x')
     k.cyl(x+i*1.046,y,0,.082,.109,k.steel,'x')
     k.ring(x,y,0,1.438,.027,k.ink,'x')
     for(let j=0;j<Math.round(u*18);j++){
       const r=.238*Math.sqrt(j+1),ang=j*2.4
       k.ball(x-i*.129,y+r*Math.cos(ang),r*Math.sin(ang),.071,c)
     }
     note(k,[x,y-1.417,0],[x,.388,0],i<0?'正极板':'负极板',c)
     k.shadow(x,.01,0,1.129,3.052)
   })
 }
 k.part('极板间绝缘介质','介质隔开两极板，电场能储存在板间电场中。',[0,0,0],()=>{
   k.playable(k.cyl(0,y,0,1.41,.339,clear('#6cbdf1',.235),'x'))
   for(const i of [-1,1])k.ring(i*.165,y,0,1.394,.021,'#72acc8','x')
   note(k,[0,y+1.417,0],[0,4.289,0],'绝缘介质')
 })
 k.part('板间电场','忽略边缘效应，场强随电压增大而增大。',[0,0,0],()=>{
   const w=.188+2.316*k.open
   for(const h of [-.746,0,.746])for(const z of [-.684,.317]){
     if(u>.001)k.arrow([-w,y+h,z],[w,y+h,z],clear(aqua,.135+.86*u),.02+.016*u)
   }
   if(u<=.001)k.ring(0,y,0,.099,.017,aqua)
   k.line([[-w,y,0],[w,y,0]],leader,.134)
   if(!k.hidden)label(k,[0,.357,0],f(a.u)+' V',aqua)
 })
}
function wireSection(k,s){
 const L=-3.372,X=L+6.744*s.l/100,y=2.254,d=.419*s.d
 const drag=(start,dx)=>({l:range(start.l+dx*100/6.744,30,100)})
 const mat={alloy:copper,ni:k.steel,mn:brass}[s.sample]
 k.part('金属丝','电阻与长度成正比，与横截面积成反比。',[0,0,0],()=>{
   const wireBar=k.cyl(0,y,0,d,7.777,mat,'x')
   k.hot(wireBar,(a,x,dy)=>({d:range(a.d+dy*.09,.2,.5,.01)}),'ns-resize')
   for(const side of [-1,1])k.cyl(side*3.894,y,0,d,.016,k.steel,'x')
   note(k,[-.704,y+d,0],[-.482,3.335,.081],'直径 '+f(s.d)+' mm')
 })
 k.part('有效长度标尺','读出两个接触点间的距离，未接入的部分不计。',[0,.904,0],()=>{
   k.shadow(0,.001,0,9.279,1.584)
   k.box(0,.821,0,8.284,.812,.636,{color:'#d8ae71'},.081)
   k.plate(0,.814,.325,7.995,.701,(c,W,H)=>{
    c.fillStyle='#ffebc3';c.fillRect(0,0,W,H)
    c.textAlign='center';c.font='600 '+H*.242+'px system-ui';c.fillStyle=navy
    for(let i=0;i<=100;i++){
      const x=W*(.5+(-3.372+i*.06744)/7.995)
      c.fillRect(x,0,i%5?1.7:2.6,H*(i%10?i%5?.21:.366:.516))
      if(i%10===0)c.fillText(i,x,H*.843)
    }
    c.fillText('cm',.96*W,H*.846)
   },'elec:detail-ruler')
   k.box((X+L)/2,1.252,.168,X-L,.052,.21,blue,.018)
   for(const i of [-1,1])bolt(k,i*3.967,.92,.349,.055)
 })
 for(const [x,fixed] of [[L,true],[X,false]]){
   k.part(fixed?'固定接线夹':'移动接线夹',fixed?'固定金属丝并确定长度读数的起点。':'移动接触点，保持同一材料与直径。',[0,-.61,0],()=>{
     const c=fixed?k.red:k.blue
     const top=y+d+.923
     k.box(x,y+d+.705,0,.488,.19,.72,k.steel,.041)
     k.cyl(x,top+.09,0,.112,.842,brass)
     for(let j=0;j<7;j++)k.ring(x,top-.266+j*.054,0,.117,.012,copper,'y')
     k.cyl(x,top+.44,0,.257,.292,c)
     k.cyl(x,top+.598,0,.179,.049,k.steel)
     k.cyl(x,top+.631,0,.091,.016,black)
     k.box(x-.209,y+.404,-.204,.099,.783,.114,k.steel)
     k.box(x+.209,y+.404,-.204,.099,.783,.114,k.steel)
     k.box(x,y+.062,-.203,.507,.146,.192,k.steel)
     if(!fixed)pickClamp(k,x,top,drag)
     note(k,[x,top+.61,0],[x+(fixed?-.726:.726),4.431,.043],fixed?'固定夹':'滑动夹',fixed?red:blue)
   })
   k.line([[x,y-d,.248],[x,1.25+.904*(1-k.open),.248]],leader,.073)
 }
 if(!k.hidden)label(k,[0,.069,.485],'R = '+f(wire(s).r,3)+' Ω',aqua)
}
function pickClamp(k,x,top,drag){
 k.hot(k.box(x,top-.179,0,.675,1.807,.79,clear(blue,.007)),drag)
}
function dryCell(k,s){
 const y=2.43
 k.part('锌筒负极','锌筒参与化学反应，也是这类电池的负极。',[2.98,0,0],()=>{
   const x=-2.98
   shell(k,x,y,0,2.74,1.17,.091,k.steel)
   k.cyl(x-1.419,y,0,1.173,.155,k.steel,'x')
   k.cyl(x-1.515,y,0,.88,.053,black,'x')
   k.cyl(x-1.568,y,0,.647,.062,k.steel,'x')
   k.ring(x+1.343,y,0,1.145,.051,k.steel,'x')
   k.cyl(x-.497,y,0,1.181,1.369,k.blue,'x')
   stamp(k,x-.474,y,1.204,1.223,.335,f(s.e,1)+' V','white')
   k.hot(k.cyl(x,y,0,1.198,2.709,clear(blue,.007),'x'),(a,dx)=>({e:range(a.e+dx*.159,1.2,1.8,.1)}))
   note(k,[x-.982,y-.994,.72],[x-.659,.613,.814],'锌筒 · 负极')
 })
 k.part('隔膜与电解质','隔膜允许离子迁移，阻止正负极材料直接接触。',[.671,0,0],()=>{
   shell(k,-.671,y,0,2.571,1.043,.095,{color:'#e4ce98',roughness:.78})
   for(let j=0;j<11;j++)k.ring(-1.912+j*.242,y,0,1.046,.007,'#bb9854','x')
   note(k,[-.843,y+.957,.431],[-.779,4.16,.402],'隔膜与电解质')
 })
 k.part('正极混合料','二氧化锰和导电碳粉组成锌锰干电池的正极混合料。',[-1.38,0,0],()=>{
   shell(k,1.38,y,0,2.326,.887,.64,{color:'#343b43',roughness:.91})
   for(let i=0;i<28;i++){
     const a=i*2.4,d=.351+.434*((i*17)%29)/28
     k.ball(2.539,y+d*Math.cos(a),d*Math.sin(a),.045,'#202733')
   }
   note(k,[1.369,y-.873,.127],[1.014,.667,.137],'正极混合料')
 })
 k.part('碳棒与正极帽','碳棒用来集流，金属帽是电池的正接线端。',[-3.134,0,0],()=>{
   k.cyl(3.134,y,0,.221,2.571,'#242a30','x')
   k.cyl(4.472,y,0,1.018,.154,black,'x')
   k.cyl(4.59,y,0,.92,.107,k.steel,'x')
   k.cyl(4.719,y,0,.375,.202,brass,'x')
   k.ring(4.549,y,0,.978,.029,copper,'x')
   note(k,[3.261,y+.213,0],[3.106,3.603,.284],'集流碳棒')
   note(k,[4.72,y-.331,0],[4.084,.759,.307],'正极帽',red)
 })
 k.shadow(0,.01,0,10.467,3.026)
 if(!k.hidden)label(k,[0,.067,.961],'路端电压 '+f(source(s).u,3)+' V',aqua)
}
export default {
 E01:detail('分解电场','拖动任一绿色探针，比较同一点的两个分场与合场',fieldLayers,{pitch:6,yaw:-5}),
 E02:detail('拆解电容器','点击介质播放，点击极板切换充放电，间距为拆解示意',rcAssembly,{yaw:-30,pitch:16}),
 E03:detail('拆解接线夹','拖动蓝色接线夹改变长度，上下拖动金属丝调节示意直径',wireSection,{pitch:10,yaw:-8}),
 E05:detail('拆解干电池','以锌锰干电池为例，左右拖动蓝色外壳调节模拟电动势',dryCell,{yaw:24,pitch:13})
}
