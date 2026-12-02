import {describe,it,expect} from "vitest";
import {readPlayerPreferences,seekTarget,resumePart,partKey} from "./playerPreferences";
describe("player preferences and recovery",()=>{
 it("validates stored preferences and rejects malformed rates",()=>{expect(readPlayerPreferences('{"volume":2,"muted":true,"rate":3}')).toEqual({volume:1,muted:true,rate:1});expect(readPlayerPreferences("{")).toEqual({volume:1,muted:false,rate:1});expect(readPlayerPreferences('{"volume":0.3,"rate":1.5}')).toEqual({volume:0.3,muted:false,rate:1.5});});
 it("clamps seeking and avoids unknown durations",()=>{expect(seekTarget(3,-10,100)).toBe(0);expect(seekTarget(98,10,100)).toBe(100);expect(seekTarget(20,10,Infinity)).toBeNull();});
 it("only resumes existing parts",()=>{expect(resumePart("2",3)).toBe(2);expect(resumePart("3",3)).toBe(0);expect(resumePart("1.2",3)).toBe(0);expect(resumePart(null,3)).toBe(0);expect(partKey("a")).not.toBe(partKey("b"));});
});
