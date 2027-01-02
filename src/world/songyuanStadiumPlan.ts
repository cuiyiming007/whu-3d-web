import { Frame,lerp,smooth,type V2 } from './math.ts'

// 工学部体育馆. Local +z looks out from the upper doors across the
// north court. The ground is higher by the west entrance.
export const stadium=new Frame(375.952622029,-338.370422528,3.038511045)
export const stadiumId='173417055',plaza=4.198
export const pitch=6.186,face=39.608,top=18.295,beam=10.682
export const pier=face-2.374,doors=pier-.994,cross=19.892
export const left=-30.962,right=32.668,back=-57.684
export const outer=pitch*3.5+.35,join=outer+1.593,tail=6.366
export const end=-15.379,apron=-21.358,oldFront=-30.327,oldBack=-53.397
export const floor=5.144,edge=44.559,rail=3.082,wall=10.451
export const upper=16,lower=17,rise=floor/(upper+lower),tread=.332
export const pause=edge+(upper-1)*tread,second=pause+1.713
export const foot=second+(lower-1)*tread
export const mid=lower*rise
export const westDoor=11.91,side=1.604
export const post=21.749,postZ=45.626
export const lamp=12.268,lampZ=53.813

export function nearStadium(x:number,z:number){
  return x>300&&x<455&&z> -456&&z< -248
}

export function stairTop(z:number){
  if(z<edge)return floor
  if(z<pause)return floor-(1+Math.floor((z-edge)/tread))*rise
  if(z<second)return mid
  if(z<foot)return mid-(1+Math.floor((z-second)/tread))*rise
  return 0
}

// The space below the upper flight is entered sideways from the two
// lower doors. Keep the upper rails and side walls at their own height.
export function belowStairs(x:number,z:number){
  return Math.abs(x)<wall+.612&&z>edge+.644&&z<pause-.844
}

export function stadiumFloor(x:number,z:number){
  const a=Math.abs(x)
  if(z>apron&&z<edge&&x>left&&x<right)return floor
  if(a<wall&&z>=edge&&z<foot)return stairTop(z)
  if(x>right&&x<right+1.591&&Math.abs(z-westDoor)<3.193)return side
  if(a<31.5&&z>edge&&z<62.624)return 0
}

export function stadiumGrade(x:number,z:number,y:number){
  const a=Math.max(Math.abs(x)-36.288,30.763-z,z-72.207)
  if(a<12.71)y=lerp(plaza-.113,y,smooth(0,12.71,a))
  const b=Math.max(Math.abs(z-westDoor)-7.696,Math.abs(x-right)-6.718)
  if(b<9.81)y=lerp(plaza+side-.109,y,smooth(0,9.81,b))
  return y
}

export function stadiumBarriers(mark:(p:V2[])=>void){
  const point=(x:number,z:number)=>stadium.world(x,z)
  const rect=(a:number,b:number,n:number,s:number)=>mark([point(a,n),point(b,n),point(b,s),point(a,s)])
  // Keep the full terrace around the upper hall, with a return walk
  // between it and the translucent roof at the older hall.
  mark([[left,apron+.219],[left,-27.637],[-28.031,back],[-18.527,back],
    [-18.609,-54.401],[30.198,back],[right,-27.637],[right,apron+.219]].map(([x,z])=>point(x,z)))
  rect(post-.147,post+.147,postZ-.147,postZ+.147)
  rect(-outer,outer,end+3.368,doors)
  for(let i=0;i<8;i++){
    const x=(i-3.5)*pitch
    rect(x-.247,x+.247,end+2.42,end+2.971)
  }
  rect(-join,join,tail,cross)
  rect(left,-wall,edge-.443,edge)
  rect(wall,right,edge-.443,edge)
  rect(left,left+.314,apron,edge)
  rect(right-.314,right,apron,edge)
  for(let i=0;i<8;i++){
    const x=(i-3.5)*pitch
    rect(x-.237,x+.237,pier-.435,pier+.115)
  }
  for(const s of [-1,1]){
    const x=s*rail
    rect(x-.05,x+.05,edge-.071,pause+.04)
    rect(x-.05,x+.05,second-.06,foot+.051)
    rect(wall*s-.164,wall*s+.164,edge-.234,foot+.233)
    rect(lamp*s-.21,lamp*s+.21,lampZ-.21,lampZ+.21)
  }
}
