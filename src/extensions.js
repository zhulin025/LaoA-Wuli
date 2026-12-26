import mechanics from './exp-mechanics.js'
import optics from './exp-optics.js'
import engine from './exp-engine.js'
import electric from './exp-electric.js'
import {lessonFrom,rigFrom} from './extension-kit.js'
import mechanicsLab from './supp-motion.js'
import opticalLab from './supp-optics.js'
import thermalLab from './supp-engine.js'
import electricLab from './supp-electric.js'

import textbookThermal from './book-engine.js'
import textbookMotion from './book-motion.js'
import textbookElectric from './book-electric.js'

export const specifications=[...mechanics,...optics,...engine,...electric,...mechanicsLab,...opticalLab,...thermalLab,...electricLab,...textbookThermal,...textbookMotion,...textbookElectric]
export const extensionTasks=specifications.map(lessonFrom)
export const extensionRigs=Object.fromEntries(specifications.map(spec=>[spec.id,rigFrom(spec)]))
