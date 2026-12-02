import {describe,it,expect} from "vitest";
import {readLocalSnapshot,playbackProgress,jellyfinDetailLink,filterResume,canPoll} from "./jellyfinLocalModel";
const id="0123456789abcdef0123456789abcdef";
describe("local Jellyfin status",()=>{
 it("validates and deduplicates entries without inventing progress",()=>{const x={id,name:"Città",series:null,positionTicks:50,runtimeTicks:100};const snap=readLocalSnapshot({user:"Roger",libraries:[{id,name:"Film"},{id,name:"Duplicate"}],resume:[x,x,{id:"invalid",name:"bad"}]});expect(snap.libraries).toHaveLength(1);expect(snap.resume).toHaveLength(1);expect(filterResume(snap.resume,"citta")).toHaveLength(1);expect(()=>readLocalSnapshot({})).toThrow();});
 it("bounds and validates progress",()=>{expect(playbackProgress(50,100)).toBe(50);expect(playbackProgress(150,100)).toBe(100);expect(playbackProgress(null,100)).toBeNull();expect(playbackProgress(1,0)).toBeNull();});
 it("uses validated server and item addresses",()=>{expect(jellyfinDetailLink("http://localhost:8096/",id)).toBe("http://localhost:8096/web/index.html#!/details?id="+id);expect(()=>jellyfinDetailLink("http://localhost:8096","../bad")).toThrow();});
 it("only polls when visible, authenticated and idle",()=>{expect(canPoll(true,true,false)).toBe(true);expect(canPoll(false,true,false)).toBe(false);expect(canPoll(true,false,false)).toBe(false);expect(canPoll(true,true,true)).toBe(false);});
});
