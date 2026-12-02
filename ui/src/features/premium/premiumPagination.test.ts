import {describe,it,expect} from "vitest";
import {premiumBatchEnd} from "./premiumModel";
describe("Premium pagination batches",()=>{
 it("loads five pages initially and five subsequent pages",()=>{expect(premiumBatchEnd(1,5,false)).toBe(5);expect(premiumBatchEnd(6,5,false)).toBe(10);});
 it("caps title search to one page of provider checks",()=>expect(premiumBatchEnd(8,10,true)).toBe(8));
 it("respects the TMDB 500-page cap",()=>expect(premiumBatchEnd(498,10,false)).toBe(500));
 it("clamps malformed batch sizes",()=>{expect(premiumBatchEnd(0,0,false)).toBe(1);expect(premiumBatchEnd(1,1000,false)).toBe(10);});
});
