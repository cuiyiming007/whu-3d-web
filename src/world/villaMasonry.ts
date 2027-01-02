import { ShapeUtils, Vector2 } from 'three'
import { Model, Skin, unit } from './mesh.ts'
import { pressedEave } from './villaTiles.ts'
import { random, shade, type V2, type V3 } from './math.ts'
import { glass, line, sides, walnut } from './details.ts'

export const first=3.21, ash=0xa5a094, white=0xe6e1cf, oxblood=0x76362b
const fascia=0x693f36

/** Fade an irregular band into the original, world-aligned masonry.
 * The moss, ochre and ash colours are sampled at different heights so
 * the bricks and mortar below the tide mark stay continuous. */
export function dampBase(m:Model,w:number,h:number,skin:number,body:number,warm=false){
  const seed=random(33821+Math.round(w*67+h*53)),n=Math.ceil(6*w)+3,k=m.index()
  for(let i=0;i<=n;i++){
    const t=i/n,x=(t-.5)*w
    const top=h*Math.min(.99,.267+.633*(1-t)+seed()*.267)
    for(const [f,c] of [[0,warm?0x62412f:0x373f22],[.403,warm?0x876347:0x4a532a],[1,body]]){
      m.vertex([x,top*f,0],[0,0,1],f===1?c:shade(c,.78+.731*seed()),skin)
    }
    if(i)for(let j=0;j<2;j++){
      const b=k+3*i+j
      m.face(b-3,b,b+1)
      m.face(b-3,b+1,b-2)
    }
  }
}

/** Cut the door and window holes so the wall returns stay visible when
 * looking along a facade. Additional fields describe the individual sash. */
export function piercedFace(m:Model,l:number,r:number,top:number,brick:number,
  openings:readonly [number,number,number,number,...unknown[]][],shape?:readonly V2[],skin:number=Skin.bond){
  const rectangle=(u:number,v:number,b:number,t:number)=>[
    new Vector2(u,b),new Vector2(v,b),new Vector2(v,t),new Vector2(u,t)]
  const outline=shape?.map(([x,y])=>new Vector2(x,y))??rectangle(l,r,-.32,top)
  const holes=openings.map(([x,y,w,h])=>rectangle(x-w/2,x+w/2,y,y+h))
  const all=outline.concat(...holes).map(({x,y}):V3=>[x,y,0])
  for(const [i,j,k] of ShapeUtils.triangulateShape(outline,holes))
    m.tri(all[i],all[j],all[k],brick,skin)
}

/** Genuine planar clay-tile courses. A trapezoid mapped to a rectangle
 * would fan the rolls out towards the eaves and the hips. */
function pitch(m:Model,a:number,b:number,cut:number,run:number,h:number,tile:number,pressed=false) {
  const n=unit(0,run,h),k=m.index(),t=Math.hypot(run,h)
  const edge=shade(tile,.79),skin=pressed?Skin.pressedTile:Skin.roof
  const u=pressed?1:1.44,v=pressed?t:t*1.54
  m.vertex([-a,0,b],n,edge,skin,-a*u,0)
  m.vertex([a,0,b],n,edge,skin,a*u,0)
  m.vertex([cut,h,b-run],n,tile,skin,cut*u,v)
  m.face(k,k+1,k+2)
  if(cut){
    m.vertex([-cut,h,b-run],n,tile,skin,-cut*u,v)
    m.face(k,k+2,k+3)
  }
  if(pressed)m.at(0,0,b,0,()=>pressedEave(m,2*a,h/run,edge))
  m.box(0,-.184,b,2*a,pressed?.155:.184,.094,pressed?0x80332b:fascia)
  m.detail(()=>line(Math.max(3,Math.round(a*3.32)),a*2-.33,x=>m.box(x,-.276,b-.33,.08,.14,.68,walnut)))
}

/** Low hip, ridge along x. */
export function tiled(m:Model,w:number,d:number,y:number,tile:number,edge=.66,pressed=false,slope=.495,hip=.85) {
  if(w<d){
    m.at(0,0,0,Math.PI/2,()=>tiled(m,d,w,y,tile,edge,pressed,slope,hip))
    return
  }
  const a=w*.5+edge,b=d*.5+edge,r=a-b*hip,h=b*slope
  m.box(0,y-.16,0,2*a,.15,2*b,walnut)
  m.beam([-r,y+h,0],[r,y+h,0],.108,shade(tile,1.15))
  for(const s of sides){
    m.at(0,y,0,s>0?0:Math.PI,()=>{
      pitch(m,a,b,r,b,h,tile,pressed)
      for(const sign of sides)m.beam([sign*a,0,b],[sign*r,h,0],.09,shade(tile,1.12))
    })
    m.at(0,y,0,s*Math.PI/2,()=>pitch(m,b,a,0,a-r,h,tile,pressed))
  }
}

/** End gable facing +Z. The bargeboards follow the rake, not the fascia. */
export function gable(m:Model,w:number,d:number,y:number,h:number,tile:number,brick:number,edge=.46,skin:number=Skin.bond,pressed=false) {
  const a=w/2,b=d/2,top=y+h,drop=h*edge/a
  for(const s of sides){
    m.at(0,y-drop,0,s*Math.PI/2,()=>pitch(m,b+edge,a+edge,b+edge,a+edge,h+drop,tile,pressed))
    m.at(0,0,0,s>0?0:Math.PI,()=>{
      const k=m.index()
      m.vertex([-a,y-.03,b],[0,0,1],brick,skin,-a,0)
      m.vertex([a,y-.03,b],[0,0,1],brick,skin,a,0)
      m.vertex([0,top,b],[0,0,1],brick,skin,0,h)
      m.face(k,k+1,k+2)
      for(const sign of sides){
        const x=sign*(a+edge),z=b+edge,low=y-drop
        if(sign>0)m.quad([x,low-.113,z],[0,top-.113,z],[0,top-.113,-z],[x,low-.113,-z],fascia)
        m.beam([x,low,z],[0,top,z],.117,fascia,4)
      }
    })
  }
  m.beam([0,top,-b-edge],[0,top,b+edge],.098,shade(tile,1.16))
}

export function stack(m:Model,x:number,top:number,z:number,brick:number,pots=3){
  m.box(x,top-3.11,z,.94,3.11,.61,brick,Skin.bond)
  m.box(x,top-.12,z,1.13,.16,.77,ash)
  m.detail(()=>line(pots,.65,u=>{
    m.column(x+u,top+.03,z,.107,.389,0xc4b899,7,.079)
    m.column(x+u,top+.42,z,.075,.008,walnut,7)
  }))
}

/** The narrow border is a continuous meander in the No. 14 close-up.
 * Work in polar coordinates so the corners keep the same thickness. */
function enamel(c:CanvasRenderingContext2D,n:number){
  const ivory='#fffef3',blue='#27519a'
  c.scale(c.canvas.width/500,c.canvas.height/500)
  c.translate(250,250)
  function disk(r:number,color:string){
    c.beginPath()
    c.arc(0,0,r,0,Math.PI*2)
    c.fillStyle=color
    c.fill()
  }
  disk(249,blue)
  disk(241,ivory)
  disk(235,blue)
  disk(211,ivory)
  disk(204,blue)
  c.strokeStyle=ivory
  c.lineWidth=4.6
  c.beginPath()
  const count=28,cell=Math.PI*2/count
  for(let i=0;i<count;i++){
    const sign=i%2?1:-1
    for(const [t,d] of [[0,8],[.814,8],[.814,-8],[.239,-8],[.239,0],[.574,0]]){
      const a=cell*(i+t),r=223+sign*d
      c[t===0?'moveTo':'lineTo'](Math.cos(a)*r,Math.sin(a)*r)
    }
  }
  c.stroke()
  c.fillStyle=ivory
  c.font='bold 400px "Times New Roman","Liberation Serif",serif'
  c.textAlign='center'
  const text=String(n),size=c.measureText(text)
  c.scale((n>=10?246:148)/size.width,278/(size.actualBoundingBoxAscent+size.actualBoundingBoxDescent||275))
  c.fillText(text,0,(size.actualBoundingBoxAscent-size.actualBoundingBoxDescent)/2)
}

/** The number is printed on a shallow circular enamel plaque. Sample
 * the silhouette in its own plane so the rim is circular from the road. */
export function badge(m:Model,x:number,y:number,z:number,n:number,size=.501) {
  const blue=0x285180,scale=size/.501
  m.detail(()=>{
    const count=24
    const p=(j:number,r:number,d:number):V3=>[x+r*scale*Math.cos(j*Math.PI/12),y+r*scale*Math.sin(j*Math.PI/12),z+d]
    for(let j=0;j<count;j++){
      const a=p(j,.227,.048),b=p(j+1,.227,.048)
      const c=p(j,.253,.036),d=p(j+1,.253,.036)
      m.tri([x,y,z+.049],a,b,blue)
      m.quad(a,c,d,b,white)
      m.quad(c,p(j,.256,-.018),p(j+1,.256,-.018),d,0xb7b5ad)
    }
  })
  m.label(x,y,z+.057,size,size,String(n),'#ffffff','transparent',undefined,c=>enamel(c,n))
}

export function panelDoor(m:Model,x:number,y:number,z:number,w=1.22,crown=false){
  m.wall(x,y,z+.015,w+.18,2.36,0x513433)
  m.wall(x,y,z+.038,w,2.26,oxblood)
  for(const s of sides){
    const u=x+s*w*.245
    m.wall(u,y+.187,z+.051,w*.423,1.38,walnut,Skin.grille,2,3)
    m.wall(u,y+1.644,z+.051,w*.423,.565,glass,Skin.glass,2,2)
    m.detail(()=>m.box(x+s*.098,y+.947,z+.079,.037,.302,.09,0xe1af65))
  }
  if(!crown)return
  const p=(i:number,r:number):V3=>[x+Math.cos(i*Math.PI/16)*r,y+2.28+Math.sin(i*Math.PI/16)*r,z+.085]
  for(let i=0;i<16;i++){
    m.tri(p(i,w*.5),p(i+1,w*.5),p(i,0),glass)
    m.quad(p(i+1,w*.5),p(i,w*.5),p(i,w*.5+.126),p(i+1,w*.5+.126),walnut)
    if(i%2===0)m.beam(p(i,.05),p(i,w*.5),.029,oxblood,4)
  }
}

/** Masonry over a clear span at z=0. Exposed soffit, back and archivolt.
 * Nos. 3, 12 and 19 have radial brick arches with a visible mortar bed. */
export function vault(m:Model,w:number,depth:number,brick:number,trim:number,radial=false,top=first-.19,spring=1.374,crown=top-.241,lining?:number,band=radial?.238:.173) {
  const h=crown-spring,r=w/2
  // The three small lights over the corner balcony have one short
  // header per sector. Leave a single brick on the centre line.
  const narrow=radial&&w<1
  const n=narrow?23:16
  const p=(i:number,a:number,z:number):V3=>[(r+a)*Math.cos(i*Math.PI/n),spring+(h+a)*Math.sin(i*Math.PI/n),z]
  for(let i=0;i<n;i++){
    const l=p(i+1,0,0),q=p(i,0,0),a=p(i,0,-depth),b=p(i+1,0,-depth)
    // Keep a single tangent across neighbouring spandrel sectors.
    for(const sign of sides){
      const [u,v]=sign>0?[l,q]:[a,b],k=m.index()
      for(const dot of [u,v,[v[0],top,v[2]],[u[0],top,u[2]]] as V3[])
        m.vertex(dot,[0,0,sign],sign>0?brick:shade(brick,.68),Skin.bond,dot[0],dot[1])
      m.face(k,k+1,k+2)
      m.face(k,k+2,k+3)
    }
    m.quad(q,l,b,a,shade(lining??(radial?brick:trim),.694),radial&&!lining?Skin.bond:Skin.plain,1,1,1.214)
    if(radial){
      m.quad(p(i+1,0,.017),p(i,0,.017),p(i,band,.017),p(i+1,band,.017),0xc3b9aa)
      m.detail(()=>{
        const count=narrow?1:w>2.1?4:3
        for(let n=0;n<count;n++){
          const j=i+(n+.057)/count,t=j+.886/count
          const col=shade(brick,.904+.033*((count*i+n)*37%6))
          m.quad(p(t,0,.039),p(j,0,.039),p(j,band-.008,.039),p(t,band-.008,.039),col)
        }
      })
    }else{
      m.quad(p(i+1,0,.034),p(i,0,.034),p(i,band,.034),p(i+1,band,.034),trim)
      m.quad(p(i,band,.034),p(i+1,band,.034),p(i+1,band,0),p(i,band,0),trim)
    }
  }
  if(!radial)for(const s of sides)m.box(s*(r+.112),spring-.075,.031,.255,.135,.11,trim)
}
