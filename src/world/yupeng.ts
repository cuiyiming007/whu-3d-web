import { Skin, Model } from './mesh.ts'
import { line, sides } from './details.ts'
import { yupeng, yupengEntry, yupengLevels, yupengWing } from './advancedPlan.ts'
import { coolingUnits } from './campusFittings.ts'
import { tiledRim } from './tiledRim.ts'
import { tileApron } from './campusEaves.ts'
import { instituteDoor } from './yupengDoor.ts'

const white=0xedece8,shadow=0xc5cac7,gray=0xc6cbcd,aluminum=0x475251
const grille=0xc5897f,glass=0x49616a,tile=0x1c9eaa
const {ground,pitch,ninth,rise}=yupengLevels
const top=ground+7*pitch,eave=top+ninth,terrace=top-pitch
const {half,depth,tower,recess,bay}=yupengWing
const core=yupengEntry.edge

function pane(m:Model,x:number,y:number,w:number,h:number,n=1,z=.037){
  m.wall(x,y-.046,z,w+.087,h+.122,aluminum)
  m.wall(x,y,z+.019,w,h,glass,Skin.glass,n,1,.848)
  m.detail(()=>{
    m.wall(x,y+.774*h,z+.038,w,.059,aluminum)
    for(let i=1;i<n;i++)m.wall(x+(i/n-.5)*w,y,z+.044,.057,h,aluminum)
  })
}

// Four groups of three windows alternate with bays of red metal louvers
// on each side. The ninth floor steps back behind the eaves.
function laboratories(m:Model,s:number){
  m.at(half*s,0,0,s*Math.PI/2,()=>{
    const vent=8.476,bar=vent/4,lo=ground+.477
    for(let j=0;j<8;j++){
      const b=j?ground+(j-1)*pitch:.107
      const y=j?b+.812:b+.191,h=j?2.125:3.406
      line(5,vent*4,(u,i)=>{
        m.wall(u,y-.305,.03,1.816,h+.612,0x605553)
        m.wall(u,y-.233,.066,1.751,h+.539,grille,Skin.louver)
        m.detail(()=>m.wall(u,y-.276,.083,.065,h+.56,0x77534c))
        if(i===4)return
        for(let k=1;k<=3;k++){
          const a=u+bar*k,door=j===0&&k===3&&i===1&&s<0
          pane(m,a,door?.152:y,1.741,h+(door?.223:0),2)
          if(j>0){
            m.wall(a,y+h+.049,.061,1.807,.503,0x8c9698,Skin.louver)
            m.box(a,b+.012,.193,2.083,.721,.34,white,Skin.panel)
            m.wall(a,y-.081,.398,1.811,.052,0x46525a)
            m.wall(a,y+h+.584,.079,1.804,.061,0x727b78)
          }
          if(door)m.detail(()=>{
            m.box(a,.043,.335,2.202,.119,.753,0xc4b9ac,Skin.granite)
            for(const t of sides)m.box(a+t*.118,1.028,.161,.044,.79,.048,shadow)
          })
        }
      })
      if(j===0){
        for(const t of sides)m.wall(t*18.65,.392,.063,1.531,3.631,grille,Skin.louver)
      }
    }
    for(let i=-8;i<=8;i++){
      if(i%4===0)continue
      m.box(i*bar,ground-.121,.315,bar-.01,.808,.624,white,Skin.panel)
    }
    for(let i=-8;i<=7;i++){
      const v=(i+.5)*bar
      if(i%4===0||(i+1)%4===0){
        m.box(v,.04,.246,.295,top-.06,.535,white,Skin.panel)
      }else{
        m.box(v,.11,.267,.36,lo-.291,.549,white,Skin.panel)
        m.box(v,lo-.21,.192,.315,top-lo+.211,.406,white,Skin.panel)
      }
    }
    m.box(0,top-.431,.021,depth*2+.251,.466,1.434,white,Skin.panel)
  })
}

function towerFace(m:Model,s:number){
  const w=half-tower,x=(half+tower)/2*s,slot=w-2*bay
  // The undercut ends at a dark back wall between two substantial piers.
  m.wall(x,.071,-recess+.045,slot,ground-.123,0x596264,Skin.panel)
  for(const t of sides)m.box(x+t*(w-bay)/2,-.419,-recess*.5+.131,bay,ground+.504,recess+.271,white,Skin.panel)
  for(let j=0;j<7;j++){
    const b=ground+j*pitch
    line(4,4.052,u=>{
      pane(m,x+u,b+.727,.907,2.583)
      if(j<5){
        m.wall(x+u,b+3.371,.058,.946,.527,0x626960,Skin.louver)
        m.box(x+u,b-.322,.259,1.017,.947,.554,white,Skin.panel)
      }
    })
  }
  line(5,5.403,u=>m.box(x+u,ground,.213,.437,top-ground-.28,.478,white,Skin.panel))
  for(const t of sides)m.box(x+t*(w*.25+1.347),ground,.167,w/2-2.803,top-ground-.221,.411,white,Skin.panel)
  m.box(x,ground-.236,.188,w,.799,.489,white,Skin.panel)
  m.box(x,top-.38,0,w+.231,.427,1.418,white,Skin.panel)
}

function connection(m:Model,front:boolean){
  const w=2*tower,span=w/6
  const sill=ground+pitch
  // Seven tall slots on either side of the seal. The windows are
  // recessed behind continuous pale side cheeks and the lower spandrel.
  m.box(0,ground-.074,.181,w+.106,2.255,.535,white,Skin.panel)
  m.box(0,ground+2.151,.211,4.335,2.455,.52,white,Skin.panel)
  for(const s of sides){
    line(7,8.101,x=>{
      const u=6.779*s+x
      pane(m,u,ground+2.126,1.069,2.164)
      m.box(u+s*.672,ground+2.162,.207,.296,2.178,.455,white,Skin.panel)
      m.detail(()=>{
        const a=u-.472,b=u+.471,y=ground+2.177
        m.quad([a,y,.062],[b,y,.062],[b,y+1.51,.283],[a,y+1.51,.283],0x354550,Skin.glass)
        m.box(u,y+1.506,.282,.997,.087,.071,aluminum)
      })
    })
    m.box(s*(tower-.286),ground-.071,.167,.719,terrace-ground+.069,.592,white,Skin.panel)
  }
  m.box(0,sill+.19,.323,w,.164,.766,white,Skin.panel)
  // The five rows of windows finish a full storey below the tower cornice.
  for(let j=0;j<5;j++){
    const y=sill+j*pitch
    line(6,w-span,x=>{
      const width=span-.744
      pane(m,x,y+.917,width,2.241,3)
      if(j<4)m.wall(x,y+3.406,.187,width+.113,1.421,grille,Skin.louver)
      m.box(x,y+.721,.392,width+.172,.201,.853,white,Skin.panel)
      m.box(x,y+3.212,.354,width+.167,.194,.745,white)
      if(j===0&&!front)m.detail(()=>{
        m.box(x-.481,y+.364,.738,1.143,.53,.691,shadow)
        m.wall(x-.481,y+.388,1.097,.951,.484,0x95a19e,Skin.compressor,1,1)
      })
    })
  }
  line(7,w,x=>{
    m.box(x,sill+.293,.412,.632,terrace-sill-.862,.913,white,Skin.panel)
    m.box(x,sill+.291,.917,.451,terrace-sill-.862,.176,gray,Skin.panel)
  })
  instituteDoor(m,front,ground,w)
  m.at(0,terrace-.24,.534,0,()=>tileApron(m,w+.41,3.533,1.928,tile,white))
  // Low photovoltaic arrays behind the apron on the inset terrace.
  m.box(0,terrace-.19,-5.128,w+.035,.229,10.273,gray)
  m.box(0,terrace-.111,-5.012,w-.117,1.726,4.357,gray,Skin.panel)
  for(let i=0;i<3;i++){
    const z=-3.767-i*1.338
    m.box(0,terrace+1.634,z,w-.931,.118,1.26,0x384c5a)
    m.detail(()=>line(20,w-1.079,u=>m.slab(u,terrace+1.759,z,.049,1.275,0xb2babe)))
  }
  m.box(0,terrace+1.557,-3.052,w,.32,.189,white)
  m.box(0,terrace+1.849,-3.054,w,.138,.231,shadow)
}

function clerestory(m:Model,x:number,z:number,w:number,d:number) {
  m.box(x,top-.054,z,w,eave-top+.11,d,0x90968e,Skin.panel)
  for(let j=0;j<4;j++)m.at(x,top,z,j*Math.PI/2,()=>{
    const a=j%2?d:w,b=j%2?w:d,n=Math.max(2,Math.round(a/4.806))
    const pitch=(a-.524)/n
    m.wall(0,.251,b/2+.032,a-.472,eave-top-.593,glass,Skin.curtain,n*3,1,.856)
    line(n+1,a-.526,u=>m.box(u,0,b/2+.071,.467,eave-top,.315,shadow))
    line(n,(n-1)*pitch,u=>{
      m.wall(u,2.518,b/2+.074,pitch-.39,.063,aluminum)
      for(const s of sides)m.wall(u+s*pitch*.163,.157,b/2+.073,.057,2.988,aluminum)
    })
    m.box(0,.16,b/2+.174,a-.372,.055,.053,aluminum)
  })
}

function crown(m:Model) {
  const l=half-.428,r=tower+.675,a=depth-.428,b=11.537
  clerestory(m,0,0,r*2,b*2)
  for(const s of sides)clerestory(m,s*(l+r)/2,0,l-r,a*2)
  tiledRim(m,[[-l,a],[-r,a],[-r,b],[r,b],[r,a],[l,a],[l,-a],[r,-a],[r,-b],[-r,-b],[-r,-a],[-l,-a]],
    eave,3.293,rise,.038,tile,white,0xbabab3,true)
  m.at(0,eave+.052,0,0,()=>{
    m.box(0,0,0,12.929,4.583,9.215,0xcacdcc,Skin.panel)
    m.box(0,4.529,0,13.174,.175,9.458,0xaab4b4)
    for(const x of [-3.627,2.772]){
      m.box(x,4.701,.59,3.514,.774,1.793,0x616e70,Skin.grille)
      m.box(x,5.438,.59,3.544,.096,1.822,aluminum)
    }
    for(const z of [-7.88,7.88])m.at(1.978,.06,z,0,()=>coolingUnits(m,8))
    for(const s of sides){
      m.at(0,0,0,s>0?0:Math.PI,()=>{
        m.wall(0,.621,4.624,9.12,2.753,0x5b6665,Skin.louver)
        for(const j of [-1,0,1])m.box(j*3.16,.591,4.67,.119,2.884,.128,gray)
      })
      // In profile the stacks form three pairs at regular intervals.
      // The last, lower pair lines up along the short edge of the roof.
      for(const z of [-18.79,-5.951,6.417]){
        m.box(s*16.975,.174,z,5.902,3.783,2.637,white,Skin.panel)
        for(const j of sides)vent(m,s*16.975+j*1.423,z,3.932)
      }
      m.box(s*16.912,.427,17.314,2.747,2.967,5.324,white,Skin.panel)
      for(const j of sides)vent(m,s*16.912,17.314+j*1.355,3.345)
      m.at(s*16.638,2.269,11.723,Math.PI*.5,()=>coolingUnits(m,3))
      m.box(s*16.638,0,11.723,2.861,2.289,6.603,shadow)
    }
  })
}

function vent(m:Model,x:number,z:number,h:number){
  m.column(x,h,z,.34,1.246,white,12)
  m.column(x,h+1.24,z,.442,.102,gray,12)
  m.column(x,h+1.342,z,.405,.216,aluminum,12)
  m.column(x,h+1.539,z,.618,.357,white,12,.302)
}

export function yupengBuilding(m:Model){
  m.at(yupeng.x,0,yupeng.z,yupeng.yaw,()=>{
    m.box(0,-.588,0,tower*2+.024,ground+1.117,2*(core+yupengEntry.glass),shadow,Skin.panel)
    m.box(0,ground-.056,0,tower*2+.021,terrace-ground+.096,core*2,white,Skin.panel,.82)
    m.box(0,terrace,0,tower*2+.179,pitch,22.851,white,Skin.panel)
    for(const s of sides){
      const x=s*(half+tower)/2
      m.box(x,ground-.021,0,half-tower,top-ground+.014,depth*2,white,Skin.panel,.83)
      m.box(x,-.553,0,half-tower,ground+.574,(depth-recess)*2,shadow,Skin.panel)
      laboratories(m,s)
      m.at(0,0,0,s>0?0:Math.PI,()=>{
        for(const sign of sides)m.at(0,0,depth,0,()=>towerFace(m,sign))
        m.at(0,0,core,0,()=>connection(m,s>0))
      })
    }
    crown(m)
  })
}
