import { Model, Skin } from './mesh.ts'
import { specimenCharacter } from './specimenLettering.ts'
import { specimenWash } from './specimenWash.ts'
import { specimenSteps } from './specimenSteps.ts'
import { specimenLevel } from './specimenPlan.ts'
import { line, sides } from './details.ts'
import { type Context } from './collegeParts.ts'
import { visitor } from './grounds.ts'
import { panel } from './stoneRelief.ts'
import { shade, type V2 } from './math.ts'
import { specimenEnd, specimenRoof, specimenSize, specimenTrim } from './specimenEnd.ts'

export { banshan } from './banshan.ts'

const render=0xc0b29d,pier=0xcfc1ab, concrete=0xb5aa99,fold=0x978978
const iron=0x384549,glass=0x4a6570, edge=0xe0d6be,metal=0x767875
const {left,right,north,south,sills,eave:top,door:doorX,span:pitch,deck}=specimenSize

function windowPane(m:Model,y:number,w:number,ac:boolean,middle=false){
  m.wall(0,y-.088,.018,w+.12,2.929,fold)
  m.wall(0,y,.046,w,2.817,iron)
  m.wall(0,y+.083,.072,w-.133,2.642,glass,Skin.glass,3,1,.85)
  for(const t of [.523,2.297])m.box(0,y+t,.086,w,.079,.063,iron)
  m.detail(()=>{
    for(const s of sides){
      m.box(w*.163*s,y,.104,.06,2.811,.086,iron)
      m.wall(w*.163*s-.019,y+.061,.151,.012,2.697,0x6b757b)
      m.wall(w*.321*s,y+.134,.086,.49,.036,0x879190)
    }
    m.box(0,y-.128,.136,w+.134,.136,.289,concrete,Skin.render)
  })
  if(ac)windowCage(m,y,middle,y>16)
}

/** The third-storey centre cage has an angular strap across its crown.
 * Above it, several open gaps expose the fan. The return blades diminish
 * into the shadow between the front uprights and the wall. */
function windowCage(m:Model,y:number,middle:boolean,upper:boolean){
  const exposed=upper&&middle,lip=0xb2afb3
  m.at(0,y-1.447,0,0,()=>{
    m.box(0,.124,.342,1.209,.927,.544,0x66626a)
    m.wall(0,.151,.62,1.148,.854,exposed?0xddd8ce:0x645f5b,Skin.compressor,1,1)
    for(const s of sides)m.box(.668*s,.017,.815,.068,1.249,.085,0x94979b)
    m.box(0,0,.424,1.409,.056,.871,0x625f61)
    m.box(0,1.225,.424,1.409,.058,.871,0x99959a)
    m.detail(()=>{
      line(17,1.099,(t,i)=>{
        const a=t+.638,b=a+.058
        if(!exposed||i<4||i===6||i===9||i===13||i===15){
          // A short vertical hem catches light along the lower fold.
          const u=.637,v=upper?.843:.854
          m.quad([-u,a-.022,v],[u,a-.022,v],[u,a,v],[-u,a,v],0x847e86)
          m.quad([-u,a,v],[u,a,v],[u,b,v-.02],[-u,b,v-.02],lip)
        }
        for(const s of sides)m.at(.653*s,0,.427,s*Math.PI/2,()=>m.wall(0,a,.017,.741,.046,0x908e91))
      })
      for(const s of sides){
        m.box(.68*s,.056,.084,.041,1.183,.057,metal)
        m.beam([.517*s,-.31,0],[.517*s,0,.67],.031,0x524f4e,4)
        m.box(.517*s,-.048,.383,.056,.055,.737,0x4b4646)
        m.box(s*.665,.062,.796,.022,1.152,.018,0xd0cacf)
        if(middle&&!upper)m.beam([.68*s,1.255,.859],[0,1.378,.834],.017,0x363537,4)
      }
    })
  })
}

function inset(m:Model,x:number,y:number,z:number,w:number,h:number){
  m.wall(x,y,z,w,h,fold)
  m.wall(x,y+.062,z+.011,w-.083,h-.09,pier,Skin.render)
  m.wall(x,y+.087,z+.017,w-.123,h-.134,shade(pier,.937),Skin.render)
}

/** Four pierced fields. The little inward-facing hooks hang clear of
 * the lower bar, with narrow slits between the upper pairs. */
function keyPanel(m:Model,w:number){
  m.box(0,.406,0,.093*w,.548,.145,0xd6c9b4,Skin.render)
  const curls:V2[][]=[
    [[.032,.958],[.206,.958],[.206,.22],[.078,.22],[.078,.637],[.119,.637],
      [.119,.432],[.163,.432],[.163,.812],[.032,.812]],
    [[.248,.955],[.457,.955],[.457,.013],[.413,.013],[.413,.808],[.29,.808],
      [.29,.436],[.335,.436],[.335,.64],[.377,.64],[.377,.221],[.248,.221]],
    [[.027,0],[.117,0],[.117,.159],[.027,.159]],
  ]
  for(const s of sides)for(const loop of curls){
    panel(m,loop.map(([x,y])=>[x*w*s,.407+y*.547]),-.068,.068,0xd3c7b4,0xa89984,
      undefined,Skin.render,true)
  }
}

function stonePost(m:Model,u:number,center:boolean){
  const c=0xd2c4b0
  m.box(u,.012,0,.323,1.132,.332,c,Skin.render,.856)
  m.detail(()=>{
    for(const y of [.281,.843]){
      // A shallow square recess appears above and below the openwork.
      for(const s of sides)m.at(u,0,.168*s,s<0?Math.PI:0,()=>{
        m.wall(0,y,0,.145,.151,0x776859)
        m.wall(0,y+.004,.004,.131,.125,0xbaaa96,Skin.render)
        m.wall(0,y-.014,.005,.146,.015,edge)
      })
    }
    m.box(u,1.137,0,.298,.029,.301,c)
    if(center){
      m.box(u,1.155,0,.198,.098,.219,0xb7aa94)
      m.box(u,1.243,0,.269,.066,.289,edge)
      m.box(u,1.308,0,.194,.027,.221,c)
      m.box(u,1.334,0,.145,.045,.166,edge)
    }else{
      m.column(u,1.158,0,.108,.279,c,12,.084)
      for(let j=0;j<3;j++){
        const y=1.181+j*.088
        m.column(u,y,0,.101,.034,0xad9d85,12,.117)
        m.column(u,y+.034,0,.117,.044,edge,12,.089)
      }
      m.column(u,1.428,0,.101,.034,edge,12,.078)
    }
  })
}

function balustrade(m:Model,length:number,n:number,side=0){
  const w=length/n
  m.box(0,.013,0,length,.324,.281,0xc9bda9,Skin.render,.83)
  m.box(0,.319,0,length,.097,.3,pier)
  m.box(0,.936,0,length,.096,.302,pier)
  if(n===4)line(5,length,(u,i)=>stonePost(m,u,i===2))
  else stonePost(m,side*length/2,false)
  line(n,length-w,u=>m.at(u,0,0,0,()=>keyPanel(m,w-.269)))
}

// Two different pairs of notice plates. Only copy the names on the right,
// where the characters can be made out in the current view of the entrance.
function plates(m:Model,s:number){
  for(const j of [0,1]){
    const y=2.974+.695*j,x=s*4.213
    m.box(x,y-.298,1.881,.804,.596,.071,0xcdba8a,Skin.metal)
    if(s>0)m.label(x,y+.048,1.927,.748,.265,j?'武汉大学\n中国边界与海洋研究院':'武汉大学\n国际问题研究院',
      '#352f27','transparent')
    m.detail(()=>{
      if(s>0){
        m.ellipsoid(x-.292,y+.159,1.929,.044,.044,.008,0x58503c,10,4)
        m.wall(x,y-.094,1.93,.592,.012,0x897c62)
      }else if(j){
        for(let k=-6;k<=6;k++){
          const t=k/6
          m.wall(x+t*.27,y+.149-t*t*.114,1.923,.026,.045,0x544838)
        }
        for(const dy of [-.031,-.142])m.wall(x,y+dy,1.926,.312,.026,0x81725a)
      }else{
        m.ellipsoid(x-.128,y+.172,1.929,.063,.063,.008,0x605844,10,4)
        m.wall(x+.097,y+.11,1.928,.131,.128,0x407675)
        for(const dy of [.01,-.078,-.164,-.203])m.wall(x,y+dy,1.928,dy===.01?.595:.411,dy===.01?.044:.02,0x79694f)
      }
    })
  }
}

function door(m:Model,u:number,i:number){
  const level=specimenLevel,c=0x282f39,gold=0xe4d9ba
  m.box(u,level,.278,1.958,3.077,.763,c,Skin.metal)
  for(const s of sides){
    const x=u+s*.461
    m.wall(x,level+.108,.672,.802,2.097,0x223332,Skin.glass,1,1)
    m.detail(()=>{
      for(const t of sides)m.wall(x+t*.166,level+.111,.688,.015,2.095,gold)
      for(const h of [.481,1.024,1.358,1.889])m.wall(x,level+h,.689,h>.5&&h<1.5?.79:.34,.014,gold)
      m.wall(x-s*.22,level+1.251,.695,.107,.118,0x365577)
      m.wall(x-s*.22,level+1.275,.699,.036,.072,0xf2f2e5)
      m.box(u+s*.047,level+.111,.691,.059,2.119,.072,0x212835,Skin.metal)
    })
  }
  m.wall(u,level+2.356,.673,1.79,.605,0x334643,Skin.glass,1,1)
  m.detail(()=>{
    m.ellipsoid(u,level+1.023,.733,.028,.028,.017,edge,8,4)
    for(const x of [-.706,-.127,0,.127,.706])m.wall(u+x,level+2.36,.687,.014,.599,gold)
  })
  m.box(u,level+3.012,.393,1.913,1.429,.767,render,Skin.render)
  m.box(u,4.198,.806,1.718,1.044,.112,0xb7aa97,Skin.render)
  inset(m,u,4.364,.867,1.198,.551)
  m.label(u,4.637,.892,.647,.358,'邊海院'[i],'#241e19','transparent',undefined,
    ctx=>specimenCharacter(ctx,i))
}

function portico(m:Model){
  specimenSteps(m)
  const level=specimenLevel,soffit=5.299,depth=3.712
  for(const s of sides){
    m.box(s*4.213,level,.872,1.102,soffit-level,1.993,render,Skin.render,.824)
    // Three courses step out over the square end supports.
    for(const [i,z] of [2.316,2.88,3.523].entries()){
      m.box(s*4.213,4.692+i*.203,(z+1.672)*.5,.805+.081*i,.211,z-1.672,concrete,Skin.render)
    }
    plates(m,s)
    m.box(s*pitch*.5,level,.649,.974,soffit-level,1.553,render,Skin.render,.876)
    inset(m,s*pitch*.5,level+.556,1.43,.681,3.128)
  }
  line(3,pitch*2,(u,i)=>door(m,u,i))
  m.box(0,soffit,depth*.5,9.818,deck-.181-soffit,depth,0xd1d0ca,Skin.lime)
  m.box(0,deck-.183,depth*.5,9.893,.183,depth+.112,edge)
  m.detail(()=>{
    line(9,8.841,x=>m.wall(x,5.358,depth+.006,.012,.991,0xb5ae9f))
    for(const y of [5.398,6.146])m.box(0,y,depth-.006,9.859,.068,.142,0xe0dace)
    // Panel joints and inset square lights on the underside of the canopy.
    line(11,8.761,x=>m.slab(x,soffit-.002,2.167,.014,3.064,0xa49e94))
    for(const z of [1.506,2.543])m.slab(0,soffit-.002,z,9.616,.014,0xa49e94)
    line(3,pitch*2,x=>{
      m.box(x,soffit-.027,2.089,.668,.028,.641,0x9c9787)
      m.box(x,soffit-.034,2.089,.628,.013,.6,0xe9e8dc)
    })
    m.column(-3.302,5.161,2.375,.036,.149,concrete,7)
    m.ellipsoid(-3.302,5.093,2.375,.121,.159,.134,edge,10,6)
    m.ellipsoid(-3.301,5.076,2.49,.048,.049,.039,iron,8,4)
  })
  const x=4.639,z=depth-.179
  m.at(0,deck-.026,z,0,()=>balustrade(m,x*2,4))
  for(const s of sides)m.at(s*x,deck-.025,(z+.632)*.5,s*Math.PI/2,()=>balustrade(m,z-.632,1,s))
}

/** Six bays, three closer bays over the entrance, then another six.
 * Use the early photo for spacing and the renovated facade for finishes. */
export function specimen({m}:Context){
  const c=(left+right)*.5,w=right-left
  const last=doorX+pitch*1.5,first=doorX-pitch*1.5
  m.box(c,-2,(south+north)*.5,w,top+2,south-north,render,Skin.render,.77,true)
  m.box(c,-2.056,2.914,w+.218,2.986,13.5,fold,Skin.ashlar,.703,true)
  // The stair tower cuts into the north slope. Its plain west wall can
  // be seen beyond the wing of the former Science building.
  const cap=top+5.638
  m.box(1.467,-2.142,-7.817,8.534,cap+1.986,8.352,render,Skin.render)
  m.at(-2.8,0,-7.817,-Math.PI/2,()=>specimenWash(m,8.352,cap-.402,0,0,true))
  m.box(1.467,cap-.511,-7.817,8.729,.338,8.596,pier,Skin.washed)
  m.box(1.467,cap-.207,-7.817,9.017,.118,8.951,concrete)
  m.box(1.467,cap-.101,-7.817,9.207,.093,9.142,0xddd2bd,Skin.granite)
  m.slab(1.467,cap+.008,-7.817,8.537,8.324,0x7a7067,Skin.membrane)
  for(const s of sides){
    m.box(1.467+s*4.136,cap,-7.817,.174,.24,8.382,pier)
    m.box(1.467,cap,-7.817+s*4.1,8.413,.24,.182,pier)
  }
  m.at(1.467,0,-12.006,Math.PI,()=>{
    for(const s of sides){
      m.at(1.68*s,0,0,0,()=>{
        for(const y of sills)windowPane(m,y-.351,1.768,false)
      })
    }
  })
  for(const [l,r,n] of [[left,first,6],[first,last,3],[last,right,6]]){
    const bay=(r-l)/n,mid=n===3
    m.at((l+r)/2,0,south+.017,0,()=>{
      line(n,r-l-bay,x=>m.at(x,0,0,0,()=>{
        for(const [k,y] of sills.entries())if(k||!mid)windowPane(m,y,mid?1.894:1.965,k>=2,mid&&Math.abs(x)<.1)
      }))
      line(n+1,r-l,(x,i)=>{
        if(i===0&&l!==left)return
        const major=i===0||i===n,lower=mid||r===first&&i===n?deck:.276
        const a=major?.872:mid?.925:1.326
        const end=(l===left&&i===0)||(r===right&&i===n)
        const u=end?x+(i?-.226:.226):x
        m.box(u,lower,major?.281:.187,end?.447:a,top-lower,major?1.01:.736,pier,Skin.render,.95)
        if(!major)m.detail(()=>{
          for(const [k,y] of sills.entries()){
            if(!k&&mid)continue
            inset(m,x,y-.341,.57,a-.273,k===3?3.368:3.815)
          }
        })
      })
      for(const y of [6.484,10.913,15.527,20.221]){
        if(y<7&&mid)continue
        m.box(0,y-.164,.293,r-l,.167,.529,concrete,Skin.render)
        m.box(0,y-.034,.303,r-l,.043,.562,pier)
      }
      line(n,r-l-bay,x=>{
        for(const [k,y] of sills.entries()){
          if(mid&&!k)continue
          const w=bay-(mid?.919:1.294)
          m.box(x,y+2.824,.23,w,.289,.622,pier,Skin.render,.79)
          for(const s of sides)m.box(x+s*(w/2-.046),y-.213,.101,.121,3.048,.306,fold,Skin.render)
        }
      })
      if(!mid)specimenTrim(m,0,.576,r-l-.647)
    })
    if(!mid)m.at((l+r)/2,0,north-.017,Math.PI,()=>{
      line(n,r-l-bay,x=>m.at(x,0,0,0,()=>{
        for(const y of sills)windowPane(m,y,1.985,false)
      }))
      specimenTrim(m,0,.108,r-l-.118)
    })
  }
  for(const s of sides)specimenEnd(m,s)
  specimenRoof(m)
  m.at(doorX,0,9.65,0,()=>portico(m))
  visitor(m,-6.635,.093,15.241,2.4,0x875140)
}
