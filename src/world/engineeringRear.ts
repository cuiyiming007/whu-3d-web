import { Model, Skin } from './mesh.ts'
import type { V2, V3 } from './math.ts'
import { facade, line, sides, windowBay } from './details.ts'
import { cement, cloudRail, highlight, limestone, reveal, weathered } from './heritage.ts'
import { type Slope, tiledSlope } from './heritageRoof.ts'
import { moulding, panel } from './stoneRelief.ts'
import { engineering as plan } from './engineeringPlan.ts'
import { engineeringGate } from './engineeringGate.ts'

// This block looks south, towards Sifang. All the dimensions here use
// the north road as datum, including the windows below the court.
const {rear:r,deck}=plan
const wall=0xd9cdb7,pier=0xe0d4c0,stone=0xc6b7a1,grey=0x514f48,teal=0x288d91
const ridgeZ=24.042,eave=11.324,ridge=13.147,edge=29.726,half=plan.wing-plan.wingHalf+.014
const start=8.692,pitch=(half-start)/6

function casement(m:Model,x:number,y:number,w:number,h:number,panes:number,rows:number){
  m.wall(x,y,.014,w,h,reveal)
  m.wall(x,y+.046,.028,w-.092,h-.078,0x536675,Skin.glass,panes,rows,.819)
  m.box(x,y-.074,.061,w+.126,.092,.221,limestone)
  m.detail(()=>{
    for(const s of sides)m.box(x+s*(w/2-.037),y,.031,.062,h,.076,grey)
    for(let i=1;i<panes;i++)m.box(x+w*(i/panes-.5),y,.049,i%2?.024:.051,h,.032,grey)
    for(let i=1;i<rows;i++)m.wall(x,y+h*i/rows,.079,w-.039,i===rows-1?.048:.026,grey)
    m.wall(x,y+h-.075,.061,w,.078,grey)
  })
}

function bay(m:Model){
  casement(m,0,1.269,1.049,1.596,4,4)
  m.at(0,0,.079,0,()=>{
    m.wall(0,4.974,0,pitch-.261,2.625,0xa18b76,Skin.limeBrick)
    casement(m,0,5.019,1.128,2.511,3,5)
    casement(m,0,9.117,pitch-.419,1.654,8,3)
    m.wall(0,8.266,.018,pitch-.244,.813,0xab9481,Skin.bond)
    m.detail(()=>{
      m.wall(0,8.394,.04,pitch-.317,.598,0xb9a48c,Skin.granite)
      line(3,pitch*.601,x=>{
        for(const s of sides)m.beam([x,8.959,.067],[x+s*pitch*.149,8.503,.067],.041,pier,4)
      })
      m.box(0,8.925,.098,pitch-.211,.118,.103,limestone)
      m.wall(0,4.747,.029,pitch-.348,.062,weathered)
      m.wall(0,4.635,.029,pitch-.553,.035,weathered)
      m.wall(0,7.548,.039,1.223,.166,0x806754,Skin.grille,19,1)
      for(const s of sides){
        m.wall(s*(pitch/2-.359),7.584,.029,.456,.086,limestone)
        m.wall(s*(pitch/2-.242),7.473,.029,.257,.121,limestone)
      }
    })
  })
}

function bays(m:Model){
  const width=half-start
  m.box(width/2,2.904,.026,width,.956,.311,stone,Skin.render)
  m.box(width/2,3.715,.061,width,.226,.304,limestone)
  m.box(width/2,7.994,.048,width,.143,.438,cement)
  for(let i=0;i<6;i++)m.at((i+.5)*pitch,0,0,0,()=>bay(m))
  line(7,width,x=>{
    x+=width/2
    m.box(x,3.517,.066,.32,4.434,.317,limestone,Skin.render)
    m.box(x,8.366,.117,.343,2.544,.366,pier,Skin.washed)
    m.detail(()=>{
      for(const y of [3.516,8.478]){
        m.box(x,y,.306,.256,.211,.279,weathered)
        m.box(x,y+.077,.462,.162,.166,.063,0x726557)
        m.box(x,y+.259,.209,.368,.149,.261,limestone)
      }
      m.box(x,7.712,.228,.162,.18,.054,stone)
      m.box(x,7.714,.26,.07,.042,.048,grey)
    })
  })
  m.at(width/2,8.251,.612,0,()=>{
    const lip:Slope=(t,u)=>[u*(width+.23)/2,t*.152,-.592*t]
    tiledSlope(m,lip,[0,.49,1],teal,8,cement)
  })
}

// The thin brick infill panels between the three stairwell windows have
// a chevron bond. The change of course is also visible on the returns.
function chevrons(m:Model,y:number,h:number){
  m.wall(0,y,.019,.676,h,0xb1a48d,Skin.granite)
  m.detail(()=>{
    const n=Math.round(h/.186)
    for(let i=0;i<n;i++){
      const b=y+h*i/n,k=(i%9-4)*.0027
      for(const s of sides){
        const l=s<0?-.337:0,a=s<0?b+.13+k:b
        const right=s<0?0:.337,d=s<0?b:b+.13+k
        m.quad([l,a,.033],[right,d,.033],[right,d+.019,.033],[l,a+.019,.033],limestone)
      }
    }
  })
}

function keys(m:Model,w:number,y:number,z:number,n:number){
  const pitch=w/n
  m.box(0,y-.027,z,w,.617,.153,cement,Skin.render)
  m.detail(()=>{
    m.wall(0,y+.019,z+.091,w,.525,weathered)
    line(n,w-pitch,x=>{
      const trace:V2[]=[[-.489,.061],[-.489,.591],[.488,.591],[.488,.059],[-.267,.059],[-.267,.485],
        [.266,.485],[.266,.204],[-.029,.204],[-.029,.337]]
      moulding(m,trace.map(([u,v])=>[x+u*pitch,y+v*.911]),z+.106,.048,.043,highlight,limestone)
    })
  })
}

function shoulder(m:Model){
  const w=r.end-r.half
  m.box(0,-.126,-1.268,w,12.991,2.536,wall,Skin.washed)
  casement(m,0,.148,.723,1.963,2,5)
  casement(m,0,4.852,.756,2.464,2,6)
  casement(m,0,9.365,.748,1.298,2,3)
  chevrons(m,2.15,2.579)
  chevrons(m,7.412,1.858)
  keys(m,w,11.914,.067,5)
  m.box(0,12.501,0,w+.152,.168,.393,limestone)
  for(const s of sides){
    m.box(s*(w/2-.234),12.655,.064,.503,.307,.226,stone)
    m.at(s*(w/2-.038),0,-.863,s*Math.PI/2,()=>keys(m,1.926,11.913,.032,3))
  }
}

function chimney(m:Model){
  m.box(0,10.674,0,1.869,6.281,1.837,wall,Skin.washed,.893)
  m.box(0,13.923,0,2.324,.173,2.216,cement)
  m.box(0,14.078,0,2.146,.363,2.026,limestone,Skin.render)
  m.box(0,14.408,0,1.935,.211,1.948,stone)
  for(const y of [16.036,16.812]){
    m.box(0,y,0,1.966,.127,1.993,limestone)
    facade(m,2.272,2.272,()=>{
      const end=(x:number,z:number):V3=>[x,y+.079+.111*(Math.abs(x)/1.136)**5,z]
      for(let i=-4;i<4;i++){
        const l=end(i*.284,.019),b=end((i+1)*.284,.019)
        m.quad(l,b,[b[0],b[1]+.072,.02],[l[0],l[1]+.072,.02],limestone)
        m.quad([l[0],l[1]+.072,.02],[b[0],b[1]+.072,.02],[b[0]*.619,y+.192,-.403],[l[0]*.619,y+.192,-.403],pier)
        m.beam(l,b,.052,cement,4)
        m.quad(l,[l[0]*.712,y-.063,-.459],[b[0]*.712,y-.063,-.459],b,weathered)
      }
    })
  }
  m.box(0,16.948,0,1.588,.213,1.568,pier)
  m.box(0,17.125,0,1.261,.081,1.246,limestone)
  m.column(0,17.205,0,.307,.013,0x393630,16)
  m.detail(()=>{
    facade(m,1.553,1.553,()=>{
      for(const s of sides){
        m.box(s*.52,17.118,.024,.485,.184,.124,stone)
        moulding(m,[[s*.766,17.268],[s*.338,17.268],[s*.338,17.145],[s*.54,17.145],[s*.54,17.192]],.094,.031,.033)
      }
    })
  })
}

function fireWall(m:Model){
  const p:V2[]=[[17.623,10.617],[30.157,10.617],[30.157,12.049],[29.861,12.124],[29.751,12.876],[29.284,13.306],[25.292,13.416]]
  for(let j=0;j<=18;j++){
    const t=Math.PI*j/18
    p.push([ridgeZ+1.196*Math.cos(t),13.423+1.031*Math.sin(t)])
  }
  p.push([18.424,13.41],[17.621,12.316])
  panel(m,p,-.21,.21,wall,cement,([x,y,z])=>[-z,y,x])
  // Both sides of this fire break are exposed above the adjoining slopes.
  for(let i=1;i<p.length;i++){
    const [x,y]=p[i],[u,v]=p[(i+1)%p.length]
    m.tri([.21,10.619,ridgeZ],[.21,v,u],[.21,y,x],wall,Skin.washed)
  }
  for(const s of sides){
    for(let i=2;i<p.length-1;i++){
      const [x,y]=p[i],[u,v]=p[i+1]
      m.beam([s*.188,y,x],[s*.188,v,u],.078,limestone,5)
      m.detail(()=>m.beam([s*.211,y-.156,x],[s*.211,v-.156,u],.039,weathered,4))
    }
  }
}

function centre(m:Model){
  // UV height follows the full south face, to keep runoff strongest
  // just beneath the coping instead of streaking down to the foot.
  m.box(0,-.164,28.842,2*r.half,9.62,2*(r.gate-28.842)-.038,wall,Skin.washed,.878)
  m.wall(0,-.151,r.gate,2*r.half,9.61,wall,Skin.washed,2*r.half,1,.891)
  m.at(0,0,r.gate,0,()=>engineeringGate(m))
  m.box(0,9.261,28.658,2*r.half,2.223,3.291,stone,Skin.render)
  line(3,4.982,x=>m.at(x,0,30.312,0,()=>casement(m,0,9.537,2.132,1.191,4,3)))
  m.box(0,9.378,r.gate-.093,8.804,.184,.382,limestone)
  for(const s of sides){
    const w=(r.end+r.half)/2
    m.at(s*w,0,r.shoulder,0,()=>shoulder(m))
    m.at(s*4.807,0,29.237,0,()=>chimney(m))
    m.at(s*5.123,0,0,0,()=>fireWall(m))
    m.at(s*4.292,0,r.gate+.061,0,()=>{
      m.box(0,9.131,0,.564,.528,.224,limestone)
      m.detail(()=>{
        moulding(m,[[-.217,9.545],[.187,9.545],[.187,9.22],[-.097,9.22],[-.097,9.428],[.041,9.428]],.129,.038,.04)
      })
    })
  }
}

// The narrow roof across the south range meets the four larger roofs.
// Its middle section extends further back between the two chimney stacks.
function roof(m:Model,center:boolean){
  const z=center?24.638:ridgeZ,w=center?10.491:62.384,end=center?31.577:edge
  const y=center?11.217:eave,tall=center?13.493:ridge
  m.box(0,10.887,z,w-.568,.187,end*2-z*2-1.542,stone,Skin.render)
  for(const s of sides)m.at(0,y,z,s>0?0:Math.PI,()=>{
    const depth=s>0?end-z:z-(center?16.948:18.513)
    const tile:Slope=(t,u)=>[u*w/2,(tall-y)*t*(.73+t*.27)+(center?.226*Math.pow(u,8)*(1-t):0),depth*(1-t)]
    tiledSlope(m,tile,[0,.115,.379,.672,1],teal,center?14:26,cement,false,center?'carved':true)
  })
  m.box(0,tall-.06,z,w+.155,.264,.268,limestone)
}

export function engineeringRear(m:Model){
  m.box(0,-.182,(r.wall+17.556)/2,2*half,11.173,r.wall-17.556,wall,Skin.washed)
  m.box(0,deck-.017,16.283,half*2+.679,.638,3.396,limestone)
  m.box(0,10.256,16.716,half*2+.125,.37,4.082,cement)
  for(const s of sides){
    m.at(s>0?start:-half,0,r.wall,0,()=>bays(m))
    line(4,11.59,x=>{
      m.box(x+s*21.183,deck,14.862,.423,6.111,.506,stone)
      m.box(x+s*21.183,9.891,14.837,.675,.337,.577,highlight)
      m.at(x+s*21.183,0,17.542,Math.PI,()=>windowBay(m,0,5.981,0,2.111,3.157,grey,3,5))
    })
    cloudRail(m,[s*14.583,deck+.55,14.825],[s*26.971,deck+.55,14.825],5)
  }
  roof(m,false)
  roof(m,true)
  centre(m)
}
