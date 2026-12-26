import dc from './parts-electric-dc.js'
import magnetic from './parts-electric-magnetic.js'
import junior from './parts-electric-junior.js'
import {oscillation,detector} from './hs-electric.js'
import {pi,navy,blue,red,aqua,copper,brass,ceramic,black,clear,f,path,range,click,detail,label,note,sign,shell,turns} from './parts-electric-kit.js'

function resonator(k,s){
 const a=oscillation(s),ratio=a.we/(a.we+a.wm),x=-2.687,y=2.267
 const intensity=Math.abs(a.u/s.u)
 for(const i of [-1,1]){
   const Y=y+i*.947
   k.part(i>0?'上极板':'下极板',i>0?'放电时电场能减小，反向充电后极板极性对调。':'两块极板所带的电荷始终等量异号。',[.86,-.681*i,0],()=>{
    k.playable(k.cyl(x,Y,0,1.146,.124,k.steel))
    k.cyl(x,Y-i*.06,0,1.099,.018,brass)
    k.cyl(x,Y+i*.138,0,.137,.204,k.steel)
    for(let j=0;j<Math.round(intensity*11);j++){
     const angle=2.4*j,r=.287*Math.sqrt(j+1)
     sign(k,[x+r*Math.cos(angle),Y-i*.149,r*Math.sin(angle)],i*a.u>0,.078)
    }
    if(intensity>.001)label(k,[x,Y,1.216],i*a.u>0?'+':'−',i*a.u>0?red:blue,.286)
   })
 }
 k.part('电场','电容器电压为零时电场能也为零。',[.86,0,0],()=>{
   k.cyl(x,y,0,.918,.326,clear(blue,.076+.19*ratio))
   if(intensity>.007)for(const X of [-.628,0,.628]){
     const d=(.173+.643*k.open)*Math.sign(a.u)
     k.arrow([x+X,y+d,0],[x+X,y-d,0],blue,.018+.023*intensity)
   }
   label(k,[x,.428,.424],k.hidden?'电场能':'电场能 '+f(ratio*100,0)+'%',blue)
 })
 const b=2.458
 k.part('电感线圈','电流变化时自感电动势阻碍电流的变化。',[-.742,0,0],()=>{
   shell(k,b,y,0,2.644,.857,.091,black)
   const tips=turns(k,b,y,0,2.328,.935,16,.071)
   for(let j=0;j<2;j++){
    const p=tips[j],side=j?1:-1
    k.hot(k.cyl(p[0],p[1]+.128,0,.101,.274,brass),(a,dx,dy,tap)=>tap?{play:!a.play,t:0}:null)
    k.rod(p,[p[0]+.148*side,p[1]+.147,0],.035,copper)
   }
   k.playable(k.cyl(b,y,0,1.035,2.653,clear(blue,.014),'x'))
   note(k,[b,y+.94,0],[b,4.161,.112],'电感线圈')
 })
 k.part('线圈磁场','磁场能与电流的平方成正比，电流最大时磁场能最多。',[-.742,0,0],()=>{
   const v=Math.sqrt(1-ratio)
   k.line([[b-1.698,y,0],[b+1.698,y,0]],'#c79664',.127)
   if(v<=.005)k.ring(b,y,0,.099,.017,red)
   if(v>.005){
    const d=1.583*Math.sign(a.i)
    k.arrow([b-d,y,0],[b+d,y,0],red,.016+.046*v)
    for(let i=0;i<4;i++){
      const phi=i*pi/4
      k.line(path(61,t=>{
        const h=(1.173+.366*v)*Math.sin(t*2*pi)
        return [b+1.754*Math.cos(t*2*pi),y+h*Math.cos(phi),h*Math.sin(phi)]
      }),'#cf7757')
    }
   }
   label(k,[b,.428,.424],k.hidden?'磁场能':'磁场能 '+f((1-ratio)*100,0)+'%',red)
 })
 const c=1-k.open,X=x+c*.86,Y=.947-c*.681,B=b-c*.742
 k.part('连接导线','上极板开始放电时，约定流向线圈的电流为正。',[0,0,0],()=>{
   k.tube([[X,y+Y+.156,0],[X,3.704,0],[-1.279,3.882,0],[B-1.301,3.844,0],[B-1.164,y+1.138,0]],.042,red)
   k.tube([[X,y-Y-.115,0],[X,.919,0],[.376,.792,0],[B+1.566,.878,0],[B+1.567,2.735,0],[B+1.164,y+1.138,0]],.042,black)
   if(Math.abs(a.i)>.000001){
     const d=.612*Math.sign(a.i)
     k.arrow([-.114-d,3.956,.172],[-.114+d,3.956,.172],aqua,.036)
   }
 })
 label(k,[x,4.163,.178],'电容器')
}

function lightSensor(k,s){
 const a=detector(s),y=2.367,r=1.212
 const adjust=(start,dx,dy)=>({lux:range(start.lux+dy*352,0,1000)})
 k.part('透光保护层','入射光透过保护层到达光敏半导体。',[3.063,0,-.299],()=>{
   k.hot(k.cyl(-3.063,y,.671,r,.169,clear('#92c6de',.213),'z'),adjust,'ns-resize')
   k.ring(-3.063,y,.671,r,.039,k.steel)
   for(const i of [-1,0,1]){
     const h=y+i*.504
     k.arrow([-4.316,h+.374,1.786],[-3.189,h,.821],clear('#ffad24',.237+.743*s.lux/1000),.019+.027*s.lux/1000)
   }
   note(k,[-3.063,y-r,.709],[-3.063,.57,.714],'透光保护层')
   label(k,[-3.111,4.067,.694],s.lux+' lx',blue)
 })
 k.part('光敏半导体','光照增强会增加载流子浓度，使光敏电阻减小。',[0,0,0],()=>{
   k.hot(k.cyl(0,y,0,r,.198,{color:'#b07646',roughness:.68},'z'),adjust,'ns-resize')
   k.cyl(0,y,.104,r-.048,.014,clear('#ece4a1',.25+.658*Math.sqrt(s.lux/1000)),'z')
   note(k,[.013,y+r,.015],[.042,4.19,0],'光敏层')
 })
 k.part('叉指电极','两组指状电极相互交错，电流经光敏层在两极间通过。',[0,0,-.081],()=>{
   for(const side of [-1,1]){
     const X=side*.768
     k.box(X,y,.233,.118,1.571,.066,copper,.023)
     for(let j=-4;j<=4;j++){
       if((j%2===0)!==(side===1))continue
       k.box(X*.111,y+j*.177,.233,1.308,.077,.069,brass,.021)
     }
     k.hot(k.cyl(X,y-.756,.233,.103,.153,k.steel,'z'),click(start=>({lux:start.lux<100?800:20})),'pointer')
   }
   note(k,[-.331,y-.711,.239],[.012,.538,.272],'叉指电极')
 })
 k.part('陶瓷基片与引脚','基片负责绝缘支撑，引脚将电极接入分压电路。',[-3.086,0,.242],()=>{
   const x=3.086
   k.cyl(x,y,-.526,r,.268,ceramic,'z')
   k.ring(x,y,-.39,r-.038,.033,k.steel)
   for(const i of [-1,1]){
     const X=x+i*.768
     k.rod([X,.411,-.677],[X,y-.756,-.677],.057,k.steel)
     k.rod([X,y-.756,-.671],[X,y-.756,-.104],.052,k.steel)
     k.cyl(X,y-.756,-.384,.139,.113,brass,'z')
   }
   note(k,[x,y+r,-.416],[x,4.084,-.352],'陶瓷基片')
   label(k,[x,.526,-.774],'引脚')
 })
 if(!k.hidden)label(k,[0,-.062,.043],f(a.r)+' kΩ · '+(a.lit?'灯亮':'灯灭'),aqua)
}

export default {
 ...dc,...magnetic,...junior,
 E12:detail('拆解振荡回路','点击极板或绕组播放，电场能与磁场能相互转化',resonator,{yaw:-18,pitch:18}),
 E13:detail('拆解光敏电阻','上下拖动保护层或光敏层调节光照度，点击金属触点切换明暗',lightSensor,{yaw:-14,pitch:12})
}
