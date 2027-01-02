import { Model, Skin } from './mesh.ts'
import { line, sides, turns } from './details.ts'
import { type V2 } from './math.ts'
import { cement, limestone, highlight, weathered } from './heritage.ts'
import { moulding, panel } from './stoneRelief.ts'

const tan=0xc5b69e,sepia=0x876f53

// Carved dragons terminate the low parapets. The eye projects from the
// slab, with a separate brow, scroll curling up and out and pointed fang.
function dragon(m:Model,s:number){
  const outline:V2[]=[[-.13,.041],[-.139,.967],[.21,1.013],[.446,1.058],[.772,1.255],[.933,1.411],
    [.996,1.613],[1.114,1.747],[1.254,1.786],[1.423,1.718],[1.501,1.578],[1.484,1.395],
    [1.365,1.181],[1.284,1.042],[1.363,.934],[1.478,.898],[1.674,.952],[1.607,.776],[1.49,.723],
    [1.602,.681],[1.712,.705],[1.688,.573],[1.523,.466],[1.36,.423],[1.14,.389],[1.071,.296],
    [1.161,.087],[1.269,-.016],[1.01,-.113],[.38,-.152],[.155,-.133]]
  const pts=(path:V2[])=>path.map(([u,v]):V2=>[s*u,v])
  panel(m,pts(outline),-.148,.163,tan,weathered)
  m.detail(()=>{
    function scroll(x:number,y:number,w:number,h:number,t:number,n=1,thick=.045){
      const p:V2[]=Array.from({length:34},(_,j)=>{
        const r=1-j/37,a=t+j*.454*n
        return [x+w*r*Math.cos(a),y+h*r*Math.sin(a)]
      })
      moulding(m,pts(p),.181,thick,.061,highlight,sepia)
    }
    scroll(1.236,1.489,.303,.314,-2.166,1,.046)
    scroll(1.085,1.096,.123,.113,-2.356,-1,.029)
    scroll(.259,.718,.317,.284,1.027,-1)
    scroll(.453,.271,.364,.317,.789,-1,.051)
    scroll(.936,.346,.142,.149,.799,-1,.024)
    scroll(1.062,.044,.323,.261,1.046,-1)
    m.ellipsoid(.974*s,.774,.18,.226,.164,.121,limestone,12,6)
    m.ellipsoid(1.057*s,.778,.244,.077,.081,.057,weathered,8,4)
    const edge=(path:V2[],z:number,w:number)=>moulding(m,pts(path),z,w,.065,highlight,sepia)
    edge([[.095,.81],[.313,.913],[.532,.857],[.693,.932],[.929,1.017],[1.029,.956],
      [1.151,.902],[1.202,.79],[1.308,.73],[1.493,.814],[1.574,.872]],.233,.057)
    edge([[.858,.514],[1.024,.586],[1.122,.619],[1.295,.562],[1.466,.613],[1.58,.68]],.219,.058)
    edge([[.539,.819],[.633,.65],[.741,.66],[.822,.871],[.967,.941]],.243,.034)
    m.beam([1.438*s,.521,.124],[1.367*s,.282,.168],.069,limestone,7,.018)
    m.box(s*.022,-.044,.157,.16,1.231,.148,cement)
    m.column(s*.022,1.114,.141,.163,.124,highlight,8,.097)
  })
}

function rail(m:Model,w:number,n:number){
  m.box(0,0,0,w,.12,.257,cement)
  m.box(0,.537,0,w,.085,.157,limestone)
  line(n+1,w,x=>{
    m.box(x,.049,0,.146,.865,.174,limestone)
    m.detail(()=>{
      m.column(x,.861,0,.093,.169,tan,8,.087)
      for(const h of [.867,.937,1.013])m.column(x,h,0,.108,.048,highlight,8,.086)
    })
  })
  m.detail(()=>line(n,w-w/n,x=>{
    for(const s of sides){
      const u=x+s*w/(n*6)
      m.column(u,.087,0,.113,.171,tan,6,.051)
      m.column(u,.226,0,.054,.232,tan,6,.128)
      m.box(u,.403,0,.232,.162,.158,limestone)
      m.ellipsoid(u,.457,.069,.063,.049,.041,weathered,7,3)
    }
  }))
}

function vent(m:Model) {
  // The north pair have flared octagonal collars and a deep open mouth.
  m.column(0,-.68,0,.537,2.418,limestone,8,.561,Skin.granite)
  for(const [y,a,b,h] of [[1.097,.617,.853,.213],[1.301,.865,.865,.358],[1.653,.849,.573,.196],
    [1.821,.592,.537,.937],[2.754,.589,.747,.215],[2.967,.803,.809,.172],[3.132,.703,.677,.16]]){
    m.column(0,y,0,a,h,y===1.301?cement:limestone,8,b,Skin.granite)
  }
  for(const y of [1.352,1.617,1.861,2.724,3.073]) {
    const r=y<1.743?.89:y<2.767?.623:.843
    m.column(0,y,0,r,.079,highlight,8)
  }
  m.column(0,3.298,0,.507,.006,0x4a4138,8)
  m.detail(()=>turns.forEach(a=>m.at(0,0,0,a,()=>{
    m.wall(0,1.973,.528,.166,.452,weathered)
    m.ellipsoid(0,2.417,.52,.082,.118,.022,weathered,10,4,true)
    m.box(0,3.133,.572,.132,.266,.101,cement)
  })))
}

export function libraryTerrace(m:Model){
  const deck=0xb69e87
  m.box(0,-.651,0,27.106,.616,26.811,cement)
  m.box(0,-.081,0,27.514,.18,27.253,deck,Skin.paving)
  // Seen over the entrance, the solid middle section ends in a dragon
  // at each side. The stone rails next to them start at terrace level.
  m.box(0,.029,13.49,14.159,.644,.43,0xc1b3a1,Skin.granite)
  m.box(0,.627,13.488,14.376,.081,.482,0x826c59)
  m.box(0,.704,13.478,14.401,.064,.536,highlight)
  for(const s of sides){
    m.at(s*10.167,.113,13.53,0,()=>rail(m,4.412,3))
    m.at(s*7.927,.112,13.46,0,()=>dragon(m,-s))
    m.box(s*13.206,.084,-.914,.333,.632,28.658,limestone,Skin.ashlar)
    m.box(s*13.206,.702,-.915,.481,.134,28.74,0x948774)
    m.at(s*13.206,.806,0,s*Math.PI/2,()=>{
      for(const sign of sides){
        m.at(sign*10.028,0,0,0,()=>rail(m,4.356,3))
        m.box(sign*7.7,0,0,.31,.959,.293,tan)
        m.box(sign*7.712,.899,0,.431,.091,.437,highlight)
      }
    })
  }
  // The low rear parapet stands on the higher ledge over the book stacks.
  m.at(0,.661,-15.481,0,()=>{
    m.box(0,-.577,0,26.717,.966,.33,0xc0a18c,Skin.ashlar)
    m.box(0,.389,0,26.777,.135,.459,0x9b8974)
    for(const s of sides){
      m.at(s*13.035,0,.632,0,()=>vent(m))
      m.at(s*10.211,.494,.011,Math.PI,()=>rail(m,4.348,3))
      m.at(s*7.927,.494,.011,Math.PI,()=>dragon(m,s))
    }
  })
}
