import { Model,Skin } from './mesh.ts'
import { sides,line,hedge } from './details.ts'
import type { V2,V3 } from './math.ts'
import { bridges,curb,eave,lip,posts,postZ,seats,storey } from './gongxuePlan.ts'
import { marketName } from './gongxueName.ts'
import { pale,wall,metal } from './gongxueHall.ts'

const steel=0xffb315,light=0xffcb43,seat=0xffbf24
const left=-24.45,right=27.543,head=3.103

function planter(m:Model,[x,z]:V2,[u,v]:V2){
  const d=Math.hypot(x-u,z-v)
  m.at((x+u)/2,0,(z+v)/2,Math.atan2(z-v,u-x),()=>{
    m.box(0,-.394,-.426,d+.148,1.398,.849,0xd8d3c5,Skin.panel)
    m.box(0,.917,-.402,d+.143,.102,.823,0xdfd7c6,Skin.granite)
    m.box(0,.421,.204,d+.124,.084,.492,seat,Skin.plain)
    hedge(m,0,-.473,d-.089,.681,.469,1.015)
    m.detail(()=>{
      line(Math.ceil(d/2.41),d-.19,(x,i)=>{
        m.box(x,.986,-.692,.068,.697,.056,steel,Skin.plain)
        m.box(x,.39,.029,.135,.047,.624,steel)
        const r=.162+Math.abs(Math.sin(x*22+i))*.193
        m.ellipsoid(x,1.38,-.31,.247,r,.315,i%2?0x8c9c47:0x778944,6,4,false,Skin.foliage)
      })
      m.box(0,1.687,-.697,d,.025,.038,0xb7c1b4,Skin.metal)
    })
  })
}

function decks(m:Model){
  const c=(left+right)/2
  m.platform(c,-5.49,(lip+curb)/2,right-left,5.49,curb-lip,
    wall,Skin.washed,0xd6cebd,Skin.paving)
  for(const path of bridges){
    m.polygon(path,0,0xd7ceba,Skin.paving)
    for(let i=0;i<path.length;i++){
      const [x,z]=path[i],[u,v]=path[(i+1)%path.length]
      m.quad([u,-.534,v],[x,-.534,z],[x,0,z],[u,0,v],pale,Skin.washed,Math.hypot(u-x,v-z),.534)
    }
    const p=path.map(([x,z]):V3=>[x,-.534,z])
    m.quad(p[0],p[1],p[2],p[3],0x8e8671)
  }
  for(const path of seats)for(let i=1;i<path.length;i++)planter(m,path[i-1],path[i])
  m.box(-24.393,-1.619,28.605,.16,4.068,6.856,wall,Skin.panel)
  m.box(26.925,-3.183,27.942,1.242,5.838,9.547,pale,Skin.washed)
  m.box(18.26,0,26.917,.836,.945,.734,0x51493d,Skin.decking)
  m.box(18.26,.932,26.917,.897,.096,.791,metal,Skin.metal)
}

function braces(m:Model,x:number){
  m.box(x,0,postZ,.312,2.776,.071,steel,Skin.plain)
  for(const s of sides){
    m.box(x+s*.138,0,postZ,.041,2.776,.279,light,Skin.plain)
    m.box(x+s*.132,2.677,(lip+eave)/2,.078,.334,eave-lip,steel,Skin.plain)
  }
  m.box(x,2.856,(lip+eave)/2,.271,.109,eave-lip,light,Skin.plain)
}

function inclined(m:Model,l:number,r:number,z:number,h:number){
  const pitch=Math.hypot(postZ-z,h-head),n=Math.max(1,Math.round((r-l)/1.112))
  m.quad([l,head,postZ],[r,head,postZ],[r,h,z],[l,h,z],0xe4e7dd,Skin.plain,r-l,pitch)
  m.quad([l,head-.034,postZ],[l,h-.034,z],[r,h-.034,z],[r,head-.034,postZ],0xffefc3,Skin.plain,pitch,r-l)
  for(let i=0;i<=n;i++){
    const x=l+(r-l)*i/n
    m.beam([x,head-.122,postZ],[x,h-.114,z],.113,steel,4)
    m.detail(()=>m.beam([x,head+.022,postZ],[x,h+.028,z],.044,0xb0a888,4))
  }
  m.box((l+r)/2,h-.221,z,r-l,.219,.183,steel,Skin.plain)
}

export function marketCanopy(m:Model){
  m.at(0,storey,0,0,()=>{
    decks(m)
    const c=(left+right)/2,w=right-left
    for(const x of posts)braces(m,x)
    // The translucent strip folds at the row of yellow I sections. The
    // three slopes behind it reach separate doors at different setbacks.
    m.box(c,2.631,postZ,w,.337,.202,steel,Skin.plain)
    m.box(c,2.627,postZ,w,.048,.287,light,Skin.plain)
    m.box(c,head-.064,(eave+postZ)/2,w,.066,eave-postZ,0xfbf0da,Skin.plain)
    line(6,eave-postZ,z=>m.box(c,head-.181,z+(eave+postZ)/2,w,.147,.069,steel,Skin.plain))
    m.box(c,head-.071,eave,w,.109,.116,0xb9b6a3,Skin.metal)
    m.at(13.154,head+.023,eave-.16,0,()=>marketName(m))
    inclined(m,left,-2.151,25.433,5.353)
    inclined(m,-2.151,10.483,21.281,5.403)
    inclined(m,10.483,26.47,23.381,5.483)
  })
}
