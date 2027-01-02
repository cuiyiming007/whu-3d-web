import type { Context } from './collegeParts.ts'
import { Model, Skin } from './mesh.ts'
import { facade, sides, line } from './details.ts'
import { type V2 } from './math.ts'
import { simTile, greyBrick, paleTrim, simPortal, simLintel } from './informationDoors.ts'
import { simDepth as depth, simWidth as width, simEast, simWing, simLab, simWest, porchHeight } from './informationPlan.ts'
import { informationNorth, northGable } from './informationNorth.ts'
import { tiledRim } from './tiledRim.ts'
import { tileApron } from './campusEaves.ts'
import { officeWindow, condenser, coolingUnits } from './campusFittings.ts'

const sub=0xa49f98, glass=0x46585f, edge=0xd8d3c8
const bay=4.513, sideBay=4.521, sill=[.848,5.536,9.993,14.192,18.048]
const p=bay*2, q=p+3*sideBay, end=width*.5
const lowEave=16.924, highEave=21.061

function header(m:Model,centre:boolean,w:number) {
  const h=lowEave+(centre?.144:0),z=centre?2.037:1.418
  m.box(0,h-.821,z*.392,w,.591,z*.883,0xbcb9b0,Skin.smallSlip)
  m.box(0,h-.367,z*.459,w+.123,.367,z*.965,paleTrim,Skin.render,.82)
  m.at(0,h,z,0,()=>tileApron(m,w+.234,1.151,.786,simTile,paleTrim))
}

function pilaster(m:Model,u:number,mid:boolean){
  m.box(u,0,.198,.976,13.221,.455,greyBrick,Skin.smallSlip)
  m.box(u,13.09,.224,1.183,.866,.502,0xc1bdb4,Skin.smallSlip)
  for(const y of [13.084,13.857])m.box(u,y,.267,1.237,.086,.621,paleTrim)
  if(mid)m.detail(()=>{
    for(const s of sides)m.tri([u,13.298,.495],[u+s*.148,13.507,.495],[u,13.693,.495],0x918c86)
  })
  m.box(u,13.914,.166,.738,2.43,.366,edge,Skin.smallSlip)
  m.box(u,17.186,.236,.746,3.897,.541,greyBrick,Skin.smallSlip)
  m.box(u,17.261,.491,.095,3.731,.128,paleTrim)
}

function mainFront(m:Model,east:boolean) {
  for(const y of [.437,3.742,8.494,13.058,13.857]){
    const d=y===3.742?.231:.127
    m.box(0,y,.103,2*q,d,.311,paleTrim)
  }
  for(const s of sides){
    const a=(end+q)*.5
    m.box(a*s,-.443,.134,end-q,15.43,.333,greyBrick,Skin.smallSlip)
    m.box(a*s,14.891,.192,end-q+.132,.152,.476,paleTrim)
    officeWindow(m,a*s,15.171,2.674,.831,2,glass)
    for(const y of [-1.643,2.729,7.324,11.609]){
      if(y<0&&!east)continue
      m.at(0,0,.319,0,()=>officeWindow(m,(a-.217)*s,y,2.126,.842,2,glass))
    }
    m.at((end+10.135)*.5*s,0,0,0,()=>header(m,false,end-10.029))
    for(let i=0;i<3;i++){
      const x=(p+(i+.5)*sideBay)*s
      if(i<2)pilaster(m,(p+(i+1)*sideBay)*s,true)
      for(let j=0;j<4;j++){
        const y=sill[j]
        officeWindow(m,x,y,sideBay-1.091,j===3?1.923:j===0?2.846:2.412,4,glass,j===0?edge:0x394041)
        if(j===0){
          m.box(x,2.766,.155,sideBay-.843,.153,.288,paleTrim)
          m.box(x,.742,.114,.145,2.791,.218,paleTrim)
          m.detail(()=>line(23,sideBay-1.23,u=>m.wall(x+u,.804,.151,.023,1.976,0x4a4841)))
        }else if(j<3){
          m.box(x,y+1.724,.163,sideBay-.803,.143,.354,paleTrim)
          m.box(x,y-.121,.189,sideBay-1.016,.129,.379,paleTrim)
          // A pair of pale courses frames the compressor shelf.
          m.box(x,y-1.056,.221,sideBay-.865,.126,.379,paleTrim)
          if((j+i)%3!==1)condenser(m,x+s*(i===0?.839:-1.017),y-.948)
          if(j===2&&(i!==0||s>0))condenser(m,x-.619,13.174)
        }
      }
    }
    line(4,15.221,u=>{
      const x=s*(u+18.479)
      officeWindow(m,x,17.928,3.393,2.516,4,glass)
      m.box(x+1.874*s,17.688,.151,.479,3.153,.443,greyBrick,Skin.smallSlip)
    })
  }
  m.box(0,simLintel-.016,.32,20.213,highEave-simLintel+.014,.817,greyBrick,Skin.smallSlip)
  for(const y of [simLintel+.024,sill[4]])m.at(0,y,.763,0,()=>{
    line(4,3*bay,u=>{
      officeWindow(m,u,0,bay-.891,y<15?1.565:2.418,4,glass)
      if(y<15)m.box(u,1.019,.287,bay-.522,.167,.568,paleTrim)
    })
    line(5,4*bay,(u,i)=>{
      m.box(u,-.292,.111,i%2?.679:.89,y<15?2.053:3.117,.29,edge,Skin.smallSlip)
      if(i%2)m.box(u,-.253,.294,.107,y<15?2.014:3.019,.108,paleTrim)
    })
  })
  header(m,true,20.397)
  simPortal(m,east)
}

function ends(m:Model,north:boolean) {
  if(north)return northGable(m,lowEave)
  for(const y of [.354,4.378,8.947])m.box(0,y,.095,depth+.124,.157,.255,edge)
  for(const y of [.943,5.276,9.807])line(5,15.017,x=>{
    m.box(x,y-.768,.041,2.576,4.064,.126,0xbcb7b0,Skin.smallSlip)
    m.at(x,0,.114,0,()=>officeWindow(m,0,y,2.227,2.332,3,glass,edge))
    m.box(x,y+1.726,.209,2.392,.133,.228,paleTrim)
    for(const s of sides)m.wall(x+.382*s,y,.216,.114,2.379,paleTrim)
  })
  m.at(0,13.641,1.172,0,()=>tileApron(m,depth+1.92,1.139,1.017,simTile,edge))
  for(const y of [14.478,18.028])line(4,11.692,x=>officeWindow(m,x,y,3.024,2.241,4,glass))
  m.at(0,lowEave,1.022,0,()=>tileApron(m,depth+1.916,1.087,.641,simTile,edge))
}

function head(m:Model){
  const w=end,d=depth/2
  m.box(0,-5.369,0,width,highEave+5.27,depth,greyBrick,Skin.smallSlip)
  m.box(0,-5.214,0,width+.042,5.155,depth+.04,sub,Skin.granite)
  facade(m,width,depth,(_,i)=>i%2?ends(m,i===1):mainFront(m,i===0))
  const lip=10.155,plan:V2[]=[[-w,d],[-lip,d],[-lip,d+.735],[lip,d+.735],[lip,d],[w,d],
    [w,-d],[lip,-d],[lip,-d-.735],[-lip,-d-.735],[-lip,-d],[-w,-d]]
  tiledRim(m,plan,highEave,.796,1.055,0,simTile,paleTrim,0xaba99d,true)
  m.at(5.891,highEave+.046,-1.319,0,()=>coolingUnits(m,4))
  m.box(-14.363,highEave,-.851,4.613,1.448,5.384,edge,Skin.smallSlip)
  m.box(-14.363,highEave+1.412,-.851,4.919,.155,5.668,sub)
}

function returnFace(m:Model,n:number,length:number,main=false) {
  const a=length/n
  for(let j=0;j<4;j++) {
    const y=[.803,4.995,9.193,13.659][j]
    if(j||!main)m.box(0,y-.253,.098,length,.119,.293,edge)
    if(j<2)m.box(0,y+2.967,.134,length,.137,.372,paleTrim)
    line(n,length-a,(x,i)=>{
      if(!j&&main&&i===3){
        m.wall(x,.471,.101,a-.233,2.897,glass,Skin.glass,4,2)
        m.box(x,.508,.108,3.816,2.498,.124,0x67665c,Skin.panel)
        m.wall(x,.548,.191,3.633,2.355,0x354248,Skin.glass,4,1)
        for(const q of sides){
          m.wall(x+q*1.703,.119,.134,.181,3.586,edge)
          m.wall(x+q*.899,.565,.229,.054,2.349,edge)
          m.beam([x+q*.139,1.136,.283],[x+q*.139,1.887,.283],.024,paleTrim)
          m.box(x+q*simLab.pier,0,simLab.pierDepth,.347,3.489,.405,0xb6b3ab,Skin.smallSlip)
        }
        m.wall(x,.531,.231,.048,2.374,edge)
        m.box(x,3.383,.493,8.183,.269,1.447,paleTrim)
        m.box(x,3.527,1.18,8.199,.879,.159,0xdad8d0,Skin.panel)
        m.label(x,3.941,1.278,4.894,.679,'实验教学中心','#966e3e','transparent')
      }else {
        const h=j===3?2.296:2.499
        officeWindow(m,x,y,a-.933,h,4,glass)
        if(j===2)m.box(x,y+1.863,.147,a-.635,.133,.28,paleTrim)
      }
      if(j===2&&main&&i%2===1)for(const s of sides)condenser(m,x+.548*s,8.126)
      if(i!==n-1)m.box(x+a*.5,y-.117,.036,.646,3.093,.092,greyBrick,Skin.smallSlip)
    })
  }
  m.box(0,7.866,.233,length+.134,.229,.549,paleTrim)
  m.at(0,12.968,1.195,0,()=>tileApron(m,length+.611,1.135,.862,simTile,edge))
}

// At the end of the court the head of the three-bay staircase drops a
// storey below the long wing. Only the centre window occupies two lights.
function courtEnd(m:Model){
  const w=10.51,d=4.247,h=12.638
  m.box(0,-.632,0,w,h+.615,d,greyBrick,Skin.smallSlip)
  tiledRim(m,[[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]],h,.716,1.018,0,
    simTile,paleTrim,0xb0ab9d,true)
  m.at(0,0,-d/2,Math.PI,()=>{
    for(const a of [4.642,8.697])for(const u of [-3.071,0,3.071])
      officeWindow(m,u,a,u?1.039:1.971,2.285,u?1:2,glass)
    for(const u of [-3.071,3.071])officeWindow(m,u,.826,1.039,2.183,1,glass)
    condenser(m,0,7.801)
    m.at(0,3.766,.986,0,()=>tileApron(m,w+.437,.827,.624,simTile,paleTrim))
  })
  m.at(w/2,0,0,Math.PI/2,()=>{
    for(const a of [1.264,5.239,9.484])officeWindow(m,0,a,1.779,.792,2,glass)
    m.at(0,3.766,.972,0,()=>tileApron(m,d+.423,.817,.622,simTile,paleTrim))
  })
}

function wing(m:Model){
  const x=simEast.x,left=21.58,back=21.846,r=37.92,y=17.054
  m.box((x+left)/2,-.62,(simWing+back)*.5,left-x,y+.575,back-simWing,greyBrick,Skin.smallSlip)
  m.box((r+left)/2,-.62,12.125,r-left,y+.575,36.33,greyBrick,Skin.smallSlip)
  m.at(32.65,0,-8.138,0,()=>courtEnd(m))
  m.box(26.351,-.62,31.31,11.301,y+.575,2.663,greyBrick,Skin.smallSlip)
  m.at((x+left)/2,0,simWing,Math.PI,()=>returnFace(m,8,left-x,true))
  m.at((x+left)/2,0,back,0,()=>returnFace(m,8,left-x))
  m.at(left,0,.091,-Math.PI*.5,()=>returnFace(m,3,12.26))
  m.at(r,0,12.124,Math.PI*.5,()=>returnFace(m,9,36.304))
  m.at(32.65,0,-6.044,Math.PI,()=>{
    line(3,7.239,x=>officeWindow(m,x,13.742,2.837,2.171,3,glass))
  })
  m.at(26.351,0,32.657,0,()=>returnFace(m,3,11.301))
  tiledRim(m,[[x,back],[left,back],[left,30.271],[20.71,30.271],[20.71,32.657],
    [31.922,32.657],[31.922,30.271],[r,30.271],[r,-6.033],
    [left,-6.033],[left,simWing],[x,simWing]],y,1.017,.79,0,simTile,
    paleTrim,0xb6b3a8,true)
  m.at(27.971,y+.05,6.341,Math.PI/2,()=>coolingUnits(m,3))
}

export function information({m}:Context){
  m.at((simEast.x+simWest.x)*.5,porchHeight,simEast.z,Math.PI/2,()=>head(m))
  m.at(simEast.x,porchHeight,simEast.z,simEast.yaw,()=>informationNorth(m))
  wing(m)
}
