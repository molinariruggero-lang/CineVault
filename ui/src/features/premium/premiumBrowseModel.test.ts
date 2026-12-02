import {describe,it,expect} from "vitest";
import {premiumGenres,eligiblePremiumKinds,effectivePremiumYear,premiumCandidateMatches,samePremiumSelection} from "./premiumBrowseModel";
import type {PremiumItem} from "./premiumModel";
const film:PremiumItem={kind:"movie",item:{id:5,title:"Film",originalTitle:"Film",originalLanguage:"ja",year:"2020",overview:"",poster:"",genres:[16,27],score:8}};
describe("premium browse",()=>{
 it("shows all genres for mixed media, without duplicate ids",()=>{const ids=premiumGenres("all").map(g=>g.id);expect(ids).toContain(27);expect(ids).toContain(10759);expect(new Set(ids).size).toBe(ids.length);});
 it("never queries unsupported genre and media combinations",()=>{expect(eligiblePremiumKinds("all","27",false)).toEqual(["movie"]);expect(eligiblePremiumKinds("all","10759",false)).toEqual(["tv"]);expect(eligiblePremiumKinds("all","",true)).toEqual(["movie","tv"]);});
 it("ignores disabled year only during release-window discovery",()=>{expect(effectivePremiumYear("2020","30","")).toBe("");expect(effectivePremiumYear("2020","30","Film")).toBe("2020");});
 it("keeps local genre, language, year and score checks",()=>{expect(premiumCandidateMatches(film,"27",false,7,"2020")).toBe(true);expect(premiumCandidateMatches(film,"27",false,9,"")).toBe(false);expect(premiumCandidateMatches(film,"",true,0,"")).toBe(true);});
 it("distinguishes refresh from switching service or offer",()=>{expect(samePremiumSelection("netflix","flatrate","netflix","flatrate")).toBe(true);expect(samePremiumSelection("netflix","flatrate","prime","flatrate")).toBe(false);});
});
