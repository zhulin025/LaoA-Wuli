import {tasks} from './catalog.js'
// Each preset starts from the lab's initial conditions. The third column
// indicates a deliberately incomplete or invalid measurement for discussion.
export const examples={
  ...Object.fromEntries(tasks.filter(t=>t.examples).map(t=>[t.id,t.examples])),
  '4.2.8': [30,20,15,12,10,5].map((u,i)=>['物距 '+u+' cm',{u,d:[15,20,30,30,20,15][i]}]),
  '4.2.4': [['空气中',{depth:-1}],['浸入一半',{depth:2.5}],['完全浸没',{depth:5}],['继续下放',{depth:7}],['轻物漂浮',{mass:60,depth:6}],['触底',{depth:9}]],
  '4.2.12': [['10 Ω · 2 V',{mode:'fixedU'}],['换成 20 Ω',{mode:'fixedU',r:20}],['重新调至 2 V',{mode:'fixedU',r:20,slider:40}],['定阻改变电压',{slider:50}]],
  '4.1.7': [['3 A 量程',{aWire:'ok',on:true}],['0.6 A 量程',{aWire:'ok',aMax:.6,on:true}],['反接',{aWire:'reversed'},true]],
  '4.1.8': [['15 V 量程',{vWire:'ok',on:true}],['3 V 量程',{vWire:'ok',vMax:3,on:true}],['串入主路',{vWire:'wrong'},true]],
  '4.1.9': [['电阻甲',{sample:'a'}],['电阻乙',{sample:'b'}],['灯泡低电流',{sample:'lamp',slider:50}],['灯泡高电流',{sample:'lamp',slider:5}]],
  '4.2.11': [['串联测总量',{network:'series'}],['串联测 R₁',{point:'first'}],['并联测总量',{network:'parallel'}],['并联测 R₁',{network:'parallel',point:'first'}]],
  '4.1.4': [['完整刻度尺',{broken:false,left:0}],['缺角尺',{left:3}],['五个周期',{mode:'time',t:7.5}]],
  '4.1.5': [['全程',{t:1.5}],['上段',{part:'first',t:1.5}],['下段',{part:'last',t:1.5}]],
  '4.1.3': [['刚浸入',{t:0},true],['液柱稳定',{t:6}],['接触杯底',{position:'base',target:52,t:6},true]],
  '4.2.1': [['加热 40 秒',{t:40}],['常压沸腾',{t:90}],['气压降低',{pressure:80,t:90}],['气压升高',{pressure:120,t:90}]],
  '4.2.6': [['垂直入射',{angle:0}],['入射角 45°',{angle:45}],['纸板折起',{angle:45,fold:60}]],
  '4.2.7': [['移动替代物',{u:12,d:16},true],['两侧等距',{d:12}],['换光屏',{d:12,mode:'screen'}]],
  '4.1.1': [['空盘调平',{zero:0},true],['加砝码',{zero:0,sample:'stone',weight:50},true],['移动游码',{zero:0,sample:'stone',weight:50,rider:4}]],
  '4.1.2': [['石块排水',{done:true}],['附着气泡',{done:true,error:true}],['倒出盐水',{sample:'brine',done:true}]],
  '4.1.6': [['空载调零',{zero:0},true],['挂 300 g',{zero:0,mass:300}],['改用小量程',{zero:0,mass:300,max:2.5},true]],
  '4.2.2': [['启动瞬间',{t:.4},true],['木板匀速段',{t:2}],['换玻璃板',{surface:'glass',t:2}],['增大压力',{pressure:8,t:2}]],
  '4.2.3': [['水下 8 cm',{depth:8}],['水下 16 cm',{depth:16}],['探头向上',{depth:16,face:'up'}],['换成盐水',{depth:16,fluid:'salt'}]],
  '4.2.5': [['水平平衡',{angle:90}],['挂点外移',{rightDistance:15}],['改变拉力方向',{angle:30}]],
  '4.2.9': [['正向通电',{current:'forward'}],['反向通电',{current:'reverse'}],['只换绕向',{winding:'up'}],['断开电源',{current:'off'}]],
  '4.2.10': [['闭合向右',{motion:'right'}],['反向运动',{motion:'left'}],['沿磁场运动',{motion:'down'}],['断开回路',{closed:false}]],
}
export function loadExample(task,index){
  const patch={...structuredClone(task.initial),...examples[task.id][index][1]}
  return task.normalize?.({...patch},patch)??patch
}
