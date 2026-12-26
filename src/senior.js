import materials from './materials.js'
import relativity from './relativity.js'
import atom from './atom.js'
import nuclei from './nuclei.js'
import {withProjectile3D} from './projectile-3d.js'
import length from './length.js'
import electric from './hs-electric.js'
import motion from './hs-motion.js'
import wave from './hs-wave.js'

const order=['B1','B2','B3','X1','X2','X3']
export default [...motion,...wave,...electric,length,...materials,...relativity,...atom,...nuclei].map(t=>t.id==='M05'?withProjectile3D(t):t).sort((a,b)=>order.indexOf(a.lesson.slice(0,2))-order.indexOf(b.lesson.slice(0,2))||a.lesson.localeCompare(b.lesson,'en',{numeric:true}))
