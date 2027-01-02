import { clamp, lerp } from './math.ts'

export type Span=[left:number,right:number,back:number,front:number]
export const wings:Record<'A'|'B'|'C'|'D'|'E',Span>={
  A:[31.82,68.94,5.95,58.66],B:[42.83,95.62,-30.45,5.95],
  C:[-15.94,35.36,-66.04,-29.44],D:[-83.54,-33.43,-51.91,-15.06],
  E:[-76.016,-33.86,.081,44.844],
}
export const lightwell:Span=[-63.84,-47.302,6.583,39.132]
export const stackRear=14.845,stackFront=47.812

// OSM 19725659, entrances 13239742856 and 13704368107.
// The outer order is interrupted over the centre three bays of the main
// entrance. All eight shafts on the E wing continue down to the platform.
export const mainPortico={
  x:13.861,w:35.866,pitch:3.846,columns:[-4.5,-3.5,-2.5,-1.5,1.5,2.5,3.5,4.5],
  top:65.854,foot:68.707,steps:8,level:1.215,half:15.634,eave:12.729,
}
export const bookPortico={
  x:-40.982,w:30.04,pitch:4.106,columns:[-3.5,-2.5,-1.5,-.5,.5,1.5,2.5,3.5],
  top:65.916,foot:68.642,steps:8,level:1.305,half:7.983,eave:11.529,
}
export const colonnades=[mainPortico,bookPortico]
export const ledge=.086
export const ramp={l:31.46,r:34.27,top:60.83,foot:69.818}
export const vestibule=58.62
export const pierFront=64.469
export const jambs=(p:typeof mainPortico)=>p===bookPortico?
  {count:8,spacing:4.317,gap:2.768}:{count:10,spacing:p.pitch,gap:2.416}

/** The two courtyards and the light well in E are left unfilled. All
 * rectangles are expressed in the same frame as the masonry and paving. */
export function centralWalls(mark:(span:Span)=>void){
  for(const wing of [wings.A,wings.B,wings.C,wings.D])mark(wing)
  const [l,r,n,s]=wings.E,[a,b,c,d]=lightwell
  for(const span of [
    [l,a,n,s],[b,r,n,s],[a,b,n,c],[a,b,d,s],
    [-82.61,-33.86,44.82,vestibule],[-33.86,-2.72,46.27,vestibule],[-2.72,31.82,5.942,vestibule],
    [-51.74,-33.86,-15.06,.096],[-33.43,-15.94,-37.953,-29.44],[12.542,42.83,-30.45,-16.31],
    [-33.86,-2.72,-9.535,-2.564],[-2.72,42.83,-16.31,5.964],
  ] as Span[])mark(span)
  for(const p of colonnades) {
    const {count,spacing,gap}=jambs(p)
    const half=(spacing-gap)/2
    for(let i=0;i<count;i++){
      const u=p.x+(i-(count-1)/2)*spacing
      mark([u-half,u+half,vestibule-.1,vestibule+.481])
    }
    for(const k of p.columns) {
      const x=p.x+k*p.pitch
      mark([x-.72,x+.72,pierFront-.73,pierFront+.73])
    }
    for(const s of [-1,1]) {
      const u=p.x+s*(p.half+.23)
      mark([u-.222,u+.222,p.top,p.foot])
      if(p===bookPortico) {
        const x=p.x+s*(p.half+3.667)
        mark([x-3.676,x+3.676,p.top-.17,p.foot-.377])
      } else {
        const x=p.x+s*13.467
        mark([x-1.964,x+1.964,pierFront-.368,pierFront+.368])
      }
    }
  }
  for(const x of [ramp.l,ramp.r])mark([x-.04,x+.04,ramp.top+.067,ramp.foot])
}

export function centralFloor(u:number,v:number) {
  if(v<vestibule||v>ramp.foot)return
  if(u>=ramp.l&&u<=ramp.r)
    return lerp(ledge,mainPortico.level,clamp((ramp.foot-v)/(ramp.foot-ramp.top)))
  for(const p of colonnades) {
    const x=Math.abs(u-p.x)
    if(v<=p.top&&x<p.w/2+.152)return p.level
    if(x<=p.half&&v<=p.foot)return lerp(ledge,p.level,clamp((p.foot-v)/(p.foot-p.top)))
  }
}
