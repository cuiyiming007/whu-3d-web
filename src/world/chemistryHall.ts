import { Model, Skin } from './mesh.ts'
import { type V2, type V3, lerp } from './math.ts'
import { line, sides } from './details.ts'
import { arcAt, arc, endAngle, fromAngle, drumR, road } from './chemistryPlan.ts'
import { tiledRim } from './tiledRim.ts'
const tile=0x286770,wall=0xd7cfc1,cove=0xbcb4a8,glass=0x233c4e
const high=9.581

function vents(m:Model) {
  // Two separate, shallow blue roofs to the north of the drum. The smaller
  // one turns the corner of the link. Keep the apron visible below the lip.
  const sheet=0x287cc2
  function shed(l:number,r:number,b:number,f:number,y:number){
    m.box((l+r)/2,high-.022,(b+f)/2,r-l-.671,y-high-.061,f-b-.452,0x8d8983,Skin.render)
    m.box((l+r)/2,y-.12,(b+f)/2,r-l,.119,f-b,0xc4c6bc)
    m.quad([l,y+.162,b],[l,y+.162,f],[r,y,f],[r,y,b],sheet,Skin.sheet,(f-b)*3.791,r-l)
  }
  shed(46.773,61.911,-47.778,-34.912,12.886)
  shed(46.754,57.931,-34.865,-27.492,13.438)
  shed(51.133,54.574,-27.506,-24.861,13.433)
  for(const [x,z] of [[47.256,-47.962],[47.208,-34.775]]){
    m.column(x,high,z,.188,8.342,0xe1ddd3,8)
    m.column(x,high+8.301,z,.264,.197,0xe4dfcb,8)
    for(const h of [1.611,3.473,5.572,7.624])m.box(x-.073,high+h,z,.696,.096,.144,0x777a73)
  }

  // Flat platform with rectangular ducts returning to a bank of fans.
  function duct(x:number,z:number,w:number,d:number,y:number){
    m.box(x,high+y,z,w,.874,d,0xbcb4a6,Skin.panel)
    const alongX=w>d,len=alongX?w:d
    line(Math.ceil(len/1.15)+1,len-.083,t=>m.box(x+(alongX?t:0),high+y-.035,
      z+(alongX?0:t),alongX?.047:w+.065,.939,alongX?d+.067:.047,0x928e87))
  }
  duct(46.744,-56.327,1.287,8.876,.868)
  duct(42.715,-52.449,7.424,1.101,.865)
  duct(40.464,-58.27,1.117,8.331,.468)
  duct(43.509,-61.887,4.977,1.099,.468)
  duct(37.113,-61.889,5.662,1.1,.467)
  duct(34.614,-64.634,1.186,4.436,.467)
  m.box(39.231,high,-52.533,1.609,1.534,1.515,0xaaa69e,Skin.panel)
  m.box(40.438,high,-54.037,1.592,1.192,1.589,0x9e9a90,Skin.panel)
  for(const [x,z,n] of [[46.672,-62.788,3],[42.949,-64.162,2]]){
    m.box(x,high,z,2.615,1.447,n*1.305,0xa39e90,Skin.grille)
    m.box(x,high+1.432,z,2.734,.142,n*1.305+.062,0xdad5cb)
    for(const s of sides)line(n,(n-1)*1.305,v=>{
      m.column(x+s*.631,high+1.568,z+v,.536,.081,0x706e6a,10)
      m.column(x+s*.631,high+1.646,z+v,.215,.076,0x8f8e7f,8)
    })
  }
}

function hallWindow(m:Model,k:number) {
  const open=k<=5||[7,8,9,11,16,19,23,24].includes(k),shift=k===11?5:0
  const y=1.206,w=1.283,h=6.921
  m.wall(0,y,.068,w+.104,h+.032,0x222828)
  m.wall(0,y+.034,.083,w,h-.063,glass,Skin.glass)
  m.detail(()=>{
    m.box(0,y-.071,.08,w+.108,.086,.203,0xc4c1b6)
    for(const j of [.881,1.473,2.666,3.894,5.091,6.016])
      m.wall(0,y+j,.109,w,.028,0x273233)
    if(open) {
      const t=y+.913+shift*.908
      m.quad([-.638,t,.542],[.638,t,.542],[.638,t+.537,.082],[-.638,t+.537,.082],0x90a8b3,Skin.glass)
      m.beam([0,t,.556],[0,t+.549,.09],.015,0x606d70,4)
    }
    // Paired brackets, visible between the last windows above the stair.
    if(k<6)for(const s of sides){
      const x=1.385+s*.401
      m.box(x,1.581,.302,.047,.042,.574,0x8e8e83)
      m.box(x,1.133,.56,.047,.484,.062,0x7f817a)
    }
    if(k<6)m.box(1.385,1.586,.559,1.162,.042,.051,0x898b87)
  })
}

/** Chuanglong Hall is a circular segment. The radial window bays stop
 * at the light wall to the south of the main stair. Only the rim is tiled. */
export function auditorium(m:Model) {
  const n=arc.length-1,R=drumR
  const ring:V2[]=[...arc,[22.49,-52.662],[42.221,-34.631],[52.21,-24.086]]
  m.polygon(ring,high,0x797876,Skin.paving)
  for(let j=0;j<n;j++){
    const a=lerp(fromAngle,endAngle,j/n),b=lerp(fromAngle,endAngle,(j+1)/n),t=(a+b)/2
    const p=(angle:number,r:number,y:number):V3=>{
      const [x,z]=arcAt(angle,r)
      return [x,y,z]
    }
    const rim=(r:number,y:number,h:number,c:number,skin:number=0)=>{
      m.quad(p(a,r,y),p(b,r,y),p(b,r,y+h),p(a,r,y+h),c,skin,Math.abs(b-a)*r,h)
    }
    rim(R,road-.612,.691-road,0x343639,Skin.grille)
    rim(R+.166,.028,1.031,wall,Skin.slip)
    rim(R+.091,1.119,7.034,wall,Skin.slip)
    rim(R+.141,8.139,1.671,cove,Skin.slip)
    for(const y of [.967,8.098,9.621])rim(R+.345,y,.218,wall)
    const [x,z]=arcAt(t,R+.085)
    m.at(x,0,z,t,()=>{
      hallWindow(m,n-j-1)
      if(j%3===1)m.box(0,road-.241,0,.714,.461-road,.623,0xa4a18d,Skin.ashlar)
    })
    m.quad(p(a,R+.399,9.789),p(b,R+.399,9.789),p(b,R-4.473,12.061),p(a,R-4.473,12.061),tile,Skin.roof,
      (b-a)*R,5.381)
    rim(R-4.486,high,2.51,cove,Skin.render)
    m.beam(p(a,R+.355,9.827),p(b,R+.355,9.827),.097,0x2a474f,6)
    if([1,5,9,13].includes(j))m.detail(()=>{
      // Downpipes and short gallery of outside condensers on the north return.
      const drain=0xe2dfd4
      m.beam(p(b,R+.273,9.492),p(b,R+.416,9.866),.103,drain,7)
      m.beam(p(b,R+.273,.048),p(b,R+.273,9.564),.101,drain,7)
      if(j<10){
        m.beam(p(b,R+.437,9.861),p(b,R-4.439,12.199),.102,drain,7)
        m.at(x,0,z,t,()=>{
          for(const s of sides){
            m.box(s*1.13,.883,.364,1.044,.717,.633,0xc9c7b6)
            m.wall(s*1.13,.895,.705,1.021,.687,0xeae7dd,Skin.compressor)
          }
        })
      }
    })
    if(j%5===4)m.beam(p(b,R+.397,9.783),p(b,R-4.457,12.082),.131,0x325966,5)
  }
  // Straight return beside the west entry. The last four tall windows
  // are perpendicular to the colonnade underneath the glazed canopy.
  m.at(22.504,0,-62.603,-Math.PI/2,()=>{
    m.box(0,road-.558,-.411,19.934,high-road+.597,.867,wall,Skin.slip)
    m.box(0,.278,.073,19.988,.496,.341,cove)
    line(4,9.321,u=>m.wall(u-3.687,1.206,.069,1.31,6.921,glass,Skin.curtain,1,6))
    m.wall(5.867,.85,.098,1.973,2.426,0x8c7a56,Skin.panel,2,1)
    m.box(5.867,.822,.049,.041,2.464,.25,0x635749)
    for(const t of sides)m.box(5.867+t*.143,1.526,.185,.043,.647,.058,0xbaafa1)
  })
  m.box(54.041,road-.4,-25.32,4.27,13.708,2.187,cove,Skin.slip)
  m.at(40.998,0,-44.79,0,()=>{
    m.box(0,.911,0,11.628,16.571,15.758,wall,Skin.slip)
    m.at(5.863,0,0,Math.PI/2,()=>{
      m.wall(2.573,12.238,.036,2.031,3.216,0x325777,Skin.panel,2,1)
      for(const x of [-6.346,-3.415])m.wall(x,14.842,.068,1.941,1.191,glass,Skin.glass)
    })
    m.at(0,9.559,-7.91,Math.PI,()=>{
      m.wall(0,0,.068,8.344,6.627,0x3c4f58,Skin.curtain,6,6)
      m.box(0,6.671,.115,8.627,.206,.358,cove)
    })
    m.at(.109,17.481,0,0,()=>tiledRim(m,[[-2.767,5.536],[2.767,5.536],[2.767,-4.653],[-2.767,-4.653]],
      0,3.241,1.482,0,tile,cove,0x757672,true))
  })
  vents(m)
}
