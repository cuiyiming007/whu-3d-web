import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { AVENUE, DORM, LIBRARY, dormCourtFloor } from './terrain.ts'
import { dormWindow, fret } from './dormHall.ts'
import { recessedWindow } from './dormSash.ts'
import { dryingLine, laundry } from './dormLaundry.ts'

const {wellWidth:w,storey,wells,sunEnd,parapetZ}=DORM
const half=w/2,n=10,pitch=w/n,metal=0x83403a
const plaster=0xd8cebc,edge=0xe6ddcc,cap=0xc7bdab,brick=0x938677
export const corridor=1.427

/** Local zero is the accessible roof, with the street below at -16. */
export function parapet(m:Model,x:number,z:number,length:number,yaw=0,h=.76) {
  m.at(x,0,z,yaw,()=>{
    m.box(0,-.11,0,length,h,.305,plaster,Skin.washed,.78,true)
    m.box(0,h-.11,0,length+.063,.115,DORM.capDepth,0x8f816c,Skin.weathered)
    m.detail(()=>{
      const count=Math.ceil(length/1.53),step=length/count
      // Broad pale centre, narrow dark shoulders. The old mortar joints
      // break the top but the stains continue down both drip edges.
      line(count,length-step,(a,i)=>{
        m.slab(a,h+.009,0,step-.008,DORM.capDepth+.006,i%3?0xb9aa93:0xa79883,Skin.weathered)
        for(const s of sides){
          const width=.051+.008*((i+2*s+5)%4)
          m.slab(a,h+.011,s*(DORM.capDepth-width)/2,step-.008,width,i%5?0x706657:0x766f63,Skin.weathered)
          m.wall(a,h-.105,s*(DORM.capDepth/2+.001),step-.008,.116,0x736b62,Skin.weathered,step,.116,.727)
        }
      })
      m.box(0,h-.174,0,length+.025,.049,.342,0xab9e8b,Skin.weathered)
    })
  })
}

function rail(m:Model,length:number,y:number,z:number) {
  // Water runs in the black channel under the red tubular guard.
  m.box(0,y-.094,z,length,.152,.27,0x685f53,Skin.weathered)
  m.box(0,y+.058,z,length,.014,.229,0x403f3d)
  for(const s of sides)m.box(0,y+.04,z+s*.124,length,.063,.023,0x635a53)
  for(const h of [.478,.869])m.beam([-length/2,y+h,z],[length/2,y+h,z],.026,metal,6)
  line(2*n+1,length-.15,x=>m.column(x,y+.068,z,.029,.816,metal,6))
  m.detail(()=>line(n,length-pitch,x=>{
    m.box(x+.349,y+.67,z,.364,.176,.021,0x614636)
    m.wall(x+.349,y+.687,z+.013,.328,.141,0x886848)
    m.wall(x+.349,y+.686,z-.013,.318,.145,0x95674b)
  }))
}

// The end panels in the uphill court are uninterrupted brick. Only
// the second court has horizontal bands between all three window rows.
function courtWall(m:Model,width:number,south:boolean,side=0) {
  const across=side!==0,tiers=south?3:2,count=across?3:n
  const length=dormCourtFloor(south?1:0)-LIBRARY
  const bay=width/count,base=length+(south?1.064:.912)
  m.wall(0,length,.015,width,base-length,plaster,Skin.washed,width,1,.603)
  const span=across?1.041:1.065,head=1.572
  const panel=(x:number,y:number,w:number,h:number)=>{
    if(h>.001)m.wall(x,y,.024,w,h,0x978b7c,Skin.repointed,w,h,.883)
  }
  // Stop both the face brick and the backing at each reveal. The
  // corresponding roof decks return over the openings, not through them.
  line(count,width-bay,(x,j)=>{
    let last=base
    for(let i=tiers-1;i>=0;i--){
      // The stepped ledges hide the lower tier of the north wall,
      // together with one light on each end wall.
      if(i&&!south&&(!across||x*side<-.15))continue
      const y=-(i+1)*storey+.709
      panel(x,last,bay,y-last)
      const flank=(bay-span)/2
      for(const s of sides)panel(x+s*(span+flank)/2,y,flank,head)
      const seed=j*7+i*3+(side+1)*19
      const angle=!across&&south&&(i===0||j%3!==0)?1.478:
        !across&&!south&&(j===3||j===4)?1.291:
        (i+j*3)%11===1?-1.636:0
      m.at(x,y,.024,0,()=>recessedWindow(m,span,head,angle,'brick',seed))
      last=y+head
    }
    panel(x,last,bay,-last)
  })
  if(south){
    if(!across)line(count+1,width,t=>m.wall(t,base,.032,.169,-base,plaster,Skin.washed))
    for(let i=1;i<tiers;i++)m.wall(0,-i*storey-.138,.036,width,.313,plaster,Skin.washed)
  }
  m.box(0,-.435,.048,width,.438,.169,plaster,Skin.washed)
  m.box(0,-.458,.093,width,.076,.264,cap,Skin.weathered)
  m.box(0,-.09,.059,width,.081,.23,0x665f52)
}

// Below the second drying terrace, a covered platform projects into
// the light well. Its five steps run parallel to the open corridor.
function extension(m:Model,y:number,drop:number) {
  const end=pitch*2,out=1.243,top=y+storey,floor=y-drop
  m.box(0,floor,corridor+out/2,end*2,drop,out,cap,Skin.render,.631)
  m.box(0,y-.077,corridor+out/2,end*2,.082,out,0x9ca49a,Skin.granite)
  m.box(0,top-.091,corridor+out/2,end*2,.119,out,0xb1aaa1,Skin.weathered)
  for(const s of sides) {
    m.box(s*(end-.136),y,corridor+out-.143,.151,storey,.151,plaster,Skin.washed)
    for(let j=0;j<5;j++){
      const x=s*(end+(.5+j)*.247)
      m.box(x,floor,corridor+out/2,.248,drop*(5-j)/5,out,0x9d9180,Skin.granite,.625)
    }
  }
  m.box(0,y+.883,corridor+out-.043,2*end,.038,.043,metal)
  line(9,end*2-.085,x=>m.box(x,y,corridor+out-.043,.043,.919,.049,metal))
  m.detail(()=>{
    // Slender beams and drying rods on the shaded side of the canopy.
    m.box(0,top-.109,corridor+out-.02,end*2+.012,.049,.051,0x716353)
    for(const s of sides){
      m.box(s*(end-.136),top-.208,corridor+out/2,.172,.118,out,0x9c9283,Skin.washed)
      m.box(0,top-.32,corridor+out/2+s*.297,end*2-.171,.026,.024,0x584c42)
      for(let i=0;i<5;i++){
        const x=s*(end+(i+1)*.247)
        m.box(x,y-.026-drop*i/5,corridor+out/2,.041,.029,out,0xc1b69f,Skin.granite)
      }
    }
    line(5,2*end-.279,x=>{
      m.box(x,top-.332,corridor+out/2,.029,.03,out-.084,0x726658)
      for(const side of sides)m.box(x,top-.321,corridor+out/2+side*.5,.021,.256,.024,0x4e4942)
    })
    // Raised stone rim on the open side of the drain below the rail.
    m.box(0,floor+.008,corridor+out+.119,end*2+.079,.173,.127,0x82796a,Skin.weathered)
  })
}

// Two levels beneath either roof, with a step down to the yard. This
// entire frame faces north. Positive local Z projects into the court.
function washGallery(m:Model,index:number,south:boolean) {
  const floor=-2*storey,drop=DORM.courtDrop[south?1:0]
  m.wall(0,floor,.021,w,-floor,0x763e30,Skin.brick,w,-floor,.751)
  m.box(0,floor-drop,corridor/2,w,drop,corridor,0xab9d8a,Skin.granite,.591)
  for(let i=0;i<2;i++){
    const top=-storey*i,y=top-storey
    m.box(0,top-.497,corridor-.117,w,.397,.228,0xcbbfae,Skin.render,.792)
    m.box(0,top-.142,corridor/2,w,.142,corridor+.057,plaster,Skin.granite)
    m.box(0,y-.132,corridor/2,w,.141,corridor,0xbec5b9,Skin.granite)
    line(n+1,w-.138,x=>{
      m.box(x,y,corridor-.134,.249,storey-.18,.27,0xe6dac4,Skin.washed,.823)
      m.detail(()=>m.box(x,top-.55,corridor-.134,.343,.072,.338,0xb9a991))
    })
    line(n,w-pitch,(x,j)=>{
      const seed=4*index+5*i+13*j
      m.wall(x-.731,y,.05,.913,2.175,0x432521,Skin.grille,5,1)
      m.wall(x+.491,y+.913,.053,1.079,1.232,0x394346,Skin.casement,2,1,.613)
      m.detail(()=>{
        // The recessed lintel and the shadow below the leading step
        // separate the two galleries even on the side out of the sun.
        m.box(x,top-.192,corridor-.013,pitch,.047,.066,0x847762,Skin.weathered)
        m.box(x,top-.511,corridor-.142,pitch,.018,.211,0x726959)
        m.box(x-.731,y+2.142,.068,1.039,.117,.097,0x7e684d,Skin.granite)
        if(seed%11!==1)laundry(m,x,y+2.162,corridor+.041,seed,pitch)
        if(i===1&&(south?Math.abs(x)<pitch*2:j===5))return
        for(const h of [.481,.916])m.box(x,y+h,corridor-.036,pitch,.033,.037,metal)
        m.box(x,y,corridor-.036,.041,.919,.043,metal)
        m.wall(x,y+.747,corridor+.014,.322,.15,0x845742)
        m.wall(x,y+.787,corridor+.016,.223,.059,0xb59772,Skin.grille,6,1)
      })
    })
  }
  if(south)extension(m,floor,drop)
  else for(let i=0;i<3;i++)
    m.box(.638,floor-drop,corridor+.144+i*.271,1.293,drop*(3-i)/3,.28,0x998c78,Skin.granite,.652)
  for(const s of sides) {
    m.box(s*(half-.041),floor-drop,corridor/2,.143,drop-floor,corridor,brick,Skin.limeBrick)
    // A cast iron downpipe is held clear of the square columns.
    const x=s*9.394,z=corridor+.086,foot=floor-drop+.152
    m.column(x,foot,z,.069,-foot+.064,0x343436,8)
    m.detail(()=>{
      for(const h of [-.4,-storey-.413,floor+.544]){
        m.column(x,h,z,.083,.076,0x524f4c,8)
        m.box(x,h+.013,z-.101,.144,.047,.157,0x403e3c)
      }
      m.box(x,-.158,z-.042,.177,.211,.173,0x434040)
      m.beam([x,foot+.075,z],[x,foot-.035,z+.083],.072,0x3d3935,7)
      m.beam([x,foot-.039,z+.067],[x,foot-.039,z+.351],.069,0x393535,7)
    })
  }
}

// Only the first court has broad retaining ledges against the uphill
// wing. The other has three storeys of brickwork down to a low plinth.
function ledges(m:Model,z:number,floor:number) {
  let offset=0
  m.box(0,floor,z+.133,w,-storey-floor-.131,.252,plaster,Skin.washed)
  for(const [j,length] of [.861,.832,.857].entries()){
    // Capture this riser's outer edge before deferred trim is queued.
    const top=-3.599-.819*j,mid=offset+length/2,lip=z+offset+length
    m.box(0,floor,z+mid,w,top-floor,length,0x9a8f7e,Skin.washed,.693)
    m.box(0,top-.048,z+mid,w,.073,length+.016,0x8b8271,Skin.weathered)
    m.detail(()=>{
      // The horizontal ledges are much more weathered than the risers.
      m.slab(0,top+.03,lip-.026,w,.061,0x6d6557,Skin.weathered)
      m.box(0,top-.067,lip+.009,w,.066,.021,0xae9f86,Skin.granite)
      m.box(0,top-.094,lip+.007,w,.03,.013,0x625e50)
    })
    offset+=length
    for(const s of sides)m.box(s*(half-.098),top,z+mid,.17,.167,length,plaster,Skin.render)
  }
}

export function well(m:Model,i:number,index:number) {
  const [back,front]=wells[i],depth=front-back,mid=(back+front)/2
  const floor=dormCourtFloor(i)-LIBRARY,south=i===1
  m.slab(0,floor,mid,w,depth,0x857967,Skin.weathered)
  m.at(0,0,back,0,()=>courtWall(m,w,south))
  m.at(0,-i*storey,front+corridor,Math.PI,()=>washGallery(m,index+i,south))
  rail(m,w,-i*storey,front)
  parapet(m,0,back,w)
  if(!south)ledges(m,back,floor)
  for(const s of sides) {
    m.at(s*half,0,mid,-s*Math.PI/2,()=>courtWall(m,depth,south,s))
    parapet(m,s*half,mid,depth+.17,Math.PI/2)
  }
  m.detail(()=>{
    m.slab(0,floor+.004,front-.483,w,.329,0x625548,Skin.weathered)
    m.slab(0,floor+.009,front-.364,w,.124,0x45443b,Skin.granite)
    m.box(0,floor,front-.167,w,.067,.267,0xaa9a86,Skin.granite)
    if(south)m.slab(0,floor+.009,front-1.303,4*pitch+.88,.127,0x524c40)
    dryingLine(m,w-5.725,floor+.005,mid+(south?-.899:.954),south?6:4,3*index+i)
  })
}
function terraceEnd(m:Model,length:number) {
  // The doorway and its two single leaves are set in ashlar, with
  // short runs of the same meander as the piers on the avenue.
  m.wall(0,-storey,.021,length,storey,plaster,Skin.ashlar)
  m.wall(0,-storey+.024,.04,1.182,2.158,0x312526)
  m.wall(0,-storey+.042,.056,1.078,2.073,0x614139,Skin.grille,6,1)
  m.box(0,-.477,.05,length,.476,.213,plaster,Skin.granite)
  for(const s of sides) {
    dormWindow(m,s*1.703,-storey+.622,.062,.584,1.536,false,false)
    m.detail(()=>{
      fret(m,s*1.004,-1.012,.041,.629,1)
      fret(m,s*2.423,-1.012,.041,.667,1)
    })
  }
}

export function sunTerrace(m:Model,index:number) {
  const start=wells[1][1],length=sunEnd-start,mid=(start+sunEnd)/2
  m.box(0,AVENUE-LIBRARY-.57,mid+corridor/2,w,LIBRARY-AVENUE+.57-storey,length-corridor,plaster,0,1,true)
  m.slab(0,-storey+.016,mid,w,length,0xb4a790,Skin.lime)
  m.box(0,-storey,sunEnd,w,1.36,.29,plaster,Skin.washed)
  m.box(0,-storey+1.337,sunEnd,w,.132,.403,edge)
  m.wall(0,-storey+.185,sunEnd-.16,w,.841,brick,Skin.limeBrick)
  line(11,w-.21,x=>m.wall(x,-storey+.151,sunEnd-.179,.22,.921,plaster))
  for(const s of sides){
    m.at(s*half,0,mid,-s*Math.PI/2,()=>terraceEnd(m,length))
    parapet(m,s*half,(start+parapetZ)/2,parapetZ-start+.29,Math.PI/2)
  }
  m.detail(()=>{
    line(9,w-pitch,t=>m.slab(t,-storey+.019,mid,.018,length,0x847969))
    dryingLine(m,8*pitch,-storey+.023,start+2.061,5,index,true)
  })
}
