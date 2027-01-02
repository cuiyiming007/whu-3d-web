import { Frame, type V2, type V3 } from './math.ts'

// The long side of the uppermost block points across Bayi Road. Local
// +z is the front court on Bayi Road. Local +x faces the university.
export const fusionId='1494474466'
export const fusion=new Frame(-881.15,385.7,-.72454150344)
export const fusionBase=1.673
export const lowerDeck=19.958,midDeck=42.307,upperDeck=70.706
export const west=-37.112,east=37.558,north=-33.187,south=33.208
export const spine=-10.484,step=21.563,corner=24.916
export const innerN=-13.324,innerS=12.793
export const lobby=11.959,throat=9.145,back=31.982
export const fusionPoint=(x:number,y:number,z:number):V3=>{
  const [u,v]=fusion.world(x,z)
  return [u,fusionBase+y,v]
}

export function fusionRect(a:number,b:number,l:number,r:number):V2[]{
  return [fusion.world(a,l),fusion.world(b,l),fusion.world(b,r),fusion.world(a,r)]
}

export const fusionPosts=[-22.922,-14.446,-5.872,2.704]
export const doors:[number,number,number,number][]=[
  [-24.33,south,0,7.979],[lobby,18.078,-Math.PI*.5,5.68],
  [spine,23.436,Math.PI*.5,6.692],[.34,throat,0,6.18],
  [back,-10.329,Math.PI*.5,8.013],[east,15.723,Math.PI*.5,6.913],
]

// The map shows the projected upper cornices. Pedestrians can pass
// beneath the south bridge and the recessed east entrance.
export const fusionWalls=[
  fusionRect(west,spine,north,south),fusionRect(spine,lobby,north,throat),
  fusionRect(lobby,step,north,south),fusionRect(step,back,north,corner),
  fusionRect(back,east,north,-25.947),fusionRect(back,east,6.218,corner),
  fusionRect(-5.423,6.295,38.096,39.964),
  ...fusionPosts.map(z=>fusionRect(35.963,36.631,z-.37,z+.37)),
  ...doors.flatMap(([x,z,angle,width])=>[-1,1].map(t=>{
    const [u,v]=new Frame(x,z,angle).world(t*(width/2-.127),3.018)
    return fusionRect(u-.079,u+.079,v-.076,v+.076)
  })),
]

// A local extension of the previous western limit. It includes the
// entrance court, leaving the other banks of buildings out of range.
export function atFusion(x:number,z:number){
  if(Math.abs(x-fusion.x)>77||Math.abs(z-fusion.z)>77)return false
  const [u,v]=fusion.local(x,z)
  return u>=-46.714&&u<=53.15&&v>=-39.63&&v<=51.85
}
