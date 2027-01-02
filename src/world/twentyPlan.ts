/** No. 20. The southwest corner is the origin of the photo measurements.
 * The small units of the plinth and the paired lights fix the bay spacing.
 * Front elevation coordinates below are measured from the centre. */
export const hw=9.751,hz=3.928
export const paving=.091,datum=paving+.061
export const base=datum+.374,low=datum+.873,head=datum+2.006
export const belt=.242,first=datum+3.658,second=first+3.151
export const eave=datum+8.859,overhang=.613
export const door=3.815-hw,interior=.396
export const bay=hw-2.497
export const post={x:hw+.211,z:hz+.165}
export const rail=hw+2.129,channel=.468
export const end=-hz-2.207,edge=hz+1.815
// The scooters conceal part of the broad lower steps. Their three
// estimated rises meet the eight visible nosings next to the channel.
export const top=paving+2.016,run=.446
export const landings=[hz-2.058,hz-2.984,hz-4.239]
export const flight=[...landings,...Array.from({length:8},(_,i)=>-hz+.121+(7-i)*run)]
export const rise=(top-paving)/flight.length
export function floor20(x:number,z:number){
  if(x<=-rail||x>=rail||z<end)return
  if(z<=-hz)return top
  if(z>=edge)return
  if(Math.abs(x)<hw)return paving
  const index=flight.findIndex(front=>z>=front)
  return index<0?top:paving+index*rise
}
