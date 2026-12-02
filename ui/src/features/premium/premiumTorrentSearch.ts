import {validateTorrentsSearch,titleParam} from "../torrents/torrentsSearch";
import type {TorrentsSearch} from "../torrents/torrentsSearch";
export interface PremiumTorrentItem {kind:"movie"|"tv";id:number;title:string;year:string;}
/** Transfer confirmed metadata to the existing search; don't select a release or start a download. */
export function premiumTorrentSearch(item:PremiumTorrentItem):TorrentsSearch{
 const q=item.title.trim();
 const valid=Number.isSafeInteger(item.id)&&item.id>0&&item.id<=2147483647;
 return validateTorrentsSearch({q,...(valid?{title:titleParam({kind:item.kind==="tv"?"show":"movie",tmdbId:item.id})}:{})});
}
