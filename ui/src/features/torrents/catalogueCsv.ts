import {parseCatalogue} from "./catalogueModel";
import type {CatalogueEntry} from "./catalogueModel";
/** CSV metadata only. Handles quoted fields, doubled quotes and multiline text. */
export function parseCatalogueCsv(input:string):CatalogueEntry[]{
 const raw=input.replace(/^\uFEFF/,"");
 if(raw.length>8*1024*1024)throw Error("CSV troppo grande.");
 const first=raw.split(/\r?\n/,1)[0]??"";
 const sep=first.split(";").length>first.split(",").length?";":",";
 const rows:string[][]=[];let row:string[]=[];let cell="";let quoted=false;let closed=false;
 const endCell=()=>{row.push(cell);cell="";closed=false;if(row.length>80)throw Error("Troppe colonne.");};
 const endRow=()=>{endCell();if(row.some(s=>s.trim()))rows.push(row);row=[];if(rows.length>20001)throw Error("Massimo 20.000 titoli.");};
 for(let i=0;i<raw.length;i++){
  const c=raw[i]!;
  if(quoted){if(c==='"'){if(raw[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=c;continue;}
  if(c===sep){endCell();continue;}
  if(c==="\n"||c==="\r"){if(c==="\r"&&raw[i+1]==="\n")i++;endRow();continue;}
  if(closed){if(c===" "||c==="\t")continue;throw Error("CSV non valido dopo campo tra virgolette.");}
  if(c==='"'){if(cell.length)throw Error("Virgolette CSV non valide.");quoted=true;}else cell+=c;
 }
 if(quoted)throw Error("Campo CSV non chiuso.");
 if(cell||row.length||closed)endRow();
 const head=rows.shift()?.map(s=>s.trim().toLowerCase())??[];
 if(!head.includes("title")&&!head.includes("titolo"))throw Error("Colonna title o titolo obbligatoria.");
 const aliases=new Set(["title","titolo","year","anno","kind","type","tipo","genres","genre","generi","genere","overview","plot","trama","poster","locandina","source","fonte","tmdbid","tmdb_id","originaltitle","score"]);
 const objects=rows.map(r=>Object.fromEntries(head.flatMap<[string,unknown]>((k,i)=>{if(!aliases.has(k))return [];const v=r[i]??"";if(k==="tmdbid"||k==="tmdb_id")return [["tmdbId",Number(v)]];if(k==="score")return [[k,Number(v)]];if(k==="originaltitle")return [["originalTitle",v]];return [[k,v]];})));
 return parseCatalogue(objects);
}
