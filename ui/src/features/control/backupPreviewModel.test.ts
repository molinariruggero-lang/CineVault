import {describe,it,expect} from "vitest";
import {readBackupPreview,canStageBackup,backupVerificationFresh,BACKUP_VERIFICATION_TTL} from "./backupPreviewModel";
describe("backup preview",()=>{
 it("validates the native response without assuming integrity",()=>{expect(readBackupPreview({sizeBytes:4096,restorePending:false})).toEqual({sizeBytes:4096,restorePending:false});expect(()=>readBackupPreview({sizeBytes:-1,restorePending:false})).toThrow();expect(()=>readBackupPreview({sizeBytes:100})).toThrow();});
 it("requires the same verified candidate and no pending restore",()=>{expect(canStageBackup("a","a",false,false)).toBe(true);expect(canStageBackup("b","a",false,false)).toBe(false);expect(canStageBackup("a","a",true,false)).toBe(false);expect(canStageBackup("a","a",false,true)).toBe(false);});
});

it("requires recent verification and rejects invalid or future timestamps",()=>{
 const now=1000000;
 expect(backupVerificationFresh(now-1,now)).toBe(true);
 expect(backupVerificationFresh(now-BACKUP_VERIFICATION_TTL,now)).toBe(false);
 for(const t of [null,NaN,Infinity,now+1])expect(backupVerificationFresh(t,now)).toBe(false);
});
