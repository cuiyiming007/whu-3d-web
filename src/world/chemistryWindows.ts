import { Model, Skin } from './mesh.ts'
import { line, sides } from './details.ts'

const trim=0xd6d7cf,edge=0x5a5852,lining=0x90908c,body=0xd9d5ce

/** Wide fixed centre and narrower side lights. The upper glazing and
 * split ventilation panels below the sill have separate mullions. */
export function labWindow(m:Model,x:number,y:number,w:number,h:number,index:number) {
  const glass=[0x546b79,0x687788,0x72828b,0x4b656e,0x788b90,0x556974][Math.abs(index)%6]
  m.wall(x,y-.063,.035,w+.137,h+.14,edge)
  m.wall(x,y,.064,w,h,glass,Skin.curtain,1,1)
  m.detail(()=>{
    const head=y+h*.814,sill=y+h*.214
    m.wall(x,sill,.089,w,.061,trim)
    m.wall(x,head,.094,w,.056,trim)
    for(const s of sides){
      m.wall(x+s*w*.502,y-.027,.093,.051,h+.087,trim)
      m.wall(x+s*w*.278,y,.101,.057,h,trim)
      m.wall(x+s*w*.39,y+h*.503,.1,w*.217,.039,trim)
    }
    m.box(x,y-.074,.093,w+.199,.096,.191,lining)
    m.wall(x,y+h-.031,.104,w,.047,trim)
    if(index%5===3){
      m.wall(x+w*.391,sill,.088,w*.206,h*.598,0x233b47)
      m.at(x+w*.492,sill,.096,.674,()=>{
        m.box(-w*.105,.082,.008,w*.214,h*.55,.054,0x73909e,Skin.glass)
        for(const u of [-w*.215,0])m.box(u,.047,.059,.044,h*.575,.054,trim)
        for(const t of [.052,h*.274,h*.581])m.box(-w*.107,t,.04,w*.21,.041,.056,trim)
      })
    }
  })
}

/** Service walk, with a shallow toe board below the horizontal rails. */
export function serviceDeck(m:Model,x:number,y:number,width:number,z:number,count:number){
  m.box(x,y-.184,z/2,width,.211,z,body,Skin.slip)
  m.box(x,y-.021,z-.083,width,.161,.146,0xb7b4aa)
  m.box(x,y+.899,z-.048,width,.053,.056,edge)
  m.detail(()=>{
    for(let j=0;j<5;j++)m.wall(x,y+.132+j*.151,z-.006,width,.033,edge)
    line(count,width-.194,u=>m.box(x+u,y+.038,z-.058,.034,.872,.075,edge))
  })
}

export function unit(m:Model,x:number,y:number,z:number,height=.791){
  m.detail(()=>{
    m.box(x,y,z,1.029,height,.463,0xbbbbb1)
    m.wall(x,y+.034,z+.241,.978,height-.087,0xe9e8de,Skin.compressor)
    m.box(x,y+height-.033,z,1.071,.051,.502,0xe1ded2)
  })
}

/** Three deep bays on the east elevation. A shorter, open colonnade
 * runs across them above the continuous band of pale facing tiles. */
export function eastBalconies(m:Model){
  const p=5.589,deck=1.629,column=2.01,top=22.437,soffit=17.503
  const wall=Skin.slip
  for(const x of [-3*p,-p,p,3*p]){
    const start=Math.abs(x)<6?5.037:.086
    m.box(x,start,column/2,1.077,soffit-start,column,body,wall)
  }
  m.box(0,soffit-.872,column/2,6*p+1.077,1.612,column,body,wall)
  for(const k of [-1,0,1]){
    const x=2*p*k
    for(let j=0;j<=4;j++){
      if(!k&&!j)continue
      const y=.739+j*4.126
      for(const i of [-1,0,1]){
        labWindow(m,x+i*3.245,y+.939,j===4?2.172:2.166,j===4?2.158:2.426,31+j*11+k*3+i)
      }
      if(!j){
        unit(m,x+2.776,y+1.167,.452)
        continue
      }
      if(j===4)continue
      serviceDeck(m,x,y,2*p-.882,deck,7)
      m.box(x,y-.878,deck/2,2*p-.847,.731,deck,body,wall)
      for(const i of [-1,0,1]){
        if((k+3*i+3*j)%5===0)continue
        const side=(j+i+k)%2?.846:-.874
        unit(m,x+i*3.245+side,y+.083,.796)
      }
    }
  }
  line(19,6*p,mx=>{
    m.box(mx,soffit+.657,1.412,.297,top-soffit-.821,1.079,body,wall)
  })
  m.box(0,top-.394,1.208,6*p+2.226,.391,2.71,body,wall)
  m.box(0,top-.035,1.204,6*p+2.232,.099,2.761,0xb9b9b3)
  for(const x of [-2.211*p,.643*p]){
    m.column(x,5.782,deck+.123,.067,11.239,0xc2c2b5,6)
    m.column(x,16.926,column+.102,.079,5.47,0xd1cfc4,6)
    m.beam([x,16.942,deck+.123],[x,16.586,column+.102],.077,0xc3c2b9,6)
  }
}

/** Lower row set back behind a tiled frame. A row of condensers and
 * five thin guard rails occupy the outside edge of the service ledge. */
export function westWindows(m:Model,l:number,n:number,p:number,y:number,h:number,top=false){
  if(top)serviceDeck(m,l+n*p/2,y,p*n+.313,.741,26)
  for(let i=0;i<=n;i++){
    const x=l+p*i
    if(!top)m.box(x,y-.143,.231,1.082,h+.059,.735,body,Skin.slip)
    if(i===n)break
    const u=x+p/2,k=Math.round(y)+i*3
    m.at(u,y,0,0,()=>{
      if(top){
        labWindow(m,0,.677,p-1.357,1.922,k)
        if(i%4===0||i===10||i===13)unit(m,-1.44,.072,.347,.73)
      }else{
        serviceDeck(m,0,0,p-1.034,.679,3)
        m.box(0,h-.733,.245,p-1.064,.575,.69,body,Skin.slip)
        labWindow(m,0,.628,p-1.349,h-1.665,k)
        if(k%5!==2)unit(m,k%3?.799:-.789,.098,.37,.746)
        if(k%5===1)unit(m,k%3?-.79:.79,.096,.37,.744)
      }
    })
  }
}
