import {describe,it,expect} from "vitest";
import {createRoutingLease} from "./routingLease";
describe("stable batch routing",()=>{
 it("requires a configured client",()=>{const r=createRoutingLease();expect(r.enabled()).toBe(false);expect(()=>r.capture()).toThrow();});
 it("retains its exact address and rejects a different target",()=>{const r=createRoutingLease();r.configure("A");const lease=r.capture();expect(lease.address).toBe("A");expect(()=>lease.assertCurrent()).not.toThrow();r.configure("B");expect(()=>lease.assertCurrent()).toThrow();});
 it("rejects reconnect to the same address",()=>{const r=createRoutingLease();r.configure("A");const lease=r.capture();r.configure(null);r.configure("A");expect(()=>lease.assertCurrent()).toThrow();});
 it("rejects reconfiguration during snapshot",async()=>{const r=createRoutingLease();r.configure("A");const lease=r.capture();const read=Promise.resolve().then(()=>lease.assertCurrent());r.configure("B");await expect(read).rejects.toThrow();});
});
