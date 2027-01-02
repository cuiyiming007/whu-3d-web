import type { V2, V3 } from './math.ts'

// 樱园四舍 (1389536028). The east ends of both courts are flush with
// the straight stair wing. In plan the west wall runs SW, while the
// courtyard edges and the street cornice fan out towards the avenue.
// A bilinear plan keeps all the verticals plumb and every row straight.
// The other three houses and all three towers retain their coordinates.
const joint=-65.27, back=30.59
const width=.84, spread=.00815, slope=.0795, skew=.001925
// The outer strip keeps approximately constant width. Only the side
// between the two well ends changes its span with each window row.
const edge=-31.46, outer=1.008

export function dormWorld(x:number,z:number):V2 {
  if(x>=joint)return [x,z]
  const r=x-joint,t=z-back
  return [joint+Math.max(r,edge)*(width+spread*t)+Math.min(r-edge,0)*outer,z+r*(slope+skew*t)]
}

export function dormLocal(x:number,z:number):V2 {
  if(x>=joint)return [x,z]
  // Invert the two linear families. The second quadratic root is well
  // beyond the north wall. The rational form stays stable at the joint.
  const u=x-joint,v=z-back
  const cut=(v-edge*slope)/(1+edge*skew)
  if(u<edge*(width+spread*cut)){
    const start=edge+(u-edge*width)/outer,k=edge*spread/outer
    const b=1+start*skew-k*slope,c=v-start*slope
    const t=2*c/(b+Math.sqrt(b*b-4*k*skew*c))
    return [joint+start-k*t,back+t]
  }
  const b=width+u*skew-v*spread,c=width*v-slope*u
  const t=2*c/(b+Math.sqrt(b*b+4*spread*c))
  return [joint+u/(width+spread*t),back+t]
}

export function dormNormal(x:number,z:number,nx:number,ny:number,nz:number):V3 {
  // Inverse transpose of the plan's local differential, up to scale.
  const a=x-joint<edge?outer:width+spread*(z-back), b=spread*Math.max(x-joint,edge)
  const c=slope+skew*(z-back), d=1+skew*(x-joint)
  const u=d*nx-c*nz,v=(a*d-b*c)*ny,w=a*nz-b*nx
  const length=Math.hypot(u,v,w)||1
  return [u/length,v/length,w/length]
}

// Leave the notch around the return wall of the club's east stair.
// The northern paving bridges the short setback to Fourth House.
export const westBack=34.065
export const westJoint=joint
export const westVentYaw=-Math.atan((slope+skew*(34.681-back))/(width+spread*(34.681-back)))
