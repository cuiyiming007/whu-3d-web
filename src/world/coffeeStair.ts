import { Model, Skin } from './mesh.ts'
import { back, coffeeStep, corner, first, flight, gap, outer, porch,
  returnCount, returnLeft, stepCount, terrace, turn } from './coffeePlan.ts'

const red=0x89372d,paint=0xb0483b,dark=0x783229,plate=0x9a5441
const hand=.941
function guard(m:Model,l:number,r:number,z:number,y:number,h:number){
  m.beam([l,y+hand,z],[r,h+hand,z],.03,paint)
  m.beam([l,y+.143,z],[r,h+.143,z],.021,red,4)
  const n=Math.ceil(Math.abs(l-r)/.183)
  m.detail(()=>{
    for(let i=0;i<=n;i++){
      const x=l+(r-l)*i/n,t=y+(h-y)*i/n
      m.box(x,t-.052,z,.022,hand+.052,.024,red,Skin.metal,.777,true)
    }
  })
}
function run(m:Model,up:boolean){
  const n=up?returnCount:stepCount
  const x=up?corner:first,dx=(up?1:-1)*(first-corner)/n
  const z=back+flight/2+(up?0:flight+gap)
  for(let j=0;j<n;j++){
    const y=coffeeStep(j+1,up)
    m.box(x+(j+.5)*dx,y-.063,z,Math.abs(dx)+.016,.063,flight,plate,Skin.metal)
  }
  const y0=coffeeStep(0,up),y1=coffeeStep(n,up),end=x+dx*n
  for(const s of [-1,1]){
    const v=z+s*flight*.5
    m.beam([x,y0-.066,v],[end,y1-.066,v],.131,red,4)
    guard(m,x,end,v,y0,y1)
  }
}

export function coffeeStair(m:Model){
  run(m,false)
  run(m,true)
  const center=(returnLeft+corner)/2
  m.box(center,turn-.212,(back+outer)/2,corner-returnLeft,.212,outer-back,dark,Skin.metal)
  for(const z of [back,outer]){
    guard(m,returnLeft,corner,z,turn,turn)
    for(const x of [returnLeft+.077,corner-.157])m.box(x,.022,z,.102,turn-.087,.114,red)
  }
  m.at(returnLeft,turn,back,Math.PI/2,()=>guard(m,back-outer,0,0,0,0))
  m.box((1.537+first)/2,terrace-.231,.527,1.537-first,.231,1.373,dark,Skin.metal)
  guard(m,first,1.533,back+flight,terrace,terrace)
  m.at(1.527,terrace,back+flight,Math.PI/2,()=>guard(m,0,1.399,0,0,0))
  for(const z of [back+flight+gap,outer])m.box(first,porch,z,.067,hand,.065,paint)
}
