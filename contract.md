# 实验台注册规范

从指定模块 export default [task, ...]，每个课标必做编号恰好一项（4.2.11 同时含电流及电压）。下文函数按此调用。

```js
const task = {
  id:"4.2.8", lab:"T01", title:"凸透镜成像规律", lesson:"P5.3",
  question:"透镜位置不动，怎样找清晰像？",
  steps:["一句话步骤一","一句话步骤二","一句话步骤三"], // 需要时可以多于三个
  principle:"短段原理和易错点，教师可选择展开",
  initial:{u:30, screen:15, show:true}, // 可序列化。不含视角
  views:["三维实物","光路图"], // 1～3 个短标题，不含图标；默认第一个
  controls(s){return [
    {type:"range",key:"u",label:"物距",min:5,max:35,step:0.5,unit:"cm",digits:1},
    {type:"select",key:"fluid",label:"液体",options:[["water","水"],["oil","油"]]}, // 选项 [值,标签]，保留值的类型
    {type:"toggle",key:"show",label:"辅助光线"},
    {type:"button",label:"自动对焦",action(s,set){set({screen:15})}}
  ]}, // 选项、范围可随 s 改变。可选 disabled:true。优先 3～5 个控制，顶部易操作，内容自适应。range 可加 format(value) 返回纯文本代替数值，单位另加。
  normalize(s,patch){return s}, // 可选，s 已合并 patch，返回完整状态
  readouts(s){return [["物距","30 cm"],["像距","15 cm"],["成像","倒立缩小"]]}, // 始终同列名，显示在舞台下方并用于记录，2～5项，值为短字符串
  hint(s){return "拖动发光物或光屏"}, // 可选，随状态变化，尽量短。位于画布外
  block(s){return ""}, // 可选，非空文字会拦截记录并显示原因
  mount(el,set,get){
    // el 是完全属于该模型的可用区域，相对定位，桌面约 930x460，窄屏约 360x265，投影全屏更大。自适应尺寸。无覆盖物。画布透明，外层浅雾蓝白色。可用 Three 或 SVG，自行处理 resize 及清理。set(patch) 同步触发 update，get() 返回最新 s。
    return {
      update(s,view){}, // mount 之后主程序自动首调。view 是上面 views 数组中的字符串
      reset(){}, // 可选，用于重置相机等
      destroy(){} // 必需
    }
  }
}
export default [task]
```
不要污染全局样式。主程序提供 CSS 变量 --blue、--ink。不要自己绘制标题/记录/视角切换/外部控制。画布可以拖动、点选、放大等，若需要可加内部小工具。主程序有状态重置、隐藏底部读数、记录、原理、步骤、课程切换、全屏。动画时间自行管理，避免每帧调用 set。

## 共用三维实验台

从 `src/rigs.js` 导出按实验编号建立的模型定义，参考 `src/rig-motion.js`。由课程目录装配三维模式，实验定义仍提供原来的二维视图。没有 WebGL 2 时直接使用原二维实验。

| 字段 | 说明 |
| --- | --- |
| draw(k,s) | 按当前状态同步绘制。正交相机，x 轴向右，y 轴向上，z 轴朝正视观察者。 |
| hint | 中文操作提示或由 s 生成操作提示的函数。 |
| span、height、center | 最小观察范围宽高和初始观察中心，默认 10、5.5、[0,2.5,0]。 |
| pitch、yaw | 初始仰角和方位角，单位为度。 |
| animate | 可选，独立的循环运动用布尔值或状态判断函数开启，时间读 k.time。定量实验使用 s.t。 |
| detail、drawDetail、detailHint、animateDetail | 结构观察按钮名、绘制函数、提示和可选的循环动画条件。
| detailFrame | 可覆盖结构观察的 span、height、center、pitch 和 yaw。 | |

`k.box`、`k.cyl`、`k.rod`、`k.ball`、`k.tube`、`k.ring` 生成实体部件。`k.plate` 绘制表盘和刻度，缓存键包括所有影响图案的参数。`k.hot` 注册点击或拖动操作，传入按下时的实验状态、相对于起点的横纵位移及是否点按，返回需要更新的字段。场景每帧重用部件，在一次绘制中完成变换和注册，不跨帧持有对象。

带时钟的实验共用 `measure-tools.js` 的 scene、replay 与实验专用的结束时间函数。replay 的 duration 采用该实验的原始时间单位，和 scene 的 end 一致。三维、平面和回放条共用同一状态。新增不同时间单位时，同步更新 main.js 的 timeText。

## 结构观察

每帧通过 `k.part(name,note,offset,fn)` 注册部件。名称在当前模型中唯一，说明用于检视时的提示。回调 fn 按完全展开时的位置画零件，offset 为回装时的位移。也可以用 `k.lift(name,note,travel,fn)` 在合拢坐标作画，travel 为展开时的位移。每组至少包含一个可见实体，需保留开合过程中的主要部件和真实运动方向。绘制说明文字时注意避开上方相机按钮。指示线或引线可在 `k.open` 大于 0.8 时展示。

`k.open` 在 0 和 1 之间变化，与实验时间 `s.t`、独立演示时间 `k.time` 分开。用它更新连接线端点、光轴或随动约束时，注意避免叠加两次位移。保留整机的实验若没有共用 draw 方法，应让其原三维视图排首位，仅注册对应的 drawDetail。通过 `?detail=1#实验编号` 可直接打开结构观察页。
