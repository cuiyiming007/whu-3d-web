import { Frame, clamp, lerp, smooth, type V2 } from './math.ts'
import type { Relief } from './terrain.ts'
import { HOUSE_12, HOUSE_19 } from './villaPlan.ts'

// The two uphill paths meet at the top of OSM stairway 1268336181.
// The intermediate landings and step count are fitted to the model's
// terraces. The map supplies only the centreline and the three junctions.
export const ENLAI=new Frame(681.7,782.7,Math.atan2(6.9,37))
export const crest=HOUSE_19.base+.096,foot=HOUSE_12.base+.252
export const halfStair=.814,edgeStair=1.079,beginStair=1.627
export const flights=6,count=17,tread=.282,run=count*tread,landing=1.096
export const endStair=beginStair+run*flights+landing*(flights-1)
export const rise=(crest-foot)/(flights*count)
export const flight=(index:number)=>({
  front:beginStair+(run+landing)*index,
  level:crest-count*index*rise,
})
export const topWalk=(u:number)=>u*.326-.163
export const lowerWalk=(u:number)=>37.642+.103*u
export const lowerLevel=(u:number)=>lerp(foot,HOUSE_12.base+.087,clamp((u-1.6)/6.24))
export const landingWidth=1.756
export const lip=1.124
export const west=-9.039,east=7.866,railStart=-8.608,railEnd=-1.774

// Include the east cross path at No. 12, which continues past the end
// of the main stair into the clearing in front of the retaining wall.
export const nearEnlai=(x:number,z:number)=>x>660&&x<720&&z>763&&z<838

export function gradeEnlai(x:number,z:number,y:number) {
  if(!nearEnlai(x,z))return y
  const [u,v]=ENLAI.local(x,z)
  // The slope beneath the steps lies under both triangles of each 5 m
  // terrain cell. Keep the floors of Nos. 12 and 13 level to either side.
  const span=endStair-beginStair
  const stair=crest-(crest-foot)*(v-beginStair)/span-.797
  const below=foot-.638+.504*smooth(endStair-1.75,endStair+3,v)
  const ground=Math.max(below,Math.min(crest-.149,stair))
  const width=lerp(6.185,4.978,smooth(18,26,v))
  const side=Math.max(Math.abs(u)-width,-4.33-v,v-39.67)
  return lerp(ground,y,smooth(0,lerp(8.195,3.287,smooth(16,23,v)),side))
}

// Backfill against the cheeks. The 5 m relief mesh otherwise exposes a tall,
// straight wall even on the uphill side of the drain.
export const bankWidth=3.974
export function shoulder(r:Relief,u:number,v:number){
  const y=r.meshHeight(...ENLAI.world(u,v)),a=Math.abs(u)
  const i=Math.min(flights-1,Math.floor(Math.max(0,v-beginStair)/(run+landing)))
  const {front,level}=flight(i)
  const edge=level-rise*count*clamp((v-front)/run)
  const soil=edge-.058+.246*smooth(edgeStair,edgeStair+1.291,a)
  const gap=Math.max(beginStair-v,v-endStair)
  return lerp(soil,y-.086,Math.max(smooth(edgeStair+.317,bankWidth,a),smooth(0,1.18,gap)))
}

export function stairLevel(v:number){
  if(v<=beginStair)return crest
  if(v>=endStair)return foot
  const index=Math.floor((v-beginStair)/(run+landing))
  const f=flight(index)
  // Interpolate at the tread centres so the eye does not jump at every nose.
  return f.level-rise*clamp((v-f.front)/tread+.5,0,count)
}

export function enlaiFloor(u:number,v:number):number|null|undefined {
  if(u>=railStart-.197&&u<=railEnd+.216&&Math.abs(v-topWalk(u))>lip-.226&&
     Math.abs(v-topWalk(u))<lip+.344)return null
  if(u>=west&&u<= -landingWidth&&Math.abs(v-topWalk(u))<=lip+.123)return crest
  if(Math.abs(u)<=landingWidth&&v>=-2.87&&v<=beginStair)return crest
  if(Math.abs(u)<=landingWidth&&v>=endStair&&v<39.644)return foot
  if(u>=landingWidth&&u<=east&&Math.abs(v-lowerWalk(u))<1.191)return lowerLevel(u)
  if(v>beginStair&&v<endStair&&Math.abs(u)<=edgeStair+.169){
    if(Math.abs(u)>halfStair-.127)return null
    return stairLevel(v)
  }
}

// Stone walk between the upper flight and the eastern porch of No. 19.
export const sidePath:V2[]=[
  ENLAI.world(0,0),ENLAI.world(-2.18,topWalk(-2.18)),ENLAI.world(-7.973,topWalk(-7.973)),
  HOUSE_19.world(9.693,8.331),HOUSE_19.world(2.103,8.434),
]
export const guoStart=HOUSE_12.world(-8.558,11.431)
export const zhouEnd=HOUSE_19.world(.064,9.402)
