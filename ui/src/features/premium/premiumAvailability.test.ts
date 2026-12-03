import {describe,it,expect} from "vitest";
import {serviceProviders,premiumDiscover,verifyPremiumItem,defaultOfferForService} from "./premiumModel";
import type {PremiumItem} from "./premiumModel";
import {emptyPremiumSession,getPremiumSession,savePremiumSession,getPremiumScroll,savePremiumScroll,clearPremiumSession} from "./premiumNavigationSession";
const p:PremiumItem={kind:"movie",item:{id:42,title:"Film",originalTitle:"Movie",originalLanguage:"en",year:"2020",overview:"",poster:"",genres:[],score:null}};
const providers=[{id:8,name:"Netflix",logo:""},{id:119,name:"Amazon Prime Video",logo:""},{id:10,name:"Amazon Video",logo:""},{id:337,name:"Disney Plus",logo:""}];
const raw={id:42,results:{IT:{flatrate:[{provider_id:8,provider_name:"Netflix"}],rent:[{provider_id:119,provider_name:"Amazon Prime Video"}]},US:{flatrate:[{provider_id:337,provider_name:"Disney Plus"}]}}};
describe("Premium verified Italian catalogues",()=>{
 it("selects only the requested provider and excludes the unrelated store",()=>expect(serviceProviders(providers,["prime"]).map(p=>p.id)).toEqual([119]));
 it("sends distinct provider filters and explicit monetization",()=>{const f={kind:"movie" as const,year:"",genre:"",sort:"popular" as const,page:1};expect(premiumDiscover(f,[8],"flatrate").searchParams.get("with_watch_providers")).toBe("8");expect(premiumDiscover(f,[119],"flatrate").searchParams.get("with_watch_providers")).toBe("119");expect(premiumDiscover(f,[8],"").searchParams.get("with_watch_monetization_types")).toBe("flatrate|rent|buy|free|ads");});
 it("never displays a foreign-region or unrelated provider as a match",()=>{expect(verifyPremiumItem(p,raw,[337],"")).toBeNull();expect(verifyPremiumItem(p,raw,[119],"flatrate")).toBeNull();expect(verifyPremiumItem(p,raw,[8],"flatrate")?.providers).toEqual(["Netflix"]);});
 it("distinguishes rent from subscription",()=>expect(verifyPremiumItem(p,raw,[119],"")?.verifiedOffers).toEqual([{id:119,name:"Amazon Prime Video",type:"rent"}]));
 it("rejects mismatched response IDs",()=>expect(()=>verifyPremiumItem(p,{...raw,id:9},[8],"")).toThrow());
 it("defaults subscription services to subscription offers",()=>{expect(defaultOfferForService("netflix")).toBe("flatrate");expect(defaultOfferForService("chili")).toBe("");});
 it("retains filters, titles, pagination and independent scroll positions in memory",()=>{clearPremiumSession();savePremiumSession({...emptyPremiumSession(),selected:"netflix",genre:"27",year:"2020",page:3,checked:1000,items:[p],limits:{movie:8}});savePremiumScroll(false,420);savePremiumScroll(true,80);expect(getPremiumSession(1001,true)).toMatchObject({selected:"netflix",genre:"27",year:"2020",page:3,items:[p],limits:{movie:8}});expect(getPremiumSession(601000,true)).toMatchObject({selected:"netflix",genre:"27",year:"2020",page:0,items:[],limits:{}});expect(getPremiumScroll(false)).toBe(420);expect(getPremiumScroll(true)).toBe(80);clearPremiumSession();expect(getPremiumSession().items).toEqual([]);});
});
