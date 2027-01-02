import { dormWorld } from './dormPlan.ts'
import { Frame, clamp, distToSegment, inside, type V2, type V3 } from './math.ts'
import { DORM, LIBRARY } from './terrain.ts'

// South portico, two flights on the cross-axis and the planting seen in
// the overhead survey of Lion Hill. Keep these shared with the walk mesh.
export const libraryPlan={
  piers:[3.176,4.394,9.847],
  pierZ:-.493,pierWidth:.681,mainDoor:-5.241,porchEnd:10.114,archivesZ:-2.868,
  // Match the measured space between the low wings, rather than using
  // the shallow notches of the simplified outer footprint as wall faces.
  entryZ:-19.24,roomZ:-5.981,stackZ:-32.128,
  stackRail:{a:-25.741,b:-16.383,z:-24.893},
  halfGap:7.161,roofZ:-18.847,roofRadius:12.986,corner:7.596,ridge:4.16,
  landing:2.732,sideRun:2.613,sideSteps:9,
  side:13.24,
  step:1.367,
  hedge:[[11.7,5.74],[21.48,5.74],[23.16,4.06],[23.16,-14.9]] as V2[],
}

export function libraryFloor(x:number,z:number):number|null {
  const a=Math.abs(x),p=libraryPlan,rail=p.stackRail
  if(x>rail.a-.256&&x<rail.b+.256&&z<=rail.z+.232&&z>p.entryZ-p.halfGap)return null
  if(z> -16.6&&z<7.6&&a>10)
    for(let i=1;i<p.hedge.length;i++)if(distToSegment(a,z,p.hedge[i-1],p.hedge[i])<1.68)return null

  // A continuous platform behind the piers is accessible through all
  // three bays. The glazed doors, raised curbs and stone piers are solid.
  if(a<9.95&&z>=-4.54&&z<5.036) {
    if(z<1.169){
      if(a>p.porchEnd-.522&&z<-.765)return null
      if(z<p.mainDoor+.843&&a>4.795&&a<9.45)return null
      if(Math.abs(z-p.pierZ)<.746&&p.piers.some(x=>Math.abs(a-x)<.738))return null
      return LIBRARY+p.step
    }
    if(a<8.47)return LIBRARY+.056+clamp((4.7-z)/3.53)*1.3
    if(a<9.873)return null
  }
  const side=Math.abs(z-p.entryZ)
  if(z> -38.254&&z<1.169){
    const u=a-p.side
    // Roll around both wings, across the landing and up to either side door.
    if(z<p.entryZ-p.halfGap+.348&&a<27.02&&(a>9.14||z>-37.056))return null
    if(a<13.64&&z>-34.65&&z<-4.54||z>p.entryZ+p.halfGap-.356&&z<.908&&a<20.96)return null
    if(side<p.halfGap&&u<p.landing+p.sideRun+.32){
      if(u<.89)return null
      if(u<p.landing-.472)return LIBRARY+p.step
      if(side<1.277){
        const t=clamp((p.landing+p.sideRun-u)/p.sideRun)
        return LIBRARY+.056+Math.ceil(t*p.sideSteps)*(p.step-.056)/p.sideSteps
      }
      if(u<p.landing+.28||side<2.161)return null
    }
  }
  return LIBRARY+.06
}

// r19232955, r19232956. The teaching room added in the eastern court
// (1488493449) is lower than the surrounding fourth storey.
export const artsPlan={frame:new Frame(84.5,3.3,-.008),width:34.16,depth:40.1,court:[11.72,16.35] as V2}
export const lawPlan={frame:new Frame(-75,1.9,-.132),width:34.34,depth:39.47,court:[11.8,16.31] as V2}
// The north wing extends past the mapped rear wall. The two side
// elevations and the aerial set the depth relative to the main hall.
const wingDepth=12.56
export const annex={x:-.32,z:-lawPlan.depth/2-wingDepth/2+.025,width:12.13,depth:wingDepth,tower:2.604}
export const lawMarker:V2=[-6.671,23.604]
export const artsMarker:V2=[11.14,24.12]
export const artsTree:V2=[-3.632,24.043]
// Trunk and fork in the corresponding hall's frame. Stay clear of the
// inclined props at shoulder height, as well as their feet in the paving.
type Cypress={id:number,root:V2,fork:V3,props:V2[]}
export const courtTrees:Record<'arts'|'law',Cypress[]>={
  arts:[
    {id:0,root:[-11.518,25.716],fork:[-.453,3.366,-.146],props:[[-2.479,-.203],[.911,1.007]]},
    {id:1,root:[7.144,24.374],fork:[1.105,3.182,.143],props:[[1.851,-.681],[3.733,-1.874]]},
  ],
  law:[
    {id:2,root:[-3.675,25.972],fork:[-1.218,3.179,.267],props:[[-2.715,-.687],[1.037,.583]]},
    {id:3,root:[3.474,25.813],fork:[.189,3.145,.082],props:[[-.863,-1.493],[2.182,.043]]},
  ],
}
export const courtSaplings:V2[]=[[3.164,23.918],[16.348,21.616],[-8.613,25.061],[10.589,25.146]]
export const roofVents:V2[]=DORM.bays.flatMap((c,i)=>{
  const stations=i===0?[-14.093,-2,11.86]:[-14.093,-.862,13.844]
  return stations.map(x=>dormWorld(c+x,34.681))
})
export const poetCourt=new Frame(...artsPlan.frame.world(28.31,-1.38),artsPlan.frame.yaw)
export function poetFloor(x:number,z:number):number|null|undefined {
  const [u,v]=poetCourt.local(x,z)
  if(Math.abs(u)<4.31&&Math.abs(v)<2.923)return null
  if(u>=-9.91&&u<=6.33&&v>=-8.086&&v<=15.246)return LIBRARY+.112
}
export const lawSteps={width:4.361,height:.189,front:1.156,inner:.46}
export const lawFence={right:annex.width/2+1.139,back:annex.depth/2+1.07}
export const stoneTable:V2=[10.69,-23.61]
export const lawBed:V2[]=[[-18.728,-21.11],[-18.728,-24.507],[-15.476,-26.537],[-12.229,-27.825],[-12.229,-21.11]]

export function sisterHallFloor(x:number,z:number):number|null|undefined {
  const plan=x>0?artsPlan:lawPlan
  const [u,v]=plan.frame.local(x,z),a=Math.abs(u),d=plan.depth/2
  if(v>d){
    const marker=plan===artsPlan?artsMarker:lawMarker
    if(Math.abs(u-marker[0])<1.208&&Math.abs(v-marker[1])<.612)return null
    if(v<27.719){
      for(const t of (plan===artsPlan?courtTrees.arts:courtTrees.law)){
        const [tx,tz]=courtSaplings[t.id]
        if(Math.hypot(u-tx,v-tz)<.368)return null
        const dx=u-t.root[0],dz=v-t.root[1]
        if(Math.abs(dx)>4.41||Math.abs(dz)>2.417)continue
        const half:V2=[t.fork[0]*.514,t.fork[2]*.514]
        if(distToSegment(dx,dz,[0,0],half)<.576)return null
        for(const p of t.props)if(distToSegment(dx,dz,p,[p[0]*.486+half[0],p[1]*.486+half[1]])<.311)return null
      }
    }
    if(plan===artsPlan&&Math.hypot(u-artsTree[0],v-artsTree[1])<.571)return null
  }
  if(plan===lawPlan&&v<0){
    if(Math.abs(u-annex.x)<lawFence.right+.286&&v>annex.z-lawFence.back-.285)return null
    if(Math.hypot(u-stoneTable[0],v-stoneTable[1])<1.618)return null
    if(u< -11.91&&v< -20.737&&v> -28.2&&(inside(lawBed,u,v)
      ||lawBed.some((p,i)=>distToSegment(u,v,p,lawBed[(i+1)%lawBed.length])<.324)))return null
  }
  if(plan===lawPlan&&v>d&&a<lawSteps.width/2&&v<=d+lawSteps.front){
    const near=v-d
    if(near<.375||near<.655&&a>.667)return null
    return LIBRARY+lawSteps.height*(near<=lawSteps.inner?2:1)
  }
  const nose=Math.abs(v)<.94?a-plan.width/2:a<.94&&plan===artsPlan?v-d:-1
  if(nose>.542&&nose<1.313)return LIBRARY+.037+(nose>.6955?.109:.218)
  if(a<plan.width/2+.786&&Math.abs(v)<d+.814)return null
}
