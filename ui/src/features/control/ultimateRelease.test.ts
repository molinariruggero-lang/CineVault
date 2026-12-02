import {describe,it,expect} from "vitest";
import {readActivity} from "./activityHistory";
import {jellyfinItemsPath,readJellyfinTitles} from "../software/jellyfinModel";
const id="0123456789abcdef0123456789abcdef";
describe("3.0 consolidation",()=>{
 it("keeps activity metadata without links or secrets",()=>expect(readActivity([{id:"1",type:"transfer",name:"Test",status:"sent",at:1,magnet:"secret"}])).toEqual([{id:"1",type:"transfer",name:"Test",status:"sent",at:1}]));
 it("does not confuse an external handoff with completion",()=>expect(readActivity([{id:"1",type:"transfer",name:"Test",status:"completed",at:1}])).toEqual([]));
 it("bounds activity history",()=>expect(readActivity(Array.from({length:300},(_,i)=>({id:String(i),type:"playback",name:"Film",status:"opened",at:1})))).toHaveLength(250));
 it("builds a bounded Jellyfin catalogue request without token",()=>{const p=jellyfinItemsPath(id,id,100);expect(p).toContain("startIndex=100");expect(p).toContain("limit=100");expect(p).not.toContain("token");});
 it("rejects foreign item IDs and deduplicates titles",()=>expect(readJellyfinTitles({Items:[{Id:id,Name:"Film",Type:"Movie",ProductionYear:2020},{Id:id,Name:"Duplicate",Type:"Movie"},{Id:"bad",Name:"Bad",Type:"Movie"}],TotalRecordCount:3})).toEqual({rows:[{id,name:"Film",type:"Movie",year:2020}],total:3}));
});
