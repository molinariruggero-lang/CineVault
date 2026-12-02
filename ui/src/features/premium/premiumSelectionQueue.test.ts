import {describe,it,expect} from "vitest";
import {togglePremiumSelection,addPremiumSelection,MAX_PREMIUM_SELECTION,savePremiumQueue,getPremiumQueue} from "./premiumSelectionQueue";
const p={kind:"movie" as const,id:42,title:"Film",year:"2020"};
describe("Premium multi-selection",()=>{
 it("toggles unique titles and distinguishes film and TV",()=>{const tv={...p,kind:"tv" as const};expect(togglePremiumSelection(togglePremiumSelection([],p),p)).toEqual([]);expect(addPremiumSelection([],[p,p,tv])).toEqual([p,tv]);});
 it("bounds selection size",()=>expect(addPremiumSelection([],Array.from({length:200},(_,i)=>({...p,id:i+1})))).toHaveLength(MAX_PREMIUM_SELECTION));
 it("retains selected titles in memory",()=>{savePremiumQueue([p]);expect(getPremiumQueue()).toEqual([p]);savePremiumQueue([]);});
});
