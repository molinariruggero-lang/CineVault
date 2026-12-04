const names:Record<string,string>={"action":"Azione","adventure":"Avventura","animation":"Animazione","comedy":"Commedia","crime":"Poliziesco","documentary":"Documentario","drama":"Drammatico","family":"Famiglia","fantasy":"Fantasy","science fiction":"Fantascienza","sci-fi":"Fantascienza","history":"Storico","war":"Guerra","horror":"Horror","music":"Musica","mystery":"Mistero","romance":"Sentimentale","thriller":"Thriller","western":"Western","tv movie":"Film TV","kids":"Bambini","news":"Notizie","reality":"Reality","soap":"Soap","talk":"Talk show","action & adventure":"Azione e avventura","sci-fi & fantasy":"Fantascienza e fantasy","war & politics":"Guerra e politica","romance film":"Sentimentale"};
export function italianGenres(genres:readonly string[]):string[] {
  return [...new Set(genres.map(g=>g.trim()).filter(Boolean).map(g=>Object.hasOwn(names,g.toLocaleLowerCase("it"))?names[g.toLocaleLowerCase("it")]!:g))];
}
export function overviewTmdbId(ids:readonly {provider:string;value:string}[]):number|null {
  const values=ids.filter(x=>x.provider.trim().toLowerCase()==="tmdb").map(x=>x.value.trim());
  if(!values.length||values.some(raw=>! /^[1-9]\d{0,9}$/.test(raw)||Number(raw)>2147483647))return null;
  const unique=new Set(values);return unique.size===1?Number(values[0]):null;
}
export function readItalianOverview(raw:unknown,kind:"movie"|"tv",expectedId:number):string {
  if(!raw||typeof raw!=="object")return "";
  const d=raw as Record<string,unknown>;
  if(d.id!==expectedId||d.adult===true||typeof d[kind==="movie"?"title":"name"]!=="string")return "";
  return typeof d.overview==="string"?d.overview.trim():"";
}

const palette:Record<string,string>={"horror":"red","drammatico":"yellow","thriller":"orange","azione":"blue","avventura":"teal","commedia":"green","fantascienza":"violet","fantasy":"purple","animazione":"pink","sentimentale":"rose","poliziesco":"slate","documentario":"cyan","mistero":"indigo","famiglia":"lime","guerra":"olive","storico":"amber","western":"brown","musica":"magenta","azione e avventura":"blue","fantascienza e fantasy":"violet","guerra e politica":"olive"};
export function genreTone(genre:string):string {
  const name=genre.trim().toLocaleLowerCase("it");
  const canonical=Object.hasOwn(names,name)?names[name]!.toLocaleLowerCase("it"):name;
  return Object.hasOwn(palette,canonical)?palette[canonical]!:"neutral";
}
