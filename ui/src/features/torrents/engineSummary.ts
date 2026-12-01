export interface EngineHealth {id:string;name:string;kind:string;on:boolean;health:string;checkedAt:number|null;}
export function summarizeEngines(rows:readonly EngineHealth[]) {
  return {total:rows.length,enabled:rows.filter(s=>s.on).length,working:rows.filter(s=>s.on&&s.health==="working").length,disabled:rows.filter(s=>!s.on).length,issues:rows.filter(s=>s.on&&s.health!=="working").length};
}
export function engineStatusText(rows:readonly EngineHealth[],refreshedAt:number|null) {
  return JSON.stringify({refreshedAt:refreshedAt===null?null:new Date(refreshedAt).toISOString(),summary:summarizeEngines(rows),sources:rows.map(({name,kind,on,health,checkedAt})=>({name,kind,on,health,checkedAt}))},null,2);
}
