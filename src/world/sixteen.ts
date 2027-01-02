import { Model, Skin } from './mesh.ts'
import { readingBoard } from './villaSigns.ts'
import { facade, line, sides } from './details.ts'
import { random } from './math.ts'
import { steelDoor, glassDoor, westSign, runoff } from './sixteenDetails.ts'
import { badge, piercedFace, tiled } from './villaMasonry.ts'
import { balusters, panelLeaf, plinth, soffit, type Bay, windowBays } from './villaBays.ts'
import { porchPots } from './villaDetails.ts'
import { half, front, threshold, low, belt, balcony, high, door, side, arch, base, board } from './sixteenPlan.ts'
import { grounds16 } from './sixteenGround.ts'

const brick=0x848486,trim=0xeae5d9,red=0x9c2227,tile=0x875044,top=8.994
const eaves=.567,height=1.667,stone=.754

/** The surround is a thin, almost flush ring, not a covered porch.
 * There is a shallow brick reveal, and a second recess for the door. */
function entrance(m:Model){
  const r=arch/2,band=.156,depth=.221,leaf=1.024,h=2.186,spring=1.218,crown=2.492
  m.at(door,0,0,0,()=>{
    const point=(i:number,rise:number,z:number):[number,number,number]=>{
      const a=i*Math.PI/20
      return [(r+rise)*Math.cos(a),spring+(crown-spring+rise)*Math.sin(a),z]
    }
    for(let j=0;j<20;j++){
      const p=point(j,0,.033),q=point(j+1,0,.033)
      m.quad(point(j,0,0),point(j+1,0,0),[q[0],2.792,0],[p[0],2.792,0],brick,Skin.bond)
      m.quad(p,q,point(j+1,0,-depth),point(j,0,-depth),0xb9b3a7)
      m.quad(q,p,point(j,band,.033),point(j+1,band,.033),trim)
      m.quad(point(j,band,0),point(j+1,band,0),point(j+1,band,.033),point(j,band,.033),trim)
    }
    for(const s of sides){
      m.box(s*(r+band/2),base,.006,band,spring-base,.053,trim)
      m.box(s*(r+.012),base,-depth/2,.029,spring-base,depth+.04,trim)
    }
    m.at(0,0,-depth,0,()=>{
      piercedFace(m,-r,r,2.799,brick,[[0,threshold,leaf,h]])
      m.at(0,threshold,0,0,()=>steelDoor(m,leaf,h,trim))
      m.box(0,base,-.019,leaf+.082,threshold-base,.359,0xa6a098,Skin.stone)
      plinth(m,-r,-leaf/2,stone)
      plinth(m,leaf/2,r,stone)
    })
  })
  m.at(board.x,0,board.z-front,0,()=>{
    const {label}=readingBoard(m,.72,.376,.963,1.122,.191,.132,0x4e3429,0x882a22,base)
    m.beam([-.354,1.119,-.182],[.354,1.119,-.182],.022,0x69261e,4)
    label(.143,.62,.078,'珞珈山第十六栋','#f6e6c1')
    m.detail(()=>line(3,.137,v=>{
      const z=.09+v,y=1.047-z*.424
      m.beam([-.242,y,z],[.242,y,z],.007,0xe0bf99,4)
    }))
  })
}

function windows(k:number){
  const bays:Bay[]=[]
  const tall=(x:number,y:number,w=1.211,n=2)=>bays.push({x,y,w,h:height,
    lights:n,transom:true,paint:red,sill:y>belt})
  const short=(x:number,w=1.098)=>bays.push({x,y:1.111,w,h:1.202,paint:red})
  switch(k){
    case 0:
      tall(-2.16,belt)
      tall(-2.16,high)
      tall(door,belt,2.372,4)
      tall(door,high,1.195)
      short(-2.16)
      bays.push({x:door,y:base,w:arch,h:2.792-base,lights:0,lintel:false})
      break
    case 1:
      short(1.471-front)
      tall(1.471-front,belt,1.409)
      tall(1.471-front,high,1.409)
      tall(front-2.484,belt)
      break
    case 2:
      tall(-3.03,high,1.073)
      for(const [y,h] of [[2.571,.446],[4.804,1.307],[7.316,.793]])
        bays.push({x:2.118,y,w:1.126,h,bars:y<3?0:1,paint:red})
      break
    case 3:
      for(const y of [belt,high])tall(front-2.168,y,1.106)
      bays.push({x:1.604,y:threshold,w:.983,h:2.146,lights:0},
        {x:side.door,y:low,w:1.067,h:2.061,lights:0},
        {x:-2.034,y:balcony,w:1.13,h:2.171,lights:0})
  }
  return bays
}

/** Small pale patches on the east wall follow the running bond.
 * Leave the sash, the belt and the dark blue number clear. */
function traces(m:Model){
  const rng=random(16291)
  m.detail(()=>{
    for(const [x,y,w,h] of [[-3.582,7.418,.141,.532],[-.944,7.662,.619,1.186],
      [-1.197,6.831,.504,.462],[1.261,6.289,.584,.571],[2.323,7.877,.931,.782],
      [3.061,5.283,.598,1.318],[2.901,6.698,.426,.705],[-.433,8.342,.787,.493]]){
      for(let i=0;i<74;i++){
        const v=y+h*(rng()+rng()-1)
        const u=x+w*(rng()+rng()-1)
        if(v>8.665||Math.abs(u)>3.648||Math.abs(u-.352)<.352&&Math.abs(v-7.165)<.352)continue
        const row=Math.round(v/.075)
        m.wall(u,row*.075,.006+.0007*(i%7),.046+.18*rng(),.065,
          i%3?0xb3ac9f:0xc5c0b0,Skin.bond)
      }
    }
  })
}

function westPorch(m:Model){
  const d=-half-side.edge,w=side.south-side.north,z=(side.south+side.north)/2
  m.at(side.edge,0,z,-Math.PI/2,()=>{
    m.box(0,-.348,-d/2,w,low+.344,d,brick,Skin.bond)
    m.box(0,low-.099,-d/2,w+.026,.099,d+.025,0xa69883,Skin.stone)
    const cw=.347
    for(const a of sides){
      const x=a*(w-cw)/2
      m.box(x,low,-.146,cw,balcony-low-.215,.328,brick,Skin.bond)
      m.box(x,balcony,-.146,cw,.923,.328,brick,Skin.bond)
    }
    const up=balcony-.261
    soffit(m,up,w,d,balcony-up,trim)
    for(const y of [low,balcony]){
      const t=y===low?.897:.944
      balusters(m,w-2*cw,w,y,t,11,trim)
      // Four uprights beyond the brick corner. The lower north end
      // remains open to the three risers under the link.
      for(const s of y===low?[1]:sides)m.at(s*w/2,0,-(d+.328)/2,s*Math.PI/2,()=>{
        balusters(m,d-.328,d,y,t,4,trim,-s*.164)
      })
    }
    m.detail(()=>runoff(m,w,d,w-2*cw,trim))
    porchPots(m,5.823,balcony+.944,3)
  })
}

export function sixteenth(m:Model){
  m.box(0,-3.21,0,half*2,2.924,front*2,brick,Skin.bond)
  facade(m,half*2,front*2,(w,k)=>{
    const bays=windows(k)
    windowBays(m,-w/2,w/2,top,brick,bays)
    m.detail(()=>{
      for(const b of bays){
        if(b.lights===0 || k===2)continue
        const h=b.h-(b.transom?.443:.059)
        for(const j of [1,2])m.box(b.x,b.y+.06+(h-.063)*j/3,-.151,b.w-.112,.014,.019,0x84746a)
        if(b.lights===4)m.box(b.x,b.y+h,-.156,.065,.405,.057,red)
      }
    })
    const stripe=(a:number,b:number)=>m.box((a+b)/2,belt-.147,.021,b-a+.111,.147,.158,trim)
    if(k===0){
      entrance(m)
      plinth(m,-half,door-arch/2-.083,stone)
      plinth(m,door+arch/2+.083,half,stone)
      badge(m,0,5.391,.017,16)
    }else if(k===3){
      plinth(m,-front,1.111,stone)
      plinth(m,2.096,front,stone)
      panelLeaf(m,1.604,threshold,.983,2.146,red)
      m.at(side.door,low,0,0,()=>steelDoor(m,1.067,2.061,trim))
      m.at(-2.034,balcony,0,0,()=>glassDoor(m,1.13,2.171,trim))
      westSign(m)
      stripe(-front,side.door-.551)
      stripe(side.door+.551,front)
      return
    }else plinth(m,-w/2,w/2,stone)
    stripe(-w/2,w/2)
    if(k===1){
      badge(m,.352,7.165,.013,16)
      traces(m)
    }
  })
  tiled(m,half*2,front*2,top,tile,eaves,true,.637,1)
  // The two pots line up in the east view, then separate in the
  // two northeast views. The chimney runs parallel to the north wall.
  m.at(1.707,0,-3.292,0,()=>{
    m.box(0,9.026,0,.962,2.341,.552,0x797874,Skin.bond)
    m.box(0,11.332,0,1.046,.304,.631,0xc0baa7,Skin.ashlar)
    for(const s of sides){
      m.column(s*.192,11.613,0,.104,.483,0xb9b6aa,11)
      m.column(s*.192,12.093,0,.087,.009,0x423c39,11)
    }
  })
  westPorch(m)
  grounds16(m,brick,tile)
}
