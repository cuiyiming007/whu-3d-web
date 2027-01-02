/** The footprint is referenced to the north-facing entrance. The two
 * end pavilions project beyond the centre. Dimensions are estimated
 * from the façade, side and doorway photographs, in local metres. */
export const bs={
  drive:9.096,front:4.203,back:-5.354,mid:2.662,inner:7.896,end:13.272,advance:1.095,
  recess:2.94,porch:1.438,outer:1.354,reveal:.64,
  glass:.431,landing:2.574,run:.758,rise:.519,cheek:.323,tread:.942,count:3,
}
export const bsBoxes=[
  [-bs.mid,bs.mid,bs.back,bs.front],
  [-bs.inner,bs.inner,bs.back,bs.front-bs.recess],
]
for(const s of [-1,1]){
  const wing=s*bs.inner
  bsBoxes.push([Math.min(wing,s*bs.end),Math.max(wing,s*bs.end),bs.back,bs.front+bs.advance])
  const x=s*bs.reveal
  bsBoxes.push([Math.min(x,s*bs.outer),Math.max(x,s*bs.outer),bs.front,bs.front+bs.porch])
  const side=s*bs.tread
  bsBoxes.push([Math.min(side,side+s*bs.cheek),Math.max(side,side+s*bs.cheek),bs.front+bs.porch,bs.front+bs.landing+bs.run])
}
bsBoxes.push([-bs.reveal,bs.reveal,bs.front,bs.front+bs.glass])
bsBoxes.push([1.87,2.49,bs.front+.087,bs.front+.469])
