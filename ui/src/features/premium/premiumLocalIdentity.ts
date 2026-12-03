export type LocalIdentity="confirmed"|"possible"|"conflict";
export function localIdentity(expected:number,actual:number|null):LocalIdentity{
 if(actual===null)return "possible";
 return actual===expected?"confirmed":"conflict";
}
export function orderLocalMatches<T extends {identity:LocalIdentity;title:string}>(rows:readonly T[]){
 return rows.filter(r=>r.identity!=="conflict").sort((a,b)=>Number(b.identity==="confirmed")-Number(a.identity==="confirmed")||a.title.localeCompare(b.title,"it"));
}

export function localAvailabilityLabel(value:unknown,kind:"movie"|"tv"){
 switch(value){
 case "online":return kind==="movie"?"File online secondo archivio":"Cartella serie online secondo archivio";
 case "offline":return "Supporto offline";
 case "missing":return "File o cartella mancante";
 case "invalid":return "Percorso non valido";
 default:return "Disponibilità locale non verificata";
 }
}
