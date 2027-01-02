import { Model, Skin } from './mesh.ts'
import { turns } from './songyuanParts.ts'
import { hedge } from './details.ts'
import { apron, bed, east, edge, gardenPaths, hall, inner, portal, risers, sidewalk, stage, stairs, tread, turn } from './waterLabPlan.ts'
import { courtSign, slantedSign } from './waterLabSigns.ts'

const grey=0xb1aeaa,kerb=0x686868,steel=0x58636a

function planting(m:Model){
  const f=stairs+tread*risers
  m.platform(0,0,(f+6.929)/2,bed*2,.346,f-6.929,kerb,Skin.granite,grey,Skin.granite)
  m.platform(0,.346,8.896,bed*2-1.087,.688,3.748,0x737674,Skin.granite,0x85934c,Skin.lawn)
  m.box(0,.992,8.92,bed*2-1.006,.062,3.801,grey,Skin.granite)
  m.box(0,1.054,8.919,bed*2-1.203,.04,3.648,0x8da94b,Skin.lawn)
  hedge(m,0,11.238,18.269,.793,.462,.346)
  hedge(m,0,7.963,15.795,1.228,1.682,1.064)
  slantedSign(m)
  for(let i=-4;i<=4;i++){
    const x=i*2.039
    m.box(x,1.089,10.511,.187,.048,.241,steel)
    m.ellipsoid(x,1.169,10.612,.097,.096,.058,0x353739,7,3)
    m.beam([x,1.17,10.621],[x,1.226,10.422],.099,0x272c32,8)
    m.beam([x,1.229,10.413],[x,1.245,10.37],.083,0xffefca,8)
  }
}

function court(m:Model){
  const w=-edge-inner,d=-hall
  m.platform(0,-.839,hall/2,2*portal,stage+.839,d,grey,Skin.granite,0xd1cbc1,Skin.plaza)
  courtSign(m)
  // A short path through the eastern court between the two glass links.
  const x=(inner-edge)/2
  m.platform(x,-1.178,hall/2,w,1.178,d,grey,Skin.granite,0xc2bbae,Skin.plaza)
  m.box(x,.004,-22.847,w-3.469,.094,19.871,0x859a51,Skin.lawn)
  for(const [u,v,k] of gardenPaths){
    m.at(x+u,0,v,turn,()=>m.box(0,.098,0,k,.054,1.414,0xd2cabe,Skin.paving))
  }
}

export function waterLabCourt(m:Model){
  m.platform((east+edge)/2,-.572,sidewalk/2,edge-east,.572,sidewalk,grey,Skin.granite,0xcac5b9,Skin.plaza)
  m.platform(0,0,stairs/2,2*apron,stage,stairs,grey,Skin.granite,0xd1cbbf,Skin.paving)
  for(const s of turns){
    const w=apron-bed
    for(let i=0;i<risers-1;i++){
      const h=stage*(risers-i-1)/risers
      m.platform((bed+w/2)*s,0,stairs+(i+.5)*tread,w,h,tread,
        0x8a8783,Skin.granite,0xb7b6b3,Skin.granite)
    }
    const p=apron*s
    m.box(p,0,5.127,.316,.612,10.254,0x686768,Skin.granite)
    m.box(p,.638,5.159,.05,.784,9.973,0x9fb0ad,Skin.glass)
    m.box(p,1.417,5.129,.12,.082,10.256,steel,Skin.metal)
    for(let i=0;i<=7;i++)m.box(p,.476,.11+1.427*i,.079,.994,.068,steel)
    const end=s>0?edge:east,x=(p+end)/2,a=Math.abs(p-end)
    m.box(x,.048,10.618,a,.966,.038,steel,Skin.grille)
    m.box(x,1.014,10.621,a,.064,.088,steel)
    for(let i=0;i<7;i++)m.box(p+(end-p)*i/7,0,10.619,.095,1.083,.085,steel)
    m.box(x,.014,8.967,a-.639,.091,2.552,0x905749,Skin.foliage)
    for(let i=1;i<(s>0?4:7);i++)m.ellipsoid(p+s*(i*5.964-2),.115,8.927,1.634,1.364,1.226,0x697e42,9,4,true,Skin.foliage)
    m.box((bed+2.061)*s,0,12.826,.349,.121,.349,grey,Skin.granite)
    m.ellipsoid((bed+2.061)*s,.247,12.826,.217,.217,.217,grey,8,5,false,Skin.granite)
  }
  planting(m)
  court(m)
}
