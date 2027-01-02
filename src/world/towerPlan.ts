import { type V2 } from './math.ts'

// Local coordinates of a face of the octagonal tank. The maintenance
// door is on the next face clockwise from the large blue paint patches.
export const radius=4.991,wallZ=radius*Math.cos(Math.PI/8)-.078
export const lantern=3.432,lowRoof=6.22,highRoof=10.763
export const sill=8.241,lintel=10.194
export const serviceDoor={x:-.211,foot:.054,r:.532,height:1.408,yaw:.814,width:1.044,pivot:-.031}
const {x,r,yaw,width,pivot}=serviceDoor
const u=x+r-.021,z=wallZ+pivot
const corner=(a:number,b:number):V2=>[(a+b)/Math.SQRT2,(b-a)/Math.SQRT2]
export const hinge=corner(u,z)
export const doorTip=corner(u-width*Math.cos(yaw),z+width*Math.sin(yaw))
