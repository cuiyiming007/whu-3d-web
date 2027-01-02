import { Model, Skin } from './mesh.ts'
import { lerp, random, shade, TAU, type V3 } from './math.ts'
import { sides } from './details.ts'
import { mottoFrame, mottoLevel, border, inscription } from './mottoPlan.ts'
import { mottoStone } from './mottoStone.ts'

const {half,top,depth,side,start}=border
const field=half-side

// Horizontal sections through the two curved ribbons, read from the
// aerial view from Bayi Road. The first section is at the campus end.
// Each ribbon is widest where it turns back towards the opposite edge.
const waves=[
  [1.82,4.8,5.56,6.9],[-.74,2.52,3.68,5.4],[-1.65,.07,2.17,4.17],
  [-2.28,-1.19,.79,3.49],[-2.65,-1.65,-.18,1.79],[-2.92,-1.84,-.69,.71],
  [-3.05,-1.86,-.834,.604],[-2.847,-1.673,-.573,.728],[-2.416,-1.181,-.099,1.064],
  [-1.878,-.623,.526,1.776],[-1.181,.024,1.143,2.337],[-.797,.456,1.642,2.89],
  [-1.046,.512,1.872,3.057],[-2.32,.163,1.501,2.713],[-3.867,-.831,.836,2.27],
  [-5.417,-2.941,-.539,1.362],[-6.2,-4.872,-2.365,.157],
]
function maroon(x:number,t:number){
  const h=t*(waves.length-1),j=Math.min(waves.length-2,Math.floor(h))
  const edge=(i:number)=>{
    const a=waves[j][i],b=waves[j+1][i],f=h-j
    const m=(b-waves[Math.max(0,j-1)][i])/2,n=(waves[Math.min(waves.length-1,j+2)][i]-a)/2
    return lerp(a,b,f*f*(3-2*f))+f*(1-f)*((1-f)*m-f*n)
  }
  return x>edge(0)&&x<edge(1)||x>edge(2)&&x<edge(3)
}

// The top edge overhangs the foot. Separate the joints in the coping
// from the diagonal mitres at the ends. Leave the whole front of the
// inscription clear, with the stone breaking through the short kerb.
function kerb(m:Model){
  const cap=0xbbb7ae,taper=.159,base=top-.033,bevel=.018
  function row(w:number,count:number,d:number,left:number,right:number){
    const extra=(trim:number)=>Math.max(0,trim+.112-w/count)
    const begin=extra(left),end=extra(right),step=(w-begin-end)/count
    for(let j=0;j<count;j++){
      const x=j*step-w/2+.005+(j>0?begin:0)
      const u=(j+1)*step-w/2-.005+begin+(j===count-1?end:0)
      const l=x+(j===0?taper:0),r=u-(j===count-1?taper:0)
      const a=x+(j===0?left:0),b=u-(j===count-1?right:0)
      const p=x+(j===0?bevel:0),q=u-(j===count-1?bevel:0)
      const color=shade(cap,.966+.053*Math.abs(Math.sin(56*j)))
      m.quad([l,.063,-taper],[r,.063,-taper],[u,base,0],[x,base,0],color,Skin.granite,w/count,base,.6)
      m.quad([x,base,0],[u,base,0],[q,top,-bevel],[p,top,-bevel],0xccc9c3,Skin.granite)
      m.quad([p,top,-bevel],[q,top,-bevel],[b,top,-d],[a,top,-d],color,Skin.granite)
    }
    // A continuous dark backing is visible only in the open joints.
    const l=-w/2,r=w/2
    m.quad([l+taper,.06,-taper-.013],[r-taper,.06,-taper-.013],
      [r-.01,base,-.015],[l+.01,base,-.015],0x645c53)
    m.quad([l+.01,base,-.015],[r-.01,base,-.015],[r-right,base,-d],[l+left,base,-d],0x665c52)
  }
  m.box(0,.004,-depth/2,2*half-.423,.126,depth-.423,0x5c554b)
  m.box(0,.104,-depth/2,2*half-.46,base-.109,depth-.46,0x78736b,Skin.granite)
  row(2*half,12,start,side,side)
  m.at(0,0,-depth,Math.PI,()=>row(2*half,12,side,side,side))
  for(const s of sides){
    m.at(half*s,0,-depth/2,s*Math.PI/2,()=>row(depth,41,side,s>0?start:side,s>0?side:start))
  }
}

function flowers(m:Model){
  const rand=random(4181),cols=29,rows=174
  const lo=-depth+side,hi=-start
  m.box(0,.332,(lo+hi)/2,field*2,.084,hi-lo,0x4b552c)
  // A continuous green ground under the heads. Share edge vertices so
  // the soil does not show through cracks when looking along the bed.
  const offset=m.index()
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const x=field*(2*i/cols-1),z=lerp(lo,hi,j/rows)
    const h=.447+rand()*.099,red=maroon(x,j/rows)
    m.vertex([x,h,z],[0,1,0],shade(red?0x692537:0xbba034,.77+rand()*.351))
    if(i&&j){
      const k=offset+j*(cols+1)+i
      m.face(k-cols-2,k-1,k)
      m.face(k-cols-2,k,k-cols-1)
    }
  }
  m.detail(()=>{
    const rnd=random(6818)
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const t=(j+.12+.76*rnd())/rows
      const x=field*(2*(i+.12+.76*rnd())/cols-1),z=lerp(lo,hi,t)
      if(Math.abs(x)<inscription.half+.064&&z>inscription.tail-.035)continue
      const y=.496+rnd()*.109,red=maroon(x,t),a=TAU*rnd()
      const hue=shade(red?0x90294b:0xffca32,.69+rnd()*.45)
      const leaf=shade(0x49612d,.687+.54*rnd())
      const reach=.056+rnd()*.07
      const p=(angle:number,r:number,v:number):V3=>[x+Math.sin(angle)*r,y+v,z+Math.cos(angle)*r]
      for(const s of sides){
        m.tri([x,.416,z],p(a+.953,.174*s,.093),p(a+1.481,.23*s,.011),leaf,Skin.foliage)
      }
      const tip:V3=[x,y+.089,z]
      for(let k=0;k<5;k++){
        const b=a+k*TAU/5
        m.tri(p(b,reach,.014),p(b+TAU/5,reach,.014),tip,k%2?hue:shade(hue,1.136))
      }
    }
  })
}

export function mottoGarden(m:Model){
  const f=mottoFrame
  m.at(f.x,mottoLevel,f.z,f.yaw,()=>{
    kerb(m)
    flowers(m)
    mottoStone(m)
  })
}
