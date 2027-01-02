import { Model,Skin,unit } from './mesh.ts'
import { clamp,lerp,shade,smooth } from './math.ts'
import { sides } from './details.ts'

// The neck, eyes and two lips of the bill are a continuous stone surface.
// Dimensions in this file use millimetres above the 3 m datum of the bird.
// Each transverse section runs from throat to brow. The edge of the bill
// rises towards the end, then turns down almost vertically in front.
type Section=[depth:number,bottom:number,radius:number,widestAt:number,top:number]
const sections:Section[]=[
  [640,133,3,145,157],[643,111,19,141,183],[648,84,34,142,201],
  [655,44,51,145,213],[664,-21,66,143,221],
  [672,-97,74,141,228],[674,-97,76,140,229],[682,-97,82,138,234],[694,-97,91,132,239],
  [710,-97,100,123,244],[729,-97,107,115,246],[752,-97,113,109,247],
  [776,-97,117,109,254],[801,-97,119,114,256],[826,-97,118,118,250],
  [850,-97,114,129,242],[873,-97,108,136,237],[892,-97,100,141,232],
  [908,-97,92,143,223],[920,-97,76,145,220],[928,-97,67,146,219],
  [930,-97,65,146,219],[932,-68,62,147,219],[934,-41,58,147,219],
  [939,-5,52,148,218],[953,51,47,149,215],[973,91,43,151,215],
  [988,106,40,154,220],[1003,120,37,156,224],[1017,124,36,157,224],
  [1026,124,35,158,224],[1032,122,34,158,223],[1037,119,33,158,221],
  [1042,118,32,159,219],[1046,117,31,161,218],[1049,116,29,163,216],
  [1052,116,26,164,213],[1055,122,22,166,209],[1058,134,17,169,203],
  [1061,148,12,175,198],[1063,159,4,176,190],
]

// Cheek, lower lid, upper lid, first ridge. The rear corner is swept
// up towards the fan. At the front the two lids meet beside the bill.
const orbit=[
  [646,40,82,144,161],[681,39,70,135,155],[706,26,64,130,151],
  [724,7,64,125,147],[742,-5,57,133,152],[766,0,54,146,164],
  [793,6,51,156,176],[819,11,52,164,190],[844,17,54,169,204],
  [858,22,60,170,209],[875,30,70,169,207],[887,36,79,163,200],
  [899,46,88,151,181],[910,57,99,137,159],[920,67,116,118,124],
  [937,84,124,125,125],[966,102,133,134,134],
]
const lips=[
  // Height of the deep cut, height of the shallower cut below it.
  [888,101,25],[910,113,60],[931,121,84],[944,129,93],[962,140,109],
  [980,154,123],[996,166,134],[1011,169,141],[1017,167,141],
  [1026,158,137],[1035,144,130],[1041,133,124],[1046,124,118],[1054,116,112],
]
function read(table:number[][],z:number){
  let i=1
  while(i<table.length-1&&z>table[i][0])i++
  const a=table[i-1],b=table[i],t=clamp((z-a[0])/(b[0]-a[0]))
  return a.slice(1).map((v,j)=>lerp(v,b[j+1],t))
}

const roll=(x:number)=>Math.abs(x)<1?(1-x*x)**2:0
const band=(x:number,l:number,r:number,w:number)=>smooth(l,l+w,x)*smooth(r,r-w,x)

function cut(z:number){
  const [cheek,lid,upper,brow]=read(orbit,z)
  const [mouth,edge]=read(lips,z)
  const lower=band(z,691,942,44)
  const socket=band(z,720,916,31),crest=smooth(691,777,z)*smooth(927,886,z)
  const lip=smooth(906,949,z)*smooth(1054,1034,z),tip=smooth(1026,1047,z)
  return (y:number)=>{
    let relief=0,patina=1
    const line=(at:number,w:number,height:number,tint=0)=>{
      const d=roll((y-at)/w)
      relief+=d*height
      patina+=d*tint
    }
    if(z<972){
      // Shallow curl at the nape and the two broad sweeps below the eye.
      line(cheek-12,9,-5.6*lower,-.22*lower)
      line(cheek+5,19,9*lower,.058*lower)
      line(lid-1,10,-7.4*lower,-.24*lower)
      line(lid+22,27,8*lower)
      const curl=roll((z-722)/27)
      line(-66,22,26*curl,.12*curl)
      line(-82,9,-4.6*curl,-.19*curl)
      if(socket>0){
        const t=clamp((y-117)/7)
        const inset=smooth(118,126,y)*smooth(upper+6,upper-4,y)*socket
        const pupil=roll((z-848)/29)*roll((y-130)/26)*t
        relief+=-8*inset+31*pupil
        patina+=-.283*inset+.406*pupil
        line(114,8,5*socket)
        line(119,5,-3.6*socket,-.145*socket)
      }
      line(upper-10,10,-3*socket,-.093*socket)
      line(upper,14,14*crest,.053*crest)
      line(brow-9,8,-4*crest,-.17*crest)
      line(brow+4,16,20*crest,.053*crest)
      // The ridge turns down sharply at the inner corner and meets
      // the line of the mouth. Keep the furrow in front of the turn.
      const end=band(y,96,214,29)
      const turn=z-927+.385*(y-116)
      relief+=end*(13*roll(turn/21)-2.4*roll((turn-21)/14))
      patina-=end*.067*roll((turn-21)/15)
    }
    if(lip>0){
      line(mouth+13,15,2*lip)
      line(mouth,13,-13*lip,-.291*lip)
      line(mouth-14,12,2.8*lip,.03*lip)
      line(edge,8,-7.4*lip,-.276*lip)
      line(145,16,2*tip)
    }
    return {relief,patina}
  }
}

// Keep exactly the same ring at the base of the loft as on the neck.
const neck=Array.from({length:17},(_,j)=>{
  const a=j*Math.PI/16
  return [801-129*Math.cos(a),110*Math.sin(a)]
})

// Follow each relief with the mesh rows. A horizontal grid would
// stair-step the eyelids and leave highlights across the mouth.
function guides(z:number,base:number,top:number){
  const [cheek,lid,upper,brow]=read(orbit,z)
  const [first,second]=read(lips,z)
  const eye=smooth(654,696,z),front=smooth(896,934,z)
  const arch=Math.max(upper,138)
  const rows=[base,cheek-29,cheek-12,cheek+7,Math.min(89,lid-1),Math.min(99,lid+20),
    114,126,arch-10,arch,Math.max(arch+6,brow-9),Math.max(arch+18,brow+6),top]
  const mouth=Math.max(first,base+.207*(top-base))
  const edge=clamp(second,base+.299*(mouth-base),mouth-Math.min(24,.245*(mouth-base)))
  const taper=smooth(1052,994,z)
  const bill=[base,lerp(base,edge,lerp(.36,.61,taper)),
    lerp(base,edge,lerp(.73,.84,taper)),edge,
    lerp(edge,mouth,.29),lerp(edge,mouth,.5),
    lerp(edge,mouth,.77),mouth,lerp(mouth,top,.091),lerp(mouth,top,.207),
    lerp(mouth,top,.453),lerp(mouth,top,.728),top]
  const steps=[6,3,3,5,3,4,3,5,3,3,4,5]
  const axis=rows.map((v,i)=>lerp(lerp(lerp(base,top,i/(rows.length-1)),v,eye),bill[i],front))
  const values=[base]
  for(let i=0;i<steps.length;i++){
    for(let j=1;j<=steps[i];j++)values.push(lerp(axis[i],axis[i+1],j/steps[i]))
  }
  return values
}

function column([z,base,width,mid,top]:Section){
  const foot=z<672||z>930?0:read(neck,z)[0]
  const chisel=cut(z),front=smooth(918,975,z)
  const at=(y:number)=>{
    const d=clamp(Math.abs(y-mid)/(y<mid?mid-base:top-mid))
    const section=width*width*(1-d**(2+front*(y<mid?1.34:3.15)))+(y<mid?foot*foot*d*d:0)
    const {relief,patina}=chisel(y)
    const fade=smooth(0,17,top-y)*smooth(0,lerp(17,9,front),y-base)
    // At the jaw the throat pulls in under the raised bill. Keep
    // the ring at the neck and the ridges of the brow at full width.
    const throat=band(z,760,1010,171)*smooth(-97,-17,y)*smooth(149,68,y)
    const x=Math.sqrt(Math.max(0,section))*(1-.302*throat)+relief*fade
    return [x,patina]
  }
  return {at,ys:guides(z,base,top),z,base,top}
}

export function head(m:Model){
  let rim=0
  const stations:Section[]=[]
  const columns=sections.map(([z,y,r,m,h]):Section=>[y===-97?neck[rim++][0]:z,y,r,m,h])
  for(let i=0;i<columns.length;i++){
    const a=columns[i],b=columns[i+1]
    stations.push(a)
    if(b){
      const count=Math.ceil((b[0]-a[0])/(a[0]>=872&&a[0]<940?2.55:a[0]>1020?5:a[0]>701?7:12))
      for(let k=1;k<count;k++)stations.push(a.map((v,j)=>lerp(v,b[j],k/count)) as Section)
    }
  }
  const shape=stations.map(column),end=shape.length-1,n=shape[0].ys.length
  for(const side of sides){
    const root=m.index()
    for(let i=0;i<=end;i++){
      const row=m.index()
      const c=shape[i],p=shape[Math.max(0,i-1)],q=shape[Math.min(end,i+1)]
      for(let j=0;j<n;j++){
        const y=c.ys[j],[x,tint]=c.at(y)
        // Sample either side at the same height. Neighbouring rows change
        // direction at the eye corner and cannot serve as a tangent there.
        const a=Math.max(y-3,c.base),b=Math.min(y+3,c.top),slope=(c.at(b)[0]-c.at(a)[0])/(b-a)
        const width=(s:typeof c)=>{
          const h=clamp(y,s.base,s.top)
          return s.at(h)[0]+slope*(y-h)
        }
        const normal=unit(x>.01?side:0,-slope,(width(p)-width(q))/(q.z-p.z))
        m.vertex([side*x*.001,3+y*.001,c.z*.001],normal,shade(0xe3e2dc,tint*(.973+normal[1]*.077)),Skin.carving)
        if(i&&j){
          const a=row+j-(side>0?1:0),b=a+side
          m.face(a-n,b-n,b)
          m.face(a-n,b,a)
        }
      }
    }
    if(side>0)for(const i of [0,end])for(let j=1;j<n;j++){
      const a=root+i*n+j,b=a-shape.length*n
      if(i===end){
        if(j<n-1)m.face(a-1,a,b)
        if(j>1)m.face(a-1,b,b-1)
      }else{
        if(j<n-1)m.face(a-1,b,a)
        if(j>1)m.face(a-1,b-1,b)
      }
    }
  }
}
