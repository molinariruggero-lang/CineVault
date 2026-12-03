import {describe,it,expect} from "vitest";
import {localIdentity,orderLocalMatches,localAvailabilityLabel} from "./premiumLocalIdentity";
describe("Premium library identity",()=>{
 it("distinguishes confirmed, missing and conflicting external IDs",()=>{expect(localIdentity(42,42)).toBe("confirmed");expect(localIdentity(42,null)).toBe("possible");expect(localIdentity(42,43)).toBe("conflict");});
 it("distinguishes online series folders from movie files and unknown availability",()=>{expect(localAvailabilityLabel("online","tv")).toContain("Cartella serie");expect(localAvailabilityLabel("online","movie")).toContain("File online");expect(localAvailabilityLabel("missing","movie")).toContain("mancante");expect(localAvailabilityLabel(undefined,"movie")).toContain("non verificata");});
 it("excludes conflicting homonyms and prioritizes confirmed works",()=>{expect(orderLocalMatches([{title:"A",identity:"possible"},{title:"B",identity:"conflict"},{title:"C",identity:"confirmed"}]).map(x=>x.title)).toEqual(["C","A"]);});
});
