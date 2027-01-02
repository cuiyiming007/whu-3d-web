import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'
import { type V3 } from './math.ts'
import { foot, halfRamp, landing, languageEntry, lawEntry, podium, rise, run, steps, turn } from './fengyuanPlan.ts'

const grey=0xaba8a4, steel=0xb4b8b5, base=0x93928f

function rail(m:Model,a:V3,b:V3){
  const v=(t:number,u:number):V3=>[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t+u,a[2]*(1-t)+b[2]*t]
  for(const h of [.742,.96])m.beam(v(0,h),v(1,h),.042,steel,5)
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/1.33)
  for(let i=0;i<=n;i++){
    m.beam(v(i/n,0),v(i/n,.966),.036,steel,5)
    m.detail(()=>{
      if(i<n)for(let j=1;j<6;j++){
        const s=(i+j/6)/n
        m.beam(v(s,0),v(s,.732),.017,steel,4)
      }
    })
  }
}

/** U-shaped ramp flanking the broad eight steps. The junction with the
 * drive is at the inner end of the lower run. */
function ramps(m:Model,s:number) {
  const {wall:a,start:b,end:c,outer:d,back:n,middle:v,front:f}=turn
  const mid=.087+rise*.5
  m.box((a+b)*s/2,-.11,(n+v)/2,b-a+.014,podium+.11,v-n,grey,Skin.granite)
  m.box((a+b)*s/2,-.1,(v+f)/2,b-a+.015,.187,f-v,grey,Skin.granite)
  m.box((c+d)*s/2,-.1,(n+f)/2,d-c+.017,mid+.1,f-n,grey,Skin.granite)
  m.box(a*s,-.151,(n+v)/2,.199,podium+.207,v-n+.03,base,Skin.granite)
  m.box((a-.03)*s,-.064,(foot+v)/2,.213,podium+.111,foot-v+.083,base,Skin.granite)
  for(const upper of [true,false]){
    const front=upper?v:f,back=upper?n:v
    const P=(x:number,z:number):V3=>[s*x,(upper?podium-halfRamp(x):.087+halfRamp(x)),z]
    const l=s===1?b:c,r=s===1?c:b
    m.quad(P(l,front),P(r,front),P(r,back),P(l,back),grey,Skin.granite,c-b,front-back)
    m.quad([s*l,-.21,front],[s*r,-.21,front],P(r,front),P(l,front),base,Skin.granite)
    m.quad([s*r,-.21,back],[s*l,-.21,back],P(l,back),P(r,back),base,Skin.granite)
  }
  rail(m,[s*a,podium,n],[s*a,podium,foot])
  rail(m,[s*a,podium,v],[s*b,podium,v])
  rail(m,[s*b,podium,v],[s*c,mid,v])
  rail(m,[s*b,podium,.434],[s*b,podium,n])
  rail(m,[s*b,podium,n],[s*c,mid,n])
  rail(m,[s*c,mid,n],[s*d,mid,n])
  rail(m,[s*d,mid,n],[s*d,mid,f])
  rail(m,[s*d,mid,f],[s*c,mid,f])
  rail(m,[s*c,mid,f],[s*b,.087,f])
}

function beds(m:Model,s:number) {
  const a=languageEntry.width*.5,b=11.12,d=foot-.127
  m.box((a+b)*s/2,-.161,d/2,b-a,podium+.292,d,0xbcb8ab,Skin.granite,.919)
  m.box((a+b)*s/2,podium+.105,d/2,b-a+.141,.08,d+.127,0xcac7bd,Skin.granite)
  m.box((a+b)*s/2,podium+.14,d/2,b-a-.256,.611,d-.268,0x704639,Skin.foliage)
  m.detail(()=>{
    line(12,b-a-.656,x=>{
      m.ellipsoid((a+b)*s/2+x,podium+.725+Math.sin(x*8)*.035,d-.573,.47,.196,.462,
        x%1<.35?0x734341:0x643734,7,3,true,Skin.foliage)
    })
    for(let i=1;i<=7;i++)m.wall(s*(a+i*(b-a)/8),.164,d+.008,.019,podium-.048,base)
    m.wall((a+b)*s/2,.777,d+.008,b-a,.021,base)
  })
  // Narrow descending cheek returning from the top bedding stone.
  const u=(a-.092)*s
  const low=.344,up=podium+.241,f=foot+.054
  m.quad([u-.117,low,f],[u+.117,low,f],[u+.117,up,landing],[u-.117,up,landing],0xe5dbcd)
  for(const x of [u-.117,u+.117])
    m.quad([x,.022,landing],[x,.022,f],[x,low,f],[x,up,landing],grey)
  m.box(u,.036,f-.079,.234,low-.031,.159,grey)
}

export function matchingSteps(m:Model,law:boolean) {
  const w=law?lawEntry.width:languageEntry.width,unit=run/steps
  m.box(0,-.124,landing/2-.173,law?turn.start*2:w,podium+.124,landing+.346,0xb3afac,Skin.granite)
  for(let j=0;j<steps;j++){
    const y=.087+rise*(j+1)/steps,z=foot-j*unit
    m.box(0,-.122,z-unit/2,w,y+.111,unit+.016,base,Skin.granite,.875,true)
    m.box(0,y-.053,z-unit/2+.021,w+.011,.053,unit+.052,0xd1cec9,Skin.granite)
    m.detail(()=>m.wall(0,y-.092,z+.012,w,.028,0x686360))
  }
  for(const s of sides){
    if(law)ramps(m,s)
    else beds(m,s)
  }
}
