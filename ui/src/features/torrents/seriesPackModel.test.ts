import {describe,it,expect} from "vitest";
import {seriesPacks} from "./seriesPackModel";
import {validateTorrentsSearch} from "./torrentsSearch";
import type {TorrentRelease} from "./torrentBackend";
const row=(id:string,pack:string|null,matching=true)=>({id,pack,matching,seeders:1} as TorrentRelease);
describe("game and pack navigation",()=>{
 it("uses a separate game query without a film ID",()=>expect(validateTorrentsSearch({mode:"games",q:" Test ",title:"movie:1"})).toEqual({mode:"games",q:"Test"}));
 it("prioritizes complete packs and excludes single episodes and unrelated results",()=>expect(seriesPacks([row("episode","episodes"),row("s","season"),row("x","complete",false),row("all","complete")]).map(r=>r.id)).toEqual(["all","s"]));
});
