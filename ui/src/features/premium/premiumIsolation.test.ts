import {describe,it,expect} from "vitest";
import {confirmedCatalogue} from "./premiumModel";
import type {PremiumItem} from "./premiumModel";
const item:PremiumItem={kind:"movie",item:{id:42,title:"Film",originalTitle:"Film",originalLanguage:"it",year:"2020",overview:"",poster:"",genres:[],score:null},verifiedOffers:[{id:8,name:"Netflix",type:"flatrate"}]};
const providers={movie:[{id:8,name:"Netflix",logo:""},{id:119,name:"Amazon Prime Video",logo:""}]};
describe("catalogue isolation",()=>{it("does not display stale Netflix titles in Prime",()=>{expect(confirmedCatalogue([item],providers,["prime"],"flatrate")).toEqual([]);expect(confirmedCatalogue([item],providers,["netflix"],"flatrate")).toHaveLength(1);});it("does not display unverified results or incorrect offers",()=>{expect(confirmedCatalogue([{...item,verifiedOffers:[]}],providers,["netflix"],"flatrate")).toEqual([]);expect(confirmedCatalogue([item],providers,["netflix"],"rent")).toEqual([]);});});
