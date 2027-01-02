import { Model, Skin } from './mesh.ts'
import { blockLetters } from './blockLetters.ts'
import { letter } from './campusLettering.ts'
import { line, sides } from './details.ts'
import { studyDoor, studyCols as cols, podium, studyTop } from './hubinPlan.ts'

export const ivory=0xded8c9,steel=0x7b8381,shade=0x343a3b,tile=0x31959c,glass=0x48616d
const wall=0xf8f3e7,bronze=0xcfbea4
const end=cols[5],stop=16.574

/** Three sizes of frame. The white lettering is mounted on the finer
 * bronze slats, with deeper, wider fins screening the storey above it. */
export function portal(m:Model) {
  const y=podium,g=studyDoor,b=studyTop-podium-1.081
  m.at(g.x,y,g.z,Math.PI/2,()=>{
    const doors=3.669
    m.box(0,.021,.018,end*2,12.167,.051,shade)
    m.box(0,.017,g.glass+g.run/2,g.width,.052,g.run+.07,0x8b8c87,Skin.granite)
    for(let i=0;i<cols.length-1;i++){
      const left=cols[i],right=cols[i+1],x=(left+right)/2,w=right-left
      const panes=i===2?8:i===0||i===4?2:3
      m.wall(x,.068,g.glass,w,6.865,0x5a7787,Skin.glass,panes,1,.935)
      line(panes+1,w,u=>m.box(x+u,.056,.152,.052,6.875,.064,shade))
      for(const h of [2.627,3.156,4.119,6.919])m.box(x,h,.141,w,.058,.091,shade)
      if(i!==0)m.box(left,-.045,.394,.583,8.571,.738,wall,Skin.panel,.94)
      m.wall(x,6.944,.111,w,1.548,0x453d32)
      const open=w-(i===0||i===4?.31:.575)
      line(Math.round(open/.208),open-.139,u=>m.box(x+u,6.986,.296,.071,1.464,.422,bronze))
      if(i===1||i===3)m.detail(()=>{
        const u=x-w*.5+w/(2*panes)
        m.quad([u-.46,5.097,.422],[u+.449,5.097,.422],[u+.449,6.23,.169],[u-.46,6.23,.169],0x587580,Skin.glass)
        m.box(u,5.07,.429,.974,.043,.04,shade)
      })
    }
    m.box(0,8.467,.391,end*2,.368,.762,wall,Skin.panel)
    m.wall(0,8.841,.108,end*2,2.781,0x647e8f,Skin.glass,24,1)
    line(48,end*2-.412,x=>m.box(x,8.832,.42,.098,2.799,.549,wall))
    m.box(0,11.619,.37,end*2,.39,.777,wall,Skin.panel)
    m.box(0,6.896,.334,end*2,.085,.571,bronze)
    const dark=0x262c2a
    for(const s of sides){
      const w=stop-end
      m.box(s*(end+w/2),-2.935,.183,w,15.175,1.139,0xf1eadc,Skin.panel)
      const x=s*13.316
      for(const [bottom,h] of [[1.233,6.681],[8.169,3.154]]){
        m.wall(x,bottom,.769,1.142,h,0x45565a,Skin.glass,1,h>5?7:4)
        m.detail(()=>{
          for(const i of sides)m.box(x+.564*i,bottom,.798,.049,h,.063,shade)
          line(h>5?8:5,h,u=>m.box(x,bottom+h/2+u,.805,1.21,.057,.063,dark))
        })
      }
      m.wall(s*16.137,.823,.769,.317,10.574,0x404d4f,Skin.glass,1,7)
      m.box(s*.5*doors,.06,.173,.095,2.623,.127,shade)
      m.detail(()=>{
        for(const k of sides)m.box(s*doors/4+k*.057,.704,.251,.029,1.062,.068,0xbfa366)
      })
      m.box(s*cols[3],-.034,.46,.66,.137,.407,steel)
    }
    // Low stone-edged planting on the right-hand side of the threshold.
    m.box(14.487,-.086,1.721,4.08,.737,1.982,0xeee9dd,Skin.panel)
    m.box(14.487,.641,1.721,4.117,.062,2.039,0xd6cfbd)
    m.box(14.487,.699,1.721,3.926,.166,1.842,0x72753c,Skin.foliage)
    m.detail(()=>line(16,3.704,(u,i)=>{
      m.ellipsoid(14.487+u,.858,2.248,.212,i%3===0?.221:.164,.385,i%2?0x858344:0x717a34,6,4,true,Skin.foliage)
    }))
    line(4,doors*.75,x=>{
      m.box(x,.082,.157,.901,2.514,.068,0x384744,Skin.glass)
      m.wall(x,1.331,.215,.791,.164,0x447669)
      m.wall(x-.066,1.393,.229,.508,.023,0xf4edd1)
    })
    m.detail(()=>m.at(0,7.767,.551,0,()=>{
      for(const [i,ch] of [...'人文社科楼'].entries())
        letter(m,blockLetters[ch],1.265*(i-2),0,100,100,.00857,.13,0xfff9ef)
    }))
    // Recessed glazed ribbon and the open metal frame of the overhang.
    m.box(0,12.117,-.195,31.584,b-12.11,.474,shade)
    m.wall(0,12.187,.118,30.555,b-12.436,glass,Skin.glass,36,2)
    line(37,30.555,x=>m.box(x,12.221,.174,.077,b-12.453,.11,shade))
    m.box(0,b-1.173,.192,30.635,.085,.103,shade)
    m.detail(()=>{
      // Above the glazing, four top-hung vents stand out below the canopy.
      for(const x of [-5.685,-1.764,6.994,11.137]){
        m.quad([x-.642,12.403,.522],[x+.646,12.403,.522],
          [x+.646,13.914,.196],[x-.642,13.914,.196],0x273642,Skin.glass)
        m.box(x,12.369,.492,1.317,.069,.167,0x382e2c)
      }
      m.at(-13.328,0,.777,0,()=>{
        m.quad([-.532,5.541,.436],[.535,5.541,.436],[.535,6.136,.056],[-.532,6.136,.056],0x778e93,Skin.glass)
        m.box(0,5.507,.412,1.119,.058,.143,shade)
      })
    })
    m.box(0,b-.464,.559,33.047,.264,2.387,steel)
    m.box(0,b-.241,1.755,34.913,.144,1.576,0x9cabac,Skin.glass)
    m.box(0,b-.215,2.561,34.927,.093,.129,steel)
    line(19,34.527,x=>m.box(x,b-.448,1.396,.08,.192,2.395,steel))
  })
}
