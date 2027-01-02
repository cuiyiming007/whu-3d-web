import { Model, Skin } from './mesh.ts'
import { lerp, random, shade, type V2, type V3 } from './math.ts'
import { mix, span, atHeight, rail } from './museumMetal.ts'
import { arrival, leftRail, museumBands, museumRun, museumSteps, rightRim, stairLanding,
  stairStone, toeLevel } from './museumStairPlan.ts'

const edge=0x343432
const plan=([x,,z]:V3):V2=>[x,z]

function flight(m:Model){
  for(const [i,{back,front}] of museumBands.entries()){
    const h=back[0][1],foot=front[0][1]
    for(let j=0;j<4;j++){
      const a=back[j],b=back[j+1],c=front[j+1],d=front[j]
      const width=span(c,d),depth=span(a,d)
      if(j===1){
        // Both cut faces follow the incline between adjacent risers. The
        // pale paving touches the stone at its back edge, not the nose.
        m.folded(a,d,c,b,0xcfc6b2,Skin.longPaver,depth,width)
        m.tri(a,atHeight(d,h),d,0x726e65,Skin.stone)
        m.tri(b,c,atHeight(c,h),0x726e65,Skin.stone)
        continue
      }
      const p=atHeight(d,h),q=atHeight(c,h)
      m.polygon([a,b,c,d].map(plan),h,i%2?0xb3b3aa:0xb9b9b0,Skin.granite)
      m.quad(d,c,q,p,0xabab9f,Skin.granite,width,h-foot,.82)
      m.beam(atHeight(p,h-.012),atHeight(q,h-.012),.014,0xc7c3b5,4)

      m.detail(()=>{
        // The points of light, staggered on every third face, align in
        // the museum frame. The slab joints run across the tread.
        const step=1.036
        for(let x=Math.ceil((d[0]+.054)/step)*step;x<c[0]-.064;x+=step){
          if(x<a[0]+.057||x>b[0]-.057)continue
          const z=lerp(a[2],b[2],(x-a[0])/(b[0]-a[0]))
          const v=lerp(d[2],c[2],(x-d[0])/(c[0]-d[0]))
          m.quad([x-.007,h+.003,z],[x-.007,h+.003,v],[x+.007,h+.003,v],[x+.007,h+.003,z],0x807d75)
        }
        if(i%3!==0)return
        const X=(p:V3)=>museumSteps.world(...plan(p))[0]
        const l=X(d),r=X(c)
        const pitch=3.093,origin=i%6?33.656:35.179
        for(let x=origin;x>l+.101;x-=pitch){
          if(x>=r-.101)continue
          const [u,,v]=mix(d,c,(x-l)/(r-l)),y=(h+foot)/2
          m.beam([u,y,v-.008],[u,y,v+.011],.046,0x363731,8)
          m.beam([u,y,v+.01],[u,y,v+.018],.027,0xfbd492,8)
        }
      })
    }
  }
  m.polygon(stairLanding,leftRail[1][1],0xcfc6b2,Skin.longPaver)
  // Joint and drain at the bottom of the steps.
  const [a,b]=[leftRail.at(-1)![0],rightRim[1][0]]
  m.polygon(arrival,toeLevel,0xb3b0a4,Skin.longPaver)
  for(let i=0;i<arrival.length;i++){
    const [x,z]=arrival[i],[u,v]=arrival[(i+1)%arrival.length]
    m.quad([x,-.182,z],[u,-.182,v],[u,toeLevel,v],[x,toeLevel,z],0x908d82,Skin.granite)
  }
  m.box((a+b)/2,toeLevel-.01,museumRun+.123,b-a,.016,.13,0x55534a)
  m.detail(()=>{
    for(let x=a+.023;x<b;x+=.117)m.box(x,toeLevel+.005,museumRun+.124,.019,.007,.131,0x8e877a)
  })
}

function bank(m:Model,a:V3,b:V3,side:number){
  const left=side<0
  const pt=(t:number,w:number,h:number):V3=>{
    const [x,y,z]=mix(a,b,t)
    return [x+side*w,y+h,z]
  }
  const ha=pt(0,.012,.122),hb=pt(1,.012,.122)
  m.quad(atHeight(ha,-.43),atHeight(hb,-.43),hb,ha,0x49443c)
  m.beam(ha,hb,.033,edge,4)
  if(left)rail(m,a,b,true)
  // The thin edging has a narrow strip of ground cover on the lawn side.
  const run=span(a,b)
  const grass=(t:number,w:number,h=0):V3=>pt(t,w,h-.044-.225*w)
  const p=grass(0,.02),q=grass(1,.02)
  const width=left?3.54:5.07,r=grass(0,width),s=grass(1,width)
  m.quad(p,q,s,r,0x859458,Skin.lawn,run,width)
  m.quad(r,s,atHeight(s,-.62),atHeight(r,-.62),0x6b7849,Skin.lawn,run,2)
  m.quad(p,r,atHeight(r,-.62),atHeight(p,-.62),0x677947,Skin.lawn,width,1)
  m.detail(()=>{
    const seed=random(Math.floor(1841*run))
    for(let j=0;j<run*12;j++){
      const [x,y,z]=grass(seed(),.138+seed()*(left?.589:.837))
      const color=shade(0x607435,.81+seed()*.42)
      for(let k=0;k<6;k++){
        const angle=j+k*2.4,ux=Math.cos(angle),uz=Math.sin(angle)
        const w=.034+seed()*.023,r=.107+seed()*.126,h=.077+seed()*.132
        m.tri([x-uz*w,y-.022,z+ux*w],[x+uz*w,y-.022,z-ux*w],
          [x+ux*r,y+h,z+uz*r],k%2?color:shade(color,1.18))
      }
    }
  })
}

// The dark boulder has a broad crown, a narrow fractured edge on the
// west and a face cut back above a slightly projecting foot.
function stone(m:Model){
  const low:V3[]=stairStone.map(([x,z])=>[x,-.32,z])
  const waist:V3[]=[[36.18,1.52,3.32],[37.41,1.63,2.96],[40.02,1.3,4.32],[40.088,1.58,6.17],
    [39.582,.406,8.08],[36.81,.406,8.08],[36.53,1.18,7.06],[35.957,1.434,5.18]]
  const high:V3[]=[[36.16,2.56,3.91],[37.46,2.76,3.47],[39.24,2.61,4.26],[39.691,2.548,5.877],
    [39.173,2.453,7.19],[36.61,2.453,7.19],[36.352,2.51,6.59],[36.072,2.52,5.12]]
  const top:V3[]=[[36.78,2.82,4.21],[37.64,2.84,3.96],[38.6,2.84,4.68],[38.92,2.8,5.69],
    [38.7,2.755,6.46],[37.77,2.92,6.34],[37.15,2.86,6.19],[36.52,2.738,5.19]]
  const origin:V3=[37.82,2.986,5.42],seed=random(31043)
  const shell=[low,waist,high,top]
  for(let i=1;i<shell.length;i++)for(let j=0;j<top.length;j++){
    const k=(j+1)%top.length,a=shell[i-1],b=shell[i]
    m.folded(a[j],a[k],b[k],b[j],shade(0x515051,.837+seed()*.31+i*.05),
      Skin.weathered,span(a[j],a[k]),span(a[j],b[j]),.81)
    if(i===3)m.tri(top[j],top[k],origin,shade(0x635f58,.86+seed()*.25),Skin.granite)
  }
  // Shallow cut marks under the rounded shoulder. Use the spacing
  // and varying depth seen on the stone. A full transcript of the
  // inscription is not legible in these views.
  m.label(38.034,1.537,7.622,2.175,1.394,'万林馆\n草坡刻石','#302e2c','transparent',[[1,0,0],[0,.917,-.398]],ctx=>{
    const seed=random(57439)
    ctx.scale(ctx.canvas.width/540,ctx.canvas.height/350)
    for(let i=0;i<10;i++){
      const n=[6,20,20,20,20,14,20,20,13,6][i]
      for(let j=0;j<n;j++){
        const x=(i===0?184:i===9?371:10)+26*j,y=8+i*34
        const alpha=.49+seed()*.456
        for(let k=0;k<8;k++){
          const a=x+seed()*12,b=y+seed()*15
          const w=k%2?2.5:5+seed()*7,h=k%2?6+seed()*6:2.7
          ctx.fillStyle='rgba(168,163,153,'+alpha*.58+')'
          ctx.fillRect(a+.36,b+2.41,w,h)
          ctx.fillStyle='rgba(17,18,21,'+alpha+')'
          ctx.fillRect(a,b,w,h)
        }
      }
    }
  })
  m.detail(()=>{
    for(const [a,b] of [[top[5],high[6]],[high[7],waist[7]],[high[3],waist[3]],[top[3],high[4]]])
      m.beam(a,b,.024,0x807d72,4,.008)
  })
}

export function museumStairs(m:Model){
  const {x,z,yaw}=museumSteps
  m.at(x,0,z,yaw,()=>{
    flight(m)
    for(let i=1;i<leftRail.length;i++)bank(m,leftRail[i-1],leftRail[i],-1)
    bank(m,rightRim[0],rightRim[1],1)
  })
  stone(m)
}
