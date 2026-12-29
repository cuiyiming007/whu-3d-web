import { Model } from './mesh.ts'
import { faculties, type CollegeId } from './collegeSites.ts'
import type { Context } from './collegeParts.ts'
import type { CampusData } from './terrain.ts'
import * as hill from './hillSchools.ts'
import * as west from './westSchools.ts'
import * as east from './eastSchools.ts'

const builders:Record<CollegeId,(ctx:Context)=>void>={...west,...east,...hill}
export function* colleges(data:CampusData) {
  for(const id of Object.keys(faculties) as CollegeId[]){
    const site=faculties[id],m=new Model()
    m.at(site.x,site.base,site.z,site.yaw,()=>builders[id]({m,site,data}))
    yield {id,model:m}
  }
}
