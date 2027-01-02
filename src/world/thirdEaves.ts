import { type Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { officeWindow, sash, condenser, drain, parapet } from './campusFittings.ts'
import { entry, floors, highEave, lowEave, westInner, eastInner, flank } from './thirdPlan.ts'

const cream=0xf1ebdc,limestone=0xd7d0c1,stone=0xb9a18d,steel=0x505954
const width=60.8,left=-19.019,right=18.312

/** Base wings first, then the narrower top storey over the middle. Leave
 * the four dark openings behind the central gallery free of infill. */
export function thirdShell(m:Model){
  const x=entry.x,gap=1.227
  const mass=(a:number,b:number,y:number,t:number,z:number,d:number)=>
    m.box((a+b)/2,y,z,b-a,t-y,d,cream,Skin.render,.861,true)
  mass(-width/2,width/2,-.955,lowEave,-4.976,6.645)
  mass(left,right,lowEave-.014,highEave,-4.983,6.632)
  mass(-width/2,x-gap,-.956,lowEave,-.586,2.194)
  mass(x+gap,width/2,-.956,lowEave,-.586,2.194)
  mass(left,x-gap,lowEave-.061,highEave,-.583,2.186)
  mass(x+gap,right,lowEave-.061,highEave,-.583,2.186)
  m.box(0,.03,-3.898,60.826,4.623,8.835,stone,Skin.washed,.784)
  for(const y of floors){
    const floor=y+.383,h=2.654
    m.box(x,y-.078,-.566,2*gap,.461,2.25,0xb8b3a7,Skin.render)
    m.box(x,floor+h,-.577,2*gap,.949,2.17,cream,Skin.render)
    m.wall(x,floor,-1.634,2*gap,h,0x575650,Skin.render,2,3,.658)
    m.wall(x+.827,floor+.564,-1.61,.798,2.022,0x2c3941,Skin.glass,2,3)
    m.detail(()=>{
      m.box(x,floor+h+.104,.537,.306,.129,.057,0x225443)
      m.wall(x,floor+h+.145,.569,.128,.021,0xeee9d3)
      m.box(x+.421,floor+h+.216,.596,.143,.133,.193,0x8f8a78)
      m.box(x+.422,floor+h+.116,.559,.036,.113,.058,0x574e44)
      m.beam([x+.421,floor+h+.085,.682],[x+.478,floor+h+.142,.561],.044,0x5b5d52,7)
    })
  }
}

function porticoEnds(m:Model){
  // A perforated screen closes each return of the top gallery.
  for(const s of sides){
    const x=entry.x+s*15.16
    m.box(x,16.746,.519,3.572,3.806,4.243,cream,Skin.render,.876)
    m.at(entry.x+s*13.355,0,2.212,-s*Math.PI/2,()=>{
      m.wall(0,16.821,.025,3.235,3.594,0x4b4840,Skin.screen,19,9)
      m.box(0,18.55,.044,3.397,.083,.178,cream)
      m.detail(()=>{
        line(24,3.261,u=>m.box(u,16.798,.061,.044,3.636,.116,cream))
        line(11,3.195,v=>line(12,3.124,(u,i)=>{
          m.wall(u,18.56+v+(i%2?.065:-.065),.089,.256,.042,limestone)
        }))
      })
    })
    m.at(x,0,2.656,0,()=>{
      m.wall(0,18.398,.009,3.551,.022,0xb0a692)
      for(const b of sides)m.wall(b*1.301,16.953,.008,.024,3.413,0xb4a794)
    })
  }
}

function returnWindows(m:Model,s:number){
  const west=s<0,lo=west?-30.415:eastInner,hi=west?westInner:30.415
  const w=hi-lo,x=(lo+hi)/2,n=west?5:4,span=w/n
  m.box(x,-.736,(flank+.47)/2,w,lowEave+.671,flank-.47,limestone,Skin.washed,.842,true)
  m.at(x,0,flank+.006,0,()=>{
    m.wall(0,0,.006,w,4.632,stone,Skin.washed,w,4.632,.818)
    m.box(0,4.544,.103,w,.169,.287,0x9f8e77,Skin.washed)
    line(n,w-span,(u,i)=>{
      sash(m,u,1.283,span*.593,2.422,steel,0x434e50,'horizontal',4)
      for(let j=0;j<3;j++){
        const y=floors[j]+.156
        m.at(u,0,.015,0,()=>{
          const a=span*.612
          m.wall(0,y,.011,a+.157,1.283,0xe7d58e,Skin.render)
          officeWindow(m,0,y+1.35,a,2.496,2,0x4a6166,steel,.613)
          m.detail(()=>{
            if(i%3===2)line(14,a-.063,v=>m.wall(v,y+1.352,.133,.022,2.467,steel))
            if(west)line(16,2.387,v=>m.wall(0,y+2.577+v,.147,a,.021,0x7c817e))
          })
        })
      }
    })
    m.detail(()=>{
      line(10,14.771,y=>line(n-1,w-2*span,t=>{
        m.wall(t,8.711+y,.018,span*.338,.021,0x948675)
      }))
      for(const v of [1.216,3.936])m.wall(0,v,.015,w,.024,0x7d7065)
    })
    drain(m,-s*(w*.5-.231),16.212,0xece5d4)
    condenser(m,s*(span-w/2),9.746,2)
  })
  m.at(west?hi+.012:lo-.009,0,3.142,-s*Math.PI/2,()=>{
    for(const v of floors.slice(0,3)){
      sash(m,0,v+1.33,1.38,1.879,steel,0x536674)
      m.wall(0,v+3.271,.009,5.38,.018,0x9d988c)
    }
  })
}

function roof(m:Model,l:number,r:number,h:number,back:number,front:number) {
  const w=r-l,d=front-back
  m.at((l+r)/2,0,(front+back)/2,0,()=>{
    m.box(0,h-.161,0,w,.391,d,limestone,Skin.washed)
    m.box(0,h+.224,0,w+.124,.092,d+.128,0xb8b1a1)
    if(h===highEave){
      const edge=(a:number,b:number,z:number)=>{
        m.box((a+b)/2,h+.282,z,b-a,.563,.176,limestone,Skin.washed)
        m.box((a+b)/2,h+.821,z,b-a+.041,.087,.213,0xb7aa97)
      }
      edge(-w/2,w/2,.109-d/2)
      const x=entry.x-(l+r)/2
      edge(-w/2,x-14.062,d/2-.107)
      edge(x+14.062,w/2,d/2-.107)
      for(const s of sides){
        m.box(s*(w/2-.116),h+.316,0,.175,.547,d-.29,limestone,Skin.washed)
        m.box(s*(w/2-.116),h+.821,0,.208,.087,d-.183,0xb7aa97)
      }
    }else parapet(m,w-.058,d-.064,h+.871,0xe0dbcf,.576)
    m.slab(0,h+.338,0,w-.537,d-.539,0x918c82,Skin.membrane)
  })
}

export function thirdRoof(m:Model){
  porticoEnds(m)
  for(const s of sides)returnWindows(m,s)
  roof(m,-31.175,-12.459,lowEave,-8.891,6.687)
  roof(m,14.736,31.138,lowEave,-8.884,6.696)
  roof(m,-19.616,18.938,highEave,-12.873,2.948)
  // Carry the coping forward over the last corridor without enclosing
  // a strip of parapet between the two parts of the high roof.
  const w=28.287,h=highEave
  m.at(entry.x,0,3.812,0,()=>{
    m.box(0,h-.154,.041,w,.391,1.765,limestone,Skin.washed)
    m.box(0,h+.228,.046,w+.154,.092,1.839,0xb8b1a1)
    m.slab(0,h+.343,-.052,w-.37,1.737,0x918c82,Skin.membrane)
    m.box(0,h+.312,.823,w,.543,.161,0xdad3c4,Skin.washed)
    m.box(0,h+.824,.823,w+.042,.083,.224,0xafa89c)
    for(const s of sides){
      m.box(s*(w/2-.086),h+.311,-.025,.177,.539,1.838,0xddd7ca,Skin.washed)
      m.box(s*(w/2-.086),h+.829,-.038,.236,.081,1.841,0xbab3a9)
    }
  })
  m.slab(entry.x,highEave+.371,-4.141,6.471,15.652,0x696251,Skin.membrane)
  m.box(-24.49,lowEave+.332,-4.64,5.24,1.713,3.7,0xb2ada2,Skin.render)
  m.box(-24.49,lowEave+2.04,-4.64,5.439,.137,3.907,0xd0cfbf,Skin.membrane)
  for(const z of [-4.631,-.128]){
    m.column(27.742,lowEave+.331,z,1.278,1.561,0xb9b9af,17,1.278,Skin.metal)
    m.column(27.742,lowEave+1.85,z,1.307,.268,0xefebd6,17,.572)
  }
  m.detail(()=>{
    for(const x of [-26.433,-21.828,-19.965,-17.212,-14.968])for(const s of sides){
      const z=.997*s+(x< -18?.343:-6.417),y=(x< -19.6?lowEave:highEave)+.349
      m.box(x,y,z,1.21,.971,1.158,0xc9c7b9,Skin.compressor)
      m.column(x,y+.952,z,.468,.066,0x7d786e,9)
    }
  })
}
