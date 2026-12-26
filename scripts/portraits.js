// Development-only renderer. Images use the same geometry, materials and initial state as the lesson.
import * as T from 'three'
import {tasks} from '../src/catalog.js'
import {studioKit} from '../src/studio-kit.js'
import rigs from '../src/rigs.js'
import {softboxRoom,keyShadow} from '../src/finishes.js'
import {makeTicker} from '../src/ticker-detail.js'
import {transport} from '../src/ticker-motion.js'
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
renderer.setSize(768,468);document.body.append(renderer.domElement);renderer.toneMapping=T.NeutralToneMapping
const camera=new T.OrthographicCamera(-5,5,3,-3,.02,140)
const scene=new T.Scene(),key=new T.DirectionalLight(0xfff2dc,2.48),rim=new T.DirectionalLight(0xb5dcff,1.9)
const pm=new T.PMREMGenerator(renderer),room=softboxRoom()
scene.environment=pm.fromScene(room,.025).texture;scene.environmentIntensity=.82
pm.dispose();room.dispose()
key.position.set(-6,9,5);rim.position.set(4,5,-5)
scene.add(key,key.target,rim,new T.HemisphereLight(0xe8f6ff,0xbac7da,.81))
keyShadow(renderer,key,[0,1,0],8.8,1024,.009)
const small=document.createElement('canvas'),ctx=small.getContext('2d')
small.width=384;small.height=234;ctx.imageSmoothingQuality='high'
function shot(id,detail=false,time=1.265,patch={}){
 const task=tasks.find(t=>t.id===id),rig=rigs[id]
 const state={...task.initial,...patch}
 const spec=detail||!rig.draw?{...rig,...rig.detailFrame,draw:rig.drawDetail}:rig
 const root=new T.Group(),kit=studioKit(root,()=>{})
 scene.add(root)
 let ticker
 if(id==='M01'){
   ticker=makeTicker();ticker.update(transport('steady',50,state),.2,detail?1:0);root.add(ticker.root)
 }else kit.paint(spec,state,time,false,detail?1:spec.draw===rig.draw?1:0)
 root.updateMatrixWorld()
 const yaw=T.MathUtils.degToRad(id==='M01'?25:spec.yaw??-15),pitch=T.MathUtils.degToRad(id==='M01'?28:Math.max(9,spec.pitch??16))
 const from=new T.Vector3().setFromSphericalCoords(45,Math.PI/2-pitch,yaw)
 camera.position.copy(from);camera.lookAt(0,0,0);camera.updateMatrixWorld()
 const bounds=new T.Box3(),matrix=new T.Matrix4(),local=new T.Box3()
 root.traverseVisible(o=>{
   if(o.isSprite){o.visible=false;return}
   if(!o.isMesh||o.material.opacity<.04||o.renderOrder===-4||o.userData.shadow||o.material.isShadowMaterial)return
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
   matrix.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld)
   bounds.union(local.copy(o.geometry.boundingBox).applyMatrix4(matrix))
 })
 if(bounds.isEmpty())throw Error(id)
 const center=bounds.getCenter(new T.Vector3()).applyMatrix4(camera.matrixWorld),size=bounds.getSize(new T.Vector3())
 const asp=384/234,h=Math.max(size.y,size.x/asp)*.545
 camera.top=h;camera.bottom=-h;camera.left=-asp*h;camera.right=asp*h
 camera.position.copy(center).add(from);camera.lookAt(center);camera.updateProjectionMatrix()
 renderer.render(scene,camera)
 const bg=ctx.createLinearGradient(0,0,275,234)
 bg.addColorStop(0,'#f8fbff');bg.addColorStop(1,'#e4edf9')
 ctx.fillStyle=bg;ctx.fillRect(0,0,384,234);ctx.drawImage(renderer.domElement,0,0,384,234)
 const url=small.toDataURL('image/webp',.865)
 if(ticker)ticker.root.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.()})
 scene.remove(root);kit.dispose()
 return url
}
window.portraits={ids:tasks.map(t=>t.id),shot}
