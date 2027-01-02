import { Model, Skin } from './mesh.ts'
import { type V2, type V3 } from './math.ts'
import { sides } from './details.ts'
import { deckHeight, floors, soffit } from './advancedPlan.ts'

const sand=0xd5d1ca,tint=0xc5c2bd,red=0xd77252
const depth=1.141,nose=.165,root=.629
const top=(j:number)=>j===1?soffit:floors[j+1]
const band=(j:number)=>j===4?.811:j===1?.603:.872

function clay(m:Model,w:number,j:number,x:number,z:number){
  const h=band(j)
  m.wall(x,top(j)-(j===4?1.011:.584),z,w,h,red,Skin.terraCotta,Math.round(w/.147),Math.round(h/.091))
}

// The fixed shades are trapezoidal in plan. A narrow face separates
// adjacent bands of clay and a much broader foot meets the window jambs.
function blade(m:Model,x:number,low:number,high:number,left:boolean,right:boolean) {
  const a=x-(left?nose:root),b=x+(right?nose:root)
  const l=x-nose,r=x+nose
  m.wall(x,low,depth+.005,nose*2,high-low,sand,Skin.render)
  m.quad([a,low,0],[l,low,depth],[l,high,depth],[a,high,0],tint,Skin.render,depth,high-low,.891)
  m.quad([r,low,depth],[b,low,0],[b,high,0],[r,high,depth],sand,Skin.render,depth,high-low,.891)
  m.quad([l,high,depth],[r,high,depth],[b,high,0],[a,high,0],tint)
}

/** Street facades use a single heavy rail only beneath the first row
 * of offices. The clay panels above it come down across the floor edges. */
export function outer(m:Model,w:number,cols:number,lower:boolean){
  const x=w/2,p=(w-2*nose)/cols
  const low=lower?.047:soffit,end=lower?soffit:deckHeight
  m.wall(0,low,.017,w,end-low,0x6a7270,Skin.render)
  for(let j=lower?0:2;j<(lower?2:5);j++){
    const base=j===2?soffit:floors[j]
    const sill=base+(j===2?.943:j===0?1.276:.514)
    const head=top(j)-(j===4?1.118:.699)
    const glass=p-2*root+.077
    m.box(0,base,depth/2,w,sill-base,depth,sand,Skin.render,.936)
    m.box(0,head,depth/2,w,top(j)-head+.007,depth,tint,Skin.render)
    for(let i=0;i<cols;i++){
      const u=(i+.5-cols/2)*p
      m.wall(u,sill,.049,glass+.234,head-sill,0x282f31)
      m.wall(u,sill+.1,.075,glass,head-sill-.2,0x526c7c,Skin.glass,3,1,.793)
      clay(m,p-.443,j,u,depth+.012)
      m.detail(()=>{
        for(const sign of sides){
          const a=u+glass*.201*sign
          m.wall(a,sill+.057,.105,.064,head-sill-.088,0x29393f)
          if((i+j*3+sign*4)%7===1){
            const b=a+sign*glass*.228
            m.quad([a,sill+.092,.108],[b,sill+.092,.496],[b,head-.09,.496],[a,head-.09,.108],
              0x445b66,Skin.glass,1,1)
            m.box(b,sill+.086,.496,.052,head-sill-.168,.067,0x29343c)
          }
        }
        m.wall(u,head-.661,.116,glass,.051,0x313f46)
        m.box(u,sill-.038,depth/2,p-2*nose,.054,depth+.041,sand)
        m.wall(u,head+.038,depth+.025,p-.387,.036,0x827f79)
      })
    }
  }
  for(let j=0;j<=cols;j++)blade(m,p*(j-cols/2),low,end,j===0,j===cols)
  m.box(0,end-.074,depth/2,w+.025,.104,depth+.076,sand)
  m.box(0,low-.066,depth/2,2*x,.137,depth+.052,sand)
}

// At the outside angle neither blade continues through its neighbour.
// A splayed face closes the joint, with a short red return at each floor.
export function studyCorner(m:Model,[a,b,c]:V2[]) {
  const point=(p:V2,k:number):V2=>{
    const dx=(b[0]-p[0])*k,dz=(b[1]-p[1])*k,r=depth/Math.hypot(dx,dz)
    return [b[0]-r*dz,b[1]+r*dx]
  }
  const l=point(a,1),r=point(c,-1)
  const u=r[0]-l[0],v=r[1]-l[1],w=Math.hypot(u,v)
  m.at((l[0]+r[0])/2,0,(l[1]+r[1])/2,Math.atan2(-v,u),()=>{
    m.wall(0,soffit-.061,0,w+.016,deckHeight-soffit+.086,sand,Skin.render)
    for(let i=2;i<5;i++)clay(m,w-.19,i,0,.018)
  })
  const at=(p:V2,y:number):V3=>[p[0],y,p[1]]
  m.tri(at(l,soffit-.063),at(b,soffit-.063),at(r,soffit-.063),tint)
  m.tri(at(r,deckHeight),at(b,deckHeight),at(l,deckHeight),sand)
}
