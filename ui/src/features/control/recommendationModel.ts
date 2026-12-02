import type {LibraryRow} from "../library/libraryBackend";
import {italianGenres} from "../library/libraryOverviewModel";
export type TasteRow=Pick<LibraryRow,"card"|"genres"|"user_rating"|"rating">;
const tags=(r:TasteRow)=>italianGenres(r.genres).map(g=>g.toLowerCase());
export function recommendLocal(rated:readonly TasteRow[],candidates:readonly TasteRow[],limit=12){
 const weights=new Map<string,number>();
 for(const r of rated){if(r.user_rating===null||r.user_rating<8)continue;for(const g of new Set(tags(r)))weights.set(g,(weights.get(g)??0)+(r.user_rating-6));}
 if(!weights.size)return [];
 const seen=new Set<string>();
 return candidates.filter(r=>!r.card.watched&&!r.card.unmatched&&!seen.has(r.card.id)&&(seen.add(r.card.id),true)).map(row=>{
  const matches=[...new Set(tags(row))].filter(g=>weights.has(g));
  return {row,matches,score:matches.reduce((n,g)=>n+(weights.get(g)??0),0)/Math.max(1,tags(row).length)};
 }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score||(b.row.rating??0)-(a.row.rating??0)||a.row.card.title.localeCompare(b.row.card.title,"it")).slice(0,Math.max(0,Math.min(limit,50)));
}
