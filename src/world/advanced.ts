import { type Context } from './collegeParts.ts'
import { studyWings } from './studyWings.ts'
import { studyRoof } from './studyRoof.ts'
import { studyEntrance } from './studyCourt.ts'
import { yupengBuilding } from './yupeng.ts'

export function advanced({m}:Context) {
  studyWings(m)
  studyEntrance(m)
  studyRoof(m)
  yupengBuilding(m)
}
