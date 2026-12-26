import junior from './rig-junior.js'
import pair from './rig-pair.js'
import wave from './rig-wave.js'
import motion from './rig-motion.js'
import electric from './rig-electric.js'
import atom from './rig-atom.js'
import length from './rig-length.js'
import juniorParts from './parts-junior.js'
import electricParts from './parts-electric.js'
import waveParts from './parts-wave.js'
import motionParts from './parts-motion.js'
import {extensionRigs} from './extensions.js'

const rigs={...junior,...pair,...wave,...motion,...electric,...atom,...length,...extensionRigs}

// Seven benches have their own working Three.js scene and share only the
// inspection stage. Their entries deliberately have no draw() method.
for(const details of [juniorParts,electricParts,motionParts,waveParts]){
 for(const [id,part] of Object.entries(details))rigs[id]={...rigs[id],...part}
}
export default rigs
