import {describe,it,expect} from "vitest";
import {validResume,resumeKey,useEmbeddedPlayer,resumeSnapshot} from "./embeddedPlayerStore";
describe("integrated player",()=>{it("resumes only a valid position",()=>{expect(validResume("120",500)).toBe(120);expect(validResume("490",500)).toBe(0);expect(validResume("NaN",500)).toBe(0);});it("keeps per-title part keys and closes the overlay",()=>{expect(resumeKey("a",0)).not.toBe(resumeKey("a",1));useEmbeddedPlayer.getState().open("1","Film");expect(useEmbeddedPlayer.getState().current?.id).toBe("1");useEmbeddedPlayer.getState().close();expect(useEmbeddedPlayer.getState().current).toBeNull();});});

describe("resume persistence guard",()=>{
 it("does not overwrite progress before metadata or after completion",()=>{
  expect(resumeSnapshot(0,500,false,false)).toBeNull();
  expect(resumeSnapshot(500,500,true,true)).toBeNull();
  expect(resumeSnapshot(120,500,true,false)).toBe("120");
 });
 it("rejects invalid media positions but permits intentional restart",()=>{
  for(const n of [NaN,Infinity,-1,501])expect(resumeSnapshot(n,500,true,false)).toBeNull();
  expect(resumeSnapshot(0,0,true,false)).toBeNull();
  expect(resumeSnapshot(0,500,true,false)).toBe("0");
 });
});
