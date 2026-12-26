import test from 'node:test'
import assert from 'node:assert/strict'
import tasks,{rutherford,pathPoint} from './atom.js'

test('α 粒子散射 • 正碰返回，偏折随瞄准距离和入射动能增大而减小',()=>{
 const s=tasks[0].initial
 const direct={...s,b:0},a=rutherford(direct)
 assert.equal(a.angle,180)
 assert.equal(a.closest,2*a.a)
 assert.deepEqual(pathPoint(direct,-2),pathPoint(direct,2))
 assert.ok(rutherford(s).angle>rutherford({...s,b:60}).angle)
 assert.ok(rutherford(s).angle>rutherford({...s,energy:8}).angle)
 assert.ok(rutherford(s).angle>rutherford({...s,z:47}).angle)
})
test('α 粒子散射 • 检验 684 组轨迹的最近距离与渐近线方向',()=>{
 for(const z of [47,79,82])for(const energy of [4,5,8])for(let b=0;b<=75;b++){
  const s={z,energy,b}
  const {closest,angle}=rutherford(s)
  const p=pathPoint(s,0),q=pathPoint(s,24)
  assert.ok(Math.abs(closest-Math.hypot(p.x,p.y))<1e-8)
  assert.ok(Math.abs(angle-180*Math.atan2(q.y,q.x)/Math.PI)<1e-6)
  assert.ok(Math.abs(b-pathPoint(s,-24).y)<1e-7)
 }
})
