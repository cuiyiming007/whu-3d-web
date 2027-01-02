import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { greyBrick, paleTrim, simTile } from './informationDoors.ts'
import { simNorth, northPlan, simDepth } from './informationPlan.ts'
import { simRoofName } from './informationName.ts'
import { coolingUnits, officeWindow } from './campusFittings.ts'
import { tiledRim } from './tiledRim.ts'
import { tileApron } from './campusEaves.ts'

const glass=0x41545b,ink=0x36393a,metal=0x665d54

// Above the seam with the lower wing: six small vents, three vertical
// window axes, and a row of five broad openings under the upper skirt.
export function northGable(m:Model,low:number){
  const w=simDepth
  m.box(0,low-.392,.448,w+.147,.397,1.036,paleTrim)
  m.at(0,low,1.263,0,()=>tileApron(m,w+1.896,.839,.808,simTile,paleTrim))
  m.box(0,9.132,.012,w,low-9.476,.068,0xc7c3bc,Skin.smallSlip)
  for(const u of [-7.525,-5.924])for(const y of [10.467,11.94,13.416]){
    m.wall(u,y,.062,.332,.631,ink,Skin.grille,3,7)
    m.detail(()=>m.box(u,y-.044,.074,.369,.051,.145,paleTrim))
  }
  m.box(-6.994,14.933,.201,4.715,.158,.418,paleTrim)
  m.at(0,0,.068,0,()=>{
    for(const y of [10.39,14.302])line(3,7.032,u=>{
      const x=u-.769
      officeWindow(m,x,y,1.364,y<13?2.278:1.929,1,glass,ink,.622)
    })
    line(5,14.646,x=>{
      officeWindow(m,x,17.937,2.643,2.309,3,glass,ink,.736)
      for(const s of sides)m.box(x+s*1.458,17.732,.064,.259,2.897,.248,0xd5cfc2,Skin.smallSlip)
    })
  })
  m.detail(()=>{
    for(const s of sides){
      m.column(8.396*s,9.396,.139,.066,7.278,0x948e85,7)
      for(let i=0;i<5;i++)m.box(8.396*s,9.747+1.531*i,.131,.209,.047,.267,metal)
    }
  })
}

// The pale dividers are outside the dark window frames. A horizontal
// sunshade parts the three small transoms from the longer panes below.
function annexFace(m:Model,w:number,n:number){
  const pitch=w/n,width=n===5?2.541:2.935
  for(let j=0;j<3;j++){
    const y=6.063-j*4.106
    m.box(0,y-1.178,.067,w+.149,.195,.287,paleTrim)
    line(n,w-pitch,x=>{
      m.box(x,y-.624,.044,width+.31,3.184,.098,0xb0b1ab,Skin.smallSlip)
      m.at(0,0,.113,0,()=>officeWindow(m,x,y,width,2.31,3,glass,ink,.748))
      m.box(x,y+1.724,.251,width+.232,.136,.353,paleTrim)
      m.box(x,y-.127,.159,width+.158,.13,.285,paleTrim)
      for(const s of sides)m.box(x+width*s/6,y-.023,.209,.114,2.35,.143,paleTrim)
    })
  }
}

function lettering(m:Model){
  for(const y of [.678,1.534])m.box(0,y,-.086,15.93,.071,.092,metal)
  line(10,14.508,(x,i)=>{
    m.box(x,-.042,-.122,.063,1.828,.092,metal)
    if(i%2===1)m.beam([x,1.509,-.169],[x,-.048,-1.363],.038,metal,5)
  })
  simRoofName(m)
}

export function informationNorth(m:Model){
  const {left,right,back,front,eave,tile}=simNorth
  const x=(left+right)/2,z=(front+back)/2,w=right-left,d=front-back
  m.box(x,-7.819,z,w,eave+7.724,d,greyBrick,Skin.smallSlip)
  m.box(x,-7.932,z,w+.041,4.447,d+.044,0x938f88,Skin.granite)
  m.at(right,0,z,Math.PI/2,()=>annexFace(m,d,5))
  m.at(x,0,front,0,()=>annexFace(m,w,2))
  m.at(x,0,back,Math.PI,()=>annexFace(m,w,2))
  tiledRim(m,northPlan,eave,.823,tile,0,simTile,paleTrim,0xaba89d,true)
  // Shallow raised walk inside the parapet, behind the supporting frame.
  m.box(right-1.656,eave+.035,z,2.486,tile-.039,16.564,0x9c968c,Skin.panel)
  m.at(right-.587,eave+tile,z,Math.PI/2,()=>lettering(m))
  m.at(right-3.61,eave+.118,z+2.027,Math.PI/2,()=>coolingUnits(m,4,1.231))
}
