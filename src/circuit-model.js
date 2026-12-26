// Voltage in V, resistance in Ω, current in A. Both meters are ideal.
// The leads are constrained to pre-modelled connections, never an arbitrary netlist.
const parallel = s => s.kind === 'pair' && s.network === 'parallel'
export const isPair = s => s.kind === 'pair'
export const isUnknown = s => s.kind === 'unknown'
export const resistance = r => Number(r.toFixed(2)) + ' Ω'
export const unknowns = { a: '电阻甲', b: '电阻乙', lamp: '小灯泡' }

export function calculate(s) {
  let I, U, R, total, i1, i2, u1, u2
  if (isPair(s)) {
    const par = parallel(s)
    const {r1, r2} = s
    total = par ? 6 / r1 + 6 / r2 : 6 / (r1+r2)
    i1 = par ? 6/r1 : total
    i2 = par ? 6/r2 : total
    u1 = i1*r1
    u2 = i2*r2
    I = s.point === 'first' ? i1 : s.point === 'second' ? i2 : total
    U = s.point === 'first' ? u1 : s.point === 'second' ? u2 : 6
    R = U/I
  } else {
    // Illustrative equilibrium I–V characteristic of a small lamp: U = 6 I + 24 I².
    // The rationalized positive root avoids subtractive cancellation.
    if (isUnknown(s) && s.sample === 'lamp') {
      const b = 6 + s.slider
      I = 12 / (Math.hypot(b,24)+b)
      R = 6 + 24*I
    } else {
      R = isUnknown(s) ? (s.sample === 'a' ? 8 : 15) : s.r
      I = 6 / (R+s.slider)
    }
    total = I
    U = I * R
  }
  let issue = '', fault = ''
  if (s.aWire !== 'ok') {
    fault = 'A'
    issue = {none:'电流表未接入，请把它串入回路', reversed:'电流表接反，常规电流应从正接线柱流入', wrong:'电流表跨接电源会造成短路，已阻止合闸'}[s.aWire]
  } else if (s.vWire !== 'ok') {
    fault = 'V'
    issue = {none:'电压表尚未接到待测元件两端', reversed:'电压表接反，请对调两根表线', wrong:'电压表内阻很大，串入主路后电流几乎为零'}[s.vWire]
  } else if (I > s.aMax + 1e-7) {
    fault = 'A'
    issue = '电流将超量程，先换用 3 A 接线柱'
  } else if (U > s.vMax + 1e-7) {
    fault = 'V'
    issue = '电压将超量程，先换用 15 V 接线柱'
  }
  const on = !!s.on && !issue
  return {I,U,R,total,i1,i2,u1,u2,issue,fault,on,par:parallel(s),pair:isPair(s),
    specimen:isUnknown(s) ? unknowns[s.sample] : resistance(s.r)}
}

export const wiringOptions = m => [['none','断开'],['ok',m==='A'?'串入待测电路':'并在元件两端'],
  ['reversed','正负接反'],['wrong',m==='A'?'跨接电源':'串入主路']]
export const ranges = m => m==='A' ? [.6,3] : [3,15]
