import bench from './exp-electric-bench.js'
import junior from './exp-electric-junior.js'
import circuits from './exp-electric-circuits.js'
import basics from './exp-electric-basics.js'
import ions from './exp-electric-ions.js'
import vacuum from './exp-electric-vacuum.js'
import induction from './exp-electric-induction.js'
import sensors from './exp-electric-sensors.js'
import meters from './exp-electric-meters.js'
import fields from './exp-electric-fields.js'
import machines from './exp-electric-machines.js'
import measurement from './exp-electric-measurement.js'

export default [
 ...bench,...junior,...circuits,...basics,...ions,...vacuum,
 ...induction,...sensors,...meters,...fields,...machines,...measurement
].sort((a,b)=>a.id.localeCompare(b.id))
