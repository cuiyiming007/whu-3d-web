import { clamp, lerp, smooth, type V2 } from './math.ts'
import { Site } from './sites.ts'
import { schoolhouse, schoolLanding, schoolWalls } from './gengziPlan.ts'
import { gradeLida, lida, lidaFloor, lidaWalls } from './lidaPlan.ts'

// The archives and the former College of Agriculture both face downhill.
// Their entrance stairs and the roads below must share the same cross-section.
export const hydraulics=new Site('103752743',176.7,466.2,Math.PI-.1264,37.09,[-41,42,-14,24],14)
export const yage=new Site('306232318',-261.6,-390.9,-.111,12.39,[-38,39,-19,39],13)
export const agAnnex=new Site('306379143',-324.9,-360.15,-.136585,10.658,[-23.021,11.619,-9.663,11.486],10)
// The faculty foundation occupies the building across the short cul-de-sac
// from Banshan. This entrance frame faces along that court, to the east.
export const alumni=new Site('1268336182',144.171,553.453,Math.PI/2-.092,58,[-10,16,-19,9],13)
// The stone planter tapers where the lane bends around the gallery.
export const alumniHalf=8.38,alumniSide=16.15,alumniRear=7.186,alumniCorner=24.648
export const alumniBed:V2[]=[[8.394,-.487],[10.386,-.487],[9.117,-17.601],[7.245,-17.601],[7.245,-16.08],[8.394,-16.08]]
export const alumniEntry={width:2.078,rise:.607,edge:2.254,run:1.316,steps:4,level:.108}
export const heritageSites=[lida,hydraulics,yage,alumni,schoolhouse,agAnnex]
export const hydroDoor=.64, hydroRun=3.401, hydroTop=19.636, hydroDrop=1.754, hydroSteps=11
export const hydroEdge=16.55,hydroLeft=-9.842,hydroRight=11.907,hydroHalf=3.156
export const waterPots=[6.315,9.087],waterTablet:V2=[-5.731,18.811]
// The upper lane climbs towards Luojia Hill. The two halves of the
// apron meet in front of the door, with a short ramp to the steel sill.
export const hydroYard={near:11.062,far:14.973,half:12.76,ramp:12.339,door:1.134,foot:.267,level:.133,top:.293}
export function hydroPaving(u:number,depth:number) {
  const a=hydroYard
  const y=lerp(a.level,a.top,clamp((depth-a.near)/(a.far-a.near),0,1))
  if(Math.abs(u)<a.door&&depth<a.ramp){
    const end=lerp(a.level,a.top,(a.ramp-a.near)/(a.far-a.near))
    return lerp(a.foot,end,clamp((depth-a.near)/(a.ramp-a.near),0,1))
  }
  return y
}
export const agHalf=9.171,agEave=15.836
export const agDoor=-1.056,agFront=10.491,agCourt=.146,agTop=27.415,agRun=3.659,agDrop=1.879
// The two roofs and their gables are a matched pair. The four outer
// corners are clearer in overhead views than in the simplified map outline.
export const agSpan=29.104,agWing=7.163,agDepth=16.045
export const agFrontWing=agDepth-.143,agBackWing=-agDepth-.143
export const agStairs={half:2.518,top:10.972,run:.756,rise:.579,steps:3}
export const agLionX=3.398,agLionZ=agTop-.512,agStairHalf=2.984,agTreads=10
export const agPiers=4.286,agLights=5.342,agMarker:V2=[agDoor+3.184,agFront+1.054]

function near(site:Site,x:number,z:number){
  return Math.abs(x-site.x)<68&&Math.abs(z-site.z)<68
}
export function gradeHeritage(x:number,z:number,y:number) {
  if(near(lida,x,z))return gradeLida(x,z,y)
  if(near(schoolhouse,x,z))return schoolhouse.grade(x,z,y)
  if(near(agAnnex,x,z))y=agAnnex.grade(x,z,y)
  if(near(alumni,x,z)){
    const [u,v]=alumni.local(x,z),[l,r,n,s]=alumni.pad
    // The court is level. The lane falls past the retaining wall and
    // continues downhill towards the next hairpin.
    const fall=Math.max(0,-v-1.758)*(.034+.063*smooth(0,20,-v))
    y=lerp(alumni.base-fall,y,smooth(0,alumni.margin,Math.max(l-u,u-r,n-v,v-s)))
  }
  for(const site of [hydraulics,yage]) {
    if(!near(site,x,z))continue
    const [u,v]=site.local(x,z),[a,b,c,d]=site.pad
    const hydro=site===hydraulics
    // Keep the soil below, not through, the steps and their flanking walls.
    const drop=hydro?hydroDrop:agDrop
    const apron=hydro?hydroTop:agTop
    const across=hydro?clamp(u/37,-1,1):0
    // The grid here is 18 m deep. Sink the last vertex under the upper
    // garden or the lawn will cover the paving and the bottom riser.
    const fall=smooth(hydro?7.49:apron-12.8,hydro?16.34:apron-5.463,v)
    const level=site.base-fall*(drop+across*1.563)
    return lerp(level,y,smooth(0,site.margin,Math.max(a-u,u-b,c-v,v-d)))
  }
  return y
}

// Rectangles here describe closed rooms or parapets. The open loggias
// and paths through the gardens remain accessible from the road.
export function historicWalls(mark:(pts:V2[])=>void){
  const room=(site:Site,l:number,r:number,n:number,s:number)=>mark(site.region([l,r,n,s]))
  lidaWalls((l,r,n,s)=>room(lida,l,r,n,s))
  schoolWalls(mark)

  room(alumni,-alumniHalf,alumniHalf,-alumniSide,0)
  room(alumni,-alumniHalf,alumniRear,-alumniCorner,-alumniSide)
  room(alumni,-alumniHalf,5.18,-33.8,-alumniCorner)
  mark(alumniBed.map(p=>alumni.world(...p)))
  for(const s of [-1,1]){
    const u=s*2.214
    room(alumni,u-1.17,u+1.17,.054,alumniEntry.edge)
  }

  room(hydraulics,-39.31,39.76,-10.62,12.21)
  room(hydraulics,-39.31,-28.09,12.21,14.84)
  room(hydraulics,28.06,39.76,12.21,13.586)
  room(hydraulics,hydroDoor-1.91,hydroDoor+1.91,12.21,12.751)
  const [tx,tz]=waterTablet
  room(hydraulics,tx-1.727,tx+1.727,tz-.593,tz+.593)
  for(const x of waterPots)room(hydraulics,x-.556,x+.556,16.56,17.032)

  room(agAnnex,-10.654,10.654,-8.478,8.478)
  room(agAnnex,-22.784,-12.662,-7.476,8.367)
  room(agAnnex,-12.662,-10.654,-1.025,2.127)
  for(const s of [-1,1])room(agAnnex,s*2.042-.196,s*2.042+.196,9.543,9.92)
  const reach=agSpan-agWing
  room(yage,agDoor-reach,agDoor+reach,-8.393,7.801)
  room(yage,agDoor-agHalf,agDoor+agHalf,7.801,10.491)
  for(const sign of [-1,1]){
    const wing=agDoor+sign*agSpan
    room(yage,wing-agWing,wing+agWing,agBackWing,agFrontWing)
    const lion=agDoor+agLionX*sign
    room(yage,lion-.402,lion+.402,agLionZ-.441,agLionZ+.465)
    const side=agDoor+sign*3.941
    room(yage,side-1.429,side+1.429,agFront-.1,agFront+1.157)
    const light=agDoor+agLights*sign
    room(yage,light-.372,light+.372,agTop+agRun-.21,agTop+agRun+.531)
    const board=agDoor+9.713*sign
    room(yage,board-2.717,board+2.717,28.419,29.44)
    const post=agDoor+agPiers*sign
    room(yage,post-.422,post+.422,19.109,19.763)
    for(const v of [13.167,19.37]){
      const x=agDoor+sign*4.751
      room(yage,x-.286,x+.286,v-.27,v+.326)
    }
  }
}

export function heritageFloor(x:number,z:number):number|null|undefined{
  if(near(alumni,x,z)){
    const [u,v]=alumni.local(x,z),a=alumniEntry
    if(Math.abs(u)<a.width/2&&v>0&&v<a.edge){
      const tread=Math.ceil((a.edge-v)/a.run*a.steps)
      return alumni.base+a.level+a.rise*Math.min(tread/a.steps,1)
    }
    if(Math.abs(u)<9.46&&v>=0&&v<5.794)return alumni.base+a.level
  }
  if(near(schoolhouse,x,z)){
    const h=schoolLanding(...schoolhouse.local(x,z))
    if(h!==undefined)return schoolhouse.base+h
  }
  if(near(lida,x,z)){
    const h=lidaFloor(...lida.local(x,z))
    if(h!=null)return h+lida.base
    if(h===null)return null
  }
  if(near(agAnnex,x,z)){
    const [u,v]=agAnnex.local(x,z)
    if(Math.abs(u)<2.231&&v>=8.478&&v<=10.664){
      const tread=Math.ceil((10.664-v)/.378)
      return agAnnex.base+.024+.155*Math.min(tread,2)
    }
  }
  if(near(hydraulics,x,z)){
    const [u,v]=hydraulics.local(x,z),d=Math.abs(u-hydroDoor)
    if(Math.abs(u)<hydroYard.door&&v<=-10.624&&v>=-hydroYard.near)return hydraulics.base+hydroYard.foot
    if(Math.abs(u)<=hydroYard.half&&v>=-hydroYard.far&&v<=-hydroYard.near)
      return hydraulics.base+hydroPaving(u,-v)
    if(v< -12.156||u< -40.49||u>40.773)return
    const offset=Math.min(u-hydroLeft,hydroRight-u)
    if(v<=hydroEdge||offset>=0&&v<=hydroTop) {
      if(v>=hydroEdge-.311&&offset<.296)return null
      if(v>=hydroTop-.321&&d>hydroHalf-.104)return null
      if(v>=-11&&Math.min(u+40.49,40.773-u)<.324)return null
      return hydraulics.base+.114
    }
    if(v<hydroTop+hydroRun&&d<=hydroHalf+.274){
      if(d>hydroHalf-.106)return null
      const n=Math.floor((v-hydroTop)*hydroSteps/hydroRun)
      return hydraulics.base+.114-hydroDrop*n/hydroSteps
    }
  }
  if(near(yage,x,z)){
    const [u,v]=yage.local(x,z),d=Math.abs(u-agDoor)
    if(v< -19||u< -37.44||u>37.44)return
    if(v<=agTop){
      if(v>=agTop-.31&&d>agStairHalf)return null
      if(d>3.677&&d<6.78&&v>12.472&&v<26.943)return null
      const a=agStairs,level=yage.base+agCourt
      if(d<=a.half&&v>=agFront&&v<a.top+a.run)
        return level+a.rise*Math.ceil(a.steps*clamp((a.top+a.run-v)/a.run))/a.steps
      return v>=agFront&&d<=3.786?level:yage.base+.11
    }
    if(v<agTop+agRun&&d<=agStairHalf+.5){
      if(d>agStairHalf)return null
      return yage.base+agCourt-agDrop*Math.floor((v-agTop)*agTreads/agRun)/agTreads
    }
    if(v>=agTop+agRun&&v<34.96&&d<=3.571)return yage.base+agCourt-agDrop
  }
}

export function nearHistoricGardens(x:number,z:number) {
  if(z< -237&&z> -366&&x> -355&&x< -170) {
    const [u,v]=yage.local(x,z)
    if(Math.abs(u)<48&&v>41&&v<134)return true
  }
  for(const site of heritageSites){
    if(!near(site,x,z))continue
    const [u,v]=site.local(x,z),[a,b,c,d]=site.pad
    if(u>a-2.81&&u<b+3.38&&v>c-3.76&&v<d+6.378)return true
  }
  return false
}
