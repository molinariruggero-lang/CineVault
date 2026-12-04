import {describe,it,expect} from "vitest";
import {localIdentity,localIdentityFromIds,localMatchScope,orderLocalMatches,localAvailabilityLabel,scanLocalCandidates} from "./premiumLocalIdentity";
describe("Premium library identity",()=>{
 it("distinguishes confirmed, missing and conflicting external IDs",()=>{expect(localIdentity(42,42)).toBe("confirmed");expect(localIdentity(42,null)).toBe("possible");expect(localIdentity(42,43)).toBe("conflict");});
 it("distinguishes online series folders from movie files and unknown availability",()=>{expect(localAvailabilityLabel("online","tv")).toContain("Cartella serie");expect(localAvailabilityLabel("online","movie")).toContain("File online");expect(localAvailabilityLabel("missing","movie")).toContain("mancante");expect(localAvailabilityLabel(undefined,"movie")).toContain("non verificata");});
 it("excludes conflicting homonyms and prioritizes confirmed works",()=>{expect(orderLocalMatches([{title:"A",identity:"possible"},{title:"B",identity:"conflict"},{title:"C",identity:"confirmed"}]).map(x=>x.title)).toEqual(["C","A"]);});
});

describe("bounded local candidate search",()=>{
 it("finds later page matches and deduplicates translated titles",async()=>{
  const result=await scanLocalCandidates(["A","B"],async(_,offset)=>offset===0?{items:Array.from({length:30},(_,i)=>({id:String(i)})),total:31}:{items:[{id:"match"}],total:31},r=>r.id==="match",()=>false);
  expect(result).toEqual({rows:[{id:"match"}],partial:false,cancelled:false});
 });
 it("marks incomplete scans and discards cancelled results",async()=>{
  const result=await scanLocalCandidates(["A"],async(_,offset)=>({items:Array.from({length:30},(_,i)=>({id:String(offset+i)})),total:100}),()=>true,()=>false);
  expect(result.rows).toHaveLength(90);expect(result.partial).toBe(true);
  let stop=false;const cancelled=await scanLocalCandidates(["A"],async()=>{stop=true;return {items:[{id:"1"}],total:1};},()=>true,()=>stop);
  expect(cancelled).toEqual({rows:[],partial:true,cancelled:true});
 });
});

it("excludes ambiguous and malformed local IDs independently of ordering",()=>{
 const a={provider:"TMDB",value:"42"},b={provider:"tmdb",value:"43"};
 expect(localIdentityFromIds(42,[a,b])).toBe("conflict");expect(localIdentityFromIds(42,[b,a])).toBe("conflict");
 expect(localIdentityFromIds(42,[a,{...b,value:"invalid"}])).toBe("conflict");expect(localIdentityFromIds(42,[a,a])).toBe("confirmed");expect(localIdentityFromIds(42,[])).toBe("possible");
});
it("isolates local search by media type and title identity",()=>{
 const item={kind:"movie",id:42,title:"A",originalTitle:"B",year:"2020"};
 expect(localMatchScope(item)).not.toBe(localMatchScope({...item,kind:"tv"}));expect(localMatchScope(item)).not.toBe(localMatchScope({...item,id:43}));expect(localMatchScope(item)).not.toBe(localMatchScope({...item,year:"2021"}));
});
