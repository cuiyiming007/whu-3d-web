import { Model,Skin } from './mesh.ts'
import { line,sides } from './details.ts'
import { stadiumName } from './songyuanStadiumName.ts'
import { beam,pitch,face,pier,doors,edge,top,floor,wall,cross,right,left,outer,end,tail } from './songyuanStadiumPlan.ts'

const enamel=0xeae7db,base=0xc4c1b6,frame=0x382e25,glass=0x342f31
const eave=0xdbd8cf,peach=0xb48b72,sill=0x8e8374

/** Projecting upper gallery. Reveal, glass, tile and ribs each have their
 * own depth. Three rows of lights sit below the dark ventilation band. */
function windows(m:Model,front=false){
  const w=pitch-.513,b=beam+1.276,h=3.621
  m.wall(0,beam,face-.293,pitch*7,top-beam,frame)
  m.box(0,beam,(face+doors)/2,2*outer,1.279,face-doors,enamel,Skin.smallSlip,.92)
  m.box(0,beam+4.897,face-.212,2*outer,.672,.424,enamel,Skin.smallSlip)
  m.box(0,beam+6.714,face-.214,2*outer,top-beam-6.714,.428,enamel,Skin.smallSlip)
  line(7,6*pitch,(x,i)=>{
    m.wall(x,b,face-.147,w,h,glass,Skin.glass,10,1)
    m.wall(x,beam+5.561,face-.105,w+.147,1.18,0x36383c,Skin.louver)
    m.detail(()=>{
      for(const y of [b,b+1.369,b+2.206,b+h])m.box(x,y-.041,face-.097,w+.146,.085,.131,frame)
      line(11,w,u=>m.box(x+u,b-.021,face-.086,.055,h+.042,.096,frame))
      line(5,w-.073,u=>m.box(x+u,beam+5.562,face-.06,.044,1.151,.06,frame))
      // In the last bay the bottom lights are paired casements.
      if(front&&i===6){
        const span=w/10
        for(const k of [1,3]){
          m.wall(x+k*span,b+.021,face-.028,2*span-.058,1.313,0x221e1c)
          for(const s of sides)m.at(x+(k+s)*span,b+.06,face-.013,s*(k===3?1.073:.989),()=>{
            const u=-s*(span-.082)/2
            m.box(u,.038,0,span-.131,1.168,.023,0x565860,Skin.glass)
            for(const t of sides){
              m.box(u+t*(span-.129)/2,0,0,.046,1.248,.057,frame,Skin.metal)
              m.box(u,t>0?1.202:0,0,span-.071,.048,.053,frame)
            }
          })
        }
      }
      m.column(x,beam-.046,face-1.046,.212,.064,0xa29f93,10)
      m.column(x,beam-.058,face-1.046,.158,.013,0xf2e6d0,10)
    })
  })
  line(8,7*pitch,(x,i)=>{
    const outside=i===0||i===7
    const a=outside?.642:.269,b=outside?.576:.193
    m.box(x,beam-a,face-.113,outside?.695:.399,top+b-beam+a,.625,enamel,Skin.smallSlip)
    m.box(x,beam-a,(face+pier)/2,outside?.694:.399,a+.146,face-pier+.327,base,Skin.smallSlip)
  })
  m.box(0,top+.037,face-.267,2*outer,.071,.066,0xb7ae9d,Skin.metal)
  m.detail(()=>line(33,7*pitch,x=>m.box(x,top-.024,face-.266,.038,.126,.045,sill)))
}

// The lower edge slopes back from the outside corner. Keep the fine
// dotted finish distinct from the recessed, darker band at ground level.
function flank(m:Model,k:number,limit=cross){
  const a=k*outer,b=face,c=limit-.37,h=beam-.575,y=6.324
  const v=a-k*.294
  m.quad([a,h,b],[a,y,c],[a,top,c],[a,top,b],enamel,Skin.smallSlip,b-c,top-h,.931)
  m.quad([v,h,b],[a,h,b],[a,y,c],[v,y,c],base)
  m.quad([v,h,pier],[v,y,c],[v,floor,c],[v,floor,pier],peach,Skin.panel)
  m.box(k*(outer-.469),floor,(pier+doors)/2,.626,beam-floor,pier-doors,peach,Skin.panel)
  m.box(k*(outer-.112),top-.043,(b+c)/2,.284,.128,b-c+.12,eave,Skin.metal)
}

function hallDoors(m:Model){
  const y=floor,h=3.568
  m.wall(0,y,doors,outer*2,beam-floor,0x82715f,Skin.render)
  line(8,7*pitch,(x,i)=>{
    m.box(x,y,pier-.189,.509,beam-.755-y,.57,peach,Skin.panel)
    m.box(x,beam-.757,pier-.197,.509,.693,.576,0xb89a81,Skin.granite)
    m.box(x,beam-.746,(doors+pier)/2,.487,.68,pier-doors,base,Skin.washed)
    m.detail(()=>m.box(x,y-.079,pier-.186,.568,.492,.603,sill,Skin.granite))
    if(i>1&&i<6)
      m.label(x,y+2.017,pier+.138,.514,.623,i<4?'入口':'出口','#862e24','#f0ece5')
  })
  line(7,6*pitch,(x,i)=>{
    const n=i===1||i===5?6:3
    m.box(x,beam-.721,pier-.12,pitch-.374,.652,.23,0x474342,Skin.louver)
    m.box(x,beam-.829,pier-.124,pitch-.407,.113,.269,eave,Skin.washed)
    if(i===3){
      m.box(0,y+2.137,doors+.198,1.669,1.083,.061,0x6c625c,Skin.metal)
      m.wall(0,y+2.217,doors+.235,1.524,.926,0xe8e7dc)
      m.label(0,y+2.873,doors+.259,1.338,.308,'工学部体质','#872e24','transparent')
      m.label(0,y+2.466,doors+.259,1.338,.308,'健康测试室','#872e24','transparent')
    }
    const w=(pitch-.574)/n
    line(n,(n-1)*w,u=>{
      m.box(x+u,y,doors+.041,w-.082,h,.127,frame,Skin.metal)
      m.wall(x+u,y+.074,doors+.117,w-.213,h-.163,glass,Skin.glass,n===3?2:1,1)
      m.detail(()=>{
        m.box(x+u,y+2.421,doors+.147,w-.123,.093,.087,frame)
        if(n===3){
          m.box(x+u,y,doors+.141,.065,2.511,.08,frame)
          for(const s of sides)m.box(x+u+s*.159,y+.898,doors+.195,.034,.674,.068,base,Skin.metal)
          m.wall(x+u,y+1.253,doors+.189,w-.173,.081,0xa34036)
        }
      })
    })
  })
}

function terrace(m:Model){
  const u=(left+right)/2,w=right-left,d=edge-doors
  m.platform(u,-2,(doors+edge)/2,w,floor+2,d,base,Skin.panel,0xcfc8b6,Skin.terrazzo)
  for(const k of sides){
    const l=k>0?right:-left,b=wall,a=3.5*pitch
    const x=k*(l+b)/2
    m.box(x,floor-.107,edge-.113,l-b,1.173,.245,0xd2cec1,Skin.terrazzo)
    m.box(x,floor+1.047,edge-.101,l-b,.093,.304,eave,Skin.washed)
    m.box(k*(l-.14),floor-.039,edge-d/2,.319,1.116,d,base,Skin.smallSlip)
    m.wall(k*(b+a)/2,-.193,edge+.049,a-b,3.797,glass,Skin.glass,12,3)
    m.box(k*(b+a)/2,3.516,edge+.092,a-b,.783,.213,enamel,Skin.smallSlip)
    for(let j=0;j<3;j++){
      const p=k*(b+(a-b)*j/2)
      m.box(p,-.265,edge+.057,.52,floor+1.424,.353,base,Skin.panel)
    }
    m.detail(()=>{
      line(11,a-b,dx=>m.wall(k*(b+a)/2+dx,0,edge+.083,.086,3.641,frame))
      m.wall(k*(b+a)/2,2.083,edge+.089,a-b,.107,frame)
      if(k<0)line(5,l-a-2.66,x=>m.wall(k*((l+a)/2+x),.288,edge+.064,1.24,1.417,glass,Skin.glass,2,2))
      for(const x of [k*(l-.147),k*b,k*(2.5*pitch),k*(3.5*pitch)])
        m.box(x,floor-.025,edge-.128,.551,1.274,.501,enamel,Skin.terrazzo)
    })
  }
}

// The south windows repeat the seven bays but there is only an upper
// terrace here. The bronze lettering and tall steps belong to the north.
function rear(m:Model){
  const limit=end+face-tail
  m.at(0,0,end+face,Math.PI,()=>{
    windows(m)
    for(const s of sides)flank(m,s,limit)
    m.wall(0,floor,doors,outer*2,beam-floor,frame,Skin.panel)
    line(7,6*pitch,x=>{
      m.wall(x,floor+.122,doors+.067,pitch-.634,3.624,glass,Skin.glass,4,2)
      m.wall(x,floor+4.134,doors+.048,pitch-.629,1.016,frame,Skin.louver)
    })
    line(8,7*pitch,x=>m.box(x,floor,pier-.31,.51,beam-floor,.573,peach,Skin.panel))
  })
}

export function stadiumFront(m:Model){
  rear(m)
  terrace(m)
  hallDoors(m)
  windows(m,true)
  for(const s of sides)flank(m,s)
  m.detail(()=>stadiumName(m,outer))
}
