import {describe,it,expect} from "vitest";
import {mergeBasket,BASKET_LIMIT} from "./premiumBasketModel";
const item={id:"one",name:"Test",magnet:null,torrentUrl:"https://example.org/test.torrent"};
describe("session basket",()=>{
 it("deduplicates across searches and ignores items with no handoff",()=>expect(mergeBasket([item],[item,{...item,id:"bad",torrentUrl:null}])).toEqual([item]));
 it("caps the basket",()=>expect(mergeBasket([],Array.from({length:200},(_,i)=>({...item,id:String(i)})))).toHaveLength(BASKET_LIMIT));
});
