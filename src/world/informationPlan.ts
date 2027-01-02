import { clamp, Frame, smooth, type V2 } from './math.ts'

// The west path is almost level with the first floor. The opposite side
// looks down a full storey into the court enclosed by the two lower wings.
export const simEast=new Frame(-11.9,-12.96,Math.PI/2)
export const simWest=new Frame(-30.57,-12.96,-Math.PI/2)
export const simWidth=56.48, simDepth=18.67, simWing=6.22
export const simLab={wall:simEast.z-simWing,z:(21.58-simEast.x)*9/16,half:4.211,
  landing:1.561,step:.329,rise:.142,level:.114,pier:3.702,pierDepth:.891,lamp:5.124}

export const simGlass=.824, simLanding=6.847, stepDepth=.284, stepRise=.147
export const stairGap=1.456, firstLanding=simLanding+13*stepDepth
export const secondFlight=firstLanding+stairGap, stairFoot=secondFlight+14*stepDepth
export const stairHalf=4.216, stairWall=4.461, courtSide=18.328
export const porchHeight=27*stepRise+.087, westRise=.641, uphill=porchHeight-.087-westRise
export const sideDoor=2.667, sideFoot=sideDoor+1.236, sideHalf=4.754

// The sheet rests on the four nosings. It starts at the first nosing,
// then continues beyond the bottom riser to the paving.
const tread=(sideFoot-sideDoor)*.25
export const simPlate={x:1.921,r:.607,top:sideDoor+tread-.018,foot:sideFoot+tread+.172,
  high:porchHeight+.052,low:uphill+.119}

// The lower return carrying the red roof letters is absent from the mapped
// outline. Keep it in the same frame as the stair and the NE facade.
export const simNorth={left:simWidth*.5,right:36.681,back:-18.743,front:-.327,eave:9.218,tile:1.152}
const {left,right,back,front}=simNorth
export const northPlan:V2[]=[[left,front],[right,front],[right,back],[left,back]]

export function simGrade(x:number,z:number){
  // Keep the transition under the long block, with the approach to the
  // higher door climbing slightly further towards the southern end.
  const lane=smooth(-17.721,-3.744,z)*smooth(-37.943,-43.762,x)
  return (uphill+lane*1.974)*(1-smooth(-27.014,-18.576,x))
}

export function simGround(x:number,z:number){
  if(x<simWest.x) {
    const [u,v]=simWest.local(x,z)
    const a=Math.abs(u)
    if(v<2.471&&a>3.366&&a<4.956||v<1.88&&a>6.687&&a<9.942)return null
    const p=simPlate
    if(Math.abs(u-p.x)<p.r&&v>=p.top&&v<=p.foot)
      return p.high+(p.low-p.high)*(v-p.top)/(p.foot-p.top)
    if(v<sideFoot&&a<=sideHalf){
      if(v<simGlass+.364)return null
      const t=clamp((sideFoot-v)/(sideFoot-sideDoor))
      return porchHeight-westRise+westRise*Math.ceil(t*4)/4
    }
    if(v<4.571&&a<=11.26)return uphill+.087
    return
  }
  const [u,v]=simEast.local(x,z),a=Math.abs(u)
  const lab=simLab,l=u-lab.wall,d=Math.abs(v-lab.z)
  if(l>=0&&l<lab.landing+3*lab.step&&d<=lab.half){
    if(l<.446||Math.abs(d-lab.pier)<.415&&Math.abs(l-lab.pierDepth)<.426)return null
    return lab.level+lab.rise*(l<lab.landing?3:3-Math.floor((l-lab.landing)/lab.step))
  }
  if(v<0||v>stairFoot+.43||u< -19.1||u>courtSide+.32)return
  if(v<stairFoot+.19&&a>stairHalf-.243&&a<stairWall+.248)return null
  if(v<stairFoot&&a<stairHalf){
    if(v<simGlass+.344||v<2.482&&a>3.341)return null
    if(v<simLanding)return porchHeight
    if(v<firstLanding)return porchHeight-Math.floor((v-simLanding)/stepDepth)*stepRise
    if(v<secondFlight)return porchHeight-13*stepRise
    return .087+Math.ceil((stairFoot-v)/stepDepth)*stepRise
  }
  if(v<simLanding+.18&&u< -stairHalf||v<simLanding+.18&&u>stairHalf&&u<courtSide+.21)return null
  if(a<stairWall+.35&&v<=stairFoot+.43)return .087
}
