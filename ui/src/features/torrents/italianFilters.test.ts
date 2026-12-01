import { describe, expect, it } from "vitest";
import { hasGenre, italianHint, preferItalian } from "./italianFilters";
describe("Italian preview", () => {
  it("recognises explicit Italian tags", () => { expect(italianHint("Example.ITA.1080p")).toBe(true); expect(italianHint("Example.Italian")).toBe(true); });
  it("does not mistake substrings or MULTI for Italian", () => { expect(italianHint("Capital.MULTI")).toBe(false); expect(italianHint("ItalianoTest")).toBe(false); });
  it("preserves order in each language group", () => { const rows = [{name:"A"},{name:"B.ITA"},{name:"C.ITA"},{name:"D"}]; expect(preferItalian(rows).map(r=>r.name)).toEqual(["B.ITA","C.ITA","A","D"]); });
  it("matches English and Italian genre names", () => { expect(hasGenre(["Action"],"Azione")).toBe(true); expect(hasGenre(["Azione"],"Azione")).toBe(true); expect(hasGenre(["Comedy"],"Azione")).toBe(false); });
  it("matches combined TV genres", () => { expect(hasGenre(["Sci-Fi & Fantasy"],"Fantascienza")).toBe(true); expect(hasGenre(["Action & Adventure"],"Avventura")).toBe(true); });
  it("allows all genres when unselected", () => { expect(hasGenre([],"")).toBe(true); });
});
