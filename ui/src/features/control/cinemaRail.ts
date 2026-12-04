/** Horizontal rail state, with a small tolerance for fractional CSS pixels. */
export function cinemaRailState(scrollLeft:number,clientWidth:number,scrollWidth:number){
 const max=Math.max(0,scrollWidth-clientWidth);
 const position=Math.max(0,Math.min(max,scrollLeft));
 return {previous:position>2,next:max-position>2};
}
export function cinemaRailStep(clientWidth:number){
 return Math.max(1,Math.floor(clientWidth*.85));
}

/** Keyboard navigation is scoped to the rail itself, never its child controls. */
export function cinemaRailKeyboard(key:string,clientWidth:number,scrollWidth:number,scrollLeft:number){
 const max=Math.max(0,scrollWidth-clientWidth),position=Math.max(0,Math.min(max,scrollLeft));
 switch(key){
 case "ArrowLeft":return Math.max(0,position-cinemaRailStep(clientWidth));
 case "ArrowRight":return Math.min(max,position+cinemaRailStep(clientWidth));
 case "Home":return 0;
 case "End":return max;
 default:return null;
 }
}
