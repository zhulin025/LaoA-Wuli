import mechanics from './hs-wave-mechanics.js'
import optics from './hs-wave-optics.js'
import thermal from './hs-wave-thermal.js'
import quantum from './hs-wave-quantum.js'

export default [...mechanics, ...optics, ...thermal, ...quantum].map(task => ({ ...task, lab: task.id }))
