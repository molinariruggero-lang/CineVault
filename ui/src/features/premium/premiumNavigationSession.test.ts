import {afterEach,describe,expect,it} from "vitest";
import {clearPremiumSession,emptyPremiumSession,getPremiumSession,savePremiumSession,PREMIUM_SESSION_TTL,premiumEvidenceFresh,premiumEvidenceStart} from "./premiumNavigationSession";
afterEach(clearPremiumSession);
describe("premium navigation freshness",()=>{
 it("restores fresh native selection but not expired or future evidence",()=>{
  const state={...emptyPremiumSession(),selected:"netflix" as const,checked:1000,page:3,pages:8,providers:{movie:[{id:8,name:"Netflix",logo:""}]},limits:{movie:8}};
  savePremiumSession(state);
  expect(getPremiumSession(1001,true)).toEqual(state);
  for(const now of [999,1000+PREMIUM_SESSION_TTL]){
   const restored=getPremiumSession(now,true);
   expect(restored.selected).toBe("netflix");expect(restored.page).toBe(0);expect(restored.providers).toEqual({});expect(restored.limits).toEqual({});
  }
 });
 it("does not restore browser results after credentials are discarded",()=>{
  savePremiumSession({...emptyPremiumSession(),checked:1000,page:2,status:"old"});
  expect(getPremiumSession(1001,false).checked).toBeNull();
  expect(getPremiumSession(1001,false).status).toBe("");
 });
});

describe("premium catalogue pagination freshness",()=>{
 it("never renews the oldest evidence when appending a later page",()=>{
  const first=1000, second=first+PREMIUM_SESSION_TTL-10;
  expect(premiumEvidenceStart(first,second,true)).toBe(first);
  expect(premiumEvidenceFresh(first,first+PREMIUM_SESSION_TTL)).toBe(false);
  expect(premiumEvidenceFresh(second,first+PREMIUM_SESSION_TTL)).toBe(true);
 });
 it("starts a new evidence window for an explicit reload or expired previous batch",()=>{
  expect(premiumEvidenceStart(1000,2000,false)).toBe(2000);
  expect(premiumEvidenceStart(1000,1000+PREMIUM_SESSION_TTL,true)).toBe(1000+PREMIUM_SESSION_TTL);
  expect(premiumEvidenceStart(null,2000,true)).toBe(2000);
 });
 it("rejects future, invalid and missing timestamps",()=>{
  for(const stamp of [null,NaN,Infinity,2001])expect(premiumEvidenceFresh(stamp,2000)).toBe(false);
  expect(premiumEvidenceFresh(1000,NaN)).toBe(false);
 });
});
