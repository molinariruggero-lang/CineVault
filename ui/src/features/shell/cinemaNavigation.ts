import type {Destination} from "./destinations";

type MainDestination=Exclude<Destination,"activity"|"settings">;
export const CINEMA_NAV_GROUPS = [
 {id:"watch",label:"Cinema e TV",destinations:["control","library","premium","jellyfin"]},
 {id:"downloads",label:"Download e PC",destinations:["torrents","games","software"]},
 {id:"manage",label:"Gestione archivio",destinations:["scrape","rename","drives","security"]},
] as const satisfies readonly {id:string;label:string;destinations:readonly MainDestination[]}[];

export function cinemaNavigation<T extends {id:MainDestination}>(targets:readonly T[]){
 return CINEMA_NAV_GROUPS.map(group=>({
  id:group.id,label:group.label,
  targets:group.destinations.flatMap(id=>targets.filter(t=>t.id===id)),
 })).filter(group=>group.targets.length>0);
}
