import {describe,it,expect} from "vitest";
import {localIdentity,orderLocalMatches} from "./premiumLocalIdentity";
describe("Premium library identity",()=>{
 it("distinguishes confirmed, missing and conflicting external IDs",()=>{expect(localIdentity(42,42)).toBe("confirmed");expect(localIdentity(42,null)).toBe("possible");expect(localIdentity(42,43)).toBe("conflict");});
 it("excludes conflicting homonyms and prioritizes confirmed works",()=>{expect(orderLocalMatches([{title:"A",identity:"possible"},{title:"B",identity:"conflict"},{title:"C",identity:"confirmed"}]).map(x=>x.title)).toEqual(["C","A"]);});
});
