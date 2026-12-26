import sound from './supp-optics-sound.js'
import images from './supp-optics-images.js'
import waves from './supp-optics-waves.js'
import photons,{divergence} from './supp-optics-photon.js'
import particles from './supp-optics-particles.js'
export default [...sound,...images,...waves,...photons,...particles,divergence]
