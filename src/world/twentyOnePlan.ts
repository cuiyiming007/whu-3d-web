/** The street is local +Z. The western bay and the single front door are
 * offset independently. Dimensions estimated from four exterior views. */
export const hw=9.657/2,hz=7.603/2
export const paving=.091,base=paving+.701,step=paving+.142
export const low=paving+1.098,first=paving+3.674,belt=.168,second=first+3.241
export const eave=paving+9.103,overhang=.717
export const door=-.763,dw=1.235,dh=1.989
export const bay=-2.096,width=3.458,depth=1.46,balcony=second-1.099
export const lip=bay+width/2,rear=bay-width/2,west=-hw-depth

// The west photograph shows the sill above the lower flight. Divide the
// remaining rise between its rock-lined turn and the shadowed doorway.
export const rail=west-1.537,apron=hz+1.984
export const rise=.166,run=.295,lower=6,upper=8
export const turn=paving+lower*rise,top=turn+upper*rise
export const landing=lip+1.394,foot=landing+lower*run,head=lip-upper*run
export const canopy={front:1.592,end:9.784,back:-2.058}
export function floor21(x:number,z:number){
  if(z>=apron||z<rear||x>=hw+1.021||x<=rail)return
  if(x>hw&&z<.093)return
  if(x> -hw||z>=foot)return paving
  if(z>=landing)return paving+rise*Math.ceil((foot-z)/run)
  if(z>=lip)return turn
  if(x>=west)return
  return z<=head?top:turn+rise*Math.ceil((lip-z)/run)
}

/** The retaining wall sweeps away from the foot of the west flight. */
export const bank:[number,number,number][]=[
  [rail,rear,top+.231],[rail,head,top+.231],[rail,-1.46,top+.162],
  [rail,.391,1.845],[rail-.054,1.536,1.678],[rail-.167,2.482,1.44],
  [rail-.35,3.021,1.376],[rail-.638,3.456,1.344],
  [rail-1.104,3.867,1.323],[rail-1.702,4.152,1.302],
  [rail-2.756,4.522,1.251],[rail-4.992,4.951,1.105],[rail-6.779,5.142,.832],
  [rail-8.305,5.236,.597],
]

export const post={x:5.542,z:5.099}
// East bank. Stations in x, curb alignment, coping and level at the trees.
export const slope:[number,number,number,number][]=[
  [6.125,4.744,.594,.836],[6.481,5.024,.868,1.062],[6.937,5.148,.943,1.258],
  [8.752,5.175,.976,1.872],[10.281,5.124,.951,2.213],[11.893,5.031,.644,2.087],
  [14.752,4.817,-.064,1.633],[17.576,4.704,-.928,.551],[19.763,4.577,-1.788,-.349],
]
