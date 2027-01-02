import { Model } from './mesh.ts'
import { pairedHouse } from './pairedHouse.ts'
import { villas } from './villaPlan.ts'
import { fourteenth } from './fourteen.ts'
import { twentyFirst } from './twentyOne.ts'
import { eighth } from './eight.ts'
import { tenth } from './ten.ts'
import { twentieth } from './twenty.ts'
import { nineteenth } from './nineteen.ts'
import { nineteenthGround } from './nineteenGround.ts'
import { sixteenth } from './sixteen.ts'
import { seventeenth } from './seventeen.ts'
import { eighteenth } from './eighteen.ts'
import { twelfth } from './twelve.ts'
import { thirteenth } from './thirteen.ts'
import { eleventh } from './eleven.ts'
import { secondHouse } from './two.ts'
import { laterHouses } from './villa1933.ts'

export function* residences(){
  for(const v of villas){
    const m=new Model('deferred'),n=v.no
    m.at(v.x,v.base,v.z,v.yaw,()=>{
      if(n===2)secondHouse(m)
      else if(n<4)laterHouses(m,v)
      else if(v.form==='gables')pairedHouse(m,n)
      else if(n===8)eighth(m)
      else if(n===10)tenth(m)
      else if(n===11)eleventh(m)
      else if(n===12)twelfth(m)
      else if(n===13)thirteenth(m)
      else if(n===14)fourteenth(m)
      else if(n===16)sixteenth(m)
      else if(n===17)seventeenth(m)
      else if(n===18)eighteenth(m,0x985741)
      else if(n===19){
        nineteenth(m)
        nineteenthGround(m)
      }else if(n===20)twentieth(m)
      else if(n===21)twentyFirst(m)
    })
    yield m
  }
}
