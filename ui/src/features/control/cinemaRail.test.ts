import {describe,it,expect} from "vitest";
import {cinemaRailState,cinemaRailStep,cinemaRailKeyboard} from "./cinemaRail";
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

describe("cinema rail keyboard",()=>{
 it("supports bounded arrow navigation and Home/End",()=>{
  expect(cinemaRailKeyboard("ArrowRight",400,1200,0)).toBe(340);
  expect(cinemaRailKeyboard("ArrowRight",400,1200,700)).toBe(800);
  expect(cinemaRailKeyboard("ArrowLeft",400,1200,100)).toBe(0);
  expect(cinemaRailKeyboard("Home",400,1200,500)).toBe(0);
  expect(cinemaRailKeyboard("End",400,1200,500)).toBe(800);
 });
 it("does not capture unrelated keys and handles nonoverflowing rails",()=>{
  expect(cinemaRailKeyboard("Tab",400,1200,0)).toBeNull();
  expect(cinemaRailKeyboard("Enter",400,1200,0)).toBeNull();
  expect(cinemaRailKeyboard("ArrowRight",500,400,0)).toBe(0);
 });
});
