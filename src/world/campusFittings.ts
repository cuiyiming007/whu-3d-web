import { Model, Skin } from './mesh.ts'
import { facade, line, sides } from './details.ts'
import { shade } from './math.ts'

/** Whitewashed teaching blocks have a raised rim, a recessed gravel roof and
 * a drip cap. Keep the rim visible from either side at pedestrian height. */
export function parapet(m:Model,w:number,d:number,h:number,col:number,depth=.57) {
  m.slab(0,h-depth+.018,0,w,d,0x989993,Skin.paving)
  facade(m,w,d,width=>{
    m.box(0,h-depth-.05,-.096,width,depth,.194,col,Skin.render,.89)
    m.box(0,h-.05,-.09,width+.08,.086,.29,shade(col,.91))
  })
}

// The upper transom is separate from the two tall leaves. Ground-floor bars
// are geometry, so the glazing remains visible (including after dark).
export function sash(m:Model,x:number,y:number,w:number,h:number,
  trim:number,glass:number,bars?:'vertical'|'horizontal',n=2) {
  m.wall(x,y-.062,.014,w+.155,h+.144,0x726e62)
  m.wall(x,y,.04,w,h,glass,Skin.glass,n,1,.88)
  m.wall(x,y+h*.734,.055,w,.062,trim)
  m.detail(()=>{
    m.box(x,y-.133,.072,w+.26,.104,.23,0xc5c4b9)
    for(let i=1;i<n;i++)m.wall(x+w*(i/n-.5),y,.066,.051,h,trim)
    for(const s of sides) {
      m.wall(x+s*(w/2+.019),y,.063,.055,h,trim)
      m.wall(x,y+(s>0?h:-.044),.063,w+.075,.047,trim)
    }
    if(!bars)return
    const vertical=bars==='vertical', metal=vertical?0x484840:0xb3b5ae
    line(vertical?Math.ceil(w/.117):4,w-.135,a=>m.wall(x+a,y,.107,.017,h,metal))
    line(vertical?3:Math.ceil(h/.133),h-.16,b=>m.wall(x,y+h/2+b,.111,w,.019,metal))
  })
}

/** Outdoor compressor, steel supports and, on low walls, a lockable cage. */
export function condenser(m:Model,x:number,y:number,stack=1,cage=false,light=false) {
  m.detail(()=>m.at(x,y,0,0,()=>{
    const ivory=light?0xf0efe9:0xdad9c9,iron=light?0x7c786e:0x504e46
    for(let j=0;j<stack;j++){
      const a=.88*j
      m.box(0,a,.29,1.01,.72,.45,ivory,Skin.render,.78)
      // A visible fan disc behind the horizontal protective grille.
      m.beam([-.116,a+.36,.536],[-.116,a+.36,.523],.306,light?0xb5b6ad:0x575b58,12,0)
      m.wall(.327,a+.54,.531,.185,.061,0x9e9e96)
      for(let i=-4;i<=4;i++) {
        const h=i*.062,w=2*Math.sqrt(.09-h*h)
        m.wall(-.116,a+.353+h,.547,w,.018,ivory)
      }
      for(const s of sides){
        m.box(s*.336,a-.068,.272,.059,.072,.62,iron)
        if(!cage){
          const depth=light?.281:.53
          m.beam([s*.335,a-depth,.008],[s*.335,a-.044,.494],.025,iron,4)
          if(light)m.box(s*.335,a-depth,.029,.062,depth,.039,iron)
        }
      }
    }
    if(cage) {
      const h=stack*.88+.075
      for(const s of sides)m.box(s*.579,-.154,.328,.034,h,.65,iron,Skin.grille)
      line(9,1.114,u=>m.wall(u,-.143,.663,.017,h,iron))
      for(const v of [-.15,h-.19,.67])m.box(0,v,.663,1.192,.036,.046,iron)
    }
  }))
}

export function drain(m:Model,x:number,h:number,col:number) {
  m.column(x,.022,.136,.069,h,col,7)
  m.detail(()=>{
    for(let y=1;y<h;y+=3.38)m.column(x,y,.136,.083,.074,0x756f65,7)
  })
}

/** Powder-coated aluminium frames with a narrower top light. The transom,
 * sill and middle mullion project from the pane at walking distance. */
export function officeWindow(m:Model,x:number,y:number,w:number,h:number,panes:number,
  tint=0x465c65,frame=0x42494b,transom=.748) {
  m.wall(x,y-.071,.032,w+.126,h+.125,0x555754)
  m.wall(x,y,.046,w,h,tint,Skin.glass,panes,1,.803)
  m.wall(x,y+h*transom,.062,w,.061,frame)
  m.detail(()=>{
    m.box(x,y-.106,.082,w+.201,.089,.228,0xb9b5aa)
    m.wall(x,y+h,.097,w+.08,.085,0x474844)
    for(let i=0;i<=panes;i++)m.wall(x+w*(i/panes-.5),y,.081,i===panes/2?.083:.046,h,frame)
  })
}

export function coolingUnits(m:Model,n:number,pitch=1.36) {
  m.slab(0,.044,0,n*pitch,1.345,0x716e68)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*pitch
    m.box(x,.027,0,1.134,1.367,1.162,0xb7b7b4,Skin.render,.84)
    m.wall(x,.229,.602,.982,.957,0x5d6769,Skin.grille,10,1)
    m.detail(()=>{
      m.box(x,1.347,0,1.181,.093,1.185,0xdddcd1)
      m.column(x,1.409,0,.419,.094,0x677071,9)
    })
  }
}

/** The relief characters are polished on top, with a brown return and a
 * fine shadow below the baseline. */
export function goldLetters(m:Model,x:number,y:number,z:number,w:number,h:number,words:string){
  m.label(x,y,z,w,h,words,'#cd9f51','transparent',undefined,c=>{
    const {width:a,height:b}=c.canvas
    const gold=c.createLinearGradient(0,b*.095,0,b*.894)
    for(const [i,ink] of ['#825320','#ffdf8d','#aa711d','#ffe393','#9b651c','#f4c66e'].entries())
      gold.addColorStop(i/5,ink)
    const letters=Array.from(words)
    c.font='bold '+Math.floor(.814*b)+'px "KaiTi","STKaiti","Kaiti SC","Noto Serif CJK SC",serif'
    c.textAlign='center'
    c.textBaseline='middle'
    c.lineJoin='round'
    c.lineWidth=b*.019
    for(const [i,ch] of letters.entries()){
      const u=(i+.5)*a/letters.length
      c.strokeStyle='#543c27'
      c.strokeText(ch,u,b*.561)
      c.strokeStyle='#a17236'
      c.strokeText(ch,u,b*.517)
      c.fillStyle=gold
      c.fillText(ch,u,b*.517)
    }
  })
}
