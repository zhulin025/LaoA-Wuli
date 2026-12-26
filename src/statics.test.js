import assert from 'node:assert/strict'
import test from 'node:test'
import buoyancy, { equilibrium } from './buoyancy.js'
import statics, { leverValues, pressureValues } from './statics.js'

const [float] = buoyancy
const [pressure, lever] = statics
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + ' ≠ ' + b)
const set = (task, patch, state = task.initial) => task.normalize({ ...state, ...patch }, patch)
const readings = (task, s) => Object.fromEntries(task.readouts(s))
const density = { oil: 800, water: 1000, salt: 1200 } // kg/m³

function values(task, key) {
  const c = task.controls(task.initial).find(c => c.key === key)
  if (c.type === 'select') return c.options.map(([value]) => value)
  if (c.type === 'toggle') return [false, true]
  const n = Math.round((c.max - c.min) / c.step)
  return Array.from({ length: n + 1 }, (_, i) => +(c.min + i * c.step).toFixed(c.digits))
}

test('三台实验的初值、控件步长、选项值类型与记录列一致', () => {
  for (const task of [float, pressure, lever]) {
    const columns = Object.keys(readings(task, task.initial))
    for (const c of task.controls(task.initial)) {
      if (c.type === 'button') continue
      const choices = values(task, c.key)
      assert.ok(choices.includes(task.initial[c.key]), c.key)
      if (c.type === 'range') assert.equal(choices.at(-1), c.max)
      for (const value of choices) {
        const s = set(task, { [c.key]: value })
        assert.equal(s[c.key], value)
        const row = readings(task, s)
        assert.deepEqual(Object.keys(row), columns)
        assert.doesNotMatch(Object.values(row).join(' '), /undefined|NaN|Infinity/)
        if (c.type === 'toggle') assert.deepEqual(row, readings(task, task.initial))
      }
    }
  }
})

test('T02 从空气到完全浸没，继续下放时排液量不再增加', () => {
  for (const [depth, volume, tension] of [[-2.5, 0, 3], [0, 0, 3], [2.5, 50, 2.5], [5, 100, 2], [8.9, 100, 2]]) {
    const p = equilibrium(set(float, { depth }))
    near(p.volume, volume)
    near(p.tension, tension)
    near(p.lift, 3 - tension)
  }
  assert.equal(readings(float, set(float, { depth: 7, fluid: 'salt' })).测力计, '1.80 N')
  assert.equal(readings(float, set(float, { depth: 7, fluid: 'oil' })).测力计, '2.20 N')
})

test('T02 放绳过多时区分轻物漂浮、等密度悬浮与重物触底', () => {
  const light = set(float, { depth: 9, mass: 50 })
  const p = equilibrium(light)
  assert.ok(p.slack)
  near(p.actual, 2.5)
  near(p.tension, 0)
  near(p.support, 0)
  assert.match(float.hint(light), /松弛/)
  assert.equal(readings(float, light).底面深度, '2.50 cm')
  const neutral = equilibrium(set(float, { depth: 7, mass: 100 }))
  near(neutral.actual, 7)
  near(neutral.lift, neutral.weight)
  const grounded = set(float, { depth: 99, mass: 500 })
  assert.equal(grounded.depth, 9)
  assert.equal(grounded.mass, 450)
  near(equilibrium(grounded).support, 3.5)
  near(equilibrium(grounded).tension, 0)
  assert.match(float.hint(grounded), /托网/)
  assert.deepEqual(set(float, { depth: -20, mass: -30 }), set(float, { depth: -2.5, mass: 50 }))
})

test('T02 全量程内浮力等于排液重，物体竖直方向受力平衡', () => {
  const depths = values(float, 'depth')
  for (const fluid of values(float, 'fluid')) for (const mass of values(float, 'mass')) {
    for (const depth of depths) {
      const p = equilibrium({ fluid, mass, depth })
      assert.ok(p.volume >= 0 && p.volume <= 100 && p.support >= 0 && p.tension >= 0)
      near(p.displaced, density[fluid] * p.volume / 1000)
      near(p.lift, p.displaced / 100)
      near(p.lift + p.support + p.tension, mass / 100)
      if (p.slack) near(p.tension + p.support, 0)
      if (p.actual < 9) near(p.support, 0)
    }
  }
})

test('T09 探头越界时限制深度，读数按半厘米取整', () => {
  assert.equal(set(pressure, { depth: -4 }).depth, 3)
  assert.equal(set(pressure, { depth: 12.3 }).depth, 12.5)
  const deep = set(pressure, { depth: 40, fluid: 'salt' })
  assert.equal(deep.depth, 25)
  assert.equal(readings(pressure, deep).表压, '3000 Pa')
  assert.equal(readings(pressure, deep).液面差, '30.00 cm')
})

test('T09 同一深度改变探头朝向，压强不变，U 形管两臂等量升降', () => {
  const faces = values(pressure, 'face')
  assert.deepEqual(faces.sort(), ['down', 'left', 'right', 'up'])
  for (const fluid of values(pressure, 'fluid')) for (const depth of values(pressure, 'depth')) {
    for (const face of faces) {
      const p = pressureValues({ fluid, depth, face })
      near(p.pressure, density[fluid] * 10 * depth / 100)
      near(p.diff, p.pressure / 100)
      // 刻度零点在 y = 219，每厘米对应 9 个绘图单位。
      near(p.low - 219, 219 - p.high)
      near((p.low - p.high) / 9, p.diff)
      assert.ok(p.low <= 354 && p.high >= 84)
    }
  }
})

test('T10 斜拉力对应垂直力臂，转向和限幅由两侧初始力矩决定', () => {
  const sin = { 30: 0.5, 45: Math.SQRT1_2, 60: Math.sqrt(3) / 2, 90: 1 }
  const [angles, leftForces, rightForces, leftHoles, rightHoles] =
    ['angle', 'leftForce', 'rightForce', 'leftDistance', 'rightDistance'].map(k => values(lever, k))
  for (const angle of angles) for (const leftForce of leftForces) for (const rightForce of rightForces) {
    for (const leftDistance of leftHoles) for (const rightDistance of rightHoles) {
      const p = leverValues({ angle, leftForce, rightForce, leftDistance, rightDistance })
      const left = leftForce * leftDistance, right = rightForce * rightDistance * sin[angle]
      near(p.arm, rightDistance * sin[angle])
      near(p.left, left)
      near(p.right, right)
      const balanced = Math.abs(left - right) < 1e-9
      assert.equal(p.balanced, balanced)
      assert.equal(Math.sign(p.stop), balanced ? 0 : Math.sign(right - left))
      assert.ok(Math.abs(p.stop) <= 8)
    }
  }
})

function releaseOrReset(s) {
  const button = lever.controls(s).find(c => c.type === 'button')
  let result
  button.action(s, patch => { result = set(lever, patch, s) })
  return result
}

test('T10 松手、重复点击和中途改动任一挂点或力时清除旧状态', () => {
  const balanced = releaseOrReset(lever.initial)
  assert.equal(readings(lever, balanced).释放状态, '保持平衡')
  assert.equal(balanced.play, false)
  assert.deepEqual(releaseOrReset(balanced), lever.initial)
  const tilted = releaseOrReset(set(lever, { angle: 30 }))
  assert.equal(readings(lever, tilted).释放状态, '左端下沉')
  assert.equal(readings(lever, tilted)['右力 × 力臂'], '15 N·cm')
  const moving = set(lever, { t: 0.1, play: true }, tilted)
  assert.equal(moving.released, true)
  for (const patch of [{ leftDistance: 10 }, { rightDistance: 30 }, { leftForce: 1 }, { rightForce: 4 }, { angle: 45 }]) {
    const next = set(lever, patch, moving)
    assert.equal(next.play, false)
    assert.equal(next.t, 0)
    assert.equal(next.released, false)
    assert.equal(readings(lever, next).释放状态, '水平锁定')
  }
  const right = releaseOrReset(set(lever, { rightDistance: 30 }, moving))
  assert.equal(readings(lever, right).释放状态, '右端下沉')
})
