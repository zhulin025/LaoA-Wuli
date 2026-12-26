import assert from 'node:assert/strict'
import test from 'node:test'
import circuits, {calculate} from './circuit.js'
import magnetic from './magnetic.js'

const [ohm,amp,volt,unknown,pair] = circuits
const [coil,induction] = magnetic
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-9, a+' ≠ '+b)
const options = (task,key) => task.controls(task.initial).find(c=>c.key===key).options.map(([value])=>value)

test('T03 定电阻、定电压与未回调的反例',()=>{
  for(const [r,slider,I,U] of [[10,50,.1,1],[10,20,.2,2],[10,10,.3,3],[5,10,.4,2],[20,40,.1,2],[20,20,.15,3]]){
    const d=calculate({...ohm.initial,r,slider})
    assert(d.on)
    near(d.I,I);near(d.U,U)
  }
  const offTarget={...ohm.initial,mode:'fixedU',r:20}
  assert.equal(ohm.readouts(offTarget).at(-1)[1],'电压偏离')
  assert.equal(ohm.block(offTarget),'')
  for(const r of options(ohm,'r')) for(let slider=0;slider<=50;slider++){
    const d=calculate({...ohm.initial,r,slider})
    near(d.U+d.I*slider,6)
    near(d.U/d.I,r)
    assert.equal(d.on,d.I<=.6000001&&d.U<=3.0000001)
  }
})

test('T03 错接或超过量程时阻止闭合与记录',()=>{
  for(const task of [amp,volt]) {
    assert(task.block(task.initial))
    for(const aWire of options(amp,'aWire')) for(const vWire of options(volt,'vWire')){
      const s=task.normalize({...task.initial,aWire,vWire,on:true},{on:true})
      assert.equal(s.on,aWire==='ok'&&vWire==='ok')
      assert.equal(Boolean(task.block(s)),!s.on)
    }
  }
  assert.equal(calculate({...ohm.initial,r:5,slider:0}).fault,'A')
  assert.equal(calculate({...ohm.initial,r:20,slider:0}).fault,'V')
})

test('T03 定值电阻及灯丝的伏安关系',()=>{
  for(const sample of options(unknown,'sample')) for(let slider=0;slider<=50;slider++){
    const d=calculate({...unknown.initial,slider,sample})
    near(d.U+slider*d.I,6)
    near(d.U/d.I,sample==='lamp'?6+24*d.I:sample==='a'?8:15)
  }
})

test('T03 历遍所有串并联电阻与三个测量位置',()=>{
  for(const network of options(pair,'network')) for(const r1 of options(pair,'r1')) for(const r2 of options(pair,'r2')){
    const [a,b,c]=['total','first','second'].map(point=>calculate({...pair.initial,network,r1,r2,point}))
    assert(a.on&&b.on&&c.on)
    near(a.U,6);near(b.U,r1*b.I);near(c.U,r2*c.I)
    if(network==='series'){
      near(a.I,b.I);near(a.I,c.I);near(a.U,b.U+c.U)
    }else{
      near(a.I,b.I+c.I);near(b.U,a.U);near(c.U,a.U)
    }
  }
})

test('T11 单独反转磁极互换，同时反转保持原方向',()=>{
  for(const current of options(coil,'current')) for(const winding of options(coil,'winding')){
    const rows=position=>Object.fromEntries(coil.readouts({...coil.initial,current,winding,position}))
    const normal=(current==='forward')===(winding==='down')
    for(const position of ['right','left','top','bottom']){
      const r=rows(position)
      const axial=position==='right'||position==='left'
      assert.equal(r['N 极朝向'],current==='off'?'不定':axial===normal?'向右':'向左')
      assert.equal(r['左极 / 右极'],current==='off'?'无':normal?'S / N':'N / S')
    }
  }
})

test('T12 闭合且切割时有偏转，方向与磁极和运动方向均有关',()=>{
  for(const motion of options(induction,'motion')) for(const closed of [false,true]) for(const flipped of [false,true]){
    const s={...induction.initial,motion,closed,flipped}
    const signal=Object.fromEntries(induction.readouts(s))['指针']
    if(!closed||!['left','right'].includes(motion)) assert.equal(signal,'不偏转')
    else assert.equal(signal,(motion==='right')!==flipped?'向右':'向左')
  }
})
