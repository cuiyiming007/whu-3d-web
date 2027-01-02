import { Model,Skin } from './mesh.ts'
import { sides } from './details.ts'
import { goldLetters } from './songyuanLettering.ts'
import { west,apron,side,canopy,uprights } from './songDiningPlan.ts'
import { panes,joint,metal,tile,teal } from './songDiningFront.ts'
import { diningTitle } from './songDiningName.ts'

const grey=0x54575a
export function diningWest(m:Model){
  const d=west-canopy
  m.at(west,0,0,-Math.PI/2,()=>{
    const left=(uprights[0]+uprights[1])/2,right=(uprights[1]+uprights[2])/2
    const c=(uprights[0]+uprights[2])/2
    m.platform(17.278,apron-.41,1.233,14.458,.564,2.496,tile,Skin.washed,
      0xb3afa3,Skin.granite)
    m.platform(17.323,apron+.148,d/2,13.842,.16,d,0x9f998d,Skin.washed,
      0xc6bfae,Skin.granite)
    for(const x of uprights)m.box(x,side,d-.313,.843,3.431,.616,grey,Skin.panel)
    m.box(c,side+3.38,d/2,12.472,1.201,d,grey,Skin.panel)
    m.box(c,side+4.492,d/2+.039,12.681,.173,d+.121,0x515155,Skin.metal)
    m.at(left,side+3.667,d+.027,0,()=>diningTitle(m,true))
    goldLetters(m,right,side+3.917,d+.04,.626,.763,'民族餐厅')
    m.box(left,side+.059,.036,5.864,3.047,.152,0x3d3937,Skin.metal)
    panes(m,left,side,.137,5.506,2.926,8,1)
    m.wall(left,side+1.184,.265,5.514,.128,0x384c83)
    m.wall(left,side+2.454,.197,6.071,.107,metal)
    m.box(right,side,.151,2.038,2.55,.184,0x79766b,Skin.metal)
    panes(m,right,side,.261,1.866,2.44,2,1)
    panes(m,right,side+2.798,.181,1.534,.392,3,1)
    for(const [x,w] of [[8.906,2.227],[12.857,2.726],[16.46,2.913],[20.693,2.189]]){
      const tall=x>20
      panes(m,x,tall?3.889:5.236,.117,w,tall?4.493:3.112,tall?2:4,tall?8:3)
    }
    m.box(14.339,4.981,.167,7.756,.143,.436,tile,Skin.washed)
    m.box(10.706,4.831,.135,.521,4.414,.284,tile,Skin.smallSlip)
    m.box(18.321,4.629,.081,.384,4.563,.149,tile,Skin.smallSlip)
    m.box(14.31,8.542,.192,8.264,.534,.413,tile,Skin.smallSlip)
    panes(m,8.71,-.464,.064,3.542,3.616,14,4)
    m.box(12.366,9.027,.617,12.393,.191,1.256,tile,Skin.smallSlip)
    m.quad([6.17,9.187,1.233],[18.562,9.187,1.233],[18.562,9.983,0],[6.17,9.983,0],
      teal,Skin.flatTile,12.393,1.469)
    m.tri([18.562,9.187,1.233],[18.562,9.187,0],[18.562,9.983,0],tile)
    m.detail(()=>{
      for(const s of sides){
        for(let i=0;i<4;i++)m.box(left+s*(.117+i*.724),side+.811,.298,.035,.831,.062,0xbabdb4,Skin.metal)
        m.box(23.941+s*.623,side+.092,.416,.049,.683,.054,metal)
        m.box(23.941+s*.428,side+.867,.219,.044,.261,.047,metal)
      }
      m.box(23.941,side+.676,.364,1.587,.195,.639,0xe1e4dc,Skin.ceramic)
      m.box(23.941,side+.862,.298,1.361,.022,.377,joint,Skin.metal)
      m.box(23.941,side+.927,.087,.491,.172,.098,0x446a83)
      m.box(10.69,side+.023,.414,.132,9.127,.135,0xd9d7d0)
      m.beam([10.69,8.427,.414],[11.14,9.091,.414],.073,0xd9d7d0,6)
    })
  })
}
