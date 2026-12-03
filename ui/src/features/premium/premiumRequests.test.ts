import {describe,it,expect,vi} from "vitest";
import {premiumNativeRequest,verifyPremiumCandidates,reconcilePremiumBatch} from "./premiumRequests";
import {premiumDiscover,confirmedCatalogue,decodeProviders,serviceProviders} from "./premiumModel";
import type {PremiumItem} from "./premiumModel";
const providers=[{id:8,name:"Netflix",logo:""},{id:119,name:"Amazon Prime Video",logo:""}];
const item=(id:number):PremiumItem=>({kind:"movie",item:{id,title:"Fixture "+id,originalTitle:"Fixture",originalLanguage:"it",year:"2020",overview:"",poster:"",genres:[],score:null}});
const offer=(id:number)=>({provider_id:id,provider_name:id===8?"Netflix":"Amazon Prime Video"});
describe("Premium request to rendered catalogue",()=>{
 it("preserves region, offer and provider in native parameters",()=>{
  const q=premiumNativeRequest(premiumDiscover({kind:"movie",page:1,year:"",genre:"",sort:"popular",minScore:0,releaseWindow:""},[119],"flatrate"));
  expect(q.endpoint).toBe("discover/movie");
  expect(Object.fromEntries(q.params)).toMatchObject({watch_region:"IT",with_watch_providers:"119",with_watch_monetization_types:"flatrate"});
 });
 it("separates unique titles and retains actual overlaps",async()=>{
  const request=vi.fn(async(url:URL)=>{const id=Number(url.pathname.split("/")[3]);return {id,results:{IT:{flatrate:id===1?[offer(8)]:id===2?[offer(119)]:id===3?[offer(8),offer(119)]:[]},US:{flatrate:[offer(8),offer(119)]}}};});
  const candidates=[1,2,3,4].map(item),signal=new AbortController().signal;
  const n=await verifyPremiumCandidates(candidates,providers,["netflix"],"flatrate",request,signal);
  const p=await verifyPremiumCandidates(candidates,providers,["prime"],"flatrate",request,signal);
  expect(n.items.map(x=>x.item.id)).toEqual([1,3]);expect(p.items.map(x=>x.item.id)).toEqual([2,3]);
  expect(n.excluded).toBe(2);expect(p.errors).toBe(0);
  expect(confirmedCatalogue(n.items,{movie:providers},["prime"],"flatrate")).toEqual([]);
  expect(confirmedCatalogue([{...item(2),verifiedOffers:[{id:119,name:"Netflix",type:"flatrate"}]}],{movie:providers},["prime"],"flatrate")).toEqual([]);
 });
 it("drops cancelled batches and isolates failed evidence",async()=>{
  const c=new AbortController();
  await expect(verifyPremiumCandidates([item(1)],providers,["netflix"],"flatrate",async()=>{c.abort();return {};},c.signal)).rejects.toThrow();
  const r=await verifyPremiumCandidates([item(1)],providers,["netflix"],"flatrate",async()=>({id:99,results:{}}),new AbortController().signal);
  expect(r.items).toEqual([]);expect(r.errors).toBe(1);
 });
});

describe("provider identity and duplicate evidence",()=>{
 it("rejects conflicting names for the same provider ID regardless of order",()=>{
 const rows=[{provider_id:8,provider_name:"Netflix"},{provider_id:8,provider_name:"Amazon Prime Video"},{provider_id:119,provider_name:"Amazon Prime Video"}];
 for(const results of [rows,[...rows].reverse()])expect(decodeProviders({results}).map(p=>p.id)).toEqual([119]);
 expect(serviceProviders([...providers,{id:8,name:"Amazon Prime Video",logo:""}],["netflix"])).toEqual([]);
 });
 it("requests duplicate title evidence once but keeps movie and TV identities separate",async()=>{
 const movie=item(1),tv={...movie,kind:"tv" as const};
 const request=vi.fn(async()=>({id:1,results:{IT:{flatrate:[offer(8)]}}}));
 const r=await verifyPremiumCandidates([movie,movie,tv,tv],providers,["netflix"],"flatrate",request,new AbortController().signal);
 expect(request).toHaveBeenCalledTimes(2);expect(r.items.map(p=>p.kind)).toEqual(["movie","tv"]);
 });
 it("does not substitute rental evidence for subscription evidence",async()=>{
 const request=async()=>({id:1,results:{IT:{rent:[offer(8)]},US:{flatrate:[offer(8)]}}});
 const r=await verifyPremiumCandidates([item(1)],providers,["netflix"],"flatrate",request,new AbortController().signal);
 expect(r.items).toEqual([]);expect(r.excluded).toBe(1);
 });
});

describe("reconciliation of conflicting and refreshed evidence",()=>{
 it("rejects conflicting names in Italian offer rows regardless of order or offer type",async()=>{
  for(const rows of [[offer(8),{provider_id:8,provider_name:"Amazon Prime Video"}],[{provider_id:8,provider_name:"Amazon Prime Video"},offer(8)]]){
   const r=await verifyPremiumCandidates([item(1)],providers,["netflix"],"flatrate",async()=>({id:1,results:{IT:{flatrate:rows}}}),new AbortController().signal);
   expect(r.items).toEqual([]);expect(r.attempted).toEqual(["movie|1"]);
  }
  const r=await verifyPremiumCandidates([item(1)],providers,["netflix"],"flatrate",async()=>({id:1,results:{IT:{flatrate:[offer(8)],rent:[{provider_id:8,provider_name:"Amazon Prime Video"}]}}}),new AbortController().signal);
  expect(r.items).toEqual([]);
 });
 it("evicts old positive offers on negative evidence or request failure and preserves untouched titles",async()=>{
  const signal=new AbortController().signal;
  const first=await verifyPremiumCandidates([item(1),item(2),item(3)],providers,["netflix"],"flatrate",async(url)=>({id:Number(url.pathname.split("/")[3]),results:{IT:{flatrate:[offer(8)]}}}),signal);
  const later=await verifyPremiumCandidates([item(1),item(2)],providers,["netflix"],"flatrate",async(url)=>{const id=Number(url.pathname.split("/")[3]);if(id===2)throw Error("offline");return {id,results:{IT:{flatrate:[offer(119)]}}};},signal);
  expect(later.errors).toBe(1);expect(reconcilePremiumBatch(first.items,later.items,later.attempted).map(x=>x.item.id)).toEqual([3]);
 });
 it("replaces rather than accumulates old provider names and keeps film and series separate",()=>{
  const movie={...item(1),providers:["Netflix","Amazon Prime Video"]},tv={...item(1),kind:"tv" as const};
  const fresh={...item(1),providers:["Netflix"]};
  expect(reconcilePremiumBatch([movie,tv],[fresh],["movie|1"])).toEqual([fresh,tv]);
 });
});
