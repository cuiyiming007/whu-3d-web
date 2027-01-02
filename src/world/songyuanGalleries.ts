import { Model, Skin } from './mesh.ts'
import type { V3 } from './math.ts'
import { hedge,line,sides } from './details.ts'
import { bicycle } from './grounds.ts'
import { deck5,pitch5,ground5,side5,span5,westSteps,westTread,porch5,
  aisle5,road5,tread5,steps5,door5,pier5,end5,bridge5 } from './songyuanFivePlan.ts'

const cream=0xe3d9c7,trim=0xefe7da,edge=0xc7baa8,rail=0xa59886,metal=0x625952
const half=bridge5,high=deck5+3*pitch5

// At No. 6 the panel floats between two lines of cut-outs. The
// splayed ends are small triangular webs either side of each post.
function openwork(m:Model,w:number,y:number){
  const count=Math.round(w/1.033)
  m.box(0,y+.143,-.115,w,.501,.187,cream,Skin.washed)
  m.box(0,y+.875,-.116,w,.096,.229,trim)
  m.box(0,y+.85,-.116,w,.028,.217,rail)
  line(count+1,w,x=>{
    m.box(x,y,-.116,.147,.866,.145,trim)
    m.detail(()=>{
      for(const s of sides){
        const u=x+s*.064,t=u+.129*s
        if(Math.abs(t)>w/2)continue
        for(const [a,b] of [[.121,.052],[.654,.722],[.849,.785]]){
          const p:V3=[u,y+a,-.05],q:V3=[t,y+a,-.05]
          const r:V3=[u,y+b,-.05]
          if(s*(b-a)>0)m.tri(p,q,r,edge)
          else m.tri(q,p,r,edge)
          m.box((u+t)/2,y+a-.014,-.109,.142,.032,.147,edge)
        }
      }
      m.wall(x,y+.141,-.017,.015,.502,edge)
    })
  })
  m.detail(()=>{
    m.box(0,y+1.217,-.137,w,.023,.033,metal)
    line(Math.round(count/4)+1,w,x=>m.box(x,y+.964,-.137,.023,.261,.033,metal))
    m.box(0,y+.117,-.109,w,.027,.176,trim)
  })
}

function corbel(m:Model,s:number){
  m.box(s*.644,-.911,-.208,1.288,.296,.377,edge,Skin.render)
  m.box(s*.288,-1.063,-.208,.576,.152,.377,cream,Skin.render)
  m.box(s*.151,-1.167,-.208,.302,.117,.377,edge,Skin.render)
  m.detail(()=>{
    m.box(s*.654,-.712,-.211,1.308,.049,.408,trim)
    m.box(s*.993,-.958,-.211,.562,.061,.349,cream)
    const corner:V3=[.531*s,-.906,-.026],end:V3=[.958*s,-.906,-.026],toe:V3=[.531*s,-1.016,-.026]
    m.tri(corner,s>0?toe:end,s>0?end:toe,cream)
    for(const x of [.425,1.106]){
      m.wall(s*x,-.892,-.013,.141,.159,rail)
      m.wall(s*x,-.89,-.006,.112,.135,cream)
    }
  })
}

export function galleryLanding(m:Model,deck:number,pitch:number){
  for(const y of [deck,deck+pitch]){
    m.box(0,y,.071,2.366,2.992,.127,0x545455)
    m.wall(0,y+.066,.146,2.231,2.834,0x39464d,Skin.glass,2,1)
    m.box(0,y+2.314,.164,2.367,.083,.094,metal)
    m.detail(()=>{
      m.wall(0,y+.041,.175,.069,2.828,metal)
      for(const s of sides)m.box(s*.103,y+.867,.221,.021,.547,.031,edge)
    })
  }
}

export function westGallery(m:Model,length:number,deck:number,pitch:number,halfWidth:number){
  m.at(0,0,0,-Math.PI/2,()=>span(m,-.064,length,deck-pitch-deck5,1,pitch,halfWidth,true))
}

// The central shaft takes the change in level from one side of the
// street to the other. Leave daylight below and above each baluster.
function span(m:Model,l:number,r:number,shift:number,first:number,pitch=pitch5,width=half,carved=false){
  const w=r-l
  m.at((r+l)/2,shift,0,0,()=>{
    for(let i=first;i<=3;i++){
      const y=deck5+i*pitch
      m.box(0,y-.308,0,w,.308,2*width,cream,Skin.render)
      if(i===3)m.box(0,y-.166,0,w+.234,.214,2*width+.852,0xb2a99a,Skin.membrane)
      for(const s of sides){
        m.at(0,0,s*width,s>0?0:Math.PI,()=>{
          m.box(0,y-.625,-.193,w,.426,.376,edge,Skin.render,.939)
          m.box(0,y-.199,-.06,w,.17,.322,trim)
          if(carved){
            if(i<3)openwork(m,w,y)
            for(const k of sides)m.at(k*w/2,y,0,0,()=>corbel(m,-k))
            return
          }
          if(i<3){
            const count=Math.round(w/1.073),width=w/count
            line(count,w-width,x=>{
              m.box(x,y+.116,-.111,width-.046,.583,.16,cream,Skin.render)
              m.detail(()=>m.wall(x,y+.185,-.027,width-.178,.447,0xd4c7b6,Skin.render))
            })
            m.box(0,y+.984,-.111,w,.139,.239,trim)
            m.box(0,y+.994,-.111,w,.021,.252,rail)
            m.detail(()=>line(count+1,w,x=>m.box(x,y,-.109,.098,1.041,.161,cream)))
          }
          m.detail(()=>{
            for(const k of sides){
              m.box(k*(w/2-.552),y-.744,-.221,1.104,.123,.362,cream)
              m.box(k*(w/2-.287),y-.859,-.221,.574,.141,.362,cream)
              m.box(k*(w/2-.141),y-.979,-.221,.282,.127,.362,edge)
            }
          })
        })
      }
    }
  })
}

/** Repeated fret pattern in the narrow windows of the open stair. */
function grille(m:Model,x:number,y:number){
  m.wall(x,y-.836,.021,1.111,1.628,0x3f403c)
  m.detail(()=>{
    const c=0xd4c7ae
    for(const s of sides){
      m.wall(x+s*.512,y-.82,.034,.045,1.579,c)
      m.wall(x+s*.319,y-.539,.038,.042,1.075,c)
      m.wall(x,y+s*.544-.035,.038,.655,.043,c)
      m.wall(x,y+s*.741-.035,.035,1.032,.039,c)
      m.wall(x+s*.414,y-.02,.038,.198,.036,c)
      for(const t of sides){
        m.wall(x+s*.342,y+t*.67-.099,.038,.029,.139,c)
        m.wall(x+s*.447,y+t*.573-.02,.038,.168,.034,c)
        m.wall(x+s*.412,y+t*.406-.016,.036,.171,.029,c)
      }
    }
  })
}

function tower(m:Model,l:number,r:number,base:number,open:boolean){
  const w=r-l,h=high+pitch5/2
  m.at((r+l)/2,0,0,0,()=>{
    const bottom=open?deck5+pitch5-.478:base
    m.box(0,bottom,0,w,h-bottom,2*half+.084,cream,Skin.render)
    m.box(0,h-.167,0,w+.801,.198,2*half+.791,trim)
    m.slab(0,h+.034,0,w+.788,2*half+.772,0xa59886,Skin.membrane)
    for(const s of sides){
      if(open)m.box(0,base,s*((half+aisle5)/2+.025),w,bottom-base,half+.042-aisle5,cream,Skin.render)
      m.at(0,0,s*(half+.042),s>0?0:Math.PI,()=>{
        for(let i=0;i<3;i++){
          const y=deck5+pitch5*i
          grille(m,0,y+1.684)
          m.wall(0,y+.811,.023,w,.031,rail)
        }
        m.wall(0,deck5-.254,.023,w,.032,edge)
      })
    }
    if(open){
      // The part below the change of level is a stair, not an opaque pier.
      // Close off only the upper shaft, above the ceiling of this entrance.
      for(const s of sides)m.box(0,deck5+pitch5-.836,s*(aisle5-.108),w,.395,.215,edge)
    }
  })
}

function approach(m:Model,d:number,entry:number,base:number,steps:number,run:number,south:boolean){
  const rise=(deck5-base)/steps,clear=south?aisle5:1.169
  const stone=0x98938e
  for(let i=1;i<=steps;i++){
    const z=entry-(i-.5)*run
    m.platform(0,base-.327,z,2*clear+.023,i*rise+.327,run+.002,
      0x8f8780,Skin.granite,stone,Skin.terrazzo)
    m.detail(()=>m.box(0,base+i*rise-.044,z+run*.5,2*clear,.045,.035,0xc6bfb5))
  }
  const landing=entry-run*steps
  m.platform(0,deck5-.361,(landing+d)/2,2*clear,.361,landing-d,edge,Skin.render,0xaca9a1,Skin.terrazzo)
  m.wall(0,deck5,d+.026,2*clear+.201,3.178,0x393a38)
  for(const s of sides){
    m.wall(s*.507,deck5+.04,d+.053,.981,2.384,0x343e43,Skin.glass,1,1)
    m.box(s*.978,deck5,d+.073,.092,3.181,.134,trim)
    m.box(s*.023,deck5,d+.077,.044,2.418,.109,metal)
    m.box(s*.11,deck5+.68,d+.144,.036,.878,.072,rail)
    m.box(s*(clear+.112),deck5-.037,(landing+d)/2,.224,1.086,landing-d,cream,Skin.render)
    m.box(s*(clear+.112),deck5+.946,(landing+d)/2,.283,.127,landing-d+.075,rail)
    if(!south){
      for(let i=0;i<steps;i++){
        const z=entry-(i+.5)*run
        m.box(s*(clear+.219),base-.418,z,.438,.941+(i+1)*rise,run+.001,edge,Skin.render)
      }
      m.beam([s*1.377,base+.632,entry],[s*1.377,deck5+.632,landing],.223,trim,5)
      m.detail(()=>{
        m.beam([s*1.377,base+1.096,entry],[s*1.377,deck5+1.096,landing],.045,metal,6)
        for(let i=0;i<=steps;i+=4)m.column(s*1.377,base+i*rise+.458,entry-i*run,.029,.613,metal,5)
      })
    }else{
      m.box(s*1.499,base-.238,entry+.043,.693,2.466,.097,0xccc5b7,Skin.washed)
      m.box(s*1.499,base+2.181,entry+.042,.676,1.319,.097,0x242e54)
      m.wall(s*1.499,base+2.223,entry+.103,.611,1.23,0x273668)
      const words=s>0?'工学部5教':'五教学楼南门'
      m.label(s*1.499,base+2.818,entry+.121,.484,1.144,[...words].join('\n'),'#faf6e7','transparent')
      m.detail(()=>m.beam([s*1.123,deck5+1.051,d],[s*1.123,deck5+1.051,landing+.098],.047,metal,6))
    }
  }
  m.wall(0,deck5+2.516,d+.073,1.913,.526,0x384349,Skin.glass,3,1)
  m.box(0,deck5+2.444,d+.074,2.133,.096,.134,cream)
}

// Short bicycle shelter by the stair, below the metal parapet which
// separates the pavement from the lower garden of No. 5.
function shelter(m:Model){
  const y=-1.177
  for(const s of sides){
    const span=s>0?13.661:16.378,d=s*(2.63+span/2),iron=0x815143
    m.box(42.548,y-.421,d,.248,.494,span,0x999081,Skin.granite)
    m.box(42.548,y+.856,d,.067,.072,span,iron)
    m.detail(()=>{
      line(Math.ceil(span/.183),span,z=>m.box(42.548,y,d+z,.028,.878,.028,0x65574f))
      line(9,span,z=>m.box(42.548,y,d+z,.067,.891,.065,iron))
    })
  }
  hedge(m,40.597,-9.453,1.622,12.89,.816,y-.273)
  m.at(39.765,y,7.477,0,()=>{
    m.platform(0,-.535,0,2.742,.501,8.73,rail,Skin.stone,edge,Skin.paving)
    m.quad([-1.419,2.282,4.277],[1.419,2.458,4.277],[1.419,2.458,-4.277],[-1.419,2.282,-4.277],
      0x435357,Skin.sheet,2.842,8.549)
    for(const s of sides)m.box(1.336*s,s>0?2.341:2.166,0,.134,.142,8.598,metal)
    line(4,8.131,z=>{
      for(const s of sides)m.column(s*1.101,-.129,z,.06,s>0?2.597:2.409,metal,6)
    })
    m.detail(()=>{
      line(7,6.631,(t,i)=>m.at(-.089,-.031,t,Math.PI/2+.121*Math.sin(i*1.628),()=>{
        bicycle(m,[0x3c535d,0x6e4034,0xb5b9af][i%3],i%3===1)
      }))
    })
  })
}

export function songGalleries(m:Model){
  shelter(m)
  m.at(0,0,0,Math.PI/2,()=>approach(m,side5,door5,road5,steps5,tread5,true))
  approach(m,span5,porch5,ground5,westSteps,westTread,false)
  for(const s of sides)m.box(s*1.335,deck5,span5+.219,.371,3.365,.447,cream,Skin.render)
  m.box(0,deck5+3.147,span5+.679,3.211,.283,1.382,trim)
  tower(m,pier5,door5,-2.781,true)
  span(m,side5,pier5,0,0)
  span(m,door5,end5,pitch5/2,1)
  // Narrower crossing to the north court, away from the street.
  m.at(0,0,-.523,0,()=>{
    tower(m,-42.977,-39.747,-6.28,false)
    span(m,-39.747,-side5,0,0)
    span(m,-46.732,-42.977,pitch5/2,0)
  })
}
