import {afterEach,describe,expect,it} from "vitest";
import {clearPremiumSession,emptyPremiumSession,getPremiumSession,savePremiumSession,PREMIUM_SESSION_TTL} from "./premiumNavigationSession";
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
