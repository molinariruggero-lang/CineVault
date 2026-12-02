import {describe,it,expect} from "vitest";
import {premiumTorrentSearch} from "./premiumTorrentSearch";
import {torrentsLink} from "../torrents/torrentsSearch";
describe("Premium search handoff",()=>{
 it("passes the exact movie ID and visible title",()=>expect(premiumTorrentSearch({kind:"movie",id:42,title:"Titolo italiano",year:"2020"})).toEqual({q:"Titolo italiano",title:"movie:42"}));
 it("passes a series as a show, not a film",()=>expect(premiumTorrentSearch({kind:"tv",id:99,title:"Serie",year:"2024"})).toEqual({q:"Serie",title:"show:99"}));
 it("uses only the title if metadata is invalid",()=>expect(premiumTorrentSearch({kind:"movie",id:0,title:" Film ",year:""})).toEqual({q:"Film"}));
 it("encodes punctuation in the existing torrent route",()=>expect(torrentsLink(premiumTorrentSearch({kind:"movie",id:7,title:"A & B",year:""}))).toBe("/torrents?q=A+%26+B&title=movie%3A7"));
});
