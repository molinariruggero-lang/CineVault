export function readBackupPreview(raw:unknown){
 if(!raw||typeof raw!=="object")throw Error("Risposta verifica non valida.");
 const r=raw as Record<string,unknown>;
 if(typeof r.sizeBytes!=="number"||!Number.isSafeInteger(r.sizeBytes)||r.sizeBytes<=0||typeof r.restorePending!=="boolean")throw Error("Risposta verifica non valida.");
 return {sizeBytes:r.sizeBytes,restorePending:r.restorePending};
}
export function canStageBackup(chosen:string,verified:string,pending:boolean,busy:boolean){
 return !!chosen&&chosen===verified&&!pending&&!busy;
}
