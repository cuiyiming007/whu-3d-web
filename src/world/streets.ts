import { Model, Skin } from './mesh.ts'
import { clamp, distToSegment, lerp, type V2 } from './math.ts'
import type { Relief, CampusData } from './terrain.ts'
import type { WalkingSurface } from './walking.ts'
import { pave } from './pavement.ts'
import { sides } from './details.ts'
import { CENTRAL } from './sites.ts'
import { blocksEntrance } from './collegeSites.ts'
import { bankAt, nearLingbo, PIER, span } from './lingboPlan.ts'

/** A road centreline with lengths in metres. The shared transverse vectors
 * give adjoining strips the same corners, even on a curved section. */
export class Road {
  readonly along=[0]
  readonly normal:V2[]=[]
  readonly length:number
  readonly junctions:number[]=[]
  readonly crossings:number[]=[]
  constructor(readonly name:string,readonly pts:V2[],readonly width:number,readonly divided:boolean) {
    const edges:V2[]=[]
    for(let i=1;i<pts.length;i++){
      const [x,z]=pts[i-1],dx=pts[i][0]-x,dz=pts[i][1]-z,len=Math.hypot(dx,dz)
      this.along.push(this.along[i-1]+len)
      edges.push([-dz/len,dx/len])
    }
    this.length=this.along[this.along.length-1]
    for(let i=0;i<pts.length;i++) {
      const [a,b]=edges[Math.max(0,i-1)],[c,d]=edges[Math.min(i,edges.length-1)]
      const m=Math.max(1+a*c+b*d,.71)
      this.normal.push([(a+c)/m,(b+d)/m])
    }
  }
  locate(s:number) {
    let i=0
    while(i<this.pts.length-2&&this.along[i+1]<s)i++
    return i
  }
  point(s:number,v=0,i=this.locate(s)):V2 {
    const t=(s-this.along[i])/(this.along[i+1]-this.along[i])
    const [a,b]=this.normal[i],[c,d]=this.normal[i+1]
    return [lerp(this.pts[i][0]+a*v,this.pts[i+1][0]+c*v,t),
      lerp(this.pts[i][1]+b*v,this.pts[i+1][1]+d*v,t)]
  }
  near(x:number,z:number) {
    let start=0,distance=Infinity
    for(let i=1;i<this.pts.length;i++) {
      const a=this.pts[i-1],b=this.pts[i]
      const dist=distToSegment(x,z,a,b)
      if(dist<distance) {
        distance=dist
        const dx=b[0]-a[0],dz=b[1]-a[1]
        start=this.along[i-1]+clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz))*Math.hypot(dx,dz)
      }
    }
    return {s:start,distance}
  }
}

// Sight lines at museum, library, teaching buildings and sports entrances.
const gates:[string,number,number][]=[
  ['学府路',-141,279],['文体路',-111,202],['科技路',-284,473],['科技路',-249,399],
  ['科技路',-212,322],['桂园路',-353,22],['桂园路',-215.8,116.8],['思源路',-600,213],['梅园一路',84,379],
  ['学府东路',-528,660],['人文路',303,205],['珞珈山路',-107,390],
  ['自强大道',-441,410],['自强大道',-549,544],['自强大道',-270,259],
]
const essential=new Set(['自强大道','科技路','学府路','文体路','桂园路','珞珈山路','学府东路','人文路','思源路','弘毅路'])
export function campusRoads(data:CampusData) {
  const roads:Road[]=[]
  for(const [i,name,divided] of data.avenues) {
    const [initial,points]=data.roads[i]
    // Keep the original flower avenue aligned to the three stairways.
    let pts=points
    if(name==='樱花大道'){
      if(pts[0][0]>260)pts=[...pts.filter(p=>p[0]>264),[264,93.08]]
      else pts=[[-112,89.62],...pts.filter(p=>p[0]<-112)]
    }
    // The generic carriageway width would run through the west bed of
    // Kunpeng Square. Follow the bend outside the kerb up to the crossing.
    if(name==='桂园路'){
      const bend=pts.findIndex(([x,z])=>Math.hypot(x+210.1,z-123.2)<.3)
      if(bend>0)pts=[...pts.slice(0,bend-1),[-203.6,133.1],[-211.3,124.73],[-217.4,119.54],
        [-222.75,114.57],[-227.6,107.8],[-231.4,100.8],...pts.slice(bend+1)]
    }
    pts=pts.filter((p,j)=>!j||Math.hypot(p[0]-pts[j-1][0],p[1]-pts[j-1][1])>.01)
    if(pts.length<2)continue
    const narrow=divided&&name==='自强大道'&&pts.every(p=>p[0]>-395)
    const w=divided?(narrow?4.06:name==='自强大道'?6.67:4.88):initial>6?(essential.has(name)?7.54:6.76):initial
    roads.push(new Road(name,pts,w,divided))
  }
  for(const r of roads) {
    for(const q of roads)if(r.name!==q.name)for(const pt of [q.pts[0],q.pts[q.pts.length-1]]) {
      const {s,distance}=r.near(...pt)
      if(distance<5.9&&!r.junctions.some(t=>Math.abs(t-s)<7))r.junctions.push(s)
    }
    const crossing=(s:number)=>{
      if(s<2||s>r.length-2||r.crossings.some(t=>Math.abs(t-s)<19))return
      r.crossings.push(s)
    }
    for(const [name,x,z] of gates)if(r.name===name){
      const {s,distance}=r.near(x,z)
      if(distance<14&&r.junctions.every(t=>Math.abs(s-t)>7))crossing(s)
    }
    if(essential.has(r.name))for(const t of r.junctions){
      if(t>23)crossing(t-9.6)
      if(t<r.length-23)crossing(t+9.6)
    }
    if(r.name==='自强大道'&&r.length>300){
      // The two carriageways wind independently. Project each crossing
      // onto its own centre line to align with the gaps between flower beds.
      const inbound=r.pts[0][0]< -520
      const marked:V2[]=inbound?[[-540.5,544.3],[-457.9,448.1],[-391.4,335.7]]:
        [[-546.3,533.9],[-469.3,442.2],[-400.2,328.6]]
      r.crossings.length=0
      for(const p of marked)crossing(r.near(...p).s)
    }
  }
  return roads
}

export function streetAt(data:CampusData,x:number,z:number) {
  if(nearLingbo(x,z)){
    const [u,v]=PIER.local(x,z)
    if(Math.abs(u)<span) {
      const {wall,road}=bankAt(u)
      if(Math.abs(v-road)<4.08)return '东湖南路'
      if(v>wall&&v<road-4.08)return '书香道'
    }
  }
  let best=Infinity,street=''
  for(const [index,name] of data.avenues) {
    const [width,pts]=data.roads[index]
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i]
      if(Math.abs(x-a[0])>Math.abs(a[0]-b[0])+10||Math.abs(z-a[1])>Math.abs(a[1]-b[1])+10)continue
      const d=distToSegment(x,z,a,b)
      if(d<best&&d<width*.5+3.8){best=d;street=name}
    }
  }
  return street
}

function lampPost(m:Model,name?:string) {
  const iron=0x385451
  m.column(0,-.24,0,.18,.72,iron,6,.131)
  m.column(0,.42,0,.108,5.9,iron,6,.064)
  m.column(0,4.88,0,.122,.111,0xd3b57e,6)
  m.beam([0,5.86,0],[0,6.53,1.64],.067,iron,5)
  m.beam([0,6.22,0],[0,6.53,1.64],.051,iron,5)
  m.box(0,6.44,1.85,.39,.17,1.21,iron)
  m.box(0,6.39,1.85,.32,.055,1.11,0xffecc1)
  if(name) {
    m.box(0,3.14,.12,2.76,.82,.14,0xe0e7d6)
    m.label(0,3.56,.209,2.62,.71,name,'#fffbea','#205a56')
  }
}

/** A low-detail continuous surface, with near-only road markings, curbs and lamps.
 * Group by location so a short walk does not draw the entire road network. */
export function streets(data:CampusData,relief:Relief,surface:WalkingSurface) {
  const groups=new Map<string,Model>(),signed=new Set<string>()
  const local=(x:number,z:number)=>{
    const key=Math.floor(x/185)+','+Math.floor(z/185)
    if(!groups.has(key))groups.set(key,new Model())
    return groups.get(key)!
  }
  const roads=campusRoads(data)
  for(const u of [13.7,-40.6]) {
    const m=local(...CENTRAL.world(u,88))
    pave(m,relief,CENTRAL.region([u-12,u+12,79,101]),.081,0xd8cbb8,Skin.paving)
    for(const sign of sides){
      const x=u+sign*10.13
      pave(m,relief,CENTRAL.region([x-.32,x+.32,79,101]),.09,0xa69780,Skin.paving)
    }
  }
  pave(local(-147,300),relief,[[-168,297],[-154,292],[-120,303],[-121,308],[-168,308]],.076,0xcac3af,Skin.paving)
  for(const r of roads) {
    const half=r.width/2,main=essential.has(r.name),wide=r.width>=6
    const divided=r.divided&&['自强大道','学府东路'].includes(r.name)
    const offsets=divided?[1]:sides
    const boulevard=r.name==='自强大道'&&r.length>300
    const thickness=boulevard?5.43:main?2.25:1.54
    const band=(start:number,end:number,left:number,right:number,y:number,color:number,skin:number,fine=false)=>{
      let d=Math.max(0,start)
      end=Math.min(r.length,end)
      if(end-d<.018)return
      let i=r.locate(d)
      while(i<r.pts.length-1&&d<end-.001){
        const stop=Math.min(r.along[i+1],end)
        if(stop>d+.001) {
          const patch=[r.point(d,left,i),r.point(stop,left,i),r.point(stop,right,i),r.point(d,right,i)]
          const m=local(...r.point((d+stop)/2,0,i))
          if(fine)m.detail(()=>pave(m,relief,patch,y,color,skin))
          else pave(m,relief,patch,y,color,skin)
        }
        d=stop
        i++
      }
    }
    const gaps=[...r.junctions.map(t=>[t-6.57,t+6.57]),...r.crossings.map(t=>[t-2.48,t+2.48])]
      .sort((a,b)=>a[0]-b[0])
    const pieces:number[][]=[]
    let lo=0
    for(const [a,b] of gaps) {
      if(a>lo)pieces.push([lo,a])
      lo=Math.max(lo,b)
    }
    if(lo<r.length)pieces.push([lo,r.length])
    // At junctions the asphalt lies above the underlying paved shoulder.
    for(const s of offsets)band(0,r.length,s*(half-.08),s*(half+thickness),.074,main?0xdcccb0:0xcec2ac,Skin.paving)
    band(0,r.length,-half,half,.118,main?0x858982:0x9d9d91,Skin.road)
    if(boulevard) {
      band(0,r.length,-half-.28,-half+.046,.144,0xd1cbb8,Skin.paving)
      band(0,r.length,half+3.67,half+3.8,.171,0xb8a993,Skin.paving,true)
    }
    for(const [a,b] of pieces) {
      for(const s of offsets) {
        band(a,b,s*(half+.31),s*(half+thickness),.147,main?0xdcccb0:0xcec2ac,Skin.paving,true)
        band(a,b,s*(half-.05),s*(half+.32),.171,0xeaddc2,Skin.paving,true)
        band(a,b,s*(half-.41),s*(half-.29),.139,0xeee9d9,Skin.plain,true)
      }
      if(boulevard)band(a,b,-half+.185,-half+.289,.144,0xf3e8ca,Skin.plain,true)
      if(wide) {
        const color=r.divided?0xf4ecda:0xe7bd74
        for(let at=Math.ceil((a+.2)/6.4)*6.4;at<b-.44;at+=6.4)
          band(at,Math.min(at+3.25,b),-.087,.087,.147,color,Skin.plain,true)
      }
    }
    for(const t of r.crossings){
      const count=Math.floor(r.width/.78)
      for(let i=0;i<count;i++){
        const v=(i-(count-1)/2)*.78
        band(t-1.74,t+1.74,v-.215,v+.215,.168,0xf3edda,Skin.plain,true)
      }
      band(t-3.09,t-2.78,r.divided?-half+.26:.1,half-.29,.15,0xf1ebda,Skin.plain,true)
      if(!r.divided)band(t+2.78,t+3.09,-half+.29,-.1,.15,0xf1ebda,Skin.plain,true)
    }
    for(let s=14,i=0;s<r.length-7;s+=main?31:48,i++){
      if(gaps.some(([a,b])=>s>a-1.5&&s<b+1.5))continue
      const side=divided||i%2===0?1:-1
      const [x,z]=r.point(s,side*(half+.77))
      if(surface.floor(x,z)===null||x>125&&x<275&&z>113&&z<340||blocksEntrance(x,z))continue
      const [ax,az]=r.point(s-.34),[bx,bz]=r.point(s+.34)
      if(roads.some(q=>r!==q&&q.name!==r.name&&q.near(x,z).distance<q.width*.5+.85))continue
      const facing=Math.atan2(az-bz,bx-ax)+(side===1?Math.PI:0)
      const name=!signed.has(r.name)&&r.length>47&&!boulevard?r.name:undefined
      if(name)signed.add(name)
      const m=local(x,z)
      m.detail(()=>m.at(x,relief.meshHeight(x,z)+.117,z,facing,()=>{
        lampPost(m,name)
        if(boulevard&&i%4===0)m.at(0,2.72,1.09,Math.PI/2,()=>{
          m.box(0,0,0,2.4,.76,.128,0xe1e8dd)
          for(const angle of [0,Math.PI])m.at(0,0,0,angle,()=>{
            m.wall(0,.037,.075,2.32,.69,0x1c6059)
            m.label(0,.49,.086,2.21,.378,'自 强 大 道','#fffaf1','transparent')
            m.label(0,.172,.086,1.61,.176,'ZIQIANG AVE.','#f6ebcd','transparent')
          })
        })
      }))
      surface.obstacle(x,z,.16)
    }
  }
  return groups.values()
}
