import { Model, Skin } from './mesh.ts'
import { technologyName } from './leijunName.ts'
import { tileApron } from './campusEaves.ts'
import { facade, line, sides } from './details.ts'
import { towerTop as eave } from './leijunPlan.ts'

const finish=0xe9e9e5,jamb=0xf1f0ed,top=29.683,rise=3.896,blue=0x199c91

/** Three fine horizontal blades shade each row behind the vertical fins.
 * The return walls of the stair towers stand proud of the glazed top. */
function windowGrid(m:Model,w:number,n:number,lower=0,door=false) {
  const pitch=w/n
  m.box(0,lower-.023,.217,w+.359,top-lower,.54,finish,Skin.panel,.791)
  line(n+1,w,x=>m.box(x,lower+.112,.648,.411,top-lower-.196,.693,jamb,Skin.panel,.871))
  for(let j=0;j<7;j++){
    const y=j?5.824+(j-1)*rise:.383,h=j?3.002:4.385
    if(y<lower)continue
    line(n,w-pitch,x=>{
      m.wall(x,y,.502,pitch-.422,h,0x3f5765,Skin.glass,2,1,.721)
      m.detail(()=>{
        m.wall(x,y+h*.768,.535,pitch-.412,.105,0x262e33)
        m.wall(x,y,.533,.092,h,0x212c34)
      })
    })
    m.box(0,y+h,.596,w,.235,.886,jamb)
    for(let k=0;k<3;k++)m.box(0,y+h-.519*k-.141,.837,w,.124,.478,0xdddcd2)
  }
  if(door){
    m.wall(0,.258,1.015,w,4.894,0x344549,Skin.curtain,18,2,.791)
    line(5,w,x=>m.box(x,.27,1.114,.551,5.131,.271,finish,Skin.panel))
    m.box(0,5.064,2.726,w+.45,.202,3.628,0xacc0b9)
    m.box(0,5.157,4.518,w+.583,.144,.131,0xb8b7a9)
    line(24,w,u=>m.box(u,4.986,2.739,.106,.192,3.653,jamb))
    m.box(0,-.13,2.828,w,.354,3.748,0xb4b2a6,Skin.granite)
    m.label(0,6.407,1.141,15.743,2.647,'雷  军  科  技  楼','#cb973f','transparent')
  }
}

// Keep the two recessed stacks in the same plane as the return of
// the sign wall. Each pair shares the joints above and below its sills.
function shaft(m:Model,t:number) {
  const a=15.141,b=27.407,outer=-.224,depth=.436
  const f=outer-depth/2,x=t*(a+b)/2
  const wall=(u:number,v:number,y:number,h:number)=>
    m.box(t*(u+v)/2,y,f,v-u,h,depth,finish,Skin.panel)
  m.box(x,-.521,outer-depth-.177,b-a,33.056,.345,finish,Skin.panel)
  for(const [l,r] of [[a,18.677],[20.368,22.436],[24.147,b]])
    wall(l,r,-.521,33.056)
  wall(a,b,-.521,1.169)
  for(let j=0;j<8;j++){
    const base=.648+j*rise,h=2.918
    for(const u of [19.522,23.292]){
      m.wall(t*u,base,outer-depth+.013,1.702,h,0x2b3e4c,Skin.glass,2,1,.719)
      m.box(t*u,base-.052,f+.014,1.724,.118,depth+.065,jamb)
      m.box(t*u,base+h-.026,f-.098,1.715,.058,depth-.074,0x9b9c99)
      m.detail(()=>{
        m.box(t*u,base,outer-depth+.045,.066,h,.093,0x16212c)
        m.box(t*u,base+h*.821,outer-depth+.046,1.688,.056,.079,0x1b2834)
        m.box(t*u,base-.335,outer+.017,1.727,.083,.047,0x9e9d95)
        for(const s of sides)m.box(t*u+s*.843,base,outer+.002,.034,h,.036,0xb8b8b4)
      })
    }
    wall(a,b,base+h,j===7?32.535-base-h:rise-h)
  }
  m.detail(()=>{
    for(const u of [16.846,18.663,20.381,22.423,24.161,25.771])
      m.box(t*u,.062,outer+.004,.026,32.461,.018,0x9b9e9f)
    for(let j=0;j<16;j++){
      const y=32.535-(j+1)*2.032
      for(const [l,r] of [[a,18.677],[20.368,22.436],[24.147,b]])
        m.wall(t*(l+r)/2,y,outer+.018,r-l,.025,0x8e9090)
    }
  })
}

function crown(m:Model){
  const w=38.224,d=58.508,run=14.434,h=5.917
  m.box(0,-.583,0,w,.573,d,0xa7a7a2)
  facade(m,w,d,b=>tileApron(m,b,run,h,blue,0xb7bbb0,run,run))
  m.box(0,h-.713,0,w-2*run,.756,d-2*run,0x99acaa,Skin.glass)
  for(const s of sides)m.box(0,h-.276,s*10.84,10.47,.539,7.176,0xd3d0c6,Skin.panel)
  line(7,10.12,x=>m.box(x,h-.035,0,.182,.303,15.99,0xbbc3c1))
  line(8,14.482,z=>m.box(0,h+.016,z,10.863,.249,.16,0xd6d4c6))
  // The short spur of the rooflight faces the courtyard.
  m.box(7.169,h-.991,0,4.541,1.087,7.296,0x839398,Skin.glass)
  line(4,6.965,u=>m.box(7.193,h+.067,u,4.511,.177,.129,0xd2d2c8))
  line(3,3.949,x=>m.box(7.41+x,h+.08,0,.161,.175,7.299,0xc1c6c3))
  // Raised rooflight crossing the building axis.
  line(6,9.654,u=>{
    m.beam([-5.129,h+.201,u],[0,h+.512,u],.058,0x7d898b,5)
    m.beam([5.129,h+.201,u],[0,h+.512,u],.058,0x7d898b,5)
  })
  for(const s of sides){
    m.box(0,h+.262,s*14.364,10.319,.232,.206,0xc1c3bb)
    m.box(-5.086,h+.262,s*10.798,.206,.232,7.292,0xc1c3bb)
    m.box(5.086,h+.262,s*10.798,.206,.232,7.292,0xc1c3bb)
    m.box(1.916,h+.289,s*10.395,3.732,.175,1.292,0x989e9d,Skin.louver)
  }
}

/** A building. Keep the broad eaves, open rooflight and two window bands
 * above the main facade visually distinct at campus scale. */
export function robotTower(m:Model) {
  const w=34.573,d=52.855
  m.at(-48.481,0,.446,0,()=>{
    m.box(0,-.64,0,w-1.444,top+.576,d,finish,Skin.panel,.825)
    m.box(16.962,-.591,0,3.521,14.728,48.982,finish,Skin.panel)
    m.box(0,top-.661,0,w-1.743,eave-top+.327,d-.782,0x24384a)
    facade(m,w-1.678,d-.695,b=>{
      m.wall(0,top-.286,.02,b,eave-top-.113,0x365562,Skin.curtain,Math.round(b/1.531),4,.77)
      m.box(0,33.028,0,b,.184,.341,0x31444e)
    })
    for(const s of sides){
      m.at(0,0,s*d/2,s>0?0:Math.PI,()=>{
        m.at(-3.465,0,0,0,()=>windowGrid(m,26.455,10,s>0?0:12.841))
        // Six narrow columns of cladding wrap the corner, with the
        // centre joint running behind the five gold characters.
        m.box(13.781,-.451,.154,6.563,32.986,1.66,finish,Skin.panel,.86)
        m.box(10.118,-.136,.126,.816,29.857,1.159,finish,Skin.panel)
        m.wall(13.781,-.053,.998,6.562,32.587,finish,Skin.panel,6,16)
        m.at(13.781,0,1.009,0,()=>technologyName(m))
      })
      m.at(s*w/2,0,0,s*Math.PI/2,()=>{
        for(const t of sides)shaft(m,t)
        for(const t of sides)m.box(t*13.401,-.57,-.693,4.268,30.256,.743,finish,Skin.panel)
        m.at(0,0,-.674,0,()=>windowGrid(m,24.407,9,s>0?14.043:0,s<0))
      })
    }
    m.at(0,eave,0,0,()=>crown(m))
  })
  // The lower return looks onto the service road. Behind it is an
  // independent shallow canopy over the access lane.
  m.box(-45.631,-.42,-28.193,32.126,13.291,3.143,0x415359,Skin.curtain)
  m.box(-59.653,5.011,-31.711,21.065,.321,8.176,0xb7bbb5,Skin.panel)
  for(const x of [-69.97,-62.17,-49.442])m.box(x,-.352,-35.376,.417,5.49,.421,0xbfbfb7)
  for(let i=0;i<15;i++)m.box(-45.631,.945+i*.815,-29.954,32.284,.182,.68,0xc6c6b9)
}
