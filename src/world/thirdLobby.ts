import { type Model, Skin } from './mesh.ts'
import type { V2, V3 } from './math.ts'
import { line, sides } from './details.ts'
import { entry, thirdHall } from './thirdPlan.ts'

const frame=0x475257,glass=0x324349,ivory=0xe2dbca
const {inside,back,open,leaf,fold,clear}=thirdHall
const {mid,half,y,front}=entry,depth=front-back

// The bottom of each leaf is kick plate, not glazing. The upright
// divisions continue through the three small rows above the doors.
function leaves(m:Model,w:number,count:number,start:number,span:number,handles:boolean) {
  const step=w/count,a=start*step-w/2
  m.wall(a+span*step/2,.03,0,span*step,clear-.015,glass,Skin.curtain,span,1,.765)
  m.box(a+span*step/2,.02,.01,span*step,.342,.078,0x596372,Skin.metal)
  line(span+1,step*span,u=>m.box(a+u+span*step/2,.008,.016,.056,clear,.063,frame))
  m.detail(()=>{
    line(4,(clear-.358)*.6,u=>m.box(a+span*step/2,(clear+.358)/2+u,.037,step*span,.022,.029,frame))
    if(handles)for(const s of sides){
      const x=a+span*step/2+s*.071
      for(const h of [.927,1.19])m.box(x,h,.089,.021,.026,.118,0x9b9e97)
      m.box(x,.897,.148,.029,.344,.028,0xd3d1bf,Skin.patina)
    }
  })
}

function grille(m:Model,w:number,n:number,middle=false) {
  const transom=3.471-clear
  m.wall(0,clear,0,w,transom,glass,Skin.curtain,n,3,.723)
  line(n+1,w,x=>m.box(x,clear,.01,.052,transom,.071,frame))
  line(4,transom,u=>m.box(0,clear+transom/2+u-.019,.04,w,.048,.058,frame))
  if(middle){
    for(const s of sides){
      leaves(m,w,n,s<0?0:n-1,1,false)
      // Two leaves swing into the entrance hall on either side.
      m.at(s*(open-.026),.01,-fold/2,-s*Math.PI/2,()=>{
        leaves(m,fold,2,0,2,true)
        m.box(0,clear-.038,.017,fold,.047,.094,frame)
      })
    }
  }else leaves(m,w,n,0,n,true)
}

function backScreen(m:Model) {
  const trim=0x393f3c
  // Dark central opening, quatrefoils and pale piers visible down
  // the entrance axis. This closes the model behind the vestibule.
  m.wall(0,.012,0,2*inside,3.732,0xb4b3a8,Skin.render,6,3,.727)
  m.wall(0,.007,.019,2*inside,.138,0x615846)
  m.wall(0,.01,.043,1.336,2.272,0x1f2526)
  m.box(0,2.231,.084,1.78,.183,.167,trim,Skin.washed)
  m.wall(0,2.411,.042,3.49,.816,0x303235)
  for(const s of sides){
    m.box(s*.698,0,.086,.176,2.441,.173,trim,Skin.washed)
    m.box(s*.698,2.039,.089,.303,.165,.296,trim,Skin.washed)
    m.box(s*2.41,.013,.084,.194,2.972,.157,0x838276,Skin.washed)
    m.box(s*2.86,.01,.086,.716,2.163,.134,0x424743)
    m.wall(s*2.86,.069,.164,.622,1.978,0x285061)
  }
  m.detail(()=>{
    // Thin masonry bars alternate straight crosses and lozenges.
    line(9,3.467,x=>m.wall(x,2.426,.064,.028,.819,0x948e82))
    line(8,3.035,x=>line(2,.408,h=>{
      for(const s of sides)for(const t of sides){
        const p:V3=[x+s*.209,2.83+h,.089],q:V3=[x,2.83+h+t*.206,.089]
        m.beam(p,q,.023,0x878177,5)
      }
    }))
    m.box(0,2.809,.089,3.48,.042,.043,0x999388)
  })
}

export function thirdLobby(m:Model){
  m.box(0,-.187,-depth/2,2*half+.188,y+.187,depth+.109,0x94887a,Skin.terrazzo,.672)
  m.box(0,4.528,-depth/2,2*inside+.584,.147,depth+.032,0x887e72,Skin.render)
  m.at(0,y,-depth,0,()=>backScreen(m))
  for(const s of sides){
    const glassDepth=3.934,offset=depth-glassDepth
    m.at(s*(half+.052),y,-glassDepth/2,s*Math.PI/2,()=>grille(m,glassDepth,6))
    m.box(s*half,y,-depth+offset/2,.645,3.613,offset+.111,0xb4a58f,Skin.washed)
    m.box(s*(half+.05),y,-glassDepth,.518,3.594,.321,0xaba191,Skin.washed)
    m.box(s*(inside+.125),y,-glassDepth/2,.263,.527,glassDepth,0xa39682,Skin.washed)
    m.at(s*(mid+half)/2,y,.138,0,()=>grille(m,half-mid-.563,4))
  }
  m.at(0,y,.138,0,()=>grille(m,leaf*6,6,true))
  m.box(0,4.47,.127,2*half,.165,.161,0x938677,Skin.washed)
  for(const x of [-(mid+half)/2,0,(mid+half)/2]){
    m.column(x,4.572,1.142,.151,.066,0xb6aa93,11)
    m.column(x,4.546,1.142,.133,.039,0xf8f2d9,11)
  }
  m.detail(()=>{
    line(2,2.352,u=>{
      m.box(0,4.487,-depth*.5+u,1.336,.039,.179,0x665f52)
      m.box(0,4.468,-depth*.5+u,1.24,.026,.109,0xe4e1cd)
    })
    for(const z of [-1.619,-3.665])m.slab(0,y+.004,z,2*inside,.029,0x70685a)
  })
}

// Paired opal shades with tapered tips above a single wall bracket.
export function thirdSconce(m:Model){
  const iron=0x303238
  m.column(0,-.338,.069,.031,.436,iron,8,.054,Skin.patina)
  m.column(0,-.437,.069,.009,.103,iron,7,.033)
  for(const s of sides){
    const path:V2[]=[[0,-.218],[.021,-.113],[.043,-.063],[.116,-.008],[.148,.041],[.148,.12]]
    let a:V3=[0,-.218,.083]
    for(const [x,y] of path.slice(1)){
      const b:V3=[s*x,y,.128+x*.381]
      m.beam(a,b,.021,iron,6)
      a=b
    }
    m.column(s*.148,.112,.183,.032,.118,iron,9,.079)
    let x0=s*.148,r0=.071,h0=.225
    for(const [x,r,h] of [[.152,.077,.318],[.157,.069,.451],[.169,.046,.554],[.18,.005,.629]]){
      m.beam([x0,h0,.183],[s*x,h,.183],r0,0xfffae5,10,r,Skin.lacquer)
      x0=x*s
      h0=h
      r0=r
    }
    m.column(s*.148,.203,.183,.081,.027,iron,11)
  }
}

// Below the sloping handrail are two limed insets. The foot is closed
// with a scalloped cheek, above which the low post has two collars.
export function stairCheek(m:Model) {
  const a=entry.top-entry.front,b=entry.foot-entry.front,base=entry.base
  const yellow=0xe3cf8a
  for(const [z,h] of [[.334,y],[a,y],[b,base]]){
    m.box(0,.033,z,.316,h+1.026,.303,0xc1b5a3,Skin.washed)
    m.box(0,h+1.001,z,.332,.089,.323,ivory,Skin.washed)
    for(const v of [.957,1.176])m.box(0,h+v,z,.338,.05,.338,0xd1c6b7,Skin.washed)
    m.box(0,h+1.089,z,.305,.098,.303,0xaa9c89,Skin.washed)
  }
  const start=a+.014,end=b-.083
  const p=(u:number,v:number,x:number):V3=>[x,y+(base-y)*u+v,start+u*(end-start)]
  for(const h of [.108,.947]){
    m.box(0,y+h-.061,(a+.334)/2,.144,.123,a-.334,ivory,Skin.washed)
    m.beam(p(0,h,0),p(1,h,0),.099,ivory,4)
  }
  for(const i of [0,1]){
    const l=.057+i*.477,r=l+.414
    for(const s of sides){
      const edge=(u:number,t:number,h:number,z:number,d:number,col:number)=>
        m.quad(p(u,h,d*s),p(t,h,d*s),p(t,z,d*s),p(u,z,d*s),col)
      edge(l,r,.164,.693,.074,yellow)
      edge(l+.034,r-.034,.248,.613,.076,ivory)
    }
    const u=l-.017
    m.box(0,y+(base-y)*u+.118,p(u,0,0)[2],.178,.803,.114,0xb5a793,Skin.washed)
    m.beam(p(l,.698,0),p(r,.698,0),.069,ivory,4)
  }
  const z=(a+.348)/2
  m.box(0,y+.172,z,.132,.536,a-.606,yellow)
  for(const s of sides){
    m.at(s*.073,0,z,s*Math.PI/2,()=>m.wall(0,y+.236,0,a-.754,.396,ivory))
    const steps:V2[]=[[0,1.019],[.138,1.001],[.214,.953],[.26,.883],[.435,.807],
      [.51,.735],[.582,.607],[.696,.576],[.775,.483],[.833,.343],[.9,.315],
      [.961,.228],[1.031,.045]]
    const q=(u:number,h:number):V3=>[s*.133,base+h,b+.112+u]
    for(let j=1;j<steps.length;j++){
      const [u,h]=steps[j-1],[v,k]=steps[j]
      const A=q(u,h),B=q(v,k)
      m.quad(q(u,.014),q(v,.014),B,A,yellow)
      if(s>0)m.quad(A,B,[-B[0],B[1],B[2]],[-A[0],A[1],A[2]],ivory)
      m.beam(A,B,.031,0xffedb1,5)
    }
  }
  m.box(0,base+.015,b+.11,.268,.989,.044,yellow)
  m.box(0,base+.012,b+1.133,.268,.055,.025,yellow)
}
