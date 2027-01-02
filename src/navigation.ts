import * as T from 'three'
import { overview, place, places, type DetailView, type Place } from './places.ts'
import { type V2, type V3, RAD, clamp, lerp, smooth, TAU } from './world/math.ts'
import type { WalkingSurface } from './world/walking.ts'
import type { Relief } from './world/terrain.ts'
import type { Chunk } from './world/mesh.ts'
import { pickSurface } from './world/picking.ts'
import { enlaiWalk, kunpengWalk, libraryWalk, pathFrom, pierWalk, scienceWalk, terraceWalk, trailView } from './world/trails.ts'
import type { Road } from './world/streets.ts'
import { DECK, onPier } from './world/lingboPlan.ts'

type FrameInsets=[left:number,right:number,top:number,bottom:number]
type Pose = {
  eye:T.Vector3, yaw:number, angle:number, range:number, fov:number
  shiftX?:number,shiftY?:number
}
type Flight = { start:number,duration:number,from:Pose,to:Pose,arc:number }
const vec=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const aerialReach=2400
const keyCodes=['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight']
const heading=(from:number,to:number)=>Math.atan2(Math.sin(to-from),Math.cos(to-from))

export class Navigation {
  pose:Pose
  walking=false
  autoWalk=false
  selected?:Place
  detail?:DetailView
  get closeup(){return !!this.detail}
  focused = new T.Vector3()
  joystick:V2=[0,0]
  changed=()=>{}
  cardInset?:()=>number
  clearFrame?:()=>FrameInsets|undefined
  panStarted=()=>{}
  enabled=true
  dirty=true
  private keys=new Set<string>()
  private pointers=new Map<number,V2>()
  private flight?:Flight
  private pointerMode='rotate'
  private pointerMoved=false
  private goal?:V2
  private deadline=0
  private needsFine=false
  private prev=0
  private returnView?:{pose:Pose,point?:Place,preset:boolean,detail?:DetailView}
  private preset=true

  constructor(private camera:T.PerspectiveCamera,private relief:Relief,private surface:WalkingSurface) {
    this.pose=this.aerial()
    this.apply()
  }
  private aerial(place?:Place):Pose {
    const view=this.detail??place
    const {fov}=view??overview
    // A narrow portrait crop can put the camera inside the building across
    // the road. Fit the key details of that view from a closer angle.
    const w=globalThis.innerWidth||1344,h=globalThis.innerHeight||840
    const lower=w<=760&&h>550||w<460
    const inset=lower||this.camera.aspect<1.17?this.detail?.portrait:undefined
    const eye=inset?.eye??(view??overview).eye
    const target=inset?.target??(view??overview).target
    const diff=vec(...eye).sub(vec(...target))
    const portrait=clamp((1.25-this.camera.aspect)/.85)
    const pitch=Math.atan2(diff.y,Math.hypot(diff.x,diff.z))
    const range=diff.length()*(1+portrait*(place?.id==='mountain'?.19:place?.id==='library'?.39:.26))
    const yaw=Math.atan2(diff.x,diff.z)
    let angle=pitch+portrait*(place?.id==='sakura'?.03:.095)
    if(!place&&portrait>.25)angle+=portrait*.03
    const lens=(fov??34)+portrait*(place?18:20)
    if(place?.id==='lingbo'&&!this.detail)return this.pierView(yaw-.94*portrait,angle+.18*portrait,lens)
    if(view?.frame) {
      const stone=this.closeup&&place?.id==='kunpeng'
      const left=lower?.07:clamp((h<=550?239:w>1080?343:w>850?322:284)/w,.175,.522)
      const right=lower?clamp(84/w,.117,.234):clamp(116/w,.084,.133)
      const shortCard=lower&&w>530&&h<730&&this.closeup
      const card=lower&&this.cardInset?.()
      const bottom=lower?clamp((card?card+13:h<=700?281:341)/h,.309,.655):clamp(149/h,.167,.315)
      const top=lower?clamp((shortCard?75:93)/h,.114,.183):clamp((h<=550?57:83)/h,.093,.218)
      // For the narrow carving keep the orbit axis on the stone. The
      // broader roof needs room for its corners to clear the controls.
      const centered=stone&&!lower&&w>=970
      const margin=centered?Math.min(left,.283):left
      // A bottom card on a short display can put a camera below a flight
      // of steps or across the street. Widen the lens before moving back,
      // then refit from above the actual ground at the new position.
      const tight=lower&&this.closeup?clamp(((shortCard?.19:top)+bottom-.55)/.16):0
      let aperture=Math.min(84,lens+tight*(1-portrait*.8)*24)
      const shift=Math.atan((bottom-top)*Math.tan(aperture*RAD/2))
      angle+=tight*clamp(.37-angle,0,.3)*clamp((shift-portrait*.131)/.273)
      const points=inset?.frame??view.frame
      if(this.detail?.lookout){
        // When scenery several hundred metres away shares the frame with
        // a railing, stepping back changes the sightline. Aim into the
        // unobstructed part of the screen from the actual roof instead.
        const anchor=vec(...eye),back=this.back(yaw,pitch)
        const side=vec(Math.cos(yaw),0,-Math.sin(yaw)),up=back.clone().cross(side)
        let scale=Math.tan(aperture*RAD/2)
        for(const p of points){
          const d=vec(...p).sub(anchor),z=-d.dot(back)
          scale=Math.max(scale,Math.abs(d.dot(up))/((1-top-bottom)*z),
            Math.abs(d.dot(side))/((1-margin-right)*z*this.camera.aspect))
        }
        scale=Math.min(Math.tan(42*RAD),scale)
        const pose={eye:anchor,yaw:yaw+Math.atan((margin-right)*scale*this.camera.aspect),
          angle:pitch+Math.atan((bottom-top)*scale),range:diff.length(),fov:2*Math.atan(scale)/RAD}
        const fitted=this.fitLookout(pose,points,margin,right,top,bottom)
        if(fitted.fits)return fitted.pose
        const area=this.clearFrame?.()
        return area?this.shiftView({eye:anchor,yaw,angle:pitch,range:diff.length(),fov:lens},points,area):fitted.pose
      }
      const fit=()=>this.framePoints(target,points,yaw,angle,aperture,margin,centered?margin:right,top,bottom)
      let pose=fit()
      const limit=this.detail?.maxRange
      for(let i=0;i<12;i++){
        const {eye,range}=pose
        if(limit&&range>limit+.02&&aperture<84){
          aperture=Math.min(84,Math.atan(Math.tan(aperture*RAD/2)*(range+.051)/limit)*2/RAD)
          pose=fit()
          continue
        }
        const dy=this.relief.meshHeight(eye.x,eye.z)+1.27-eye.y
        if(dy<=0)break
        angle+=Math.atan2(dy+.185,range)
        pose=fit()
      }
      return pose
    }
    const center=vec(...target)
    if(!place)center.y-=portrait*6
    else center.y-=portrait*range*.069
    return {eye:center.addScaledVector(this.back(yaw,angle),range),yaw,angle,range,fov:lens}
  }
  /** Fit the three landings and lookout between the card and the controls.
   * Project their actual depths onto the four sides of the view frustum.
   * A phone looks diagonally along the pier instead of cropping both ends. */
  private pierView(yaw:number,angle:number,fov:number):Pose {
    const w=globalThis.innerWidth||1344,h=globalThis.innerHeight||840
    const lowerCard=w<=760&&h>550||w<460
    const left=lowerCard?.066:Math.min(.41,(w>1080?336:w>850?296:259)/w)
    const right=clamp(96/w,.063,.185)
    const top=lowerCard?.217:.274, bottom=lowerCard?clamp(282/h,.34,.5):clamp(139/h,.21,.33)
    const rim=[[-84,26],[-84,0],[-52,-27],[-3,-37],[4,-37],[54,-27],[83,0],[83,37],[0,24]]
      .map(([u,v])=>onPier(u,DECK,v))
    const pose=this.framePoints(onPier(0,DECK,0),rim,yaw,angle,fov,left,right,top,bottom)
    pose.range=(pose.eye.y-DECK)/Math.sin(angle)
    return pose
  }
  /** At a fixed eye position, turning the camera changes the depth of
   * each corner. Reproject the corners after each turn. The optical axis
   * may still be inside an object even when one of its edges is hidden
   * behind the information card. */
  private fitLookout(pose:Pose,points:V3[],left:number,right:number,top:number,bottom:number) {
    const rim=points.map(p=>vec(...p).sub(pose.eye))
    const turn=(min:number,max:number,low:number,high:number)=>{
      const a=Math.atan(low)-Math.atan(min),b=Math.atan(high)-Math.atan(max)
      return a>b?(a+b)/2:clamp(0,a,b)
    }
    const solve=(fov:number)=>{
      const v=Math.tan(fov*RAD/2),u=this.camera.aspect*v
      const l=(2*left-1)*u,r=(1-2*right)*u,b=(2*bottom-1)*v,t=(1-2*top)*v
      let {yaw,angle}=pose
      for(let i=0;i<7;i++){
        const back=this.back(yaw,angle)
        const side=vec(Math.cos(yaw),0,-Math.sin(yaw)),up=back.clone().cross(side)
        let x=Infinity,y=Infinity,X=-Infinity,Y=-Infinity
        for(const p of rim){
          const d=-p.dot(back)
          if(d<=0)continue
          const a=p.dot(side)/d,c=p.dot(up)/d
          x=Math.min(x,a);X=Math.max(X,a)
          y=Math.min(y,c);Y=Math.max(Y,c)
        }
        if(x>=l-.001&&X<=r+.001&&y>=b-.001&&Y<=t+.001)
          return {pose:{...pose,angle,yaw,fov},fits:true}
        yaw+=clamp(turn(x,X,l,r),-.129,.129)
        angle+=clamp(turn(y,Y,b,t),-.129,.129)
      }
      return {pose:{...pose,angle,yaw,fov},fits:false}
    }
    let lo=pose.fov,hi=84
    const initial=solve(lo)
    if(initial.fits||lo>=hi)return initial
    let best=solve(hi)
    if(!best.fits)return best
    for(let i=0;i<7;i++){
      const mid=(lo+hi)*.5,next=solve(mid)
      if(next.fits){hi=mid;best=next}
      else lo=mid
    }
    return best
  }

  /** On very narrow screens use an off-axis projection. Moving the
   * eye even a metre can put it behind a wall on the far side of a
   * courtyard. Keeping the original axis also limits perspective skew. */
  private shiftView(pose:Pose,points:V3[],[left,right,top,bottom]:FrameInsets):Pose {
    const back=this.back(pose.yaw,pose.angle)
    const side=vec(Math.cos(pose.yaw),0,-Math.sin(pose.yaw)),up=back.clone().cross(side)
    let x0=0,y0=0,x1=0,y1=0
    for(const point of points){
      const p=vec(...point).sub(pose.eye)
      const d=-p.dot(back)
      if(d<=0)continue
      const x=p.dot(side)/d,y=p.dot(up)/d
      x0=Math.min(x0,x);x1=Math.max(x1,x)
      y0=Math.min(y0,y);y1=Math.max(y1,y)
    }
    const a=this.camera.aspect
    const u=(x1-x0)/(2*a*Math.max(.1,1-left-right))
    const v=(y1-y0)/(2*Math.max(.1,1-bottom-top))
    // The canvas extends under the controls. Permit up to 108° across
    // the full height when 84° cannot fit the visible part of the view.
    const scale=Math.min(Math.tan(54*RAD),Math.max(u,v,Math.tan(pose.fov*RAD/2)))
    return {...pose,fov:2*Math.atan(scale)/RAD,
      shiftX:(x0+x1)/(2*a*scale)-left+right,shiftY:(y0+y1)/(2*scale)-bottom+top}
  }

  /** Find the shortest camera distance that fits a set of world points
   * between asymmetric screen margins, taking each point's depth into account. */
  private framePoints(target:V3,points:V3[],yaw:number,angle:number,fov:number,
                      left:number,right:number,top:number,bottom:number):Pose {
    const vertical=Math.tan(fov*RAD/2),horizontal=vertical*this.camera.aspect
    const center=vec(...target),back=this.back(yaw,angle)
    const side=vec(Math.cos(yaw),0,-Math.sin(yaw)),up=back.clone().cross(side)
    const rim=points.map(p=>vec(...p).sub(center))
    const fit=(axis:T.Vector3,min:number,max:number)=>{
      const low=Math.min(...rim.map(p=>p.dot(axis)+min*p.dot(back)))
      const high=Math.max(...rim.map(p=>p.dot(axis)+max*p.dot(back)))
      return {distance:(high-low)/(max-min),offset:(d:number)=>(low+high-d*(min+max))*.5}
    }
    const a=fit(side,(2*left-1)*horizontal,(1-2*right)*horizontal)
    const b=fit(up,(2*bottom-1)*vertical,(1-2*top)*vertical)
    const d=Math.max(a.distance,b.distance)
    const eye=center.addScaledVector(side,a.offset(d)).addScaledVector(up,b.offset(d)).addScaledVector(back,d)
    return {eye,yaw,angle,range:d,fov}
  }
  private back(yaw:number,angle:number) {
    return vec(Math.sin(yaw)*Math.cos(angle),Math.sin(angle),Math.cos(yaw)*Math.cos(angle))
  }
  private clonePose():Pose { return {...this.pose,eye:this.pose.eye.clone()} }
  private startFlight(to:Pose,duration=1230,arc?:number) {
    const from=this.clonePose()
    const length=from.eye.distanceTo(to.eye)
    this.goal=undefined
    this.flight={from,to,start:performance.now(),duration:this.reducedMotion?0:duration,
      arc:arc??Math.min(275,Math.max(length*.29,13))}
    this.dirty=true
    this.changed()
  }
  visit(p?:Place,animated=true,closeup:boolean|string=false) {
    const sameObject=!!p&&p===this.selected&&this.closeup
    const insidePavilion=p?.id==='pavilion'&&this.selected===p&&(this.closeup||!!closeup)
    this.selected=p
    this.detail=typeof closeup==='string'&&closeup!==p?.detail?.slug
      ?p?.detail?.parts?.find(v=>v.slug===closeup):closeup?p?.detail:undefined
    this.walking=false
    this.returnView=undefined
    this.preset=true
    this.stopControls()
    const to=this.aerial(p)
    const distance=this.pose.eye.distanceTo(to.eye)
    const nearby=sameObject&&this.closeup&&distance<20
    const duration=nearby?720:clamp(860+distance*1.17,1010,1820)
    this.startFlight(to,animated&&distance>.01?duration:0,insidePavilion?0:nearby?distance*.085:undefined)
  }
  locate(x:number,z:number,range=185,height=this.relief.height(x,z)+5) {
    this.walking=false
    this.detail=undefined
    this.selected=undefined
    this.returnView=undefined
    this.preset=false
    this.stopControls()
    const yaw=this.pose.yaw,angle=.76
    const center=vec(x,height,z)
    this.startFlight({eye:center.addScaledVector(this.back(yaw,angle),range),range,angle,yaw,fov:39})
  }
  toggleWalk(point?:Place,animated=true,start?:DetailView['start']) {
    this.stopControls()
    if(this.walking) {
      this.walking=false
      this.selected=this.returnView?.point
      this.detail=this.returnView?.detail
      this.preset=this.returnView?.preset??true
      this.startFlight(this.preset?this.aerial(this.selected):this.returnView!.pose,animated?1040:0)
      this.returnView=undefined
      return
    }
    const view=this.flight?this.flight.to:this.clonePose()
    const focus=view.eye.clone().addScaledVector(this.back(view.yaw,view.angle),-view.range)
    // A free map click should take the visitor to that part of the campus.
    // On an occupied footprint, look for an unobstructed spot on the near side.
    let x=focus.x,z=focus.z
    if(!point) {
      if(this.preset)point=this.selected??places[0]
      else {
        for(let d=0;d<56&&this.surface.floor(x,z)===null;d+=1.5) {
          x=focus.x+Math.sin(view.yaw)*d
          z=focus.z+Math.cos(view.yaw)*d
        }
        if(this.surface.floor(x,z)===null){
          const dist=(p:Place)=>Math.hypot(p.walk[0]-x,p.walk[1]-z)
          point=places.reduce((a,b)=>dist(a)<dist(b)?a:b)
        }
      }
    }
    const entry=start??point
    if(entry)[x,z]=entry.walk
    const h=this.surface.floor(x,z)
    if(h===null)return
    this.returnView={pose:view,point:this.selected,preset:this.preset,detail:this.detail}
    this.detail=undefined
    this.walking=true
    this.selected=point
    const yaw=entry?Math.atan2(x-entry.face[0],z-entry.face[1]):view.yaw
    let fov=entry?.walkFov??64
    if(entry?.walkSpan){
      // Leave the visitor at the same spot. On portrait screens widen
      // the lens just enough to see both ends of a plaque or doorway.
      const d=Math.hypot(x-entry.face[0],z-entry.face[1])
      fov=clamp(Math.atan2(entry.walkSpan,2*d*this.camera.aspect)*2/RAD,fov,this.walkLimit())
    }
    this.startFlight({eye:vec(x,h+1.69,z),yaw,angle:-(entry?.pitch??3)*RAD,range:0,fov},animated?1310:0)
  }
  private apply(){
    const {eye,yaw,angle,range,fov,shiftX=0,shiftY=0}=this.pose
    this.camera.position.copy(eye)
    this.camera.fov=fov
    this.camera.rotation.set(-angle,yaw,0,'YXZ')
    if(shiftX||shiftY){
      const a=this.camera.aspect
      this.camera.setViewOffset(a,1,shiftX*a/2,-shiftY/2,a,1)
    }else if(this.camera.view?.enabled)this.camera.clearViewOffset()
    else this.camera.updateProjectionMatrix()
    this.camera.updateMatrixWorld()
    this.focused.copy(eye).addScaledVector(this.back(yaw,angle),-range)
  }
  private orbit(yaw:number,angle:number,range:number) {
    this.preset=false
    const prev=this.pose
    const back=this.back(prev.yaw,prev.angle)
    const center=prev.eye.clone().addScaledVector(back,-prev.range)
    prev.yaw=yaw
    const stone=this.closeup&&this.selected?.id==='kunpeng'
    prev.range=clamp(range,this.detail?.minRange??13,1420)
    const clearance=this.detail?.slug==='stele'?1.08:4
    const minAngle=Math.asin(clamp((this.relief.height(center.x,center.z)+clearance-center.y)/prev.range,-.35,.99))
    prev.angle=clamp(angle,Math.max(stone?-.35:.044,minAngle),1.515)
    prev.eye=center.addScaledVector(this.back(yaw,prev.angle),prev.range)
    const min=this.relief.height(prev.eye.x,prev.eye.z)+Math.min(3,clearance)
    if(prev.eye.y<min)prev.eye.y=min
  }
  private translate(dx:number,dz:number) {
    const pose=this.pose, s=Math.sin(pose.yaw),c=Math.cos(pose.yaw)
    const x=c*dx+s*dz,z=c*dz-s*dx
    if(this.walking){
      const ground=pose.eye.y-1.69
      const [wx,wz]=this.surface.move([pose.eye.x,pose.eye.z],x,z,ground)
      const y=this.surface.floor(wx,wz,ground)
      if (y!=null) pose.eye.set(wx,y+1.69,wz)
    }else{
      this.preset=false
      const origin=pose.eye.clone().addScaledVector(this.back(pose.yaw,pose.angle),-pose.range)
      const u=clamp(origin.x+x,-890,1130),v=clamp(origin.z+z,-490,1230)
      pose.eye.x+=u-origin.x
      pose.eye.z+=v-origin.z
      pose.eye.y+=this.relief.height(u,v)-this.relief.height(origin.x,origin.z)
      pose.eye.y=Math.max(pose.eye.y,this.relief.height(pose.eye.x,pose.eye.z)+3)
    }
    this.dirty=true
  }
  turn(dx:number,dy:number) {
    if(this.flight||!this.enabled)return
    this.autoWalk=false
    if(this.walking) {
      this.pose.yaw-=dx*.004
      this.pose.angle=clamp(this.pose.angle+dy*.0038,-1.32,1.18)
    } else this.orbit(this.pose.yaw-dx*.0053,this.pose.angle+dy*.0042,this.pose.range)
    this.dirty=true
  }
  // Keep the same horizontal view as a 1:2 phone on taller screens.
  // Bound the vertical angle so that the top and bottom stay readable.
  private walkLimit(){
    return clamp(2*Math.atan(.5*Math.tan(83*RAD/2)/this.camera.aspect)/RAD,83,93)
  }
  zoom(factor:number) {
    if(this.flight||!this.enabled)return
    this.autoWalk=false
    if(this.walking)this.pose.fov=clamp(this.pose.fov*factor,38,this.walkLimit())
    else this.orbit(this.pose.yaw,this.pose.angle,this.pose.range*factor)
    this.dirty=true
    this.deadline=performance.now()+110
  }
  north() {
    if(this.flight)return
    this.autoWalk=false
    if(!this.walking)this.preset=false
    const to=this.clonePose()
    to.yaw=-.222
    to.eye=this.focused.clone().addScaledVector(this.back(to.yaw,to.angle),to.range)
    this.startFlight(to,580,0)
  }
  stopControls() {
    if(this.autoWalk)this.dirty=true
    this.autoWalk=false
    this.keys.clear()
    this.goal=undefined
    this.joystick=[0,0]
    this.pointers.clear()
  }
  get flying() {return !!this.flight}
  // These walks meet at the same point on the pavement or the forecourt.
  // Let the visitor stop and look around before turning to start the next leg.
  get arrival() {
    if(!this.walking||this.flying||this.autoWalk)return
    const id=this.selected?.id
    const {x,z}=this.pose.eye
    if(id==='dorm'&&Math.hypot(x,z-22)<.2)return {name:'老图书馆',next:place('library')}
    const route=pathFrom(id)
    if(!route)return
    const end=route.pts.at(-1)!
    if(Math.hypot(x-end[0],z-end[1])>.2||this.onTrail)return
    switch(id){
      case 'villas':return {name:'周恩来旧居 · 第 19 栋'}
      case 'science':return {name:'老理学院 · 科学会堂'}
      case 'library':return {name:'樱顶'}
      case 'kunpeng':return {name:'老斋舍',next:place('dorm')}
      case 'gate':return {name:'自强大道',next:place('ziqiang')}
      case 'ziqiang':return {name:'教五楼',next:place('quad')}
      case 'quad':return {name:'植物温室'}
      case 'lingbo':return {name:'凌波门栈桥 · 湖上平台'}
    }
  }
  get trailName() {
    return pathFrom(this.arrival?.next?.id??this.selected?.id)?.name??'自动走到老图书馆'
  }
  get onTrail() {
    const {x,z}=this.pose.eye
    if(!this.walking||this.flying)return false
    const route=pathFrom(this.selected?.id)
    if(!route)return Math.abs(x)<2.4&&z>22.02&&z<95
    const pos=route.near(x,z)
    if(route===scienceWalk&&pos.distance<2.1){
      const h=this.surface.floor(...route.point(pos.s))
      if(h===null||Math.abs(h+1.69-this.pose.eye.y)>1.121)return false
    }
    return pos.distance<2.1&&pos.s<route.length-.05
  }
  toggleTrail() {
    const next=this.arrival?.next
    if(next){
      this.stopControls()
      this.selected=next
      const to=this.clonePose()
      const [face,pitch]=next.id==='library'?trailView(terraceWalk,0):[next.face,next.pitch]
      to.yaw=Math.atan2(to.eye.x-face[0],to.eye.z-face[1])
      to.angle=-pitch*RAD
      this.autoWalk=true
      this.startFlight(to,Math.abs(heading(this.pose.yaw,to.yaw))>1?1270:340,0)
      return
    }
    if(!this.onTrail&&!this.flight)return
    const wasActive=this.autoWalk
    this.stopControls()
    this.autoWalk=!wasActive
    this.dirty=true
  }
  private followPath(route:Road,dt:number) {
    const p=this.pose
    const {x,z}=p.eye
    const {s}=route.near(x,z)
    const ease=1-Math.exp(-dt*3.45)
    const [target,pitch]=trailView(route,s)
    p.yaw+=heading(p.yaw,Math.atan2(x-target[0],z-target[1]))*ease
    p.angle=lerp(p.angle,-pitch*RAD,ease)
    p.fov=lerp(p.fov,64,ease)
    const slow=route===kunpengWalk?2.65*(1-smooth(27,39,s)):
      route===enlaiWalk?1.416+.91*(1-smooth(3,8,s)):
      route===scienceWalk?.936+.748*smooth(31,42,s):
      route===terraceWalk?1.04:route===libraryWalk?2.52*smooth(22,43,s)*(1-smooth(59,83,s)):
      route===pierWalk?.82+.86*(1-smooth(0,8,s)):0
    const next=Math.min(route.length,s+dt*(4.5-slow-1.38*smooth(route.length-16,route.length,s)))
    const [a,b]=route.point(next)
    const step=Math.min(1,dt*5.5/Math.max(.001,Math.hypot(a-x,b-z)))
    const [u,v]=this.surface.move([x,z],(a-x)*step,(b-z)*step)
    const h=this.surface.floor(u,v)
    if(h===null||dt>.001&&Math.hypot(u-x,v-z)<.00001) { this.autoWalk=false;return }
    p.eye.set(u,h+1.69,v)
    this.dirty=true
    if(next>=route.length-.05&&Math.hypot(u-a,v-b)<.06)this.autoWalk=false
  }
  /** Follow the central stairs with the same collision surface as free walking. */
  private followTrail(dt:number) {
    const route=pathFrom(this.selected?.id)
    if(route)return this.followPath(route,dt)
    const p=this.pose
    const ease=1-Math.exp(-dt*3.6)
    const approach=smooth(73,60,p.eye.z)
    const plaza=smooth(44,29,p.eye.z)
    const pitch=15+approach*8.5-plaza*7+smooth(29,22,p.eye.z)*3
    p.angle=lerp(p.angle,-pitch*RAD,ease)
    p.yaw+=heading(p.yaw,0)*ease
    p.fov=lerp(p.fov,64,ease)
    const speed=3.65-.87*(approach-plaza)
    const [x,z]=this.surface.move([p.eye.x,p.eye.z],-p.eye.x*ease,Math.max(22-p.eye.z,-dt*speed))
    const h=this.surface.floor(x,z)
    if(h===null) {this.autoWalk=false;return}
    p.eye.set(x,h+1.69,z)
    this.dirty=true
    if(z<=22.02)this.autoWalk=false
  }
  get reducedMotion() {return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false}
  get compass() {return ((this.pose.yaw+.222)%TAU)*180/Math.PI}
  fit() {
    if(!this.walking&&this.preset) {
      if(this.flight)this.flight.to=this.aerial(this.selected)
      else this.pose=this.aerial(this.selected)
    }
    this.dirty=true
    this.apply()
  }
  private onGround(ray:T.Ray) {
    const point=vec(0,0,0)
    for(let d=1;d<(this.walking?98:aerialReach);d+=Math.max(.4,d*.03)){
      ray.at(d,point)
      const h=this.surface.floor(point.x,point.z)??this.relief.height(point.x,point.z)
      if(point.y<=h+.08)return point
    }
  }
  bind(canvas:HTMLCanvasElement,chunks:readonly Chunk[]) {
    canvas.addEventListener('contextmenu',e=>e.preventDefault())
    canvas.addEventListener('wheel',e=>{
      e.preventDefault()
      this.zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?.023:.00155),-.54,.54)))
    },{passive:false})
    canvas.addEventListener('dblclick',e=>{
      if(!this.enabled||this.flying)return
      const {left,top,width,height}=canvas.getBoundingClientRect()
      const dir=vec(2*(e.clientX-left)/width-1,1-2*(e.clientY-top)/height,.3)
        .unproject(this.camera).sub(this.camera.position).normalize()
      const ray=new T.Ray(this.camera.position,dir)
      if(this.walking){
        const p=this.onGround(ray)
        if(p)this.goal=[p.x,p.z]
        return
      }
      const hit=pickSurface(ray,this.camera,chunks,aerialReach)
      const p=hit?.point??this.onGround(ray)
      if(p)this.locate(p.x,p.z,Math.max(49,this.pose.range*.54),hit?.ground?undefined:hit?.point.y)
    })
    canvas.addEventListener('pointerdown',e=>{
      if(!this.enabled||this.flying)return
      this.autoWalk=false
      this.goal=undefined
      this.panStarted()
      canvas.focus({preventScroll:true})
      canvas.setPointerCapture(e.pointerId)
      this.pointers.set(e.pointerId,[e.clientX,e.clientY])
      this.pointerMode=e.button===2||e.shiftKey||e.button===1?'pan':'rotate'
      this.pointerMoved=false
      canvas.classList.add('dragging')
    })
    canvas.addEventListener('pointermove',e=>{
      const p=this.pointers.get(e.pointerId)
      if(!p||this.flying||!this.enabled)return
      const dx=e.clientX-p[0],dy=e.clientY-p[1]
      if(!dx&&!dy)return
      if(!this.pointerMoved&&Math.hypot(dx,dy)<2)return
      this.pointerMoved=true
      const scale=this.pose.range/innerHeight*.79
      if(this.pointers.size>1) {
        const q=Array.from(this.pointers.values()).find(v=>v!==p)!
        this.zoom(clamp(Math.hypot(p[0]-q[0],p[1]-q[1])/Math.max(5,Math.hypot(e.clientX-q[0],e.clientY-q[1])),.8,1.25))
        if(!this.walking)this.translate(-dx*scale*.5,-dy*scale*.5)
      } else if(this.pointerMode==='pan'&&!this.walking) this.translate(-dx*scale,-dy*scale)
      else this.turn(dx,dy)
      p[0]=e.clientX
      p[1]=e.clientY
    })
    const finish=(e:PointerEvent)=>{
      this.pointers.delete(e.pointerId)
      if(!this.pointers.size)canvas.classList.remove('dragging')
      if(this.pointerMoved)this.deadline=performance.now()+120
      this.dirty=true
    }
    canvas.addEventListener('pointerup',finish)
    canvas.addEventListener('pointercancel',finish)
    canvas.addEventListener('lostpointercapture',finish)
    window.addEventListener('keydown',e=>{
      if(e.target instanceof HTMLSelectElement||!this.enabled||!keyCodes.includes(e.code)||e.altKey||e.metaKey||e.ctrlKey)return
      e.preventDefault()
      this.autoWalk=false
      this.keys.add(e.code)
      this.goal=undefined
    })
    window.addEventListener('keyup',e=>this.keys.delete(e.code))
    window.addEventListener('blur',()=>this.stopControls())
  }
  /**
   * Return null if no pixels changed. Redraw one full resolution frame after an
   * interaction; idle scenes do not continuously consume CPU or GPU time.
   */
  advance(now:number): boolean | null {
    const elapsed=(now-this.prev)/1000
    const dt=clamp(elapsed,0,.16)
    this.prev=now
    if(this.flight) {
      const f=this.flight,a=f.from,b=f.to
      const t=f.duration?smooth(0,1,(now-f.start)/f.duration):1
      const lift=f.arc*Math.sin(Math.PI*t)
      this.pose={
        eye:a.eye.clone().lerp(b.eye,t).add(vec(0,lift,0)),
        yaw:a.yaw+heading(a.yaw,b.yaw)*t,
        angle:lerp(a.angle,b.angle,t)+.37*smooth(0,70,lift),
        fov:lerp(a.fov,b.fov,t),range:lerp(a.range,b.range,t)+lift,
        shiftX:lerp(a.shiftX??0,b.shiftX??0,t),shiftY:lerp(a.shiftY??0,b.shiftY??0,t),
      }
      if(t>=1) {
        this.flight=undefined
        this.pose={...b,eye:b.eye.clone()}
        this.changed()
      }
      this.dirty=true
    } else if(this.enabled&&this.autoWalk&&this.onTrail&&!this.joystick[0]&&!this.joystick[1]){
      // Software rendering can take more than 160 ms at the carved stone
      // and under the arches. Keep the walking pace through a slow frame,
      // testing short steps at bends. Never catch up a suspended tab.
      const span=elapsed>=1?dt:clamp(elapsed,0,.48)
      const steps=Math.ceil(span/.08)
      for(let i=0;i<steps&&this.autoWalk;i++)this.followTrail(span/steps)
    } else if(this.enabled) {
      this.autoWalk=false
      const held=(k:string)=>+this.keys.has(k)
      const turn=held('ArrowRight')-held('ArrowLeft')
      if(turn)this.turn(275*dt*turn,0)
      let dx=held('KeyD')-held('KeyA')+this.joystick[0]
      let dz=held('KeyS')-held('KeyW')+held('ArrowDown')-held('ArrowUp')+this.joystick[1]
      if(dx||dz)this.goal=undefined
      if (this.walking&&this.goal){
        const u=this.goal[0]-this.pose.eye.x,v=this.goal[1]-this.pose.eye.z
        const c=Math.cos(this.pose.yaw),s=Math.sin(this.pose.yaw)
        dx=u*c-v*s
        dz=u*s+v*c
        if(Math.hypot(u,v)<.23)this.goal=undefined
      }
      if(dx||dz){
        const d=Math.max(1,Math.hypot(dx,dz))
        const speed=this.walking?(held('ShiftLeft')||held('ShiftRight')?12:4.65):this.pose.range*.56
        const old=this.pose.eye.clone()
        this.translate(dx*speed*dt/d,dz*speed*dt/d)
        if(this.goal&&old.distanceToSquared(this.pose.eye)<1e-8)this.goal=undefined
        this.deadline=now+80
      }
    }
    const stable=!this.flight&&!this.autoWalk&&!this.pointers.size&&!this.keys.size&&now>=this.deadline
    if(!this.dirty&&!(stable&&this.needsFine))return null
    this.dirty=false
    this.needsFine=!stable
    this.apply()
    return stable
  }
}
