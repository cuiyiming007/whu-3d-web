import { Model, Skin } from './mesh.ts'
import { line, palm, sides } from './details.ts'
import { lerp, type V2, type V3 } from './math.ts'
import { tuan, outer, doorways, lane, walkLevel, threshold,
  mitre, turn, west, east, jamb, setback, ramp, riseWest,
  landing, terraceEdge, eastGap, returnWall, tuanTrees, tuanPalms } from './butterflyPlan.ts'
import { wideFlight, cheekStones, thresholdSteps } from './butterflySteps.ts'
import { butterflyStone } from './butterflyStone.ts'
import { butterflyFrieze as frieze, butterflyPediment, westCap } from './butterflyCap.ts'
import { butterflyArch, half, spring } from './butterflyArch.ts'
import { addressPlate, butterflyDoor } from './butterflyDoor.ts'

const ash=0xc9bfb2,stone=0xd7ccbb,early=0xcabca7,mortar=0xa09484
const enamel=0x792b30, walnut=0x522728,windowGlass=0x4e6261
const pier=.891,sideEnd=4.724
const roof=10.921
const step=threshold-walkLevel,low=lane-walkLevel

/** The two side casements differ from the large fixed light between them.
 * The earlier run was refitted with single lights, the added wing has
 * horizontal rails across the lower casements. */
function glass(m:Model,y:number,z:number,w:number,h:number,late=false,entry=false){
  const bar=w*(entry?.291:.248),rail=h*(entry?.701:.759)
  m.wall(0,y,z,w,h,walnut)
  m.wall(0,y+.026,z+.013,w-.092,h-.062,windowGlass,Skin.glass,1,1)
  for(const s of sides)m.box(s*bar,y+.017,z+.028,.064,h-.034,.062,enamel)
  m.box(0,y+rail,z+.031,w,.058,.067,enamel)
  m.detail(()=>{
    for(const s of sides){
      const width=w/2-bar
      for(const x of [bar+.034,w/2-.032]){
        m.box(s*x,y,z+.045,.036,h,.059,enamel)
      }
      m.box(s*(bar+width/2),y,z+.047,width,.052,.078,enamel)
      if(late){
        for(const f of [.26,.51])m.box(s*(bar+width/2),y+h*f,z+.035,width,.022,.039,0x603030)
      }else{
        m.box(s*bar,y+.338,z+.081,.018,.133,.018,0x968875,Skin.metal)
      }
    }
  })
}

// Narrow red soldier courses turn all four corners of each inset panel.
function spandrel(m:Model,y:number,z:number,w:number,late=false) {
  const h=.978,dx=.117
  m.box(0,y,z-.124,w,h,.153,late?0xd8d1c8:0xc5b69f,Skin.washed)
  for(const s of sides){
    const top=y+(s>0?h-dx:0)
    m.box(0,top,z-.045,w,dx,.13,0x9a5346,Skin.granite)
    m.box(0,s>0?y+h-.007:y-.114,z-.076,w,.116,.313,ash,Skin.granite)
    m.box(s*(w-dx)*.5,y+dx,z-.045,dx,h-2*dx,.13,0x985148,Skin.granite)
    m.detail(()=>{
      const n=Math.round(w/.072)
      line(n-1,w-2*w/n,x=>m.wall(x,top,z+.021,.011,dx,0xd8b99b))
      line(10,h-.332,v=>m.wall(s*(w-dx)*.5,y+h*.5+v,z+.021,dx,.012,0xd8b99b))
    })
  }
}

function front(m:Model,n:number,length:number,late=false) {
  const pitch=(length+pier)/n,w=pitch-pier
  for(const [y,h,d,col] of [[.033,.151,.424,stone],[.184,.086,.372,ash],
    [9.742,.311,.498,ash],[10.011,.192,.573,mortar],[10.176,.183,.706,stone],[10.354,.57,.371,ash]]){
    m.box(0,y,d/2,length+.023,h,d,col,Skin.granite)
  }
  line(n,length-w,u=>m.at(u,0,0,0,()=>{
    m.box(0,.201,.124,w,.789,.239,late?0xd9d0c2:ash,Skin.render)
    m.box(0,.957,.193,w,.104,.34,stone,Skin.granite)
    for(const level of [1.056,4.56,7.839])glass(m,level,.154,w,level<1.3?2.038:1.786,late)
    for(const h of [3.465,6.721]){
      spandrel(m,h,.312,w,late)
      m.box(0,h-.378,.129,w,.292,.258,0xb7ac99,Skin.render)
    }
  }))
  line(n-1,length-2*w-pier,u=>m.box(u,.198,.147,pier,9.617,.43,late?0xded4c6:stone,Skin.terrazzo,.889))
  for(const s of sides){
    m.detail(()=>{
      const x=s*(length*.5-.021),grey=late?0x97a19e:0x736f63
      m.column(x,-.019,.454,.071,9.712,grey,10,.067,Skin.metal)
      m.column(x,-.237,.454,.084,.621,0x5e5c54,9,.078,Skin.metal)
      m.beam([x,9.647,.454],[x,9.924,.582],.071,grey,10)
      m.box(x,9.889,.549,.243,.222,.296,0x7e817b,Skin.metal)
      m.box(x,10.091,.533,.277,.057,.337,0xb2b9af,Skin.metal)
      for(const y of [.324,1.419,3.487,5.506,7.512,9.409]){
        m.column(x,y,.454,.085,.057,0x77776b,10,.085,Skin.metal)
        m.column(x,y+.042,.454,.089,.018,0xb0b3aa,10,.089,Skin.metal)
        m.box(x,y+.005,.368,.306,.046,.076,0x777469,Skin.metal)
      }
    })
  }
}

/** The back outline includes the kitchen and sanitary additions. Keep their
 * projecting returns rather than closing them under a single deep slab. */
function wings(m:Model){
  m.polygon(outer,roof-.263,0x8f8b7f,Skin.granite)
  for(let i=0;i<outer.length;i++){
    const [x,z]=outer[i],[u,v]=outer[(i+1)%outer.length]
    const length=Math.hypot(u-x,v-z)
    m.at((x+u)*.5,0,(z+v)*.5,Math.atan2(z-v,u-x),()=>{
      m.wall(0,-4,0,length,roof+3.74,ash,i<5?Skin.terrazzo:Skin.render,length,roof+3.74,.72)
      m.box(0,-3.74,-.052,length+.016,4.303,.191,mortar,Skin.ashlar)
      m.box(0,roof-.463,-.094,length+.017,.421,.227,ash,Skin.granite)
      m.box(0,roof-.061,-.095,length+.171,.086,.328,stone)
      if(i>=5&&length>1.834){
        const n=Math.ceil(length/4.1),pitch=length/n
        line(n,length-pitch,a=>{
          for(let h=1.518;h<9;h+=3.142){
            const w=Math.min(1.622,pitch-.829)
            m.wall(a,h,.024,w,1.873,walnut)
            m.wall(a,h+.062,.036,w-.139,1.714,windowGlass,Skin.glass,3,2)
            m.detail(()=>m.box(a,h-.065,.091,w+.216,.103,.242,stone))
          }
        })
      }
    })
  }
  m.at((west+east)/2,0,0,0,()=>front(m,8,east-west-2*sideEnd))
  for(const s of sides){
    const length=(s<0?21.08:23.16)*Math.SQRT2,run=length-sideEnd-.636
    m.at(s<0?west:east,0,0,s*turn,()=>{
      m.at(s*(sideEnd+.5*run),0,0,0,()=>front(m,s<0?7:8,run,s<0))
      m.box(s*(length-.319),.126,.131,.656,roof-.126,.453,stone,Skin.ashlar)
    })
  }
}

function porch(m:Model,main:boolean){
  const height=main?12.927:westCap
  const side=sideEnd-jamb/Math.cos(mitre),w=jamb*2
  m.at(0,0,-setback,0,()=>{
    m.box(0,-.113,-1.526,w,height+.113,2.152,early,Skin.terrazzo)
    m.box(0,main?11:10.45,-.377,w,main?1.665:westCap-10.45,.668,early,Skin.terrazzo)
    m.box(0,3.143,-.202,2*half,.287,.383,mortar,Skin.render)
    m.box(0,4.471,-.278,2*half,.21,.217,mortar)
    m.box(0,6.337,-.199,2*half,.302,.367,mortar,Skin.render)
    for(const s of sides){
      m.box(s*(half+jamb)*.5,-.092,-.367,jamb-half,spring+.092,.734,early,Skin.terrazzo,.835)
      m.detail(()=>m.at(s*(half+jamb)*.5,0,0,0,()=>butterflyStone(m,s,jamb-half,main)))
      m.at(s*jamb,0,0,s*mitre,()=>{
        m.at(s*side*.5,0,0,0,()=>{
          m.box(0,-.108,-.437,side+.021,height+.108,.873,early,Skin.terrazzo,.791)
          m.box(0,.066,.013,side+.108,.938,.097,0xb7a995,Skin.granite,.808)
          for(const [y,h,d] of [[.982,.129,.192],[1.097,.049,.252],[1.563,.071,.203],[1.628,.118,.319]]){
            m.box(0,y,-.056,side+.111,h,d,stone,Skin.granite)
          }
          frieze(m,side,main)
          m.detail(()=>butterflyStone(m,s,side,main,true))
          if(main&&s>0)m.at(-.102,3.131,.012,0,()=>addressPlate(m))
        })
      })
    }
    butterflyDoor(m,main,step,half)
    glass(m,4.561,-.148,2*half,1.785,false,true)
    spandrel(m,3.465,.032,2*half)
    spandrel(m,6.721,.032,2*half)
    butterflyArch(m,main)
    if(main)frieze(m,w,true,true)
    else m.box(0,10.812,-.351,w,height-10.812,.729,early,Skin.terrazzo)
    m.box(0,height-.052,-.321,w,.065,.737,ash,Skin.granite)
    if(!main)return
    butterflyPediment(m)
  })
}

function steps(m:Model,main:boolean){
  thresholdSteps(m,step)
  if(main)wideFlight(m)
}

function edge(m:Model,a:V2,b:V2,h=0,k=h,fence=true,flank=0){
  const length=Math.hypot(a[0]-b[0],a[1]-b[1])
  m.at(a[0],0,a[1],Math.atan2(a[1]-b[1],b[0]-a[0]),()=>{
    const point=(x:number,y:number,z:number):V3=>[x,lerp(h,k,x/length)+y,z]
    m.quad([0,low-.589,0],[length,low-.589,0],point(length,-.093,0),point(0,-.093,0),
      0x958471,Skin.rubble,length,1.617,.674)
    // The angled cheeks meet at an acute corner. Mitre both coping
    // stones and stop each pair of rails at a single shared post.
    const near=flank===-1||flank===2?1.729:0
    const far=flank===1||flank===-2?1.729:0
    const end=(side:number,y:number,z:number)=>point(side?length+far*z:-near*z,y,z)
    m.quad(end(0,-.133,.032),end(1,-.133,.032),end(1,.014,.032),end(0,.014,.032),stone,Skin.granite)
    m.quad(end(0,.014,.032),end(1,.014,.032),end(1,.014,-.238),end(0,.014,-.238),stone,Skin.granite)
    if(!fence)return
    const count=Math.max(1,Math.round(length/1.835))
    const along=(t:number)=>lerp(near*.1,length-far*.1,t)
    for(const y of [.099,1.042])m.beam(end(0,y,-.1),end(1,y,-.1),.033,0x363635,6)
    for(let i=0;i<=count;i++){
      if(i===0&&near)continue
      const [x,y,z]=point(along(i/count),.004,-.1)
      m.box(x,y,z,.064,1.054,.066,0x343735)
    }
    m.detail(()=>{
      if(flank)cheekStones(m,length,flank)
      const rods=Math.round(length/count/.151)
      for(let j=1;j<count*rods;j++){
        if(j%rods===0)continue
        const [x,y,z]=point(along(j/(count*rods)),.095,-.1)
        m.box(x,y,z,.026,.95,.045,0x343434)
      }
    })
  })
}

function terrace(m:Model){
  m.polygon(landing,0,0xcac0ab,Skin.paving)
  const wall=terraceEdge
  for(let i=0;i<wall.length-1;i++){
    if(i===eastGap)continue
    edge(m,wall[i],wall[i+1],0,0,true,Math.abs(i-eastGap)<=2?i-eastGap:0)
  }
  edge(m,wall[wall.length-1],landing[3])
  const left=doorways[0]
  m.at(left.x,0,left.z,left.yaw,()=>{
    for(let i=0;i<ramp.length-1;i++){
      const a=ramp[i],b=ramp[i+1]
      const y=riseWest(a[0])-walkLevel,t=riseWest(b[0])-walkLevel
      m.quad([a[0],y,a[1]],[b[0],t,b[1]],[b[0],t,returnWall(b[0])],[a[0],y,returnWall(a[0])],
        0xcabea6,Skin.paving,b[0]-a[0],a[1]-returnWall(a[0]))
      edge(m,a,b,y,t,i>0)
    }
    const [x,z]=ramp[0]
    m.quad([x,low-.311,returnWall(x)],[x,low-.311,z],[x,low+.061,z],[x,low+.061,returnWall(x)],ash)
  })
}

export function butterfly(m:Model){
  m.at(tuan.x,walkLevel,tuan.z,tuan.yaw,()=>{
    wings(m)
    terrace(m)
    for(const [x,z] of [...tuanTrees,...tuanPalms]){
      m.column(x,.004,z,.338,.048,0x6a543a,10,.341,Skin.rubble)
    }
    tuanPalms.forEach(([x,z],i)=>palm(m,x,z,2.938-.725*i))
    doorways.forEach(({x,z,yaw},i)=>m.at(x,0,z,yaw,()=>{
      porch(m,i===1)
      steps(m,i===1)
    }))
  })
}
