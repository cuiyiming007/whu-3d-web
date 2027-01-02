import { scienceLane } from './scienceLanePlan.ts'
import { Frame } from './math.ts'
import { parkTowers } from './starPlan.ts'
import { swanRow } from './swanPlan.ts'
import { junction } from './junctionPlan.ts'
import { exitA } from './xiaohongshanPlan.ts'

export type District={
  kind:'youth'|'guest'|'alliance'|'exam'|'e4'|'youngDorm'|'five'|'sanhuan'|'neighbourhood'|'police'|'station'|'zhongke'
    |'lecture'|'research'|'annex'|'oldRow'|'sideOffice'|'ruian'|'shops'|'roadside'|'kiosk'
    |'yinhai'|'twinDormer'|'threeBays'|'walkup'|'instituteWing'|'instituteFlat'
    |'tee'|'slab'|'starRow'|'starOffice'
  wall:number
  deck:number
  pitch?:number
  floors?:number
  entry?:[number,number]
  unit?:number
}

// Keep the address independent from the geometry: names such as E栋 and
// 1号楼 occur more than once. Surveyed floors and entrances take priority.
export const district:Record<string,District>={
  ...junction,
  ...swanRow,
  ...parkTowers,
  ...scienceLane,
  '1494450136':{kind:'lecture',wall:0xdfd9c8,deck:0x928d82,floors:2,pitch:4.367},
  '1494450135':{kind:'research',wall:0xe1d8c6,deck:0xd3cec0,floors:6,pitch:3.619},
  '1494450132':{kind:'annex',wall:0xd4cbbc,deck:0x9aada0,floors:4,pitch:3.656},
  '104373475':{kind:'youth',wall:0xe9c9b9,deck:0x989183,floors:7,pitch:3.065,entry:[.121,13.596]},
  '104373476':{kind:'guest',wall:0xe9e5db,deck:0x918b80,pitch:3.525},
  '104449619':{kind:'alliance',wall:0xd8c6ab,deck:0x777269,floors:3,pitch:3.818},
  '1037322793':{kind:'exam',wall:0xe1d1b2,deck:0x77746b,pitch:3.405},
  '104375166':{kind:'e4',wall:0xe5dccd,deck:0xb7b1a6,floors:6,pitch:3.087},
  '104451054':{kind:'youngDorm',wall:0xd6cdbc,deck:0xada797,floors:6,pitch:3.141},
  '104376429':{kind:'five',wall:0xd8cabb,deck:0x858076,pitch:3.03},
  '103636307':{kind:'sanhuan',wall:0xe8e0d2,deck:0xdfd9cb,floors:6,pitch:3.079},
  '103639122':{kind:'neighbourhood',wall:0xe5ded0,deck:0xb7b4ac,floors:2,pitch:3.386},
  '1472534526':{kind:'police',wall:0xe1e0dc,deck:0xaaa89a,pitch:3.509},
  [exitA]:{kind:'station',wall:0xd1d8d8,deck:0x9ba2a1,floors:1,pitch:3.196},
}
for(const [i,id] of ['1144286715','1144286716','1144286717','1494372126','1494372125','1144286719'].entries()){
  district[id]={kind:'zhongke',wall:0xd9d3c7,deck:0xdbd6cb,unit:i+1}
}

// 1号楼 has a two-storey extension at the east end. Use the full
// surveyed outline at street height and only the west part for the tower.
export const firstTower='1144286715'
export const zhongke=new Frame(-1057.1,262.75,-.7193092328)
export const upperOutline=[
  zhongke.world(-29.378,-11.34),zhongke.world(6.833,-11.34),
  zhongke.world(10.272,-5.921),zhongke.world(10.272,11.312),zhongke.world(-29.378,11.312),
]
