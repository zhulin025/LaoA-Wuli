import {adjust,define,click,fix,wire,pedestal,dark,copper,rubber,marine,power,lcd,stand,enamel,lamp,helix,sides,terminal,tag,knob,resistor,amber} from './supp-electric-kit.js'

const sign=s=>s.kind?-1:1, charge=s=>sign(s)*s.n*s.rate*.1602176634
const battery=['U','电源电压',1,6,.5,4,'V']
const segment=s=>s.contact===2?0:s.contact===3?1:s.contact?1-s.p/100:s.p/100
const conduction=s=>1000*s.U/(s.R+[1,500,1e7][s.sample])
const incandescent=s=>s.U===0?0:s.P/3*(s.U/3)**.56
const equivalent=s=>s.par?s.a*s.b/(s.a+s.b):s.a+s.b

function rub(k,s,t){
 const n=Math.min(12,Math.ceil(s.n*s.rate*.12)),x=s.n ? .51*Math.sin(t*3.6):0
 pedestal(k,'摩擦起电台')
 k.lift('绝缘支架与摩擦垫','垫与棒初始电中性。摩擦时其中一件失去电子，另一件获得等量电子。',[0,-.23,1.055],()=>{
   for(const a of [-2.57,1.35])stand(k,a,0,1.997)
   k.box(-.61,2.048,0,4.447,.186,1.323,dark,.042)
   k.box(-.61,2.295,0,4.286,.362,1.139,s.kind?'#dbbc8a':'#af7b9d',.127)
   for(let j=-18;j<=18;j++)k.rod([-.61+.106*j,2.46,-.523],[-.61+.106*j,2.46,.523],.017,enamel)
   for(let j=0;j<n;j++)k.label(-2.457+.323*j,2.309,.589,s.kind?'＋':'−',.201,'#fff')
 })
 k.lift('摩擦棒和握柄','玻璃棒与丝绸摩擦后带正电，橡胶棒与毛皮摩擦后带负电。点击握柄换材料。',[-.69,.985,-.374],()=>{
   k.cyl(x-.658,2.735,0,.244,4.465,s.kind?rubber:'#67aec3','x')
   const grip=k.cyl(x-3.08,2.735,0,.282,.482,marine,'x')
   k.hot(grip,click(q=>({kind:1-q.kind})),'pointer')
   for(let j=0;j<4;j++)k.ring(x-3.24+j*.102,2.735,0,.28,.018,k.steel,'x')
   for(let j=0;j<n;j++)k.label(x-2.531+.33*j,2.725,.254,s.kind?'−':'＋',.184,'#fff')
 })
 k.lift('电荷示值窗','显示根据设定的电子转移数折算的净电荷。画面符号只表示电性和相对量。',[.7,.35,.63],()=>{
   stand(k,2.961,0,1.727)
   k.box(2.961,2.59,0,1.834,1.984,.95,marine,.069)
   for(const d of sides)lcd(k,2.961,2.592+.445*d,.49,1.654,fix(charge(s)*d,2)+' nC')
   k.label(2.961,2.572,.491,'棒  /  垫',.194,'#fff')
   adjust(k,k.cyl(2.961,1.657,0,.286,.192,dark),'n',0,10,1)
 })
}
function twoLamps(k,s){
 const [p,m]=power(k,-3.129,s.U,'U',1,6,.5),b=s.broken===0
 pedestal(k,'支路通断测试',8.65,3.81)
 const inputs=[],outputs=[]
 for(const d of sides){
   const j=d<0?0:1,x=d<0?-.511:2.59,on=d<0?s.closed:b&&(s.position||s.closed)
   const R=j?s.R:10
   k.lift(j?'可拔插灯座 B':'灯座 A',j?'点击方键模拟支路断开。灯座之间并联。':'A 灯的开闭随开关变化。灯丝电阻简化为 10 Ω。',[d*.357,1.026,d*.427],()=>{
     lamp(k,x,-.48,on ? .13+.87*s.U**2/(36*R/5):0)
     for(const h of sides){
       k.rod([x+h*.253,1.04,-.48],[x+h*.651,.883,-.48],.049,copper)
       k.cyl(x+h*.655,.874,-.48,.109,.286,k.gold)
     }
     if(j){
       const key=k.box(x,.854,.315,.718,.25,.348,b?marine:k.red,.061)
       k.hot(key,click(q=>({broken:1-q.broken})),'pointer')
       k.label(x,.852,.503,b?'B 接通':'B 断路',.142,'#fff')
     }
   })
   inputs[j]=[x-.655,.984,-.48];outputs[j]=[x+.655,.984,-.48]
 }
 k.lift('可移位刀开关','点击绝缘手柄，观察控制干路与仅控制 A 支路的区别。',[.093,.29,1.015],()=>{
   const x=s.position?-.438:-1.72,y=s.closed?1.121:1.742,a=[x-.538,1.097,.826],z=[x+.538,1.097,.826]
   k.box(x,.813,.826,1.558,.166,.566,dark,.053)
   for(const pos of [a,z])k.cyl(pos[0],.997,.826,.131,.29,k.gold)
   const end=[x+(s.closed ? .544:.342),y,.826]
   k.rod(a,end,.065,copper)
   k.hot(k.ball(...end,.139,k.red),click(q=>({closed:1-q.closed})),'pointer')
   wire(k,k.red,p,[-2.326,1.28,1.092],a)
   wire(k,k.red,z,[-.989,.958,.42],inputs[0])
   wire(k,k.red,s.position?a:z,[.749,.813,1.437],s.broken?[1.676,1.164,.463]:inputs[1])
   wire(k,rubber,outputs[1],[2.931,.877,-1.33],[.565,.872,-1.309],outputs[0])
   wire(k,rubber,outputs[0],[-1.332,.867,-1.343],[-3.914,.844,-1.325],[-4.176,.959,.412],m)
 })
}
function testClip(k,s){
 const [p,m]=power(k,-3.03,s.U,'U',1,6,.5)
 pedestal(k,'材料导电性',8.61)
 k.lift('双弹簧夹','两铜夹保持相同距离，试样具有相同截面和长度。',[0,-.25,.994],()=>{
   for(const x of [-1.019,1.019]){
     stand(k,x,0,2.382)
     for(const d of sides)k.box(x,2.451+d*.174,0,.468,.071,.424,copper,.033).rotation.z=.121*d*x
     k.cyl(x,2.466,.238,.094,.118,k.gold,'z')
   }
 })
 k.lift('待测材料','点击试样依次换用导体、导电复合材料和绝缘材料。示例阻值相差较大。',[0,1.05,-.524],()=>{
   const h=k.box(0,2.458,0,2.153,.262,.302,[k.steel,dark,'#eece91'][s.sample],.029)
   k.hot(h,click(q=>({sample:(q.sample+1)%3})),'pointer')
   tag(k,0,3.047,0,['合金片','导电胶条','绝缘薄片'][s.sample])
 })
 k.lift('限流与电流检测','限流电阻、试样及电流检测单元串联。绝缘片中的微弱电流用微安读数比较。',[.728,.688,.21],()=>{
   stand(k,2.852,0,1.608)
   k.box(2.852,2.35,0,1.981,1.715,.945,marine,.091)
   lcd(k,2.852,2.725,.494,1.797,fix(conduction(s)*1000,2)+' μA')
   adjust(k,knob(k,2.852,2.04,.521,s.R,100,500,.232),'R',100,500,20)
   for(const d of sides)terminal(k,2.852+.638*d,1.946,.461,d<0?k.red:rubber)
   wire(k,k.red,p,[-1.688,.919,.91],[-1.111,1.325,.66],[-1.019,2.466,.29])
   wire(k,k.red,[1.019,2.466,.29],[1.571,1.613,.78],[2.214,1.946,.649])
   wire(k,rubber,[3.49,1.946,.649],[3.158,.914,1.159],[-2.26,.821,1.288],m)
 })
}
function slider(k,s){
 const x=-2.664+5.328*s.p/100,r=s.R*segment(s)
 pedestal(k,'四端滑动变阻器',8.262,3.42)
 k.lift('瓷筒和电阻丝','下接线柱 A、B 分别接电阻丝两端。金色指示条标出实际接入的区段。',[0,-.193,1.02],()=>{
   k.cyl(0,2.086,0,.523,5.653,enamel,'x')
   helix(k,0,2.086,0,.536,5.328,51,'x',.047)
   for(const d of sides)k.cyl(d*2.804,2.086,0,.612,.138,dark,'x')
   const from=s.contact===1?x:-2.664,to=s.contact===0?x:2.664
   if(r)k.rod([from,2.12,.622],[to,2.12,.622],.049,amber)
 })
 k.lift('导电杆与滑片','上接线柱 C、D 由同一导电杆连接，触片压在电阻丝刮净漆层处。',[.165,1.124,-.662],()=>{
   k.cyl(0,3.28,0,.092,6.189,k.steel,'x')
   k.box(x,3.284,0,.352,.324,.4,marine,.03)
   k.rod([x,3.142,0],[x,2.689,0],.055,copper)
   k.box(x,2.665,0,.161,.112,.204,k.gold)
   adjust(k,k.cyl(x,3.632,0,.174,.397,dark),'p',0,100,5)
 })
 k.lift('四接线柱与测阻端','下方测阻端只检测阻值。上上接近零，下下接入整段。交换所选端子观察滑片的作用。',[-.528,.17,-.971],()=>{
   const pins=[[0,2],[1,3],[2,3],[0,1]][s.contact]
   const arr=[]
   for(const d of sides){
     k.box(d*3.026,2.082,0,.312,2.713,.718,marine,.071)
     for(const j of [0,1]){
       const pos=[3.026*d,2.086+j*1.192,.36],id=2*j+(d>0?1:0)
       terminal(k,...pos,pins.includes(id)?k.red:rubber)
       k.label(pos[0]-.342*d,pos[1]+.272,.479,'ABCD'[id],.227,'#fff')
       arr[id]=[pos[0],pos[1],.554]
     }
   }
   lcd(k,0,1.105,.776,2.193,fix(r)+' Ω')
   for(const d of sides)wire(k,d<0?k.red:rubber,[d*1.034,1.105,.781],[d*2.284,.926,1.137],[arr[pins[+(d>0)]][0],1.332,1.254],arr[pins[+(d>0)]])
 })
}
function photometry(k,s){
 const i=incandescent(s),p=i*s.U
 pedestal(k,'小灯泡功率测定',8.437,3.556)
 const [plus,minus]=power(k,-3.027,s.U,'U',0,3.6,.1)
 k.lift('可换小灯泡','额定电压 3 V。灯丝温度随电流变化，热态电阻不恒定。',[0,.839,-.614],()=>{
   lamp(k,-.326,.071,p/s.P)
   for(const d of sides)terminal(k,-.326+d*.451,.856,.477,d<0?k.red:rubber)
   tag(k,-.326,2.83,.039,'3 V · '+s.P+' W')
 })
 for(const j of [0,1]){
   const x=2.41,y=j?1.544:3.053
   k.lift(j?'并联电压表':'串联电流表',j?'理想电压表跨接灯泡两端。':'理想电流表串入电源与灯泡回路。',[.699,j?-.397:.46,j ? .514:-.634],()=>{
     k.box(x,y,0,2.378,1.487,1.066,j?dark:marine,.118)
     lcd(k,x,y+.246,.543,1.968,j?fix(s.U,2)+' V':fix(i*1000)+' mA')
     for(const d of sides)terminal(k,x+.758*d,y-.31,.54,d<0?k.red:rubber)
     if(!j){
       wire(k,k.red,plus,[-2.172,1.455,1.025],[-1.878,3.311,.419],[.336,3.646,.564],[1.652,2.743,.728])
       wire(k,copper,[3.168,2.743,.728],[2.756,2.264,1.168],[.562,1.734,1.348],[-.777,.856,.671])
       wire(k,rubber,[.125,.856,.671],[-.246,.841,1.241],[-2.469,.857,1.426],minus)
     }else for(const d of sides)wire(k,d>0?rubber:k.red,[x+.758*d,y-.31,.728],[1.214,.923,1.115+d*.147],[-.326+d*.451,.856,.671])
   })
 }
}
function substitute(k,s){
 const r=equivalent(s),i=3000/(s.change?s.R:r)
 pedestal(k,'等效替代台',8.617)
 k.lift('双电阻板','用 3 V 恒压源供电。短接片标出串联或并联的连接方式。',[-.528,.519,-.88],()=>{
   k.box(-2.671,2.022,0,2.46,2.576,.767,dark,.112)
   const [a,b]=resistor(k,-2.671,2.679,.551,s.a),[c,d]=resistor(k,-2.671,1.672,.551,s.b)
   if(s.par){k.rod(a,c,.043,copper);k.rod(b,d,.043,copper)}
   else wire(k,copper,b,[-2.459,2.197,.628],c)
   tag(k,-2.671,1.121,.39,s.par?'R₁ ∥ R₂':'R₁ + R₂')
   for(const [pin,y] of [[a,2.715],[d,2.078]])wire(k,k.red,pin,[-1.665,y+.384,.713],[-.571,y,.656])
 })
 k.lift('可调替代负载','接入替代电阻后横拖旋钮，使干路电流恢复原值。',[.691,.393,-.571],()=>{
   k.box(2.679,2.022,0,2.395,2.576,.773,marine,.111)
   lcd(k,2.679,2.779,.415,1.935,s.R+' Ω')
   adjust(k,knob(k,2.679,1.708,.46,s.R,5,80,.447),'R',5,80,.5)
   for(const y of [2.715,2.078])wire(k,k.blue,[1.704,y,.396],[1.228,y-.214,.637],[.571,y,.656])
 })
 k.lift('双刀转换与电源表','两组触点同时切换，电源端电压不变。点击绝缘操作柄选择负载。',[.042,.727,1.052],()=>{
   k.box(0,1.999,0,2.275,2.535,1.01,enamel,.099)
   const d=s.change?1:-1
   for(const y of [2.715,2.078]){
     for(const v of [-.571,0,.571])k.cyl(v,y,.553,.098,.193,k.gold,'z')
     k.rod([0,y,.689],[d*.571,y,.689],.052,copper)
   }
   k.hot(k.box(d*.47,2.4,.809,.155,.845,.143,dark,.038),click(q=>({change:1-q.change})),'pointer')
   lcd(k,0,1.377,.519,2.027,fix(i,2)+' mA')
 })
}

export default define([
 {id:'JE01',lesson:'P15.1',title:'摩擦棒与衬垫的电荷转移',question:'摩擦后出现的两种电荷，电荷量有什么关系？',
  principle:'以每次净转移相同数量的电子为例。玻璃棒失去电子，橡胶棒得到电子。初始电中性，棒与垫的电荷代数和始终为零，忽略漏电和饱和。动作循环示意，读数按指定总次数计算。',
  steps:['将次数归零。','逐次增加摩擦次数，核对棒与垫的电荷。','换成橡胶棒与毛皮，比较符号。'],
  ranges:[['n','摩擦次数',0,10,1,6,'次'],['rate','每次转移数',1,10,1,5,'×10⁹ 个']],choices:[['kind','材料组',[[0,'玻璃与丝绸'],[1,'橡胶与毛皮']],0]],
  read:s=>[['摩擦棒',fix(charge(s),3),'nC'],['摩擦垫',fix(-charge(s),3),'nC'],['总电荷',0,'nC']],draw:rub,animate:true,hint:'点握柄换材料 · 拖示值窗底部旋钮改变摩擦次数'},
 {id:'JE02',lesson:'P15.3',also:['P15.2','P15.5'],title:'并联双灯的开关位置与支路断路',question:'如何用一只开关只控制灯 A？',
  principle:'虚拟低压灯按恒定电阻近似，A 灯为 10 Ω。干路开关控制两灯，A 支路开关只控制 A，并联支路断路不影响另一支路的端电压。亮度示意电功率。',
  steps:['闭合干路开关。','把开关移到 A 支路并断开。','拔断 B 支路，重新闭合开关。'],
  ranges:[battery,['R','B 灯电阻',5,20,1,8,'Ω']],choices:[['position','开关位置',[[0,'干路'],[1,'A 支路']],0],['closed','刀开关',[[0,'断开'],[1,'闭合']],1],['broken','B 灯支路',[[0,'完好'],[1,'断路']],0]],
  read(s){const a=s.closed*s.U/10,b=!s.broken&&(s.position||s.closed)?s.U/s.R:0;return [['A 支路',fix(a,3),'A'],['B 支路',fix(b,3),'A'],['干路',fix(a+b,3),'A']]},
  draw:twoLamps,hint:'点击红色刀闸手柄通断 · 点 B 灯座前的方键模拟断路',pitch:27,center:[0,1.654,0]},
 {id:'JE03',lesson:'P16.3',also:['P15.1','P15.4'],title:'双夹式材料导电性测试仪',question:'测不到明显电流就意味着电流为零吗？',
  principle:'三种同尺寸试样在给定温度下的等效阻值分别取 1 Ω、500 Ω、10 MΩ。按串联总电阻计算微安读数，不考虑接触电阻。样品数据仅为课堂示例。',
  steps:['保持电源电压和限流电阻不变。','依次夹入三种材料。','比较绝缘片与合金片对应的微安读数。'],
  ranges:[battery,['R','限流电阻',100,500,20,200,'Ω']],choices:[['sample','试样',[[0,'合金片'],[1,'导电胶条'],[2,'绝缘片']],1]],
  read:s=>[['测量电流',fix(conduction(s)*1000,3),'μA'],['试样电压',fix(s.U-conduction(s)*s.R/1000,4),'V']],draw:testClip,hint:'点击试样换材料 · 横拖左侧旋钮调电压'},
 {id:'JE04',lesson:'P16.4',also:['P16.5'],title:'四接线柱变阻器的接法辨别',question:'哪两种接法会让滑动变阻器失去调节作用？',
  principle:'电阻丝均匀绕制，上端导电杆的电阻忽略。滑片位置从左端开始计量。上、下端各取一个能改变接入长度，测阻端为独立检测设备。',
  steps:['选择 A、C 两端，右移滑片。','改接 B、D，再右移滑片。','分别接两上端和两下端，比较阻值。'],
  ranges:[['p','滑片位置',0,100,5,35,'%'],['R','绕组总阻值',10,100,5,50,'Ω']],choices:[['contact','接线柱',[[0,'A 和 C'],[1,'B 和 D'],[2,'C 和 D'],[3,'A 和 B']],0]],
  read:s=>[['有效长度占比',fix(segment(s)*100),'%'],['接入电阻',fix(segment(s)*s.R),'Ω']],draw:slider,hint:'横拖滑片 · 比较测阻端读数与金色区段'},
 {id:'JE05',lesson:'P18.2',also:['P17.2','P17.3'],title:'测量小灯泡的实际功率',question:'电压为额定值的一半，灯丝功率也减半吗？',
  principle:'3 V 灯泡稳定工作时按 I = (P额/3)(U/3)^0.56 近似热态伏安曲线，实际功率 P = UI。指数为示例，忽略启动暂态。亮度仅作相对比较。',
  steps:['把电压调至 3 V，核对铭牌。','降到 1.5 V 记录功率。','选择另一额定功率，重复测量。'],
  ranges:[['U','电源电压',0,3.6,.1,2.5,'V'],['P','额定功率',.3,1.8,.15,.9,'W']],
  read:s=>[['灯丝电流',fix(incandescent(s)*1000),'mA'],['实际功率',fix(s.U*incandescent(s),3),'W'],['功率占额定值',fix(s.U*incandescent(s)*100/s.P,1),'%']],
  draw:photometry,hint:'横拖电源旋钮 · 上方表串联测电流，下方表并联测电压'},
 {id:'JE06',lesson:'P17.4',also:['P17.2'],title:'双刀转换开关与等效电阻替代',question:'能找到一个电阻替代两个电阻，又让总电流保持不变吗？',
  principle:'恒定电压下，若替代前后总电流相同，则两组负载等效。串联等效电阻为两阻值之和，并联为乘积除以和。替代旋钮最小步进为 0.5 Ω，可能只能近似调平。',
  steps:['接入左侧电阻组，记下总电流。','点击双刀转换柄，调节替代电阻恢复读数。','改为并联，再做一次。'],
  ranges:[['R','替代电阻',5,80,.5,30,'Ω'],['a','电阻一',10,40,5,20,'Ω'],['b','电阻二',10,40,5,10,'Ω']],choices:[['par','原接法',[[0,'串联'],[1,'并联']],0],['change','负载选择',[[0,'电阻组'],[1,'替代电阻']],1]],
  read:s=>[['原组合电阻',fix(equivalent(s),3),'Ω'],['当前干路电流',fix(3000/(s.change?s.R:equivalent(s))),'mA'],['替代后电流变化',fix(3000/s.R-3000/equivalent(s)),'mA']],
  draw:substitute,hint:'点中间黑色操作柄切换负载 · 横拖右侧旋钮恢复电流'}
])
