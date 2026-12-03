import {describe,it,expect} from "vitest";
import {cinemaRailState,cinemaRailStep} from "./cinemaRail";
describe("cinema rail",()=>{
 it("disables both controls for a shelf fitting the viewport",()=>{
  expect(cinemaRailState(0,500,500)).toEqual({previous:false,next:false});
 });
 it("enables only valid directions with fractional tolerance",()=>{
  expect(cinemaRailState(0,400,1200)).toEqual({previous:false,next:true});
  expect(cinemaRailState(350,400,1200)).toEqual({previous:true,next:true});
  expect(cinemaRailState(799.5,400,1200)).toEqual({previous:true,next:false});
  expect(cinemaRailState(-10,400,1200)).toEqual({previous:false,next:true});
 });
 it("advances by a bounded fraction of the viewport",()=>{
  expect(cinemaRailStep(400)).toBe(340);expect(cinemaRailStep(0)).toBe(1);
 });
});
