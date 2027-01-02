import { schoolName, letter } from './campusLettering.ts'
import { capitalsLine } from './raisedType.ts'
import { roundel } from './fengyuanSeal.ts'
import { cycad } from './centralPorches.ts'
import { condenser } from './campusFittings.ts'
import { blockLetters } from './blockLetters.ts'
import { Model, Skin } from './mesh.ts'
import { sides } from './details.ts'
import { bays, cap, chalk, edge, frame, pane, pearl, stone, tile } from './fengyuanWings.ts'
import { eave, podium as h, threshold, surrounds } from './fengyuanPlan.ts'
import { hippedTiles } from './campusEaves.ts'

const {face,inner,post,reveal,clear,jamb}=surrounds
const panel=0xc8c4bd,brass=0x928566,glazing=0x2d3a3e

function lettering(m:Model,law:boolean) {
  const gold=law?0xecc67f:0xedd298,y=14.556
  m.at(law?-5.873:-6.747,y,face+.018,0,()=>roundel(m,law))
  m.at(law?-1.973:-4.169,y,face+.011,0,()=>schoolName(m,false,law?1.021:.714,gold))
  m.at(0,y,face+.009,0,()=>{
    const words=law?'法学院':'外国语言文学学院'
    for(const [i,char] of [...words].entries()){
      const x=law?2.056+i*2.018:-1.451+i*1.168
      letter(m,blockLetters[char],x,0,100,100,law?.00984:.00844,.095,gold)
    }
  })
  m.at(0,0,inner+.009,0,()=>{
    if(law)capitalsLine(m,'SCHOOL OF LAW',10.844,6.054,.411,16,gold)
    else capitalsLine(m,'SCHOOL OF FOREIGN LANGUAGES AND LITERATURE',10.997,8.886,.303,12,gold)
    capitalsLine(m,'WUHAN UNIVERSITY',law?10.302:10.378,law?7.04:8.153,law?.318:.447,32,gold)
  })
}

// An upright row of slips turns the edge of the lintel. Keep the narrow
// joints in that course separate from the staggered bond on the wall.
function header(m:Model,x:number,y:number,z:number,w:number,h=.192){
  m.wall(x,y,z+.009,w,h,0xe0dcd4,Skin.panel,Math.round(w/.055),1,.917)
  m.box(x,y-.027,z-.023,w,.027,.056,0x968e81)
}

function outerFrame(m:Model){
  const head=13.501,top=15.748,slot=9.935,opening=8.233
  const split=(a:number,b:number,y:number,height:number,d:number,s:number,c=pearl)=>{
    m.box((a+b)*s/2,y,d/2,b-a,height,d,c,Skin.longSlip)
  }
  for(const s of sides){
    split(opening,slot-.317,h,head-h,face,s)
    split(slot+.317,post,h,head-h,face,s)
    const w=post-opening
    m.box((post+opening)*s/2,h-.005,face/2,w+.024,.729,face+.078,stone,Skin.granite)
    // Three glass blocks across. The short middle pier interrupts the
    // glazing between floors. Recess the mortar behind the cut returns.
    for(const [y,b] of [[h,7.188],[9.874,10.791],[13.475,head]])split(slot-.317,slot+.317,y,b-y,face,s)
    for(const [y,b] of [[7.188,9.874],[10.791,13.475]]){
      m.wall(s*slot,y,face-.128,.64,b-y,0x5b554b)
      m.wall(s*slot,y+.028,face-.109,.581,b-y-.059,0x7e8b8d,Skin.glassBlock,3,13,.811)
    }
    split(reveal,opening,h,12.725-h,face-.33,s,chalk)
    split(opening-.256,opening,h,head-.17-h,face-.141,s)
    m.wall((opening-.246)*s,h,face-.114,.036,head-.118-h,0x978a7c)
    m.wall((opening-.502)*s,h,face-.307,.042,head-.486-h,0xb8aba0)
    for(const y of [h+.721,7.352])pane(m,6.083*s,y,2.191,y>6?2.204:3.65)
    pane(m,5.912*s,11.45,2.64,1.224)
  }
  m.box(0,head,face/2,post*2,top-head-.084,face,pearl,Skin.longSlip)
  m.box(0,top-.087,face/2,post*2+.174,.096,face+.212,cap)
  m.box(0,12.725,(face-.33)/2,2*opening,.785,face-.33,chalk,Skin.longSlip)
  m.box(0,head-.21,(face-.141)/2,2*opening,.212,face-.141,pearl,Skin.longSlip)
  header(m,0,head-.004,face+.012,opening*2)
  header(m,0,head-.211,face-.128,opening*2-.466)
  header(m,0,12.72,face-.313,2*reveal)
  for(const s of sides)pane(m,s*1.725,11.457,3.302,1.287)
}

// The two lights sit in the shadow between the projecting tiled beam
// and the inset glass door. Each has a broad disk and a smaller lower bowl.
function light(m:Model,s:number){
  const x=1.502*s,z=1.887
  m.column(x,5.804,z,.437,.037,0x644e3c,18)
  m.column(x,5.707,z,.373,.118,0xb39364,18,.46)
  m.ellipsoid(x,5.705,z,.371,.125,.371,0xfff3ca,16,6)
  m.column(x,5.571,z,.213,.047,0x887457,14)
  m.ellipsoid(x,5.583,z,.211,.12,.211,0xfff0c1,14,6)
}

function booth(m:Model,s:number,law:boolean){
  const back=inner-.847
  m.box(s*1.793,6.248,back/2,3.588,3.685,back,0xb2aba4,Skin.longSlip)
  m.at(s*1.874,0,back,0,()=>{
    m.box(0,7.044,.109,3.108,.149,.359,cap)
    m.wall(0,7.187,.008,3.041,2.26,glazing,Skin.glass,3,1,.816)
    for(const x of [-1.475,-.586,.586,1.475])m.wall(x,7.193,.042,.061,2.243,frame)
    m.wall(0,8.791,.049,3.021,.061,frame)
    m.wall(0,8.681,.044,1.183,.046,frame)
    m.wall(0,8.667,.045,.044,.758,frame)
    header(m,0,7.039,.291,3.092,.152)
    if(!law)for(const side of sides)m.wall(.969*side,7.196,.026,.707,2.231,0x518483,Skin.channelGlass,9,1,.874)
    if(law&&s>0)m.detail(()=>{
      m.wall(0,7.354,.023,2.89,2.01,0x778d84,Skin.louver)
      for(const x of [-1.087,0,1.087])m.wall(x,7.221,.036,.024,2.174,brass)
    })
  })
  m.box(s*(jamb+clear)/2,h,inner/2,jamb-clear,9.883-h,inner,chalk,Skin.longSlip)
  m.at(s*jamb,0,(inner+face-.517)/2,s*Math.PI/2,()=>{
    m.wall(0,h+.729,.009,inner-face+.522,9.348,0xd4cec5,Skin.longSlip)
  })
  m.at(s*clear,0,inner/2,-s*Math.PI/2,()=>{
    m.wall(0,h+.721,.009,inner,7.645,0xb2a999,Skin.longSlip)
  })
  m.box(s*(jamb+clear)/2,h-.002,inner/2,jamb-clear+.044,.735,inner+.068,stone,Skin.granite)
  if(law)light(m,s)
  else {
    // Flush white disks and the recessed lights inside the deeper soffit.
    const x=s*1.553
    m.column(x,5.386,1.983,.246,.053,0x72685c,14)
    m.column(x,5.362,1.983,.214,.031,0xfff6dc,14,.233)
    m.ellipsoid(x,5.367,1.983,.216,.023,.216,0xfff6e2,14,4)
    m.box(2.941*s,5.38,1.684,.09,.048,1.519,0xbeb299)
    m.at(s*clear,0,1.291,-s*Math.PI/2,()=>{
      m.wall(0,2.731,.041,.257,.424,0x344040)
      m.wall(0,3.164,.046,.148,.057,0xa39d91)
    })
  }
}

function languageDoors(m:Model){
  const glass=threshold,top=4.482,head=3.872
  const trim=0x545045
  m.box(0,top,glass/2,clear*2,5.446-top,glass,panel,Skin.panel)
  m.wall(0,top,glass+.017,2*clear,5.437-top,0xcfc9bd,Skin.panel,7,2)
  m.wall(0,h,glass,2*clear,top-h,0x162b2c,Skin.glass,8,1,.793)
  m.box(0,h,glass+.058,2*clear,.046,.131,trim)
  m.box(0,head,glass+.063,3.947,.131,.156,trim)
  m.box(0,top-.067,glass+.041,2*clear,.061,.102,trim)
  for(const s of sides){
    m.box(1.863*s,h,glass+.072,.149,head-h+.048,.152,trim)
    for(const x of [2.901,3.392])m.wall(x*s,h,glass+.046,.052,top-h,trim)
    for(const x of [.461,1.385])m.wall(x*s,h,glass+.061,.901,head-h,0x193131,Skin.glass,1,1,.742)
    m.wall(2.717*s,2.954,glass+.11,1.566,.139,0x147858)
    m.wall(1.389*s,2.954,glass+.106,.817,.139,0x147858)
    for(const j of sides){
      const x=.919*s+.083*j
      m.box(x,2.556,glass+.215,.023,.493,.032,0xe6e5d9)
      for(const y of [2.612,3.006])m.box(x,y,glass+.149,.023,.023,.146,brass)
    }
  }
  m.wall(0,head+.113,glass+.054,.041,top-head-.149,trim)
  m.wall(0,top-.019,glass+.062,.377,.039,0x7e7e77)
}

function doorway(m:Model,law:boolean){
  if(!law)return languageDoors(m)
  const metal=0x8c6047,glass=threshold,top=4.687
  m.box(0,top,glass*.5,2*clear,5.859-top,glass,0xdddbd3,Skin.panel)
  m.wall(0,top,glass+.013,2*clear,5.827-top,0xd6d4c9,Skin.panel,10,1,.891)
  m.wall(0,h,glass,2*clear,top-h,0x243338,Skin.glass,8,1,.724)
  m.box(0,h,glass+.036,2*clear,.042,.105,0x403d35)
  for(const s of sides){
    m.box(2.192*s,h,glass+.107,.198,2.612,.241,metal)
    m.box(2.817*s,2.638,glass+.052,1.216,.063,.071,brass)
    m.wall(3.312*s,h,glass+.061,.057,3.211,0x71634d)
    m.box(.127*s,h+.798,glass+.161,.032,1.051,.044,brass)
    m.detail(()=>{
      m.box(1.088*s,h,glass+.061,.021,2.507,.055,brass)
      m.box(1.388*s,4.166,glass+.036,.047,.521,.026,0xa19987)
      for(const y of [2.314,3.238])m.box(.127*s,y,glass+.078,.025,.031,.172,brass)
      // White CCTV units mounted on the outside corners.
      m.at((jamb-.018)*s,3.526,inner,0,()=>{
        m.box(0,-.102,.062,.073,.079,.183,0xc5c2ba)
        m.beam([0,0,.099],[s*.082,-.033,.328],.089,0xf0f1e8,5,.068)
        m.ellipsoid(s*.081,-.034,.331,.06,.054,.021,0x28373d,7,4)
      })
    })
  }
  m.box(0,3.991,glass+.104,4.571,.177,.243,metal)
  m.label(0,4.087,glass+.233,4.559,.251,'入    口          出    口','#f1f5ef','#186c50')
  m.wall(0,h+1.163,glass+.116,2*clear,.084,0x39766a)
  m.wall(0,h,glass+.047,.035,3.219,0x6d624e)
}

function frameSet(m:Model,law:boolean) {
  outerFrame(m)
  m.box(0,9.877,(inner-.021)/2,2*jamb,1.588,inner+.021,pearl,Skin.longSlip)
  m.box(0,11.46,inner/2,2*jamb+.189,.082,inner+.174,cap)
  const soffit=law?5.821:5.437
  m.box(0,soffit,inner/2-.018,clear*2,6.337-soffit,inner,panel,Skin.panel)
  m.wall(0,soffit,inner+.009,clear*2,6.337-soffit,0xe2dfda,Skin.panel,34,law?5:4)
  if(!law){
    m.box(0,5.391,1.716,.118,.052,1.421,frame)
    m.wall(0,6.152,inner+.017,2*clear,.042,0xa8a499)
  }
  m.box(0,9.436,(inner-.66)/2,clear*2,.445,inner-.66,0xb6aaa0,Skin.longSlip)
  m.quad([-clear,9.874,.137],[clear,9.874,.137],[clear,9.874,inner],[-clear,9.874,inner],0x9a9287,Skin.longSlip,7.1,2.82)
  m.box(0,6.308,inner-.795,.721,3.164,.377,0xd5d2c6,Skin.longSlip)
  header(m,0,11.266,inner+.012,jamb*2)
  for(const s of sides){
    booth(m,s,law)
    if(law)cycad(m,s*5.123,2.402,0x513b2d,h,1.077)
    else {
      condenser(m,6.54*s,10.723)
      for(const x of [2.933,4.881,10.746,12.607])condenser(m,x*s,19.703)
    }
  }
  if(law)m.detail(()=>{
    m.box(-5.061,h,.572,.586,1.984,.838,0xc2c1b7,Skin.panel)
    m.wall(-5.061,h+.176,1.014,.436,1.237,0x9b9c95,Skin.louver)
    m.wall(-5.061,h+1.734,1.015,.426,.129,0x688a94)
    m.wall(4.144,3.466,inner+.021,.546,.557,0x37628a)
    m.wall(4.144,3.791,inner+.029,.374,.023,0xb8d1dd)
    m.wall(4.144,3.638,inner+.029,.227,.018,0xc9dcee)
  })
  doorway(m,law)
  lettering(m,law)
}

/** The centre in the local frame is the entrance node, not the centre of
 * the OSM bounding box. Count the whole bays between the return walls. */
export function frontBlock(m:Model,law:boolean) {
  const w=law?49.312:40.154,d=law?17.206:16.698
  const l=law?-24.482:-22.561,r=law?26.42:22.498
  m.box((l+r)/2,-1.884,-d/2,r-l,eave+1.452,d,pearl,Skin.longSlip,.71,true)
  m.at(0,0,.011,0,()=>bays(m,law?12:10,w,5,true))
  m.at((l+r)/2,0,-d,Math.PI,()=>bays(m,law?12:10,r-l,5))
  for(const s of sides){
    m.at(s>0?r:l,0,-d/2,Math.PI*.5*s,()=>{
      m.wall(0,1.772,.023,d,21.718,pearl,Skin.academic,4,5)
    })
    const edge=s>0?r:l
    if(Math.abs(edge)>w/2+.27){
      const span=Math.abs(edge)-w/2
      m.wall((edge+s*w/2)*.5,1.422,.089,span,eave-2.108,0x8a958e,Skin.curtain,5,22)
      for(let i=1;i<5;i++)m.box((edge+s*w/2)*.5,1.638+4.394*i,.143,span,.667,.231,pearl,Skin.longSlip)
    }
  }
  m.at((r+l)/2,eave,-d/2,0,()=>{
    hippedTiles(m,law?r-l+2.454:44.614,d+(law?3.109:3.547),law?3.977:3.681,tile,edge)
  })
  frameSet(m,law)
}
