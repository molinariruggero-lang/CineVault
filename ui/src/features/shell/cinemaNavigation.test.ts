import {describe,it,expect} from "vitest";
import {cinemaNavigation,CINEMA_NAV_GROUPS} from "./cinemaNavigation";
import {destinationOf} from "./destinations";
import type {Destination} from "./destinations";
const ids:Exclude<Destination,"activity"|"settings">[]=["library","control","scrape","rename","drives","torrents","games","software","premium","jellyfin","security"];
describe("cinema navigation",()=>{
 it("prioritizes cinema and includes each destination exactly once",()=>{
  const groups=cinemaNavigation(ids.map(id=>({id})));
  expect(groups[0]?.targets.map(t=>t.id)).toEqual(["control","library","premium","jellyfin"]);
  const flat=groups.flatMap(g=>g.targets.map(t=>t.id));
  expect(flat).toHaveLength(ids.length);expect(new Set(flat)).toEqual(new Set(ids));
  expect(CINEMA_NAV_GROUPS).toHaveLength(3);
 });
 it("keeps unavailable native and metadata-only routes hidden",()=>{
  const groups=cinemaNavigation(ids.filter(id=>id!=="security"&&id!=="rename").map(id=>({id})));
  expect(groups.flatMap(g=>g.targets.map(t=>t.id))).not.toContain("security");
  expect(groups.flatMap(g=>g.targets.map(t=>t.id))).not.toContain("rename");
  expect(cinemaNavigation([{id:"premium"}]).map(g=>g.id)).toEqual(["watch"]);
 });
 it("preserves nested route identity",()=>{
  expect(destinationOf("/movies/42")).toBe("library");
  expect(destinationOf("/torrents/games")).toBe("games");
  expect(destinationOf("/premium")).toBe("premium");
 });
});
