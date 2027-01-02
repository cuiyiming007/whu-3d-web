import { Model, Skin } from './mesh.ts'
import { sides, turns } from './details.ts'
import { canted, cement, limestone } from './heritage.ts'
import type { V2, V3 } from './math.ts'
import { annex } from './lionPlan.ts'
import { moulding, panel } from './stoneRelief.ts'

const plaster=0xd4b57f,band=0xab906b,stone=0xb6a48c
const half=annex.tower/2+.11,scale=half/1.053,cut=.343*scale
function course(m:Model,y:number,w:number,h:number,bevel:number,color:number,skin:number=Skin.granite,
  taper=0,upper=bevel){
  canted(m,y,w*scale,w*scale,h,bevel*scale,color,skin,taper*scale,upper*scale)
}

// Each external face has a single narrow, blind vertical slot.
// Make the slot deep enough for the sides and soffit to cast shadows.
function face(m:Model,outer:boolean){
  const a=half-cut,bottom=8.857,head=11.241,start=9.198,d=.098
  const panel=(x:number,y:number,w:number,h:number)=>m.wall(x,y,half,w,h,plaster,Skin.render)
  if(outer){
    panel(0,bottom,2*a,start-bottom)
    for(const s of sides){
      panel(s*(a+d)*.5,start,a-d,head-start)
      const back=half-.164
      const l=s<0?half:back,r=s<0?back:half
      m.quad([s*d,start,l],[s*d,start,r],[s*d,head,r],[s*d,head,l],0x9f7f57,Skin.render)
    }
    m.wall(0,start,half-.164,d*2,head-start,0x816443,Skin.render,1,1,.698)
    m.slab(0,start,half-.082,d*2,.164,0xab8757)
    m.quad([-d,head,half-.164],[d,head,half-.164],[d,head,half],[-d,head,half],0x745c40)
  }else panel(0,bottom,2*a,head-bottom)
  m.quad([a,bottom,half],[half,bottom,a],[half,head,a],[a,head,half],0xd1af7a,Skin.render,.485*scale,head-bottom)
}

// The small rooflets flare at each of the eight folds. The cover above
// them is inset, with a level cap and two shaded courses around its foot.
function crown(m:Model){
  course(m,11.239,2.106,.296,.343,plaster,Skin.render,-.022)
  course(m,11.517,2.174,.071,.355,band,Skin.granite)
  course(m,11.581,2.095,.546,.348,plaster,Skin.render)
  course(m,12.114,2.114,.075,.351,band,Skin.granite,-.05,.372)
  course(m,12.183,2.243,.073,.377,cement,Skin.granite)
  course(m,12.245,2.205,.093,.364,band,Skin.granite,-.069,.394)
  const profile=[[1.144,12.331,0],[1.274,12.431,.137],[1.284,12.509,.173],
    [1.107,12.607,.098],[.977,12.766,.027],[.888,12.798,0]]
  for(const yaw of turns)m.at(0,0,0,yaw,()=>{
    for(const bevel of [false,true]){
      const at=(j:number,t:number):V3=>{
        const [radius,h,lift]=profile[j],r=radius*scale,a=r*.658
        const y=h+lift*Math.abs(t*2-1)**(bevel?2:3)
        return bevel?[a+(r-a)*t,y,r-(r-a)*t]:[a*(2*t-1),y,r]
      }
      const n=bevel?4:8
      for(let j=1;j<profile.length;j++)for(let k=0;k<n;k++){
        const u=k/n,v=(k+1)/n
        m.quad(at(j-1,u),at(j-1,v),at(j,v),at(j,u),
          [0,0x988468,0xd8c6a8,0xb39b7b,0xc1a884,0xa08b70][j],Skin.granite)
      }
    }
  })
  course(m,12.728,1.811,.364,.343,stone,Skin.granite,.096,.339)
  course(m,13.084,1.637,.061,.329,band)
  course(m,13.135,1.689,.137,.337,limestone,Skin.granite)
}

export function lawTower(m:Model,side:number){
  course(m,8.503,2.157,.392,.21,0xac977d,Skin.granite)
  turns.forEach((angle,i)=>m.at(0,0,0,angle,()=>face(m,i===2||i===(side>0?1:3))))
  crown(m)
}

// Two stepped reliefs on each side of a darker inset. Viewed from
// the east the outer pair return towards the stone at the centre.
export function towerBand(m:Model,x:number){
  const w=annex.tower+.024
  m.box(x,8.508,.159,w,.399,.267,0x9b8b78,Skin.granite)
  m.box(x,8.531,.299,.562,.362,.044,0x766d63,Skin.granite)
  m.wall(x,8.547,.322,.508,.324,0x766f69,Skin.render)
  for(const s of sides){
    const cut=(edge:number,path:V2[],pattern:V2[])=>{
      const at=([u,v]:V2):V2=>[x+s*(edge+u),8.548+v]
      panel(m,path.map(at),.278,.382,0xc5b199,0x806c59,undefined,Skin.granite)
      m.detail(()=>moulding(m,pattern.map(at),.384,.022,.024,0x67594c,0xe7d6bc))
    }
    cut(.265,[[0,0],[.383,0],[.383,.052],[.467,.052],[.467,.371],[0,.371]],
      [[.051,.361],[.051,.139],[.112,.139],[.112,.091],[.326,.091],[.326,.161],
       [.38,.161],[.38,.282],[.198,.282],[.198,.207],[.251,.207]])
    cut(.728,[[0,0],[.572,0],[.572,.416],[.494,.416],[.494,.463],[.104,.463],
      [.104,.421],[.038,.421],[.038,.36],[0,.36]],
      [[.066,.04],[.066,.273],[.128,.273],[.128,.356],[.458,.356],[.458,.163],
       [.396,.163],[.396,.093],[.234,.093],[.234,.242],[.312,.242],[.312,.203]])
  }
}
