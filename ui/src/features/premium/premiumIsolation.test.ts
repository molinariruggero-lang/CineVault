import {describe,it,expect} from "vitest";
import {confirmedCatalogue,verifyCatalogueService,otherCatalogueServices,catalogueOverlap} from "./premiumModel";
import type {PremiumItem} from "./premiumModel";
const item:PremiumItem={kind:"movie",item:{id:42,title:"Film",originalTitle:"Film",originalLanguage:"it",year:"2020",overview:"",poster:"",genres:[],score:null},verifiedOffers:[{id:8,name:"Netflix",type:"flatrate"}]};
const providers={movie:[{id:8,name:"Netflix",logo:""},{id:119,name:"Amazon Prime Video",logo:""}]};
describe("catalogue isolation",()=>{it("does not display stale Netflix titles in Prime",()=>{expect(confirmedCatalogue([item],providers,["prime"],"flatrate")).toEqual([]);expect(confirmedCatalogue([item],providers,["netflix"],"flatrate")).toHaveLength(1);});it("does not display unverified results or incorrect offers",()=>{expect(confirmedCatalogue([{...item,verifiedOffers:[]}],providers,["netflix"],"flatrate")).toEqual([]);expect(confirmedCatalogue([item],providers,["netflix"],"rent")).toEqual([]);});});

describe("service evidence and overlap",()=>{
 const raw={id:42,results:{IT:{flatrate:[{provider_id:8,provider_name:"Netflix"},{provider_id:119,provider_name:"Amazon Prime Video"}]}}};
 it("distinguishes actual overlap from a stale or mislabelled offer",()=>{
  const n=verifyCatalogueService(item,raw,providers.movie,["netflix"],"flatrate");
  const p=verifyCatalogueService(item,raw,providers.movie,["prime"],"flatrate");
  expect(n?.providers).toEqual(["Netflix"]);expect(p?.providers).toEqual(["Amazon Prime Video"]);
  expect(n&&otherCatalogueServices(n,providers.movie,"netflix","flatrate")).toEqual(["prime"]);
  expect(verifyCatalogueService(item,{id:42,results:{IT:{flatrate:[{provider_id:119,provider_name:"Netflix"}]}}},providers.movie,["prime"],"flatrate")).toBeNull();
 });
 it("filters shared titles only on request and does not invent exclusivity for legacy rows",()=>{
  const n=verifyCatalogueService(item,raw,providers.movie,["netflix"],"flatrate");
  const only=verifyCatalogueService(item,{id:42,results:{IT:{flatrate:[{provider_id:8,provider_name:"Netflix"}]}}},providers.movie,["netflix"],"flatrate");
  if(!n||!only)throw Error("fixture");
  expect(catalogueOverlap([n,only,item],providers,"netflix","flatrate",true)).toEqual([only]);
  expect(catalogueOverlap([n,only,item],providers,"netflix","flatrate",false)).toHaveLength(3);
 });
});
