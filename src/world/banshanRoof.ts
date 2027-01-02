import { Model, Skin } from './mesh.ts'
import { pressedEave, pressedPitch } from './villaTiles.ts'
import { line, sides } from './details.ts'
import { type V3 } from './math.ts'

const cornice=7.349,lip=.536,pitch=.398
const charcoal=0x696969,ridge=0x736e65,beam=0x4f443e,soffit=0xcabbaa

function edge(m:Model,length:number,k:number){
  pressedEave(m,length,k,charcoal)
  m.box(0,-.177,0,length,.147,.076,beam)
  m.box(0,-.071,.033,length+.022,.046,.033,0x695c4f)
  m.detail(()=>line(Math.round(length/.458),length-.339,x=>{
    m.box(x,-.256,-.303,.068,.088,.537,0x877964)
    m.box(x,-.243,-.029,.072,.073,.045,0xb9a586)
  }))
}

/** The three hips run perpendicular to the approach. Pale panels
 * between the short outriggers stop just inside the dark fascia. */
export function wingRoof(m:Model,w:number,d:number){
  const a=w/2+lip,b=d/2+lip,k=b-a,peak=cornice+a*pitch
  m.box(0,cornice-.185,0,2*a-.031,.168,2*b-.031,soffit)
  for(const s of sides){
    pressedPitch(m,0,s*pitch,peak+pitch*k,[[-a,s*b],[a,s*b],[0,s*k]],cornice,charcoal,beam)
    pressedPitch(m,s*pitch,0,peak,[[s*a,b],[s*a,-b],[0,-k],[0,k]],cornice,charcoal,beam)
    m.at(0,cornice,s*b,s<0?Math.PI:0,()=>edge(m,2*a,pitch))
    m.at(s*a,cornice,0,s*Math.PI/2,()=>edge(m,2*b,pitch))
    for(const u of sides){
      const p:V3=[s*a,cornice+.024,u*b],q:V3=[0,peak+.028,u*k]
      m.beam(p,q,.056,ridge,7)
      m.beam([p[0]*1.007,p[1]+.015,u*(b+.036)],p,.075,0x635b51,8)
    }
  }
  m.beam([0,peak+.033,-k],[0,peak+.033,k],.095,ridge,8)
}

/** Intersect each lower gable with both taller hips. The valleys run
 * all the way to the short ridge at the centre of the link. */
export function linkRoof(m:Model,w:number,d:number){
  const a=w/2,b=d/2+lip,slope=.296,y=7.296,peak=y+slope*b
  const l=a-lip,k=l+(peak-cornice)/pitch
  m.box(0,y-.176,0,2*a,.158,2*b-.061,soffit)
  for(const s of sides){
    pressedPitch(m,0,s*slope,peak,[[-a,s*b],[a,s*b],[k+.142,0],[-k-.142,0]],y,charcoal,beam)
    m.at(0,y,s*b,s<0?Math.PI:0,()=>edge(m,2*l+.022,slope))
    for(const t of sides){
      m.beam([t*l,cornice+.026,s*(b-(cornice-y)/slope)],[t*k,peak+.017,0],.042,0x564f48,6)
    }
  }
  m.beam([-k,peak+.016,0],[k,peak+.016,0],.076,ridge,7)
}

/** One flue on each of the two central stacks and a pair on each
 * outer wing. A dark well sits below the lip of each pot. */
export function chimney(m:Model,x:number,z:number,y:number,pair:boolean){
  const stone=0xbab19f,w=pair?.624:.499
  m.box(x,7.129,z,w,y-7.234,.512,0xb8afa1,Skin.limeBrick,.807)
  m.box(x,y-.149,z,w+.071,.062,.583,0x8c7d6a,Skin.granite)
  m.box(x,y-.087,z,w+.115,.174,.623,stone,Skin.render)
  m.box(x,y+.087,z,w+.13,.032,.638,0x938574,Skin.granite)
  for(const dx of pair?[-.145,.145]:[0]){
    m.column(x+dx,y+.114,z,.098,.218,0xc7bba8,12,.087,Skin.granite)
    m.column(x+dx,y+.331,z,.087,.036,0x423932,12,.081)
    for(let i=0;i<12;i++){
      const at=(j:number,r:number,h:number):V3=>{
        const u=(j-.5)*Math.PI/6
        return [x+dx+r*Math.sin(u),y+h,z+r*Math.cos(u)]
      }
      m.quad(at(i,.092,.324),at(i+1,.092,.324),at(i+1,.089,.398),at(i,.089,.398),stone)
      m.quad(at(i,.089,.398),at(i+1,.089,.398),at(i+1,.063,.398),at(i,.063,.398),0xdec9ab)
      m.quad(at(i+1,.063,.367),at(i,.063,.367),at(i,.063,.398),at(i+1,.063,.398),0x695743)
    }
  }
}
