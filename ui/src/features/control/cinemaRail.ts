/** Horizontal rail state, with a small tolerance for fractional CSS pixels. */
export function cinemaRailState(scrollLeft:number,clientWidth:number,scrollWidth:number){
 const max=Math.max(0,scrollWidth-clientWidth);
 const position=Math.max(0,Math.min(max,scrollLeft));
 return {previous:position>2,next:max-position>2};
}
export function cinemaRailStep(clientWidth:number){
 return Math.max(1,Math.floor(clientWidth*.85));
}
