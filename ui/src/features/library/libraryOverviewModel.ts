const names:Record<string,string>={"action":"Azione","adventure":"Avventura","animation":"Animazione","comedy":"Commedia","crime":"Poliziesco","documentary":"Documentario","drama":"Drammatico","family":"Famiglia","fantasy":"Fantasy","science fiction":"Fantascienza","sci-fi":"Fantascienza","history":"Storico","war":"Guerra","horror":"Horror","music":"Musica","mystery":"Mistero","romance":"Sentimentale","thriller":"Thriller","western":"Western","tv movie":"Film TV","kids":"Bambini","news":"Notizie","reality":"Reality","soap":"Soap","talk":"Talk show","action & adventure":"Azione e avventura","sci-fi & fantasy":"Fantascienza e fantasy","war & politics":"Guerra e politica","romance film":"Sentimentale"};
export function italianGenres(genres:readonly string[]):string[] {
  return [...new Set(genres.map(g=>g.trim()).filter(Boolean).map(g=>names[g.toLocaleLowerCase("it")]??g))];
}
export function overviewTmdbId(ids:readonly {provider:string;value:string}[]):number|null {
  const raw=ids.find(x=>x.provider.toLowerCase()==="tmdb")?.value.trim()??"";
  if(!/^[1-9]\d{0,9}$/.test(raw))return null;
  const n=Number(raw);return n<=2147483647?n:null;
}
export function readItalianOverview(raw:unknown,kind:"movie"|"tv",expectedId:number):string {
  if(!raw||typeof raw!=="object")return "";
  const d=raw as Record<string,unknown>;
  if(d.id!==expectedId||d.adult===true||typeof d[kind==="movie"?"title":"name"]!=="string")return "";
  return typeof d.overview==="string"?d.overview.trim():"";
}
