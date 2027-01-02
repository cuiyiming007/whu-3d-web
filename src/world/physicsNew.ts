import { Model, Skin } from './mesh.ts'
import { cycad } from './centralPorches.ts'
import { line, sides } from './details.ts'
import { condenser } from './campusFittings.ts'
import { universitySeal } from './universitySeal.ts'
import { universityPrint } from './campusLettering.ts'
import { entry, expansion } from './physicsPlan.ts'

const ivory=0xeee9dc,sand=0xb8ab9c,iron=0x393f3e
const lights=[40.72,43.211,47.261,49.622,53.286,56.931,59.224]

/** The south elevation has three pairs of windows and a single light.
 * A wide panel carries shelves between the west pair and the entrance. */
export function newFront(m:Model,top:number) {
  const l=expansion.r,r=61.426,x=(l+r)/2
  m.at(0,0,entry.v,0,()=>{
    for(const [a,b] of [[l,entry.u-2.241],[entry.u+2.241,r]])
      m.box((a+b)/2,-.492,-.46,b-a,4.458,.919,ivory,Skin.slip)
    m.box(x,3.924,-.461,r-l,top-4.141,.926,ivory,Skin.slip)
    for(let j=0;j<5;j++){
      const y=1.189+4.112*j
      const h=2.454
      for(const [i,u] of lights.entries()){
        if(!j&&(i===2||i===3))continue
        const w=i>3?1.561:1.533
        m.wall(u,y-.865,.018,w,.891,sand,Skin.slip)
        m.wall(u,y-.017,.026,w+.078,h+.052,iron)
        m.wall(u,y,.044,w,h,0x496070,Skin.curtain,1,1)
        m.wall(u+(i%2?.258:-.258),y,.065,.062,h,iron)
        m.wall(u,y+1.693,.071,w,.063,iron)
        m.detail(()=>{
          if(j===0)line(10,w-.084,a=>m.wall(u+a,y,.093,.027,h,0x474743))
          else {
            for(const t of [.08,.589])m.box(u,y+t,.109,w,.036,.052,iron)
            for(const a of sides)m.wall(u+a*(w/2-.052),y,.151,.034,.656,iron)
          }
          m.box(u,y+h,.055,w+.105,.064,.219,0x777365)
        })
      }
      if(j>0){
        m.box(45.194,y-.766,.318,1.931,.126,.611,ivory,Skin.slip)
        for(const a of sides)m.at(45.196+a*.511,y-.617,.039,0,()=>condenser(m,0,0))
        if(j===2||j===3)m.at(51.487,y-.771,0,.021,()=>condenser(m,0,0))
      }
      if(j!==4)condenser(m,l+.668,y+.033)
      if(j===2){
        condenser(m,r-.732,y+.146)
        m.at(r+.139,y-.378,-.766,Math.PI/2,()=>condenser(m,0,0,2))
      }
      if(j===1||j===3)m.at(r+.139,y-.089,-.766,Math.PI/2,()=>condenser(m,0,0))
      const a=y+2.861
      if(j<4)for(const u of [51.491,55.122])
        m.wall(u,a-.012,.017,.124,.041,0x878578)
    }
    m.box(x+.788,top-.631,.864,r-l+1.692,.548,1.735,ivory,Skin.slip)
    m.box(x+.788,top-.164,.794,r-l+1.751,.171,1.906,0xdad4cc)
  })
}

// The white board shows the English name with the university after the
// college. Leave space to the left for the old library and calligraphy.
function boardMark(c:CanvasRenderingContext2D) {
  const {width:w,height:h}=c.canvas
  c.save()
  c.scale(1,1.09)
  c.translate(0,-.139*h)
  c.beginPath()
  c.rect(w*.211,h*.264,w*.571,h*.487)
  c.clip()
  universitySeal(c,'#fcfaf2','#263238','#fcfaf2')
  c.restore()
  c.fillStyle='#2c3237'
  c.font='bold '+h*.098+'px serif'
  c.textAlign='center'
  c.textBaseline='middle'
  for(const [i,a] of [...'WUHAN UNIVERSITY'].entries()){
    c.save()
    c.translate(.5*w,.62*h)
    c.rotate((i-7.5)*.188)
    c.fillText(a,0,-.476*h)
    c.restore()
  }
  c.translate(w*.102,h*.838)
  universityPrint(c,w*.796)
}

export const board={x:60.188,z:51.309,angle:-1.353,edge:-1.112,rise:1.194}
export function eastBoard(m:Model) {
  const {rise:h,angle}=board
  const cream=0xf6f3e7
  // The granite retaining wall runs obliquely across the corner. The
  // inside post is closer to the grass edge than the post on the right.
  m.at(0,0,0,board.edge,()=>{
    const width=8.038,x=-.809
    m.box(x,-.219,-.063,width,1.348,3.721,0x999488,Skin.granite)
    m.slab(x,h-.059,-.063,width-.104,3.654,0x879044,Skin.lawn)
    for(const s of sides)m.box(x+s*(width/2-.073),h-.14,-.063,.156,.146,3.764,0xd1c4ad,Skin.granite)
    for(let i=0;i<5;i++){
      const top=[.152,.381,.618,.823,h][i],v=2.783-i*.241
      m.box(x,-.136,v-.141,width,.136+top,.29,0xada99e,Skin.granite)
      m.box(x,top-.038,v-.113,width+.056,.052,.271,0xd3cabc,Skin.granite)
      m.detail(()=>line(13,width-1.291,u=>m.wall(x+u,-.022,v+.013,.012,top-.019,0x817c74)))
    }
  })
  m.at(0,h-.125,0,angle,()=>{
    for(const s of sides)m.box(s*1.498,0,0,.094,2.632,.109,cream,Skin.metal)
    m.box(0,1.546,0,2.98,1.071,.107,0xf6f5ec)
    m.box(0,2.568,.023,3.095,.085,.151,cream)
    m.label(-1.108,2.061,.065,.552,.552,'武汉大学','#1e343e','transparent',undefined,boardMark)
    m.label(.296,2.144,.066,2.109,.313,'物理科学与技术学院','#273138','transparent',undefined,c=>{
      const {width:w,height:h}=c.canvas
      c.font='bold '+h*.864+'px "KaiTi","STKaiti",serif'
      c.fillStyle='#28323b'
      c.textAlign='center'
      c.textBaseline='middle'
      for(const [i,q] of [...'物理科学与技术学院'].entries())c.fillText(q,w*(i+.5)/9,h*.51,w*.111)
    })
    m.label(.264,1.877,.066,2.141,.111,'School of Physics and Technology, Wuhan University','#232931','transparent')
  })
  m.at(0,0,0,board.edge,()=>{
    for(const u of [-3.813,-2.185,-.316,1.747])cycad(m,u,-.911,0x554934,h-.448,.84)
  })
}
