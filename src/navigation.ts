import * as T from 'three'
import { overview, place, places, type Place } from './places.ts'
import { type V2, RAD, clamp, lerp, smooth, TAU } from './world/math.ts'
import type { WalkingSurface } from './world/walking.ts'
import type { Relief } from './world/terrain.ts'
import { kunpengWalk, libraryWalk, pathFrom, pierWalk, terraceWalk, trailView } from './world/trails.ts'
import type { Road } from './world/streets.ts'
import { DECK, onPier } from './world/lingboPlan.ts'

type Pose = {
  eye:T.Vector3, yaw:number, angle:number, range:number, fov:number
}
type Flight = { start:number,duration:number,from:Pose,to:Pose,arc:number }
const vec=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const keyCodes=['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight']
const heading=(from:number,to:number)=>Math.atan2(Math.sin(to-from),Math.cos(to-from))

export class Navigation {
  pose:Pose
  walking=false
  autoWalk=false
  selected?:Place
  focused = new T.Vector3()
  joystick:V2=[0,0]
  changed=()=>{}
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
  private returnView?:{pose:Pose,point?:Place,preset:boolean}
  private preset=true

  constructor(private camera:T.PerspectiveCamera,private relief:Relief,private surface:WalkingSurface) {
    this.pose=this.aerial()
    this.apply()
  }
  private aerial(place?:Place):Pose {
    const {eye,target,fov}=place??overview
    const diff=vec(...eye).sub(vec(...target))
    const portrait=clamp((1.25-this.camera.aspect)/.85)
    const pitch=Math.atan2(diff.y,Math.hypot(diff.x,diff.z))
    const range=diff.length()*(1+portrait*(place?.id==='mountain'?.19:place?.id==='library'?.39:.26))
    const yaw=Math.atan2(diff.x,diff.z)
    let angle=pitch+portrait*(place?.id==='sakura'?.03:.095)
    if(!place&&portrait>.25)angle+=portrait*.03
    const lens=(fov??34)+portrait*(place?18:20)
    if(place?.id==='lingbo')return this.pierView(yaw-.94*portrait,angle+.18*portrait,lens)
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
    const vertical=Math.tan(fov*RAD/2),horizontal=vertical*this.camera.aspect
    const left=lowerCard?.066:Math.min(.41,(w>1080?336:w>850?296:259)/w)
    const right=clamp(96/w,.063,.185)
    const top=lowerCard?.217:.274, bottom=lowerCard?clamp(282/h,.34,.5):clamp(139/h,.21,.33)
    const center=vec(...onPier(0,DECK,0)),back=this.back(yaw,angle)
    const side=vec(Math.cos(yaw),0,-Math.sin(yaw)),up=back.clone().cross(side)
    const rim=[[-84,26],[-84,0],[-52,-27],[-3,-37],[4,-37],[54,-27],[83,0],[83,37],[0,24]]
      .map(([u,v])=>vec(...onPier(u,DECK,v)).sub(center))
    const fit=(axis:T.Vector3,min:number,max:number)=>{
      const low=Math.min(...rim.map(p=>p.dot(axis)+min*p.dot(back)))
      const high=Math.max(...rim.map(p=>p.dot(axis)+max*p.dot(back)))
      return {distance:(high-low)/(max-min),offset:(d:number)=>(low+high-d*(min+max))*.5}
    }
    const a=fit(side,(2*left-1)*horizontal,(1-2*right)*horizontal)
    const b=fit(up,(2*bottom-1)*vertical,(1-2*top)*vertical)
    const d=Math.max(a.distance,b.distance)
    const eye=center.addScaledVector(side,a.offset(d)).addScaledVector(up,b.offset(d)).addScaledVector(back,d)
    return {eye,yaw,angle,range:(eye.y-DECK)/back.y,fov}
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
  visit(p?:Place,animated=true) {
    this.selected=p
    this.walking=false
    this.returnView=undefined
    this.preset=true
    this.stopControls()
    const to=this.aerial(p)
    const distance=this.pose.eye.distanceTo(to.eye)
    this.startFlight(to,animated&&distance>.01?clamp(860+distance*1.17,1010,1820):0)
  }
  locate(x:number,z:number,range=185) {
    this.walking=false
    this.selected=undefined
    this.returnView=undefined
    this.preset=false
    this.stopControls()
    const yaw=this.pose.yaw,angle=.76
    const center=vec(x,this.relief.height(x,z)+5,z)
    this.startFlight({eye:center.addScaledVector(this.back(yaw,angle),range),range,angle,yaw,fov:39})
  }
  toggleWalk(point?:Place,animated=true,start?:Pick<Place,'walk'|'face'|'pitch'|'walkFov'>) {
    this.stopControls()
    if(this.walking) {
      this.walking=false
      this.selected=this.returnView?.point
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
    this.returnView={pose:view,point:this.selected,preset:this.preset}
    this.walking=true
    this.selected=point
    const yaw=entry?Math.atan2(x-entry.face[0],z-entry.face[1]):view.yaw
    this.startFlight({eye:vec(x,h+1.69,z),yaw,angle:-(entry?.pitch??3)*RAD,range:0,fov:entry?.walkFov??64},animated?1310:0)
  }
  private apply(){
    const {eye,yaw,angle,range,fov}=this.pose
    this.camera.position.copy(eye)
    this.camera.fov=fov
    this.camera.rotation.set(-angle,yaw,0,'YXZ')
    this.camera.updateProjectionMatrix()
    this.camera.updateMatrixWorld()
    this.focused.copy(eye).addScaledVector(this.back(yaw,angle),-range)
  }
  private orbit(yaw:number,angle:number,range:number) {
    this.preset=false
    const prev=this.pose
    const back=this.back(prev.yaw,prev.angle)
    const center=prev.eye.clone().addScaledVector(back,-prev.range)
    prev.yaw=yaw
    prev.range=clamp(range,13,1420)
    const minAngle=Math.asin(clamp((this.relief.height(center.x,center.z)+4-center.y)/prev.range,-.35,.99))
    prev.angle=clamp(angle,Math.max(.044,minAngle),1.515)
    prev.eye=center.addScaledVector(this.back(yaw,prev.angle),prev.range)
    const min=this.relief.height(prev.eye.x,prev.eye.z)+3
    if(prev.eye.y<min)prev.eye.y=min
  }
  private translate(dx:number,dz:number) {
    const pose=this.pose, s=Math.sin(pose.yaw),c=Math.cos(pose.yaw)
    const x=c*dx+s*dz,z=c*dz-s*dx
    if(this.walking){
      const [wx,wz]=this.surface.move([pose.eye.x,pose.eye.z],x,z)
      const y=this.surface.floor(wx,wz)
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
  zoom(factor:number) {
    if(this.flight||!this.enabled)return
    this.autoWalk=false
    if(this.walking)this.pose.fov=clamp(this.pose.fov*factor,38,83)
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
  private onGround(x:number,y:number) {
    const cam=this.camera
    const dir=vec(2*x/innerWidth-1,1-2*y/innerHeight,.3).unproject(cam).sub(cam.position).normalize()
    const point=vec(0,0,0)
    for(let d=1;d<(this.walking?98:2400);d+=Math.max(.4,d*.03)){
      point.copy(cam.position).addScaledVector(dir,d)
      const h=this.surface.floor(point.x,point.z)??this.relief.height(point.x,point.z)
      if(point.y<=h+.08)return point
    }
  }
  bind(canvas:HTMLCanvasElement) {
    canvas.addEventListener('contextmenu',e=>e.preventDefault())
    canvas.addEventListener('wheel',e=>{
      e.preventDefault()
      this.zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?.023:.00155),-.54,.54)))
    },{passive:false})
    canvas.addEventListener('dblclick',e=>{
      if(!this.enabled||this.flying)return
      const p=this.onGround(e.clientX,e.clientY)
      if(!p)return
      if(this.walking)this.goal=[p.x,p.z]
      else this.locate(p.x,p.z,Math.max(49,this.pose.range*.54))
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
      if(!this.enabled||!keyCodes.includes(e.code)||e.altKey||e.metaKey||e.ctrlKey)return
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
    const dt=clamp((now-this.prev)/1000,0,.16)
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
      }
      if(t>=1) {
        this.flight=undefined
        this.pose={...b,eye:b.eye.clone()}
        this.changed()
      }
      this.dirty=true
    } else if(this.enabled&&this.autoWalk&&this.onTrail&&!this.joystick[0]&&!this.joystick[1]){
      this.followTrail(dt)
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
